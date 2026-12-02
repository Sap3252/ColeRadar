import { adminSessionsQuerySchema } from '@coleradar/shared';
import { fromNodeHeaders } from 'better-auth/node';
import type { RequestHandler } from 'express';
import { getSession } from '../../middlewares/requireAuth.js';
import * as sessionService from './session.service.js';

type SessionIdParams = { id: string };

export const listSessions: RequestHandler = async (req, res) => {
  const query = adminSessionsQuerySchema.parse(req.query);
  res.json(await sessionService.listSessions(query, getSession(req).session.id));
};

export const revokeSession: RequestHandler<SessionIdParams> = async (req, res) => {
  const revocation = { sessionId: req.params.id, currentSessionId: getSession(req).session.id };
  await sessionService.revokeSession(revocation, fromNodeHeaders(req.headers));
  res.status(204).end();
};
