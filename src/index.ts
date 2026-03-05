import "dotenv/config";
import { log } from "./config.js";
import { listarVerticales } from "./verticals/registry.js";
import { iniciarCronJobs } from "./cron/scheduler.js";
import { iniciarWebhookServer } from "./webhook/server.js";
import { verificarConexion } from "./whatsapp/evolution.js";

async function main() {
  const verticales = listarVerticales();

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║   🤖 Agente de Prospección — MULTI-VERTICAL              ║
  ║                                                           ║
  ║   Scraper Google Maps + WhatsApp + Email + Claude IA      ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);

  // Mostrar verticales activos
  log("🏷️", `${verticales.length} verticales activos:`);
  for (const v of verticales) {
    log("  ", `${v.emoji} ${v.nombre.padEnd(22)} → ${v.producto.nombre}`);
  }
  console.log();

  // Verificar WhatsApp
  try {
    const wa = await verificarConexion();
    if (wa.connected) {
      log("✅", `WhatsApp conectado (${wa.phone})`);
    } else {
      log("⚠️", `WhatsApp: ${wa.state}. Ejecuta: npm run setup:evolution`);
    }
  } catch {
    log("⚠️", "Evolution API no disponible");
  }

  // Iniciar servicios
  iniciarWebhookServer();
  iniciarCronJobs();

  log("🚀", "Agente activo. Ctrl+C para detener.\n");
}

main().catch((err) => {
  log("💀", err.message);
  process.exit(1);
});
