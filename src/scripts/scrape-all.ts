import { prisma } from "../db/prisma.js";
import { scrapearCiudadVertical } from "../scraper/pipeline.js";
import { getVertical, getVerticalIds } from "../verticals/registry.js";
import { log } from "../config.js";

const CIUDAD = "Querétaro";
const ESTADO = "Querétaro";

const SKIP = new Set<string>();

async function main() {
  const ids = getVerticalIds().filter((id) => !SKIP.has(id));
  log("🚀", `Scraping ${ids.length} verticales en ${CIUDAD}...`);

  for (const id of ids) {
    const vertical = getVertical(id);
    try {
      await scrapearCiudadVertical(CIUDAD, ESTADO, vertical);
    } catch (err: any) {
      log("❌", `Error scraping ${id}: ${err.message}`);
    }
  }

  const total = await prisma.prospect.count();
  const byVertical = await prisma.$queryRawUnsafe(
    `SELECT vertical, COUNT(*) as total FROM prospects GROUP BY vertical`
  ) as any[];

  log("📊", `Total prospectos: ${total}`);
  for (const row of byVertical) {
    log("  ", `${row.vertical}: ${row.total}`);
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
