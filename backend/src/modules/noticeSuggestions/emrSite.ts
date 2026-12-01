import { load, type CheerioAPI } from 'cheerio';
import { get } from 'node:https';
import { rootCertificates } from 'node:tls';
import { HttpError } from '../../utils/HttpError.js';
import { SECTIGO_DV_R36_CERTIFICATE } from './emrCertificate.js';

// Lectura del sitio del Ente de la Movilidad (emr.gov.ar). No tiene API ni RSS, así que se lee el HTML:
// si cambian el diseño del sitio, hay que ajustar los selectores de emrBlog.ts y detoursDocument.ts.
export const REQUEST_TIMEOUT_MS = 10_000;
// emr.gov.ar no manda el certificado intermedio de su cadena: los navegadores lo completan solos, Node
// no, y rechaza la conexión. Se suma ese intermedio a las raíces de confianza: la verificación sigue
// activa, solo se le da la pieza que falta.
const TRUSTED_CERTIFICATES = [...rootCertificates, SECTIGO_DV_R36_CERTIFICATE];

const UNAVAILABLE_MESSAGE = 'El sitio del Ente de la Movilidad no responde. Probá de nuevo en unos minutos.';
/**
 * emr.gov.ar no respondió. Desde los servidores en la nube (Render) pasa siempre: el sitio les corta la
 * conexión ("socket hang up"), igual que la API municipal. Quien lo use decide si puede seguir sin él.
 */
export class EmrUnavailableError extends HttpError {
  constructor() {
    super(503, UNAVAILABLE_MESSAGE);
  }
}

export const FORMAT_CHANGED_MESSAGE =
  'No pudimos leer el sitio del Ente de la Movilidad: puede que haya cambiado su formato.';

/** Une los espacios repetidos (incluidos los &nbsp;) y los saltos de línea que deja el HTML. */
export function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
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

export async function fetchEmrPage(url: string): Promise<CheerioAPI> {
  try {
    return load(await getHtml(url));
  } catch (error) {
    console.error('Falló el sitio del Ente de la Movilidad:', error);
    throw new EmrUnavailableError();
  }
}
