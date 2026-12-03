import type {
  NoticeSuggestion,
  NoticeSuggestionSource,
  SyncNoticeSuggestionsResult,
  UpdateNoticeSuggestionInput,
} from '@coleradar/shared';
import { isValidObjectId } from 'mongoose';
import { HttpError } from '../../utils/HttpError.js';
import { listLines } from '../transit/transit.service.js';
import { fetchDetoursDocument } from './detoursDocument.js';
import { fetchPostText, fetchServicePosts } from './emrBlog.js';
import { EmrUnavailableError } from './emrSite.js';
import { DAY_MS, findLatestMonthEnd } from './noticeDates.js';
import { draftNotice, type NoticeDraft } from './noticeDraft.js';
import { NoticeSuggestionModel, type NoticeSuggestionDocument } from './noticeSuggestion.model.js';

/** Las notas del blog más viejas que esto ya no se sugieren: lo más probable es que hayan terminado. */
const BLOG_MAX_POST_AGE_DAYS = 30;
/** Un desvío sin fecha de fin ("hasta finalización") se da por terminado a los 60 días de empezar. */
const OPEN_DETOUR_MAX_AGE_DAYS = 60;

const NOT_FOUND_MESSAGE = 'Sugerencia no encontrada';

/** Un desvío o una nota del Ente para convertir en borrador. El texto se baja solo si es nuevo. */
interface SourceEntry {
  source: NoticeSuggestionSource;
  sourceKey: string;
  sourceUrl: string;
  referenceDate: Date;
  loadText: () => Promise<string>;
}

function toNoticeSuggestion(suggestion: NoticeSuggestionDocument): NoticeSuggestion {
  return {
    id: suggestion.id,
    source: suggestion.source,
    sourceUrl: suggestion.sourceUrl,
    title: suggestion.title,
    type: suggestion.type,
    description: suggestion.description,
    affectedLines: suggestion.affectedLines,
    startsAt: suggestion.startsAt.toISOString(),
    endsAt: suggestion.endsAt?.toISOString() ?? null,
    priority: suggestion.priority,
    place: suggestion.place ?? null,
    status: suggestion.status,
  };
}

async function findSuggestion(id: string): Promise<NoticeSuggestionDocument> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const suggestion = await NoticeSuggestionModel.findById(id);
  if (!suggestion) throw new HttpError(404, NOT_FOUND_MESSAGE);
  return suggestion;
}

/**
 * Los desvíos del documento del Ente que pueden seguir vigentes. Los que solo nombran meses de hace más
 * de 60 días se saltean sin consultar al LLM: el documento junta desvíos de todo el año.
 */
async function listDetourEntries(now: Date): Promise<SourceEntry[]> {
  const document = await fetchDetoursDocument();
  const oldestRelevant = new Date(now.getTime() - OPEN_DETOUR_MAX_AGE_DAYS * DAY_MS);
  return document.blocks
    .filter((block) => {
      const dateLine = block.text.split('\n')[0];
      const latestMonthEnd = findLatestMonthEnd(dateLine, document.updatedAt);
      return latestMonthEnd === null || latestMonthEnd >= oldestRelevant;
    })
    .map((block) => ({
      source: 'emr-desvios',
      sourceKey: block.key,
      sourceUrl: document.url,
      referenceDate: document.updatedAt,
      loadText: async () => block.text,
    }));
}

/** Las notas del blog del Ente del último mes, o ninguna si emr.gov.ar no responde. */
async function listBlogEntries(now: Date): Promise<SourceEntry[]> {
  try {
    return await listRecentBlogEntries(now);
  } catch (error) {
    // El blog es la fuente secundaria: sin él igual se traen los desvíos del documento. Desde Render
    // pasa siempre (emr.gov.ar no responde); las notas se traen con npm run sync:detours desde una PC.
    if (!(error instanceof EmrUnavailableError)) throw error;
    console.warn('Se sigue sin las notas del blog del Ente.');
    return [];
  }
}

