import { prisma } from "../db/prisma.js";
import { getVertical, listarVerticales } from "../verticals/registry.js";

export async function mostrarStats() {
  const verticales = listarVerticales();

  console.log("\n╔═══════════════════════════════════════════════════════════╗");
  console.log("║     📊 AGENTE MULTI-VERTICAL — ESTADÍSTICAS             ║");
  console.log("╚═══════════════════════════════════════════════════════════╝\n");

  // Stats globales
  const total = await prisma.prospect.count();
  const contactados = await prisma.prospect.count({ where: { estado: { not: "nuevo" } } });
  const respondieron = await prisma.prospect.count({
    where: { estado: { in: ["respondio", "interesado", "demo_agendada", "convertido"] } },
  });
  const convertidos = await prisma.prospect.count({ where: { estado: "convertido" } });
  const tasa = contactados > 0 ? Math.round((respondieron / contactados) * 100) : 0;

  console.log(`  Total prospects:     ${total}`);
  console.log(`  Contactados:         ${contactados}`);
  console.log(`  Respondieron:        ${respondieron} (${tasa}%)`);
  console.log(`  Convertidos:         ${convertidos}`);
  console.log();

  // Stats por vertical
  console.log("  ── POR VERTICAL ──────────────────────────────────────");
  console.log("  Vertical          │ Total │ Contact │ Respond │ Tasa");
  console.log("  ──────────────────┼───────┼─────────┼─────────┼──────");

  for (const v of verticales) {
    const vTotal = await prisma.prospect.count({ where: { vertical: v.id } });
    const vContactados = await prisma.prospect.count({
      where: { vertical: v.id, estado: { not: "nuevo" } },
    });
    const vRespondieron = await prisma.prospect.count({
      where: {
        vertical: v.id,
        estado: { in: ["respondio", "interesado", "demo_agendada", "convertido"] },
      },
    });
    const vTasa = vContactados > 0 ? Math.round((vRespondieron / vContactados) * 100) : 0;

    console.log(
      `  ${v.emoji} ${v.nombre.padEnd(16)} │ ${String(vTotal).padStart(5)} │ ${String(vContactados).padStart(7)} │ ${String(vRespondieron).padStart(7)} │ ${String(vTasa).padStart(3)}%`
    );
  }

  // Top ciudades
  console.log("\n  ── TOP CIUDADES ──────────────────────────────────────");
  const porCiudad = await prisma.prospect.groupBy({
    by: ["ciudad"],
    _count: true,
    orderBy: { _count: { ciudad: "desc" } },
    take: 10,
  });
  for (const c of porCiudad) {
    console.log(`  📍 ${c.ciudad.padEnd(22)} ${c._count} prospects`);
  }

  // Funnel completo
  console.log("\n  ── FUNNEL ────────────────────────────────────────────");
  const porEstado = await prisma.prospect.groupBy({ by: ["estado"], _count: true });
  const emojis: Record<string, string> = {
    nuevo: "⚪", en_cola: "⏳", contactado: "📨", respondio: "💬",
    interesado: "🔥", demo_agendada: "📅", convertido: "🎉",
    no_interesado: "👎", no_contactar: "🚫", rebotado: "❌",
  };
  for (const e of porEstado.sort((a, b) => b._count - a._count)) {
    console.log(`  ${emojis[e.estado] || "  "} ${e.estado.padEnd(18)} ${e._count}`);
  }

  console.log("\n═══════════════════════════════════════════════════════════\n");
}
