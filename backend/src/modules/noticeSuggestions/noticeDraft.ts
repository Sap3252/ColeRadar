import { NOTICE_DESCRIPTION_MAX_LENGTH, NOTICE_TITLE_MAX_LENGTH, type NoticeType } from '@coleradar/shared';
import type { EmrPost } from './emrBlog.js';
import { findMentionedLines } from './lineMentions.js';

const ELLIPSIS = '…';

export interface NoticeDraft {
  title: string;
  type: NoticeType;
  description: string;
  affectedLines: string[];
}

function truncate(text: string, maxLength: number): string {
  return text.length <= maxLength ? text : `${text.slice(0, maxLength - ELLIPSIS.length).trimEnd()}${ELLIPSIS}`;
}

/**
 * "Refuerzo de líneas por la Noche de Peatonales" es un refuerzo y "Corte vial en Av. San Martín", un
 * corte. Si nombra desvíos, gana el desvío, que es lo que más cambia el viaje. null si no nombra ninguno.
 */
function findNoticeType(text: string): NoticeType | null {
  const normalizedText = text.toLowerCase();
  if (normalizedText.includes('desv')) return 'desvio';
  if (normalizedText.includes('refuerz')) return 'refuerzo';
  if (normalizedText.includes('corte')) return 'corte';
  return null;
}

/** Primero mira el título; si no dice nada, la bajada. Los cambios de recorrido quedan como desvío. */
function guessNoticeType(post: EmrPost): NoticeType {
  return findNoticeType(post.title) ?? findNoticeType(post.summary) ?? 'desvio';
}

/**
 * Descripción del aviso: la bajada de la nota y los párrafos que nombran líneas (los que dicen por
 * dónde va cada una), siempre con el enlace a la nota al final, aunque haya que recortar el texto.
 */
function buildDescription(post: EmrPost, paragraphs: string[]): string {
  const source = `Fuente: ${post.sourceUrl}`;
  const lineParagraphs = paragraphs.filter((paragraph) => /l[ií]neas?\b/i.test(paragraph));
  const body = [post.summary, ...lineParagraphs].filter(Boolean).join('\n\n');
  const separator = '\n\n';
  return `${truncate(body, NOTICE_DESCRIPTION_MAX_LENGTH - separator.length - source.length)}${separator}${source}`;
}

/** Borrador de aviso a partir de una nota del Ente. lineNames: los nombres de línea de la API municipal. */
export function buildNoticeDraft(post: EmrPost, paragraphs: string[], lineNames: string[]): NoticeDraft {
  return {
    title: truncate(post.title, NOTICE_TITLE_MAX_LENGTH),
    type: guessNoticeType(post),
    description: buildDescription(post, paragraphs),
    affectedLines: findMentionedLines([post.title, post.summary, ...paragraphs].join('\n'), lineNames),
  };
}
