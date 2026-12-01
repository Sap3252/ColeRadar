import { load, type CheerioAPI } from 'cheerio';
import { get } from 'node:https';
import { rootCertificates } from 'node:tls';
import { z } from 'zod';
import { HttpError } from '../../utils/HttpError.js';
import { SECTIGO_DV_R36_CERTIFICATE } from './emrCertificate.js';

// El Ente de la Movilidad publica los desvíos, cortes y refuerzos en su blog. No hay una API ni un RSS,
// así que se lee el HTML: si cambian el diseño del sitio, hay que ajustar los selectores.
const BLOG_URL = 'https://emr.gov.ar/blog';
// Cada página del listado trae unas 35 notas (varios meses): con 3 alcanza y sobra para el último mes.
const MAX_LISTING_PAGES = 3;
// No se usa la etiqueta "Desvíos" porque el Ente no la pone siempre: muchas notas de refuerzos o de
// cambios de recorrido quedan afuera. Se miran todas y se quedan las que hablan de cambios en el servicio
// y nombran el transporte (si no, entran notas como "una bicicleteada con un recorrido por el parque").
const SERVICE_CHANGE_PATTERN = /desv[ií]o|corte|refuerz|recorrido|parada/i;
const TRANSIT_PATTERN = /colectivo|transporte|l[ií]neas?\b/i;
const REQUEST_TIMEOUT_MS = 10_000;
// Rosario está en UTC-3 todo el año (no hay horario de verano).
const ROSARIO_UTC_OFFSET_HOURS = 3;
// El sitio muestra las fechas con el mes abreviado en inglés: "07 May 2026".
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// emr.gov.ar no manda el certificado intermedio de su cadena: los navegadores lo completan solos, Node
// no, y rechaza la conexión. Se suma ese intermedio a las raíces de confianza: la verificación sigue
// activa, solo se le da la pieza que falta.
const TRUSTED_CERTIFICATES = [...rootCertificates, SECTIGO_DV_R36_CERTIFICATE];

const UNAVAILABLE_MESSAGE = 'El sitio del Ente de la Movilidad no responde. Probá de nuevo en unos minutos.';
const FORMAT_CHANGED_MESSAGE = 'No pudimos leer el sitio del Ente de la Movilidad: puede que haya cambiado su formato.';

const emrPostSchema = z.object({
  sourceUrl: z.url(),
  title: z.string().min(1),
  summary: z.string(),
  publishedAt: z.date(),
});

export type EmrPost = z.infer<typeof emrPostSchema>;

/** Une los espacios repetidos (incluidos los &nbsp;) y los saltos de línea que deja el HTML. */
function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** "07 May 2026" → 7 de mayo de 2026 a las 0 h de Rosario. null si no tiene ese formato. */
function parseEmrDate(text: string): Date | null {
  const match = /(\d{1,2})\s+([a-z]{3})[a-z]*\s+(\d{4})/i.exec(text);
  if (!match) return null;
  const [, day, monthName, year] = match;
  const month = MONTHS.indexOf(monthName.toLowerCase());
  if (month === -1) return null;
  return new Date(Date.UTC(Number(year), month, Number(day), ROSARIO_UTC_OFFSET_HOURS));
}

/** Se usa https.get y no fetch porque fetch no permite sumar certificados de confianza. */
function getHtml(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = get(url, { ca: TRUSTED_CERTIFICATES, timeout: REQUEST_TIMEOUT_MS }, (response) => {
      if (response.statusCode !== 200) {
        response.resume();
        reject(new Error(`emr.gov.ar respondió ${response.statusCode} en ${url}`));
        return;
      }
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk: string) => (body += chunk));
      response.on('end', () => resolve(body));
      response.on('error', reject);
    });
    request.on('timeout', () => request.destroy(new Error(`emr.gov.ar no respondió a tiempo en ${url}`)));
    request.on('error', reject);
  });
}

async function fetchPage(url: string): Promise<CheerioAPI> {
  try {
    return load(await getHtml(url));
  } catch (error) {
    console.error('Falló el sitio del Ente de la Movilidad:', error);
    throw new HttpError(503, UNAVAILABLE_MESSAGE);
  }
}

function parseListingPage($: CheerioAPI): EmrPost[] {
  const posts = $('.blog-listing')
    .map((_, element) => {
      const item = $(element);
      const link = item.find('.blog-title a').first();
      return {
        sourceUrl: link.attr('href'),
        title: cleanText(link.text()),
        summary: cleanText(item.find('.blog-short-description').first().text()),
        publishedAt: parseEmrDate(item.find('.blog-date').text()),
      };
    })
    .get();

  const parsed = z.array(emrPostSchema).safeParse(posts);
  if (!parsed.success) {
    console.error('El listado del blog del Ente no tiene el formato esperado:', parsed.error);
    throw new HttpError(502, FORMAT_CHANGED_MESSAGE);
  }
  return parsed.data;
}

function getListingPageUrl(page: number): string {
  return page === 1 ? BLOG_URL : `${BLOG_URL}?page=${page}`;
}

function isServiceChange(post: EmrPost): boolean {
  const text = `${post.title} ${post.summary}`;
  return SERVICE_CHANGE_PATTERN.test(text) && TRANSIT_PATTERN.test(text);
}

/**
 * Las notas publicadas desde `since` que hablan de desvíos, cortes, refuerzos o cambios de recorrido,
 * de la más nueva a la más vieja. Recorre el listado hasta pasar esa fecha.
 */
export async function fetchServicePosts(since: Date): Promise<EmrPost[]> {
  const recentPosts: EmrPost[] = [];
  for (let page = 1; page <= MAX_LISTING_PAGES; page++) {
    const posts = parseListingPage(await fetchPage(getListingPageUrl(page)));
    recentPosts.push(...posts.filter((post) => post.publishedAt >= since));
    const reachedOlderPosts = posts.length === 0 || posts.some((post) => post.publishedAt < since);
    if (reachedOlderPosts) break;
  }
  return recentPosts.filter(isServiceChange);
}

/** Los párrafos y los ítems de lista del cuerpo de una nota, ya sin HTML. */
export async function fetchPostParagraphs(url: string): Promise<string[]> {
  const $ = await fetchPage(url);
  // La nota tiene dos bloques .blog-details-text: la bajada y, después, el cuerpo.
  return $('.blog-details-text')
    .last()
    .find('p, li')
    .map((_, element) => cleanText($(element).text()))
    .get()
    .filter((paragraph) => paragraph !== '');
}
