import Database from "better-sqlite3";
import { PrismaClient } from "@prisma/client";

const sqlite = new Database("prisma/dev.db", { readonly: true });
const pg = new PrismaClient();

async function main() {
  console.log("Migrando datos de SQLite a PostgreSQL...\n");

  // 1. Campanas
  const campanas = sqlite.prepare("SELECT * FROM campanas").all() as any[];
  console.log(`Campanas: ${campanas.length}`);
  for (const c of campanas) {
    await pg.campana.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        nombre: c.nombre,
        vertical: c.vertical,
        descripcion: c.descripcion,
        estado: c.estado,
        ciudades: c.ciudades,
        queries: c.queries,
        canalPrimario: c.canal_primario,
        maxPorDia: c.max_por_dia,
        totalScrapeados: c.total_scrapeados,
        totalContactados: c.total_contactados,
        totalRespondieron: c.total_respondieron,
        totalConvertidos: c.total_convertidos,
      },
    });
  }
  console.log("  -> Campanas migradas");

  // 2. Prospects
  const prospects = sqlite.prepare("SELECT * FROM prospects").all() as any[];
  console.log(`Prospects: ${prospects.length}`);
  let count = 0;
  for (const p of prospects) {
    try {
      await pg.prospect.upsert({
        where: { placeId: p.place_id },
        update: {},
        create: {
          id: p.id,
          placeId: p.place_id,
          vertical: p.vertical,
          nombre: p.nombre,
          direccion: p.direccion,
          telefono: p.telefono,
          email: p.email,
          website: p.website,
          rating: p.rating,
          totalReviews: p.total_reviews,
          lat: p.lat,
          lng: p.lng,
          ciudad: p.ciudad,
          estado_geo: p.estado_geo,
          categorias: p.categorias,
          estado: p.estado,
          canal: p.canal,
          score: p.score,
          mensajeEnviado: p.mensaje_enviado,
          fechaContacto: p.fecha_contacto ? new Date(p.fecha_contacto) : null,
          ultimaRespuesta: p.ultima_respuesta,
          fechaRespuesta: p.fecha_respuesta ? new Date(p.fecha_respuesta) : null,
          followUps: p.follow_ups,
          ultimoFollowUp: p.ultimo_follow_up ? new Date(p.ultimo_follow_up) : null,
          notas: p.notas,
          campanaId: p.campana_id,
        },
      });
      count++;
    } catch (err: any) {
      console.log(`  SKIP ${p.nombre}: ${err.message.slice(0, 80)}`);
    }
  }
  console.log(`  -> ${count} prospects migrados`);

  // 3. Mensajes
  const mensajes = sqlite.prepare("SELECT * FROM mensajes").all() as any[];
  console.log(`Mensajes: ${mensajes.length}`);
  for (const m of mensajes) {
    try {
      await pg.mensaje.upsert({
        where: { id: m.id },
        update: {},
        create: {
          id: m.id,
          prospectId: m.prospect_id,
          canal: m.canal,
          direccion: m.direccion,
          contenido: m.contenido,
          tipo: m.tipo,
          enviado: Boolean(m.enviado),
          enviadoAt: m.enviado_at ? new Date(m.enviado_at) : null,
          entregado: Boolean(m.entregado),
          leido: Boolean(m.leido),
          error: m.error,
          externalId: m.external_id,
          metadata: m.metadata,
        },
      });
    } catch {}
  }
  console.log(`  -> Mensajes migrados`);

  // 4. Log ejecuciones
  const logs = sqlite.prepare("SELECT * FROM log_ejecuciones").all() as any[];
  console.log(`Logs: ${logs.length}`);
  for (const l of logs) {
    try {
      await pg.logEjecucion.upsert({
        where: { id: l.id },
        update: {},
        create: {
          id: l.id,
          tipo: l.tipo,
          vertical: l.vertical,
          ciudad: l.ciudad,
          detalle: l.detalle,
          prospectsNuevos: l.prospects_nuevos,
          mensajesEnviados: l.mensajes_enviados,
          errores: l.errores,
          duracionMs: l.duracion_ms,
        },
      });
    } catch {}
  }
  console.log(`  -> Logs migrados`);

  console.log("\nMigracion completada!");
  await pg.$disconnect();
  sqlite.close();
}

main().catch(console.error);
