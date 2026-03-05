import { prisma } from "../db/prisma.js";
import { log, sleep } from "../config.js";
import { buscarTodoEnCiudad } from "./google-places.js";
import { extraerEmail } from "./email-extractor.js";
import { calcularScore } from "../ai/scoring.js";
import { type Vertical } from "../verticals/registry.js";

/**
 * Scraping para UN vertical en UNA ciudad.
 */
export async function scrapearCiudadVertical(
  ciudad: string,
  estado_geo: string,
  vertical: Vertical
) {
  const inicio = Date.now();
  let nuevos = 0;
  let emailsExtraidos = 0;

  log(vertical.emoji, `Scraping [${vertical.id}] en ${ciudad}...`);

  // Usar los queries específicos del vertical
  const prospects = await buscarTodoEnCiudad(
    ciudad,
    estado_geo,
    vertical.searchQueries.slice(0, 3) // max 3 queries por run
  );

  for (const p of prospects) {
    // Extraer email
    if (p.website && !p.email) {
      p.email = await extraerEmail(p.website);
      if (p.email) emailsExtraidos++;
      await sleep(500);
    }

    const score = calcularScore(p);

    const existe = await prisma.prospect.findUnique({
      where: { placeId: p.placeId },
    });

    if (!existe) {
      await prisma.prospect.create({
        data: {
          placeId: p.placeId,
          vertical: vertical.id, // ← CLAVE: asignar vertical
          nombre: p.nombre,
          direccion: p.direccion,
          telefono: p.telefono,
          email: p.email,
          website: p.website,
          rating: p.rating,
          totalReviews: p.totalReviews,
          lat: p.lat,
          lng: p.lng,
          ciudad: p.ciudad,
          estado_geo: p.estado_geo,
          categorias: JSON.stringify(p.categorias),
          score,
          estado: "nuevo",
        },
      });
      nuevos++;
    } else {
      await prisma.prospect.update({
        where: { placeId: p.placeId },
        data: {
          rating: p.rating,
          totalReviews: p.totalReviews,
          email: p.email || existe.email,
          score,
        },
      });
    }
  }

  const duracionMs = Date.now() - inicio;

  await prisma.logEjecucion.create({
    data: {
      tipo: "scrape",
      vertical: vertical.id,
      ciudad,
      detalle: `${vertical.nombre}: ${nuevos} nuevos, ${emailsExtraidos} emails`,
      prospectsNuevos: nuevos,
      duracionMs,
    },
  });

  log("✅", `[${vertical.id}] ${ciudad}: ${nuevos} nuevos, ${emailsExtraidos} emails (${(duracionMs / 1000).toFixed(1)}s)`);
}
