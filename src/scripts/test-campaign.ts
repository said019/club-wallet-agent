import "dotenv/config";
import { prisma } from "../db/prisma.js";
import { log } from "../config.js";
import { generarMensajeWhatsApp } from "../ai/message-generator.js";
import { enviarTexto, verificarNumero } from "../whatsapp/evolution.js";
import { getVertical } from "../verticals/registry.js";

const LIMIT_PER_VERTICAL = 2;
const CHECK_BATCH = 10;

async function main() {
  const verticales = ["fisio", "spa", "unas", "pestanas", "barberia", "fitness", "cycling", "estetica_canina", "padel"];
  let totalEnviados = 0;

  for (const vId of verticales) {
    const vertical = getVertical(vId);
    let enviadosVertical = 0;

    const prospects = await prisma.prospect.findMany({
      where: { vertical: vId, estado: "nuevo", telefono: { not: null } },
      orderBy: { score: "desc" },
      take: CHECK_BATCH,
    });

    if (prospects.length === 0) {
      log("skip", `[${vId}] No hay prospects con telefono`);
      continue;
    }

    for (const p of prospects) {
      if (enviadosVertical >= LIMIT_PER_VERTICAL) break;

      log(vertical.emoji, `[${vId}] Verificando ${p.nombre} (${p.telefono})...`);
      const tieneWA = await verificarNumero(p.telefono!);

      if (!tieneWA) {
        log("skip", `  Sin WhatsApp: ${p.telefono}`);
        continue;
      }

      log("ok", `  Tiene WhatsApp! Generando mensaje...`);

      const mensaje = await generarMensajeWhatsApp(
        {
          nombre: p.nombre,
          ciudad: p.ciudad,
          rating: p.rating || 0,
          totalReviews: p.totalReviews || 0,
          website: p.website,
          direccion: p.direccion,
          categorias: typeof p.categorias === "string" ? JSON.parse(p.categorias) : p.categorias,
        },
        vertical
      );

      log("msg", `MENSAJE:\n${mensaje}\n`);

      const result = await enviarTexto(p.telefono!, mensaje);

      if (result.ok) {
        await prisma.prospect.update({
          where: { id: p.id },
          data: { estado: "contactado", canal: "whatsapp", mensajeEnviado: mensaje, fechaContacto: new Date() },
        });
        await prisma.mensaje.create({
          data: { prospectId: p.id, canal: "whatsapp", direccion: "salida", contenido: mensaje, tipo: "texto", enviado: true, enviadoAt: new Date(), externalId: result.messageId },
        });
        enviadosVertical++;
        totalEnviados++;
        log("sent", `Enviado a ${p.nombre} (${p.telefono})`);
      } else {
        log("err", `Error enviando: ${result.error}`);
      }

      await new Promise((r) => setTimeout(r, 20000 + Math.random() * 20000));
    }

    log("done", `[${vId}] ${enviadosVertical}/${LIMIT_PER_VERTICAL} enviados\n`);
  }

  log("done", `\nCampana de prueba: ${totalEnviados} mensajes enviados`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
