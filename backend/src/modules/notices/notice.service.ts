import {
  createNoticeSchema,
  type CreateNoticeInput,
  type Notice,
  type NoticeLocation,
  type PaginatedResponse,
  type UpdateNoticeInput,
} from '@coleradar/shared';
import { isValidObjectId, type QueryFilter } from 'mongoose';
import { HttpError } from '../../utils/HttpError.js';
import { NoticeModel, type NoticeDocument } from './notice.model.js';
import type { ListNoticesQuery } from './notice.schema.js';

const NOT_FOUND_MESSAGE = 'Aviso no encontrado';

// Primero los más importantes (prioridad 5) y, entre iguales, los que empiezan más tarde.
const LIST_ORDER = { priority: -1, startsAt: -1 } as const;

/** El subdocumento de Mongo trae más cosas que los tres campos: se copian solo esos. */
function toNoticeLocation(location: NoticeDocument['location']): NoticeLocation | undefined {
  if (!location) return undefined;
  const { address, lat, lng } = location;
  return { address, lat, lng };
}

/** Convierte el documento de Mongo en el formato de la API acordado en shared. */
function toNotice(notice: NoticeDocument): Notice {
  return {
    id: notice.id,
    title: notice.title,
    description: notice.description,
    type: notice.type,
    affectedLines: notice.affectedLines,
    startsAt: notice.startsAt.toISOString(),
    endsAt: notice.endsAt?.toISOString(),
    priority: notice.priority,
    location: toNoticeLocation(notice.location),
    active: notice.active,
    createdBy: notice.createdBy.toString(),
    createdAt: notice.createdAt.toISOString(),
    updatedAt: notice.updatedAt.toISOString(),
    deletedAt: notice.deletedAt?.toISOString(),
  };
}

function buildListFilter({ line, current }: ListNoticesQuery): QueryFilter<NoticeDocument> {
  const filter: QueryFilter<NoticeDocument> = { active: true };
  if (line) filter.affectedLines = line;
  if (current) {
    const now = new Date();
    filter.startsAt = { $lte: now };
    // endsAt: null también encuentra los avisos que no tienen fecha de fin.
    filter.$or = [{ endsAt: null }, { endsAt: { $gt: now } }];
  }
  return filter;
}

/** Un aviso dado de baja se trata igual que uno que no existe. */
async function findActiveNotice(id: string): Promise<NoticeDocument> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const notice = await NoticeModel.findOne({ _id: id, active: true });
  if (!notice) throw new HttpError(404, NOT_FOUND_MESSAGE);
  return notice;
}

export async function listNotices(query: ListNoticesQuery): Promise<PaginatedResponse<Notice>> {
  const { page, limit } = query;
  const filter = buildListFilter(query);
  const [notices, total] = await Promise.all([
    NoticeModel.find(filter)
      .sort(LIST_ORDER)
      .skip((page - 1) * limit)
      .limit(limit),
    NoticeModel.countDocuments(filter),
  ]);

  return { data: notices.map(toNotice), page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function getNotice(id: string): Promise<Notice> {
  return toNotice(await findActiveNotice(id));
}

export async function createNotice(input: CreateNoticeInput, adminId: string): Promise<Notice> {
  const notice = await NoticeModel.create({ ...input, createdBy: adminId });
  return toNotice(notice);
}

export async function updateNotice(id: string, changes: UpdateNoticeInput): Promise<Notice> {
  const notice = await findActiveNotice(id);
  const { title, description, type, affectedLines, startsAt, endsAt, priority } = notice;
  const location = toNoticeLocation(notice.location);

  // Se valida el aviso completo tal como quedaría: así un PATCH que solo cambia endsAt
  // también se compara contra el startsAt guardado.
  const updated = createNoticeSchema.parse({
    ...{ title, description, type, affectedLines, startsAt, endsAt, priority, location },
    ...changes,
  });

  notice.set(updated);
  await notice.save();
  return toNotice(notice);
}

/** Baja lógica: el aviso deja de verse pero queda en la base. */
export async function deactivateNotice(id: string): Promise<void> {
  const notice = await findActiveNotice(id);
  notice.set({ active: false, deletedAt: new Date() });
  await notice.save();
}

/** Baja física: para avisos cargados por error. También sirve para borrar uno ya dado de baja. */
export async function deleteNotice(id: string): Promise<void> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const { deletedCount } = await NoticeModel.deleteOne({ _id: id });
  if (deletedCount === 0) throw new HttpError(404, NOT_FOUND_MESSAGE);
}
