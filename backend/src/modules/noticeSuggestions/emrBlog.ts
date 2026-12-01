import type { CheerioAPI } from 'cheerio';
import { z } from 'zod';
import { HttpError } from '../../utils/HttpError.js';
import { ROSARIO_UTC_OFFSET_HOURS } from './noticeDates.js';
import { cleanText, fetchEmrPage, FORMAT_CHANGED_MESSAGE } from './emrSite.js';

// El blog del Ente publica los refuerzos por eventos y los cambios de recorrido, que no están en el
// documento de desvíos (ver detoursDocument.ts).
const BLOG_URL = 'https://emr.gov.ar/blog';
// Cada página del listado trae unas 35 notas (varios meses): con 3 alcanza y sobra para el último mes.
const MAX_LISTING_PAGES = 3;
// No se usa la etiqueta "Desvíos" porque el Ente no la pone siempre. Se miran todas las notas y se quedan
// las que hablan de cambios en el servicio y nombran el transporte (si no, entran notas como "una
// bicicleteada con un recorrido por el parque").
const SERVICE_CHANGE_PATTERN = /desv[ií]o|corte|refuerz|recorrido|parada/i;
const TRANSIT_PATTERN = /colectivo|transporte|l[ií]neas?\b/i;
// El sitio muestra las fechas con el mes abreviado en inglés: "07 May 2026".
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const emrPostSchema = z.object({
  sourceUrl: z.url(),
  title: z.string().min(1),
  summary: z.string(),
  publishedAt: z.date(),
});

export type EmrPost = z.infer<typeof emrPostSchema>;

/** "07 May 2026" → 7 de mayo de 2026 a las 0 h de Rosario. null si no tiene ese formato. */
function parseEmrDate(text: string): Date | null {
  const match = /(\d{1,2})\s+([a-z]{3})[a-z]*\s+(\d{4})/i.exec(text);
  if (!match) return null;
  const [, day, monthName, year] = match;
  const month = MONTHS.indexOf(monthName.toLowerCase());
  if (month === -1) return null;
  return new Date(Date.UTC(Number(year), month, Number(day), ROSARIO_UTC_OFFSET_HOURS));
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
    const posts = parseListingPage(await fetchEmrPage(getListingPageUrl(page)));
    recentPosts.push(...posts.filter((post) => post.publishedAt >= since));
    const reachedOlderPosts = posts.length === 0 || posts.some((post) => post.publishedAt < since);
    if (reachedOlderPosts) break;
  }
  return recentPosts.filter(isServiceChange);
}

/** Título, bajada y cuerpo de una nota, como texto para el LLM. */
export async function fetchPostText(post: EmrPost): Promise<string> {
  const $ = await fetchEmrPage(post.sourceUrl);
  // La nota tiene dos bloques .blog-details-text: la bajada y, después, el cuerpo.
  const paragraphs = $('.blog-details-text')
    .last()
    .find('p, li')
    .map((_, element) => cleanText($(element).text()))
    .get()
    .filter((paragraph) => paragraph !== '');
  return [post.title, post.summary, ...paragraphs].join('\n');
}
