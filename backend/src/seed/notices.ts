import { createNoticeSchema, type CreateNoticeInput } from '@coleradar/shared';
import { NoticeModel } from '../modules/notices/notice.model.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Fecha relativa al momento de correr el seed, para que siempre haya avisos vigentes. */
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS);

// Los nombres de línea son los que publica la API municipal (consultados en /cuandollega).
const sampleNotices = (): CreateNoticeInput[] => [
  {
    title: 'Paro de transporte por asamblea gremial',
    description:
      'Se anunció un paro de colectivos urbanos por una asamblea del gremio. Durante la medida no habrá servicio en las líneas de Rosario Bus.',
    type: 'paro',
    affectedLines: ['103 NEGRO', '103 ROJO', '107 NEGRO', '142 NEGRO', '142 ROJO'],
    startsAt: daysFromNow(2),
    endsAt: daysFromNow(3),
    priority: 5,
  },
  {
    title: 'Corte total en Pellegrini y Oroño por manifestación',
    description:
      'Por una manifestación, los colectivos que circulan por Pellegrini se desvían por Cochabamba hasta nuevo aviso.',
    type: 'corte',
    affectedLines: ['142 NEGRO', '142 ROJO', '153 NEGRO', '153 ROJO'],
    startsAt: daysFromNow(-0.1),
    priority: 4,
  },
  {
    title: 'Desvío por obras en Bv. Oroño',
    description:
      'Por obras de repavimentación entre Córdoba y Santa Fe, las líneas toman Moreno en ambos sentidos. Las paradas de Oroño quedan sin servicio.',
    type: 'desvio',
    affectedLines: ['102 ROJO', '146 NEGRO', '146 ROJO'],
    startsAt: daysFromNow(-5),
    endsAt: daysFromNow(10),
    priority: 3,
  },
  {
    title: 'Refuerzo de frecuencias por partido en Arroyito',
    description:
      'Por el partido de fútbol, se suman unidades antes y después del encuentro en los recorridos que llegan a la zona norte.',
    type: 'refuerzo',
    affectedLines: ['103 NEGRO', '103 ROJO', '128 NEGRO'],
    startsAt: daysFromNow(1),
    endsAt: daysFromNow(1.3),
    priority: 2,
  },
  {
    title: 'Desvío por obras de cloacas en zona sur',
    description:
      'Por trabajos de Aguas Santafesinas, las líneas se desvían por Av. San Martín entre Lamadrid y Uriburu.',
    type: 'desvio',
    affectedLines: ['126 NEGRO', '126 ROJO', 'ENLACE URIBURU'],
    startsAt: daysFromNow(-2),
    endsAt: daysFromNow(20),
    priority: 3,
  },
  {
    title: 'Servicio especial al Aeropuerto por fin de semana largo',
    description:
      'Durante el fin de semana largo, la línea al Aeropuerto Internacional Rosario suma frecuencias cada 20 minutos.',
    type: 'refuerzo',
    affectedLines: ['115 AEROPUERTO'],
    startsAt: daysFromNow(4),
    endsAt: daysFromNow(7),
    priority: 2,
  },
  {
    title: 'Cambio de ubicación de parada en Plaza Sarmiento',
    description:
      'La parada de Entre Ríos y Mitre se traslada media cuadra hacia San Luis mientras dure la obra en la vereda.',
    type: 'otro',
    affectedLines: ['112 NEGRO', '112 ROJO'],
    startsAt: daysFromNow(-10),
    priority: 1,
  },
  {
    title: 'Corte de calle Córdoba por feria en el centro',
    description:
      'Por una feria, la calle Córdoba queda cerrada entre Laprida y Corrientes. Las líneas circulan por Santa Fe.',
    type: 'corte',
    affectedLines: ['106 NEGRO', '106 ROJO'],
    startsAt: daysFromNow(-1),
    endsAt: daysFromNow(1),
    priority: 3,
  },
  {
    title: 'Desvío finalizado en Av. Francia',
    description: 'Terminaron las obras en Av. Francia y las líneas retomaron su recorrido habitual.',
    type: 'desvio',
    affectedLines: ['135'],
    startsAt: daysFromNow(-15),
    endsAt: daysFromNow(-3),
    priority: 1,
  },
];

/**
 * Carga los avisos de ejemplo a nombre del admin de prueba. Se identifican por título: correr el
 * seed de nuevo actualiza sus fechas y los vuelve a activar en lugar de duplicarlos.
 */
export async function seedNotices(adminId: string): Promise<void> {
  const notices = sampleNotices().map((notice) => createNoticeSchema.parse(notice));

  const result = await NoticeModel.bulkWrite(
    notices.map((notice) => ({
      updateOne: {
        filter: { title: notice.title },
        update: {
          $set: { ...notice, active: true, createdBy: adminId },
          $unset: { deletedAt: '', ...(notice.endsAt ? {} : { endsAt: '' }) },
        },
        upsert: true,
      },
    })),
  );

  console.log(`Avisos: ${result.upsertedCount} creados y ${result.matchedCount} actualizados`);
}
