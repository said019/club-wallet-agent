import "dotenv/config";
import { log, CIUDADES_MX } from "../config.js";
import { getVertical, listarVerticales, getVerticalIds } from "../verticals/registry.js";
import { scrapearCiudadVertical } from "../scraper/pipeline.js";
import { ejecutarCampanaVertical, ejecutarCampanaTodos, ejecutarFollowUpsVertical } from "../campaign/orchestrator.js";
import { mostrarStats } from "../dashboard/stats.js";

// ─────────────────────────────────────────────────────────────
// CLI MULTI-VERTICAL
// ─────────────────────────────────────────────────────────────
// Uso:
//   tsx src/scripts/cli.ts scrape --vertical fisio --ciudad "CDMX"
//   tsx src/scripts/cli.ts scrape --vertical spa
//   tsx src/scripts/cli.ts campaign --vertical unas
//   tsx src/scripts/cli.ts campaign --all
//   tsx src/scripts/cli.ts followup --vertical barberia
//   tsx src/scripts/cli.ts stats
//   tsx src/scripts/cli.ts list

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    showHelp();
    process.exit(0);
  }

  const verticalArg = getArg(args, "--vertical");
  const ciudadArg = getArg(args, "--ciudad");
  const all = args.includes("--all");

  switch (command) {
    // ── SCRAPE ──
    case "scrape": {
      if (!verticalArg && !all) {
        log("❌", "Especifica --vertical <id> o --all");
        showVerticales();
        process.exit(1);
      }

      const verticalesAScrape = all
        ? getVerticalIds()
        : [verticalArg!];

      const ciudades = ciudadArg
        ? CIUDADES_MX.filter((c) =>
            c.nombre.toLowerCase().includes(ciudadArg.toLowerCase())
          )
        : CIUDADES_MX.slice(0, 3); // Primeras 3 ciudades por defecto

      if (ciudadArg && ciudades.length === 0) {
        log("❌", `Ciudad no encontrada: ${ciudadArg}`);
        process.exit(1);
      }

      for (const vId of verticalesAScrape) {
        const vertical = getVertical(vId);
        for (const ciudad of ciudades) {
          await scrapearCiudadVertical(
            ciudad.nombre,
            ciudad.estado,
            vertical
          );
        }
      }
      break;
    }

    // ── CAMPAIGN ──
    case "campaign": {
      if (all) {
        await ejecutarCampanaTodos(getVerticalIds());
      } else if (verticalArg) {
        await ejecutarCampanaVertical(verticalArg);
      } else {
        log("❌", "Especifica --vertical <id> o --all");
        process.exit(1);
      }
      break;
    }

    // ── FOLLOWUP ──
    case "followup": {
      const vIds = all ? getVerticalIds() : verticalArg ? [verticalArg] : [];
      if (vIds.length === 0) {
        log("❌", "Especifica --vertical <id> o --all");
        process.exit(1);
      }
      for (const vId of vIds) {
        await ejecutarFollowUpsVertical(vId);
      }
      break;
    }

    // ── STATS ──
    case "stats": {
      await mostrarStats();
      break;
    }

    // ── LIST ──
    case "list": {
      showVerticales();
      break;
    }

    default:
      showHelp();
  }

  process.exit(0);
}

function getArg(args: string[], flag: string): string | null {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

function showVerticales() {
  console.log("\nVerticales disponibles:\n");
  for (const v of listarVerticales()) {
    console.log(`  ${v.emoji} ${v.id.padEnd(18)} ${v.nombre.padEnd(24)} → ${v.producto.nombre}`);
  }
  console.log();
}

function showHelp() {
  console.log(`
  🤖 Agente Multi-Vertical — CLI

  COMANDOS:
    scrape              Buscar negocios en Google Maps
    campaign            Enviar mensajes a prospects nuevos
    followup            Enviar follow-ups
    stats               Ver estadísticas
    list                Listar verticales disponibles

  FLAGS:
    --vertical <id>     Vertical específico (ej: fisio, spa, unas)
    --ciudad <nombre>   Ciudad específica (ej: "CDMX", "Monterrey")
    --all               Todos los verticales

  EJEMPLOS:
    tsx src/scripts/cli.ts scrape --vertical fisio --ciudad "CDMX"
    tsx src/scripts/cli.ts scrape --all
    tsx src/scripts/cli.ts campaign --vertical spa
    tsx src/scripts/cli.ts campaign --all
    tsx src/scripts/cli.ts followup --all
    tsx src/scripts/cli.ts stats
  `);
}

main().catch((err) => {
  log("❌", err.message);
  process.exit(1);
});
