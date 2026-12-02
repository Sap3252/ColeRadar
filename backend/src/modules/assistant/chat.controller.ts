import { chatRequestSchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import { getSession } from '../../middlewares/requireAuth.js';
import * as chatService from './chat.service.js';

export const chat: RequestHandler = async (req, res) => {
  const input = chatRequestSchema.parse(req.body);
  res.json(await chatService.chat(input, getSession(req).user.id));
};
