import type {
  CreatePlaceInput,
  PaginatedResponse,
  Place,
  UpdatePlaceInput,
} from '@coleradar/shared';
import { isValidObjectId, mongo, type QueryFilter } from 'mongoose';
import { HttpError } from '../../utils/HttpError.js';
import { NAME_COLLATION, PlaceModel, type PlaceDocument } from './place.model.js';
import type { ListPlacesQuery } from './place.schema.js';

const NOT_FOUND_MESSAGE = 'Lugar no encontrado';
const DUPLICATE_NAME_MESSAGE = 'Ya existe un lugar con ese nombre';
const DUPLICATE_KEY_ERROR_CODE = 11000;

// Primero los destacados y, dentro de cada grupo, por nombre.
const LIST_ORDER = { featured: -1, name: 1 } as const;

/** Convierte el documento de Mongo en el formato de la API acordado en shared. */
function toPlace(place: PlaceDocument): Place {
  return {
    id: place.id,
    name: place.name,
    aliases: place.aliases,
    category: place.category,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    imageUrl: place.imageUrl ?? undefined,
    featured: place.featured,
    active: place.active,
    createdAt: place.createdAt.toISOString(),
    updatedAt: place.updatedAt.toISOString(),
  };
}

/** Lo que escribe el usuario se busca tal cual: "(" o "." no tienen que funcionar como regex. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildListFilter({ category, featured, search }: ListPlacesQuery): QueryFilter<PlaceDocument> {
  const filter: QueryFilter<PlaceDocument> = { active: true };
  if (category) filter.category = category;
  if (featured !== undefined) filter.featured = featured;
  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ name: pattern }, { aliases: pattern }];
  }
  return filter;
}

function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY_ERROR_CODE;
}

/** Guarda el lugar; si el índice único rechaza el nombre, responde 409 en lugar de 500. */
async function savePlace(place: PlaceDocument): Promise<PlaceDocument> {
  try {
    return await place.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) throw new HttpError(409, DUPLICATE_NAME_MESSAGE);
    throw error;
  }
}

/** Un lugar dado de baja se trata igual que uno que no existe. */
async function findActivePlace(id: string): Promise<PlaceDocument> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const place = await PlaceModel.findOne({ _id: id, active: true });
  if (!place) throw new HttpError(404, NOT_FOUND_MESSAGE);
  return place;
}

export async function listPlaces(query: ListPlacesQuery): Promise<PaginatedResponse<Place>> {
  const { page, limit } = query;
  const filter = buildListFilter(query);
  const [places, total] = await Promise.all([
    PlaceModel.find(filter)
      .collation(NAME_COLLATION)
      .sort(LIST_ORDER)
      .skip((page - 1) * limit)
      .limit(limit),
    PlaceModel.countDocuments(filter),
  ]);

  return { data: places.map(toPlace), page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function getPlace(id: string): Promise<Place> {
  return toPlace(await findActivePlace(id));
}

export async function createPlace(input: CreatePlaceInput): Promise<Place> {
  return toPlace(await savePlace(new PlaceModel(input)));
}

export async function updatePlace(id: string, changes: UpdatePlaceInput): Promise<Place> {
  const place = await findActivePlace(id);
  place.set(changes);
  return toPlace(await savePlace(place));
}

/** Baja lógica: el lugar deja de verse pero queda en la base. */
export async function deactivatePlace(id: string): Promise<void> {
  const place = await findActivePlace(id);
  place.set({ active: false });
  await place.save();
}

/** Baja física: para lugares cargados por error. También sirve para borrar uno ya dado de baja. */
export async function deletePlace(id: string): Promise<void> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const { deletedCount } = await PlaceModel.deleteOne({ _id: id });
  if (deletedCount === 0) throw new HttpError(404, NOT_FOUND_MESSAGE);
}
