import type {
  NoticeSuggestion,
  SyncNoticeSuggestionsResult,
  UpdateNoticeSuggestionInput,
} from '@coleradar/shared';
import { isValidObjectId } from 'mongoose';
import { HttpError } from '../../utils/HttpError.js';
import { listLines } from '../transit/transit.service.js';
import { fetchDetourPosts, fetchPostParagraphs } from './emrBlog.js';
import { buildNoticeDraft } from './noticeDraft.js';
import { NoticeSuggestionModel, type NoticeSuggestionDocument } from './noticeSuggestion.model.js';

/** Las notas más viejas que esto ya no se sugieren: lo más probable es que el desvío haya terminado. */
const MAX_POST_AGE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const NOT_FOUND_MESSAGE = 'Sugerencia no encontrada';

function toNoticeSuggestion(suggestion: NoticeSuggestionDocument): NoticeSuggestion {
  return {
    id: suggestion.id,
    sourceUrl: suggestion.sourceUrl,
    title: suggestion.title,
    summary: suggestion.summary,
    publishedAt: suggestion.publishedAt.toISOString(),
    type: suggestion.type,
    description: suggestion.description,
    affectedLines: suggestion.affectedLines,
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
 * Lee las notas de desvíos del Ente de los últimos 30 días y guarda como sugerencia cada una que todavía
 * no se haya visto. Solo se baja el cuerpo de las notas nuevas.
 */
export async function syncNoticeSuggestions(): Promise<SyncNoticeSuggestionsResult> {
  const oldestAllowed = new Date(Date.now() - MAX_POST_AGE_DAYS * DAY_MS);
  const recentPosts = (await fetchDetourPosts()).filter((post) => post.publishedAt >= oldestAllowed);

  const known = await NoticeSuggestionModel.find(
    { sourceUrl: { $in: recentPosts.map((post) => post.sourceUrl) } },
    { sourceUrl: 1 },
  );
  const knownUrls = new Set(known.map((suggestion) => suggestion.sourceUrl));
  const newPosts = recentPosts.filter((post) => !knownUrls.has(post.sourceUrl));
  if (newPosts.length === 0) return { added: 0 };

  const lineNames = (await listLines()).map((line) => line.name);
  let added = 0;
  // De a una: son pocas notas y así no se le hacen muchos pedidos juntos al sitio del Ente.
  for (const post of newPosts) {
    const paragraphs = await fetchPostParagraphs(post.sourceUrl);
    const draft = buildNoticeDraft(post, paragraphs, lineNames);
    // upsert con $setOnInsert: si dos búsquedas corren a la vez, la nota se guarda una sola vez.
    const { upsertedCount } = await NoticeSuggestionModel.updateOne(
      { sourceUrl: post.sourceUrl },
      { $setOnInsert: { ...draft, sourceUrl: post.sourceUrl, summary: post.summary, publishedAt: post.publishedAt } },
      { upsert: true },
    );
    added += upsertedCount;
  }
  return { added };
}

/** Las sugerencias que el admin todavía no revisó, de la nota más nueva a la más vieja. */
export async function listPendingSuggestions(): Promise<NoticeSuggestion[]> {
  const suggestions = await NoticeSuggestionModel.find({ status: 'pending' }).sort({ publishedAt: -1 });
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
