import type {
  CreatePlaceInput,
  PaginatedResponse,
  PaginationQuery,
  Place,
  UpdatePlaceInput,
} from '@coleradar/shared';
import { isValidObjectId, mongo, type QueryFilter, type SortOrder } from 'mongoose';
import { HttpError } from '../../utils/HttpError.js';
import { deleteImage } from '../uploads/upload.service.js';
import { NAME_COLLATION, PlaceModel, type PlaceDocument } from './place.model.js';
import type { ListPlacesQuery } from './place.schema.js';

const NOT_FOUND_MESSAGE = 'Lugar no encontrado';
const DUPLICATE_NAME_MESSAGE = 'Ya existe un lugar con ese nombre';
// El índice único solo cuenta los activos: mientras estuvo de baja, otro pudo ocupar el nombre.
const RESTORE_DUPLICATE_NAME_MESSAGE =
  'Ya hay un lugar activo con ese nombre. Para recuperar este, primero cambiale el nombre al otro';
const DUPLICATE_KEY_ERROR_CODE = 11000;

// Primero los destacados y, dentro de cada grupo, por nombre.
const LIST_ORDER = { featured: -1, name: 1 } as const;
// Los dados de baja hace menos tiempo, primero: la baja actualiza updatedAt.
const DEACTIVATED_ORDER = { updatedAt: -1 } as const;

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

// Cada letra busca también sus versiones con tilde, diéresis o virgulilla, en minúscula y mayúscula.
const ACCENT_VARIANTS: Record<string, string> = {
  a: 'aáàâäAÁÀÂÄ',
  e: 'eéèêëEÉÈÊË',
  i: 'iíìîïIÍÌÎÏ',
  o: 'oóòôöOÓÒÔÖ',
  u: 'uúùûüUÚÙÛÜ',
  n: 'nñNÑ',
};

/** Lo que escribe el usuario se busca tal cual: "(" o "." no tienen que funcionar como regex. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Quita tildes, diéresis y la virgulilla de la ñ: "Álvarez" → "Alvarez", "Ñandú" → "Nandu". */
function removeAccents(text: string): string {
  // NFD separa cada letra de su marca ("á" → "a" + "´"); después se borran las marcas.
  return text.normalize('NFD').replace(/\p{M}/gu, '');
}

/**
 * Patrón que no distingue mayúsculas ni tildes: "alvarez" encuentra "Álvarez" y "río" encuentra "Rio".
 * Mongo no tiene búsquedas por regex que ignoren tildes, así que se arma con una clase por letra.
 */
function toAccentInsensitivePattern(text: string): RegExp {
  const pattern = [...removeAccents(text)]
    .map((char) => {
      const variants = ACCENT_VARIANTS[char.toLowerCase()];
      return variants ? `[${variants}]` : escapeRegExp(char);
    })
    .join('');
  return new RegExp(pattern, 'i');
}

function buildListFilter({ category, featured, search }: ListPlacesQuery): QueryFilter<PlaceDocument> {
  const filter: QueryFilter<PlaceDocument> = { active: true };
  if (category) filter.category = category;
  if (featured !== undefined) filter.featured = featured;
  if (search) {
    const pattern = toAccentInsensitivePattern(search);
    filter.$or = [{ name: pattern }, { aliases: pattern }];
  }
  return filter;
}

function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY_ERROR_CODE;
}

/** Guarda el lugar; si el índice único rechaza el nombre, responde 409 en lugar de 500. */
async function savePlace(place: PlaceDocument, duplicateNameMessage = DUPLICATE_NAME_MESSAGE): Promise<PlaceDocument> {
  try {
    return await place.save();
  } catch (error) {
    if (isDuplicateKeyError(error)) throw new HttpError(409, duplicateNameMessage);
    throw error;
  }
}

/** Busca el lugar solo entre los activos o solo entre los dados de baja; si no está ahí, es un 404. */
async function findPlaceByStatus(id: string, active: boolean): Promise<PlaceDocument> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const place = await PlaceModel.findOne({ _id: id, active });
  if (!place) throw new HttpError(404, NOT_FOUND_MESSAGE);
  return place;
}

