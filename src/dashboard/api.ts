import { prisma } from "../db/prisma.js";
import { listarVerticales, getVerticalIds } from "../verticals/registry.js";
import {
  getCiudades, agregarCiudad, eliminarCiudad, reordenarCiudades,
  type Ciudad,
} from "../config.js";

// -----------------------------------------------------------------
// DASHBOARD API — Endpoints de datos para el dashboard web
// -----------------------------------------------------------------

/** KPIs globales */
export async function getKPIs() {
  const hoyInicio = new Date();
  hoyInicio.setHours(0, 0, 0, 0);

  const semanaInicio = new Date();
  semanaInicio.setDate(semanaInicio.getDate() - 7);

  const [
    totalProspects,
    contactados,
    respondieron,
    interesados,
    demosAgendadas,
    convertidos,
    noInteresados,
    noContactar,
    rebotados,
    mensajesHoy,
    mensajesSemana,
    prospectsHoy,
  ] = await Promise.all([
    prisma.prospect.count(),
    prisma.prospect.count({ where: { estado: { not: "nuevo" } } }),
    prisma.prospect.count({ where: { estado: { in: ["respondio", "interesado", "demo_agendada", "convertido"] } } }),
    prisma.prospect.count({ where: { estado: "interesado" } }),
    prisma.prospect.count({ where: { estado: "demo_agendada" } }),
    prisma.prospect.count({ where: { estado: "convertido" } }),
    prisma.prospect.count({ where: { estado: "no_interesado" } }),
    prisma.prospect.count({ where: { estado: "no_contactar" } }),
    prisma.prospect.count({ where: { estado: "rebotado" } }),
    prisma.mensaje.count({ where: { direccion: "salida", enviado: true, createdAt: { gte: hoyInicio } } }),
    prisma.mensaje.count({ where: { direccion: "salida", enviado: true, createdAt: { gte: semanaInicio } } }),
    prisma.prospect.count({ where: { createdAt: { gte: hoyInicio } } }),
  ]);

  const tasaRespuesta = contactados > 0 ? Math.round((respondieron / contactados) * 100) : 0;
  const tasaInteres = contactados > 0 ? Math.round(((interesados + demosAgendadas + convertidos) / contactados) * 100) : 0;
  const tasaConversion = contactados > 0 ? Math.round((convertidos / contactados) * 100) : 0;

  return {
    totalProspects,
    contactados,
    respondieron,
    interesados,
    demosAgendadas,
    convertidos,
    noInteresados,
    noContactar,
    rebotados,
    mensajesHoy,
    mensajesSemana,
    prospectsHoy,
    tasaRespuesta,
    tasaInteres,
    tasaConversion,
    nuevos: totalProspects - contactados,
  };
}

/** Stats por vertical */
export async function getStatsPorVertical() {
  const verticales = listarVerticales();
  const stats = [];

  for (const v of verticales) {
    const [total, contactados, respondieron, interesados, demos, convertidos, nuevos] = await Promise.all([
      prisma.prospect.count({ where: { vertical: v.id } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: { not: "nuevo" } } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: { in: ["respondio", "interesado", "demo_agendada", "convertido"] } } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: "interesado" } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: "demo_agendada" } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: "convertido" } }),
      prisma.prospect.count({ where: { vertical: v.id, estado: "nuevo" } }),
    ]);

    const tasaResp = contactados > 0 ? Math.round((respondieron / contactados) * 100) : 0;

    stats.push({
      id: v.id,
      nombre: v.nombre,
      emoji: v.emoji,
      producto: v.producto.nombre,
      color: v.producto.colorPrimario,
      total,
      nuevos,
      contactados,
      respondieron,
      interesados,
      demos,
      convertidos,
      tasaRespuesta: tasaResp,
    });
  }

  return stats;
}

/** Stats por ciudad */
export async function getStatsPorCiudad() {
  const porCiudad = await prisma.prospect.groupBy({
    by: ["ciudad"],
    _count: true,
    orderBy: { _count: { ciudad: "desc" } },
    take: 20,
  });

  const result = [];
  for (const c of porCiudad) {
    const contactados = await prisma.prospect.count({
      where: { ciudad: c.ciudad, estado: { not: "nuevo" } },
    });
    const respondieron = await prisma.prospect.count({
      where: { ciudad: c.ciudad, estado: { in: ["respondio", "interesado", "demo_agendada", "convertido"] } },
    });

    result.push({
      ciudad: c.ciudad,
      total: c._count,
      contactados,
      respondieron,
      tasaRespuesta: contactados > 0 ? Math.round((respondieron / contactados) * 100) : 0,
    });
  }

  return result;
}

