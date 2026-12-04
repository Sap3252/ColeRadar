import { createNoticeSchema, paginationQuerySchema, updateNoticeSchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import { getSession } from '../../middlewares/requireAuth.js';
import { deleteNoticeQuerySchema, listNoticesQuerySchema } from './notice.schema.js';
import * as noticeService from './notice.service.js';

type NoticeIdParams = { id: string };

export const listNotices: RequestHandler = async (req, res) => {
  const query = listNoticesQuerySchema.parse(req.query);
  res.json(await noticeService.listNotices(query));
};

export const listDeactivatedNotices: RequestHandler = async (req, res) => {
  const query = paginationQuerySchema.parse(req.query);
  res.json(await noticeService.listDeactivatedNotices(query));
};

export const getNotice: RequestHandler<NoticeIdParams> = async (req, res) => {
  res.json(await noticeService.getNotice(req.params.id));
};

export const createNotice: RequestHandler = async (req, res) => {
  const input = createNoticeSchema.parse(req.body);
  const notice = await noticeService.createNotice(input, getSession(req).user.id);
  res.status(201).json(notice);
};

export const updateNotice: RequestHandler<NoticeIdParams> = async (req, res) => {
  const changes = updateNoticeSchema.parse(req.body);
  res.json(await noticeService.updateNotice(req.params.id, changes));
};

export const restoreNotice: RequestHandler<NoticeIdParams> = async (req, res) => {
  res.json(await noticeService.restoreNotice(req.params.id));
};

export const deleteNotice: RequestHandler<NoticeIdParams> = async (req, res) => {
  const { hard } = deleteNoticeQuerySchema.parse(req.query);
  if (hard) await noticeService.deleteNotice(req.params.id);
  else await noticeService.deactivateNotice(req.params.id);
  res.status(204).end();
};
