import type { AdminPossibleDetour, PossibleDetour, StopReportInput } from '@coleradar/shared';
import { HttpError } from '../../utils/HttpError.js';
import { PossibleDetourModel } from './possibleDetour.model.js';
import { StopReportModel } from './stopReport.model.js';
import * as transitService from './transit.service.js';

// RF-20, "¿Pasó el colectivo?". Con al menos 3 votos "no pasó" en los últimos 15 minutos, y más que los
// "sí pasó", la línea queda marcada como posible desvío en esa parada durante 60 minutos. Si los "sí
// pasó" la superan, la marca se levanta antes.
export const VOTE_WINDOW_MINUTES = 15;
export const MIN_NOT_PASSED_VOTES = 3;
export const DETOUR_DURATION_MINUTES = 60;
const MS_PER_MINUTE = 60 * 1000;

interface StopVote extends StopReportInput {
  stopId: string;
  userId: string;
}

const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * MS_PER_MINUTE);
const voteWindowStart = () => minutesFromNow(-VOTE_WINDOW_MINUTES);

async function ensureLineStopsHere(stopId: string, line: string) {
  // getStop ya responde 404 si la parada no existe.
  const stop = await transitService.getStop(stopId);
  if (!stop.lines.includes(line)) throw new HttpError(400, `La línea ${line} no pasa por esta parada`);
}

/** Votos de esa línea en esa parada dentro de la ventana de 15 minutos. */
const recentVotesFilter = (stopId: string, line: string) => ({ stopId, line, createdAt: { $gt: voteWindowStart() } });

async function ensureFirstVoteInWindow({ stopId, line, userId }: StopVote) {
  const recentVote = await StopReportModel.exists({ ...recentVotesFilter(stopId, line), userId });
  if (!recentVote) return;

  const waitMessage = `Podés volver a votar dentro de ${VOTE_WINDOW_MINUTES} minutos.`;
  throw new HttpError(409, `Ya avisaste si pasó el ${line} en esta parada. ${waitMessage}`);
}

async function countRecentVotes(stopId: string, line: string) {
  const votes = await StopReportModel.find(recentVotesFilter(stopId, line), { passed: 1 }).lean();
  const notPassed = votes.filter(({ passed }) => !passed).length;
  return { passed: votes.length - notPassed, notPassed };
}

/** Marca, renueva o levanta el posible desvío según los votos de los últimos minutos. */
async function updatePossibleDetour(stopId: string, line: string) {
  const { passed, notPassed } = await countRecentVotes(stopId, line);
  if (notPassed >= MIN_NOT_PASSED_VOTES && notPassed > passed) {
    await PossibleDetourModel.updateOne(
      { stopId, line },
      { until: minutesFromNow(DETOUR_DURATION_MINUTES) },
      { upsert: true },
    );
    return;
  }
  if (passed > notPassed) await PossibleDetourModel.deleteOne({ stopId, line });
}

/** Mongo borra las marcas vencidas cada un minuto, así que también se filtran acá. */
const findActiveDetours = (filter: { stopId?: string } = {}) =>
  PossibleDetourModel.find({ ...filter, until: { $gt: new Date() } }).lean();

async function listActiveDetoursOfStop(stopId: string): Promise<PossibleDetour[]> {
  const detours = await findActiveDetours({ stopId }).sort({ line: 1 });
  return detours.map(({ line, until }) => ({ line, until: until.toISOString() }));
}

/** Guarda el voto y devuelve cómo quedaron las marcas de la parada. */
export async function reportStopPassage(vote: StopVote): Promise<PossibleDetour[]> {
  await ensureLineStopsHere(vote.stopId, vote.line);
  await ensureFirstVoteInWindow(vote);
  await StopReportModel.create(vote);
  await updatePossibleDetour(vote.stopId, vote.line);
  return listActiveDetoursOfStop(vote.stopId);
}

/** Líneas de la parada marcadas como posible desvío; el navegador las cruza con los arribos. */
export async function listPossibleDetours(stopId: string): Promise<PossibleDetour[]> {
  // Solo para responder 404 si la parada no existe; sale de la caché, no consulta la Municipalidad.
  await transitService.getStop(stopId);
  return listActiveDetoursOfStop(stopId);
}

/** Todas las marcas activas, la más nueva primero, con el nombre de cada parada. */
export async function listAllPossibleDetours(): Promise<AdminPossibleDetour[]> {
  const detours = await findActiveDetours().sort({ until: -1 });
  return Promise.all(
    detours.map(async ({ stopId, line, until }) => {
      const { name } = await transitService.getStop(stopId);
      return { stop: { id: stopId, name }, line, until: until.toISOString() };
    }),
  );
}