/** Funnel completo */
export async function getFunnel() {
  const estados = await prisma.prospect.groupBy({
    by: ["estado"],
    _count: true,
  });

  const orden = [
    "nuevo", "en_cola", "contactado", "respondio",
    "interesado", "demo_agendada", "convertido",
    "no_interesado", "no_contactar", "rebotado",
  ];

  const mapa: Record<string, number> = {};
  for (const e of estados) {
    mapa[e.estado] = e._count;
  }

  return orden.map((estado) => ({
    estado,
    count: mapa[estado] || 0,
  }));
}

/** Prospects con filtros */
export async function getProspects(params: {
  vertical?: string;
  estado?: string;
  ciudad?: string;
  busqueda?: string;
  page?: number;
  limit?: number;
}) {
  const page = params.page || 1;
  const limit = params.limit || 50;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (params.vertical) where.vertical = params.vertical;
  if (params.estado) where.estado = params.estado;
  if (params.ciudad) where.ciudad = { contains: params.ciudad };
  if (params.busqueda) {
    where.OR = [
      { nombre: { contains: params.busqueda } },
      { email: { contains: params.busqueda } },
      { telefono: { contains: params.busqueda } },
    ];
  }

  const [prospects, total] = await Promise.all([
    prisma.prospect.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.prospect.count({ where }),
  ]);

  return {
    prospects,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

/** Historial de mensajes de un prospect */
export async function getMensajesProspect(prospectId: string) {
  return prisma.mensaje.findMany({
    where: { prospectId },
    orderBy: { createdAt: "asc" },
  });
}

/** Log de ejecuciones recientes */
export async function getLogsRecientes(limit = 50) {
  return prisma.logEjecucion.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/** Actividad reciente (mensajes de entrada y salida) */
export async function getActividadReciente(limit = 30) {
  const mensajes = await prisma.mensaje.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { prospect: { select: { nombre: true, vertical: true, ciudad: true } } },
  });

  return mensajes.map((m) => ({
    id: m.id,
    prospectNombre: m.prospect.nombre,
    vertical: m.prospect.vertical,
    ciudad: m.prospect.ciudad,
    canal: m.canal,
    direccion: m.direccion,
    contenido: m.contenido.substring(0, 200),
    enviado: m.enviado,
    error: m.error,
    fecha: m.createdAt,
  }));
}

/** Resumen de campanas */
export async function getCampanas() {
  return prisma.campana.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { prospects: true } } },
  });
}

/** Datos para grafica de actividad diaria (ultimos 14 dias) */
export async function getActividadDiaria() {
  const dias: { fecha: string; scrapeados: number; enviados: number; respuestas: number }[] = [];

  for (let i = 13; i >= 0; i--) {
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - i);
    inicio.setHours(0, 0, 0, 0);
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 1);

    const [scrapeados, enviados, respuestas] = await Promise.all([
      prisma.prospect.count({ where: { createdAt: { gte: inicio, lt: fin } } }),
      prisma.mensaje.count({ where: { direccion: "salida", enviado: true, createdAt: { gte: inicio, lt: fin } } }),
      prisma.mensaje.count({ where: { direccion: "entrada", createdAt: { gte: inicio, lt: fin } } }),
    ]);

    dias.push({
      fecha: inicio.toISOString().split("T")[0],
      scrapeados,
      enviados,
      respuestas,
    });
  }

  return dias;
}

// -----------------------------------------------------------------
// CIUDADES — CRUD desde dashboard
// -----------------------------------------------------------------

export function getConfigCiudades() {
  return getCiudades();
}

export function addCiudad(nombre: string, estado: string) {
  return agregarCiudad(nombre, estado);
}

export function removeCiudad(nombre: string) {
  return eliminarCiudad(nombre);
}

export function setCiudades(ciudades: Ciudad[]) {
  return reordenarCiudades(ciudades);
}