/** Salvo para recuperarlo o borrarlo, un lugar dado de baja se trata igual que uno que no existe. */
const findActivePlace = (id: string) => findPlaceByStatus(id, true);

async function findPlacesPage(
  filter: QueryFilter<PlaceDocument>,
  order: Record<string, SortOrder>,
  { page, limit }: PaginationQuery,
): Promise<PaginatedResponse<Place>> {
  const [places, total] = await Promise.all([
    PlaceModel.find(filter)
      .collation(NAME_COLLATION)
      .sort(order)
      .skip((page - 1) * limit)
      .limit(limit),
    PlaceModel.countDocuments(filter),
  ]);

  return { data: places.map(toPlace), page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function listPlaces(query: ListPlacesQuery): Promise<PaginatedResponse<Place>> {
  return findPlacesPage(buildListFilter(query), LIST_ORDER, query);
}

export async function listDeactivatedPlaces(query: PaginationQuery): Promise<PaginatedResponse<Place>> {
  return findPlacesPage({ active: false }, DEACTIVATED_ORDER, query);
}

export async function getPlace(id: string): Promise<Place> {
  return toPlace(await findActivePlace(id));
}

/**
 * Borra de R2 una imagen que ya no usa ningún lugar. Los dados de baja cuentan, porque la conservan por si
 * se recuperan. Si falla, la imagen queda suelta en el bucket sin verse en ningún lado: no vale la pena
 * que falle el pedido por eso.
 */
async function deleteImageIfUnused(url: string | null | undefined): Promise<void> {
  if (!url) return;
  try {
    if (await PlaceModel.exists({ imageUrl: url })) return;
    await deleteImage(url);
  } catch (error) {
    console.error('No se pudo borrar la imagen de R2:', error);
  }
}

/**
 * El formulario sube la imagen antes de guardar el lugar. Si después no se puede guardar (por ejemplo, por
 * un nombre repetido), la imagen recién subida se borra para que no quede suelta en el bucket.
 */
async function deleteImageIfSaveFails<T>(imageUrl: string | null | undefined, save: () => Promise<T>): Promise<T> {
  try {
    return await save();
  } catch (error) {
    await deleteImageIfUnused(imageUrl);
    throw error;
  }
}

export async function createPlace(input: CreatePlaceInput): Promise<Place> {
  return deleteImageIfSaveFails(input.imageUrl, async () => toPlace(await savePlace(new PlaceModel(input))));
}

export async function updatePlace(id: string, { imageUrl, ...changes }: UpdatePlaceInput): Promise<Place> {
  return deleteImageIfSaveFails(imageUrl, async () => {
    const place = await findActivePlace(id);
    const previousImageUrl = place.imageUrl;
    place.set(changes);
    // null quita la imagen; sin el campo, queda la que estaba.
    if (imageUrl !== undefined) place.set('imageUrl', imageUrl ?? undefined);

    const saved = await savePlace(place);
    if (saved.imageUrl !== previousImageUrl) await deleteImageIfUnused(previousImageUrl);
    return toPlace(saved);
  });
}

/** Baja lógica: el lugar deja de verse pero queda en la base, con su imagen, por si se recupera. */
export async function deactivatePlace(id: string): Promise<void> {
  const place = await findActivePlace(id);
  place.set({ active: false });
  await place.save();
}

/** Deshace la baja lógica: el lugar vuelve a verse con todos sus datos, imagen incluida. */
export async function restorePlace(id: string): Promise<Place> {
  const place = await findPlaceByStatus(id, false);
  place.set({ active: true });
  return toPlace(await savePlace(place, RESTORE_DUPLICATE_NAME_MESSAGE));
}

/**
 * Baja física: para lugares cargados por error. También sirve para borrar uno ya dado de baja. Se
 * borra también su imagen de R2.
 */
export async function deletePlace(id: string): Promise<void> {
  if (!isValidObjectId(id)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  const place = await PlaceModel.findOneAndDelete({ _id: id });
  if (!place) throw new HttpError(404, NOT_FOUND_MESSAGE);
  await deleteImageIfUnused(place.imageUrl);
}