/** Las notas del blog del último mes sobre desvíos, cortes, refuerzos o cambios de recorrido. */
async function listRecentBlogEntries(now: Date): Promise<SourceEntry[]> {
  const posts = await fetchServicePosts(new Date(now.getTime() - BLOG_MAX_POST_AGE_DAYS * DAY_MS));
  return posts.map((post) => ({
    source: 'emr-blog',
    sourceKey: post.sourceUrl,
    sourceUrl: post.sourceUrl,
    referenceDate: post.publishedAt,
    loadText: () => fetchPostText(post),
  }));
}

function hasFinished({ startsAt, endsAt }: NoticeDraft, now: Date): boolean {
  if (endsAt) return endsAt < now;
  return startsAt.getTime() < now.getTime() - OPEN_DETOUR_MAX_AGE_DAYS * DAY_MS;
}

/**
 * Arma el borrador de un desvío y lo guarda. Los que ya terminaron se guardan como vencidos, para no
 * volver a consultar al LLM por ellos. Devuelve 1 si quedó una sugerencia nueva para revisar.
 */
async function saveSuggestion(entry: SourceEntry, lineNames: string[], now: Date): Promise<number> {
  const { source, sourceKey, sourceUrl, referenceDate } = entry;
  const draft = await draftNotice({ text: await entry.loadText(), sourceUrl, referenceDate }, lineNames);
  const status = hasFinished(draft, now) ? 'expired' : 'pending';
  // upsert con $setOnInsert: si dos búsquedas corren a la vez, el desvío se guarda una sola vez.
  const { upsertedCount } = await NoticeSuggestionModel.updateOne(
    { sourceKey },
    { $setOnInsert: { ...draft, source, sourceKey, sourceUrl, status } },
    { upsert: true },
  );
  return status === 'pending' ? upsertedCount : 0;
}

/**
 * Lee el documento de desvíos y el blog del Ente, y guarda como sugerencia cada desvío que todavía no
 * se haya visto, con el borrador que arma el LLM. Si falla un desvío, sigue con los demás: se reintenta
 * en la próxima búsqueda.
 */
export async function syncNoticeSuggestions(): Promise<SyncNoticeSuggestionsResult> {
  const now = new Date();
  const entries = [...(await listDetourEntries(now)), ...(await listBlogEntries(now))];

  const known = await NoticeSuggestionModel.find(
    { sourceKey: { $in: entries.map((entry) => entry.sourceKey) } },
    { sourceKey: 1 },
  );
  const knownKeys = new Set(known.map((suggestion) => suggestion.sourceKey));
  const newEntries = entries.filter((entry) => !knownKeys.has(entry.sourceKey));
  if (newEntries.length === 0) return { added: 0, failed: 0 };

  const lineNames = (await listLines()).map((line) => line.name);
  let added = 0;
  let failed = 0;
  // De a uno: son pocos desvíos y así no se le hacen muchos pedidos juntos al Ente ni al LLM.
  for (const entry of newEntries) {
    try {
      added += await saveSuggestion(entry, lineNames, now);
    } catch (error) {
      // Falta la clave del LLM o el sitio no responde: no tiene sentido seguir con los demás.
      if (error instanceof HttpError) throw error;
      console.error(`No se pudo armar el borrador de ${entry.sourceKey}:`, error);
      failed += 1;
    }
  }
  return { added, failed };
}

/** Las sugerencias que el admin todavía no revisó, del desvío más nuevo al más viejo. */
export async function listPendingSuggestions(): Promise<NoticeSuggestion[]> {
  const suggestions = await NoticeSuggestionModel.find({ status: 'pending' }).sort({ startsAt: -1 });
  return suggestions.map(toNoticeSuggestion);
}

export async function getSuggestion(id: string): Promise<NoticeSuggestion> {
  return toNoticeSuggestion(await findSuggestion(id));
}

export async function updateSuggestionStatus(
  id: string,
  { status }: UpdateNoticeSuggestionInput,
): Promise<NoticeSuggestion> {
  const suggestion = await findSuggestion(id);
  suggestion.set({ status });
  await suggestion.save();
  return toNoticeSuggestion(suggestion);
}
