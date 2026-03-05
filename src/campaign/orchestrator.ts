import { prisma } from "../db/prisma.js";
import { config, log, randomDelay } from "../config.js";
import { enviarTexto, verificarNumero } from "../whatsapp/evolution.js";
import { enviarEmail } from "../email/resend.js";
import {
  generarMensajeWhatsApp,
  generarMensajeEmail,
  generarFollowUp,
} from "../ai/message-generator.js";
import { getVertical, type Vertical } from "../verticals/registry.js";
import type { Prospect } from "@prisma/client";

// ─────────────────────────────────────────────────────────────
// ORQUESTADOR MULTI-VERTICAL
// ─────────────────────────────────────────────────────────────

interface CampaignResult {
  vertical: string;
  whatsappEnviados: number;
  emailsEnviados: number;
  errores: number;
  duracionMs: number;
}

/**
 * Ejecuta campaña para UN vertical específico.
 */
export async function ejecutarCampanaVertical(
  verticalId: string
): Promise<CampaignResult> {
  const vertical = getVertical(verticalId);
  const inicio = Date.now();
  let whatsappEnviados = 0;
  let emailsEnviados = 0;
  let errores = 0;

  log(
    vertical.emoji,
    `═══ Campaña: ${vertical.nombre} (${vertical.producto.nombre}) ═══`
  );

  // Contar enviados hoy para este vertical
  const hoyInicio = new Date();
  hoyInicio.setHours(0, 0, 0, 0);

  const enviadosHoy = await prisma.mensaje.count({
    where: {
      direccion: "salida",
      enviado: true,
      createdAt: { gte: hoyInicio },
      prospect: { vertical: verticalId },
    },
  });

  const maxHoy = config.limits.maxWhatsappPorDia;
  const restantes = Math.max(0, maxHoy - enviadosHoy);

  if (restantes === 0) {
    log("⏸️", `[${verticalId}] Límite diario alcanzado (${maxHoy})`);
    return { vertical: verticalId, whatsappEnviados: 0, emailsEnviados: 0, errores: 0, duracionMs: 0 };
  }

  // Obtener prospects nuevos de este vertical
  const prospects = await prisma.prospect.findMany({
    where: { vertical: verticalId, estado: "nuevo" },
    orderBy: { score: "desc" },
    take: restantes,
  });

  log("🎯", `[${verticalId}] ${prospects.length} prospects en cola`);

  for (const prospect of prospects) {
    try {
      if (prospect.telefono) {
        // Verificar si tiene WhatsApp antes de gastar en generar mensaje
        const tieneWA = await verificarNumero(prospect.telefono);
        if (!tieneWA) {
          log("skip", `[${verticalId}] ${prospect.nombre}: sin WhatsApp, intentando email...`);
          if (prospect.email) {
            const { subject, body } = await generarMensajeEmail(buildProspectInfo(prospect), vertical);
            const resultado = await enviarEmail({ to: prospect.email, subject, bodyText: body, nombreNegocio: prospect.nombre, ciudad: prospect.ciudad, vertical });
            await guardarEnvio(prospect, "email", body, resultado.ok, resultado.emailId, resultado.error);
            emailsEnviados++;
          } else {
            await prisma.prospect.update({ where: { id: prospect.id }, data: { estado: "rebotado", notas: "Sin WhatsApp ni email" } });
          }
          continue;
        }

        const mensaje = await generarMensajeWhatsApp(
          buildProspectInfo(prospect),
          vertical
        );
        const resultado = await enviarTexto(prospect.telefono, mensaje);

        await guardarEnvio(prospect, "whatsapp", mensaje, resultado.ok, resultado.messageId, resultado.error);
        whatsappEnviados++;

        await randomDelay(
          config.limits.whatsappDelayMinSecs,
          config.limits.whatsappDelayMaxSecs
        );
      } else if (prospect.email) {
        const { subject, body } = await generarMensajeEmail(
          buildProspectInfo(prospect),
          vertical
        );
        const resultado = await enviarEmail({
          to: prospect.email,
          subject,
          bodyText: body,
          nombreNegocio: prospect.nombre,
          ciudad: prospect.ciudad,
          vertical,
        });

        await guardarEnvio(prospect, "email", body, resultado.ok, resultado.emailId, resultado.error);
        emailsEnviados++;

        await randomDelay(3, 5);
      }
    } catch (err: any) {
      log("❌", `[${verticalId}] Error ${prospect.nombre}: ${err.message}`);
      errores++;
    }
  }

  const duracionMs = Date.now() - inicio;

  await prisma.logEjecucion.create({
    data: {
      tipo: "campaign",
      vertical: verticalId,
      detalle: `WA: ${whatsappEnviados}, Email: ${emailsEnviados}, Err: ${errores}`,
      mensajesEnviados: whatsappEnviados + emailsEnviados,
      errores,
      duracionMs,
    },
  });

  log("✅", `[${verticalId}] ${whatsappEnviados} WA + ${emailsEnviados} emails (${errores} err)`);

  return { vertical: verticalId, whatsappEnviados, emailsEnviados, errores, duracionMs };
}

