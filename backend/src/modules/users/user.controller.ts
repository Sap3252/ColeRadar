import { paginationQuerySchema, updateUserRoleSchema } from '@coleradar/shared';
import { fromNodeHeaders } from 'better-auth/node';
import type { RequestHandler } from 'express';
import { getSession } from '../../middlewares/requireAuth.js';
import * as userService from './user.service.js';

type UserIdParams = { id: string };

export const listUsers: RequestHandler = async (req, res) => {
  const query = paginationQuerySchema.parse(req.query);
  res.json(await userService.listUsers(query, fromNodeHeaders(req.headers)));
};

export const updateUserRole: RequestHandler<UserIdParams> = async (req, res) => {
  const { role } = updateUserRoleSchema.parse(req.body);
  const change = { userId: req.params.id, role, requesterId: getSession(req).user.id };
  res.json(await userService.updateUserRole(change, fromNodeHeaders(req.headers)));
};
