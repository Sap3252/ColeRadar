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

/** "Corte vial en Av. San Martín" es un corte; todo lo demás que publica el Ente bajo "Desvíos", un desvío. */
function guessNoticeType(title: string): NoticeType {
  const normalizedTitle = title.toLowerCase();
  return normalizedTitle.includes('corte') && !normalizedTitle.includes('desv') ? 'corte' : 'desvio';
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
    type: guessNoticeType(post.title),
    description: buildDescription(post, paragraphs),
    affectedLines: findMentionedLines([post.title, post.summary, ...paragraphs].join('\n'), lineNames),
  };
}
