import mammoth from 'mammoth';
import { createHash } from 'node:crypto';
import { HttpError } from '../../utils/HttpError.js';
import { EmrUnavailableError, fetchEmrPage, FORMAT_CHANGED_MESSAGE, REQUEST_TIMEOUT_MS } from './emrSite.js';

// El Ente publica los desvíos vigentes en un documento de Word en Google Drive, enlazado como
// "Desvíos de transporte urbano" en esta página. El enlace se busca cada vez: si suben otro archivo en
// lugar de editar el mismo, cambia. Cada desvío empieza con una línea "Fecha: …".
const INFO_PAGE_URL = 'https://emr.gov.ar/transporte-publico/informacion-general';
// emr.gov.ar no les responde a los servidores en la nube, pero Google Drive sí. Si la página no responde,
// se usa este enlace, el último conocido (1/12/2026). Si el Ente sube otro archivo, hay que actualizarlo
// acá; npm run sync:detours, que corre desde una PC en Argentina, siempre toma el de la página.
const LAST_KNOWN_FILE_ID = '17bmK3NTG9l8c7TqPmn5pf93H6XBULATW';
const DRIVE_FILE_ID_PATTERN = /drive\.google\.com\/file\/d\/([\w-]+)/;
const BLOCK_START_PATTERN = /^fecha\s*:/i;
// Pie del documento, que no es parte de ningún desvío.
const FOOTER_PATTERN = /^se puede consultar/i;

const DOWNLOAD_FAILED_MESSAGE = 'No pudimos bajar el documento de desvíos del Ente. Probá de nuevo en unos minutos.';

export interface DetourBlock {
  /** Huella del texto: los desvíos no tienen id, así se sabe cuáles ya se leyeron. */
  key: string;
  text: string;
}

export interface DetoursDocument {
  /** Dónde ver el documento (la vista de Drive). */
  url: string;
  /** Última modificación: de acá sale el año de las fechas, que el documento no escribe. */
  updatedAt: Date;
  blocks: DetourBlock[];
}

async function findLinkedFileId(): Promise<string> {
  const $ = await fetchEmrPage(INFO_PAGE_URL);
  const fileId = $('a')
    .filter((_, link) => /desv/i.test($(link).text()))
    .map((_, link) => DRIVE_FILE_ID_PATTERN.exec($(link).attr('href') ?? '')?.[1])
    .get()
    .find(Boolean);
  if (!fileId) {
    console.error('No se encontró el enlace al documento de desvíos en', INFO_PAGE_URL);
    throw new HttpError(502, FORMAT_CHANGED_MESSAGE);
  }
  return fileId;
}

/** El archivo enlazado hoy en la página del Ente o, si la página no responde, el último conocido. */
async function findDocumentFileId(): Promise<string> {
  try {
    return await findLinkedFileId();
  } catch (error) {
    if (!(error instanceof EmrUnavailableError)) throw error;
    console.warn('Se usa el último enlace conocido del documento de desvíos.');
    return LAST_KNOWN_FILE_ID;
  }
}

async function downloadDocument(fileId: string): Promise<{ content: Buffer; updatedAt: Date }> {
  try {
    const response = await fetch(`https://drive.google.com/uc?export=download&id=${fileId}`, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    // Si el archivo deja de ser público, Drive responde con una página de inicio de sesión.
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error(`Drive respondió ${response.status} (${response.headers.get('content-type')})`);
    }
    const lastModified = response.headers.get('last-modified');
    return {
      content: Buffer.from(await response.arrayBuffer()),
      updatedAt: lastModified ? new Date(lastModified) : new Date(),
    };
  } catch (error) {
    console.error('No se pudo bajar el documento de desvíos:', error);
    throw new HttpError(503, DOWNLOAD_FAILED_MESSAGE);
  }
}

function fingerprint(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

/** Corta el texto del documento en un bloque por desvío, cada uno desde su línea "Fecha: …". */
export function splitIntoBlocks(documentText: string): string[] {
  const blocks: string[][] = [];
  const lines = documentText.split('\n').map((line) => line.trim());
  for (const line of lines) {
    if (line === '' || FOOTER_PATTERN.test(line)) continue;
    if (BLOCK_START_PATTERN.test(line)) blocks.push([]);
    // Lo que haya antes del primer "Fecha:" (un título) no es un desvío.
    blocks.at(-1)?.push(line);
  }
  return blocks.map((block) => block.join('\n'));
}

/** Baja el documento de desvíos del Ente y lo devuelve cortado en desvíos. */
export async function fetchDetoursDocument(): Promise<DetoursDocument> {
  const fileId = await findDocumentFileId();
  const { content, updatedAt } = await downloadDocument(fileId);
  const { value: text } = await mammoth.extractRawText({ buffer: content });
  const blocks = splitIntoBlocks(text).map((block) => ({ key: `desvios:${fingerprint(block)}`, text: block }));
  if (blocks.length === 0) throw new HttpError(502, FORMAT_CHANGED_MESSAGE);
  return { url: `https://drive.google.com/file/d/${fileId}/view`, updatedAt, blocks };
}