/**
 * Ejecuta campaña para TODOS los verticales activos.
 */
export async function ejecutarCampanaTodos(
  verticalIds: string[]
): Promise<CampaignResult[]> {
  const resultados: CampaignResult[] = [];

  for (const vId of verticalIds) {
    const result = await ejecutarCampanaVertical(vId);
    resultados.push(result);
  }

  // Resumen
  const totalWA = resultados.reduce((s, r) => s + r.whatsappEnviados, 0);
  const totalEmail = resultados.reduce((s, r) => s + r.emailsEnviados, 0);
  log("🏁", `TOTAL: ${totalWA} WA + ${totalEmail} emails en ${verticalIds.length} verticales`);

  return resultados;
}

/**
 * Follow-ups para un vertical específico.
 */
export async function ejecutarFollowUpsVertical(
  verticalId: string
): Promise<{ enviados: number; errores: number }> {
  const vertical = getVertical(verticalId);
  let enviados = 0;
  let errores = 0;

  const diasAtras = new Date();
  diasAtras.setDate(diasAtras.getDate() - config.limits.followupDias);

  const sinRespuesta = await prisma.prospect.findMany({
    where: {
      vertical: verticalId,
      estado: "contactado",
      followUps: { lt: config.limits.maxFollowups },
      fechaContacto: { lt: diasAtras },
      OR: [
        { ultimoFollowUp: null },
        { ultimoFollowUp: { lt: diasAtras } },
      ],
    },
    orderBy: { score: "desc" },
    take: 15,
  });

  for (const prospect of sinRespuesta) {
    try {
      const canal = (prospect.canal || "whatsapp") as "whatsapp" | "email";
      const msg = await generarFollowUp(
        buildProspectInfo(prospect),
        vertical,
        canal,
        prospect.mensajeEnviado || "",
        prospect.followUps + 1
      );

      if (canal === "whatsapp" && prospect.telefono) {
        await enviarTexto(prospect.telefono, msg);
        await randomDelay(
          config.limits.whatsappDelayMinSecs,
          config.limits.whatsappDelayMaxSecs
        );
      } else if (canal === "email" && prospect.email) {
        await enviarEmail({
          to: prospect.email,
          subject: `Re: ${prospect.nombre} — ${vertical.producto.nombre}`,
          bodyText: msg,
          nombreNegocio: prospect.nombre,
          ciudad: prospect.ciudad,
          vertical,
        });
      }

      await prisma.prospect.update({
        where: { id: prospect.id },
        data: {
          followUps: prospect.followUps + 1,
          ultimoFollowUp: new Date(),
        },
      });

      await prisma.mensaje.create({
        data: {
          prospectId: prospect.id,
          canal: canal as any,
          direccion: "salida",
          contenido: msg,
          tipo: "texto",
          enviado: true,
          enviadoAt: new Date(),
        },
      });

      enviados++;
    } catch (err: any) {
      errores++;
    }
  }

  if (enviados > 0) {
    log("🔄", `[${verticalId}] ${enviados} follow-ups enviados`);
  }

  return { enviados, errores };
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function buildProspectInfo(p: Prospect) {
  return {
    nombre: p.nombre,
    ciudad: p.ciudad,
    rating: p.rating || 0,
    totalReviews: p.totalReviews || 0,
    website: p.website,
    direccion: p.direccion,
    categorias: typeof p.categorias === "string" ? JSON.parse(p.categorias) : p.categorias,
  };
}

async function guardarEnvio(
  prospect: Prospect,
  canal: "whatsapp" | "email",
  mensaje: string,
  ok: boolean,
  externalId: string | null,
  error: string | null
) {
  await prisma.prospect.update({
    where: { id: prospect.id },
    data: {
      estado: ok ? "contactado" : "rebotado",
      canal: canal as any,
      mensajeEnviado: mensaje,
      fechaContacto: new Date(),
    },
  });

  await prisma.mensaje.create({
    data: {
      prospectId: prospect.id,
      canal: canal as any,
      direccion: "salida",
      contenido: mensaje,
      tipo: "texto",
      enviado: ok,
      enviadoAt: ok ? new Date() : undefined,
      externalId,
      error,
    },
  });
}
