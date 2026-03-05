import cron from "node-cron";
import { CIUDADES_MX, log } from "../config.js";
import { getVerticalIds, getVertical } from "../verticals/registry.js";
import { scrapearCiudadVertical } from "../scraper/pipeline.js";
import {
  ejecutarCampanaTodos,
  ejecutarFollowUpsVertical,
} from "../campaign/orchestrator.js";

// ─────────────────────────────────────────────────────────────
// CRON SCHEDULER MULTI-VERTICAL
// ─────────────────────────────────────────────────────────────
// Estrategia de rotación:
//
// Día    │ Vertical            │ Ciudad
// ───────┼─────────────────────┼───────────────
// Lunes  │ fisio, spa          │ CDMX
// Martes │ unas, pestanas      │ Guadalajara
// Miérc  │ barberia, fitness   │ Monterrey
// Jueves │ cycling, est.canina │ Puebla
// Viernes│ TODOS (campaña)     │ Querétaro
//
// Esto distribuye la carga y no satura APIs.

export function iniciarCronJobs() {
  const verticales = getVerticalIds();

  log("⏰", `Cron jobs para ${verticales.length} verticales:`);
  verticales.forEach((v) => {
    const vert = getVertical(v);
    log("  ", `${vert.emoji} ${vert.nombre} → ${vert.producto.nombre}`);
  });
  console.log();

  // ── PARES de verticales por día ──
  const verticalPorDia: string[][] = [];
  for (let i = 0; i < verticales.length; i += 2) {
    verticalPorDia.push(verticales.slice(i, i + 2));
  }

  // ══════════════════════════════════════════════════════════
  // 1. SCRAPING — 7:00 AM Lun-Vie
  // ══════════════════════════════════════════════════════════
  cron.schedule(
    "0 7 * * 1-5",
    async () => {
      const diaIndex = new Date().getDay() - 1; // 0=Lun..4=Vie
      const ciudad = CIUDADES_MX[diaIndex % CIUDADES_MX.length];
      const verticalesHoy = verticalPorDia[diaIndex % verticalPorDia.length];

      log("🕖", `═══ SCRAPING: ${ciudad.nombre} ═══`);
      log("🏷️", `Verticales: ${verticalesHoy.join(", ")}`);

      for (const vId of verticalesHoy) {
        try {
          const vertical = getVertical(vId);
          await scrapearCiudadVertical(
            ciudad.nombre,
            ciudad.estado,
            vertical
          );
        } catch (err: any) {
          log("❌", `Error scraping [${vId}]: ${err.message}`);
        }
      }
    },
    { timezone: "America/Mexico_City" }
  );
  log("📅", "Scraping: Lun-Vie 7:00 AM (2 verticales × 1 ciudad/día)");

  // ══════════════════════════════════════════════════════════
  // 2. CAMPAÑA — 9:00 AM Lun-Vie (TODOS los verticales)
  // ══════════════════════════════════════════════════════════
  cron.schedule(
    "0 9 * * 1-5",
    async () => {
      log("🕘", "═══ CAMPAÑA: todos los verticales ═══");
      try {
        await ejecutarCampanaTodos(verticales);
      } catch (err: any) {
        log("❌", `Error campaña: ${err.message}`);
      }
    },
    { timezone: "America/Mexico_City" }
  );
  log("📅", "Campaña: Lun-Vie 9:00 AM (todos los verticales)");

  // ══════════════════════════════════════════════════════════
  // 3. FOLLOW-UPS — 2:00 PM Lun/Mié/Vie
  // ══════════════════════════════════════════════════════════
  cron.schedule(
    "0 14 * * 1,3,5",
    async () => {
      log("🕑", "═══ FOLLOW-UPS ═══");
      for (const vId of verticales) {
        try {
          await ejecutarFollowUpsVertical(vId);
        } catch (err: any) {
          log("❌", `Error follow-up [${vId}]: ${err.message}`);
        }
      }
    },
    { timezone: "America/Mexico_City" }
  );
  log("📅", "Follow-ups: Lun/Mié/Vie 2:00 PM\n");
}
