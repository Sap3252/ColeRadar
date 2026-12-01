import { updateNoticeSuggestionSchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import * as noticeSuggestionService from './noticeSuggestion.service.js';

type SuggestionIdParams = { id: string };

export const listSuggestions: RequestHandler = async (_req, res) => {
  res.json(await noticeSuggestionService.listPendingSuggestions());
};

export const syncSuggestions: RequestHandler = async (_req, res) => {
  res.json(await noticeSuggestionService.syncNoticeSuggestions());
};

export const getSuggestion: RequestHandler<SuggestionIdParams> = async (req, res) => {
  res.json(await noticeSuggestionService.getSuggestion(req.params.id));
};

export const updateSuggestion: RequestHandler<SuggestionIdParams> = async (req, res) => {
  const input = updateNoticeSuggestionSchema.parse(req.body);
  res.json(await noticeSuggestionService.updateSuggestionStatus(req.params.id, input));
};
