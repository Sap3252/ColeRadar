import { stopReportInputSchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import { getSession } from '../../middlewares/requireAuth.js';
import * as stopReportService from './stopReport.service.js';

type StopIdParams = { id: string };

export const reportStopPassage: RequestHandler<StopIdParams> = async (req, res) => {
  const { line, passed } = stopReportInputSchema.parse(req.body);
  const vote = { stopId: req.params.id, line, passed, userId: getSession(req).user.id };
  res.status(201).json(await stopReportService.reportStopPassage(vote));
};

export const listPossibleDetours: RequestHandler<StopIdParams> = async (req, res) => {
  res.json(await stopReportService.listPossibleDetours(req.params.id));
};

export const listAllPossibleDetours: RequestHandler = async (_req, res) => {
  res.json(await stopReportService.listAllPossibleDetours());
};
