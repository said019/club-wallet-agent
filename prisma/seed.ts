import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CAMPANAS = [
  { id: "camp-fisio",     vertical: "fisio",           nombre: "Fisioterapeutas — México" },
  { id: "camp-spa",       vertical: "spa",             nombre: "Spas — México" },
  { id: "camp-unas",      vertical: "unas",            nombre: "Salones de Uñas — México" },
  { id: "camp-pestanas",  vertical: "pestanas",        nombre: "Estudios de Pestañas — México" },
  { id: "camp-barberia",  vertical: "barberia",        nombre: "Barberías — México" },
  { id: "camp-fitness",   vertical: "fitness",         nombre: "Studios Fitness — México" },
  { id: "camp-cycling",   vertical: "cycling",         nombre: "Studios Cycling — México" },
  { id: "camp-canina",    vertical: "estetica_canina", nombre: "Estéticas Caninas — México" },
  { id: "camp-padel",     vertical: "padel",           nombre: "Canchas de Pádel — México" },
];

async function main() {
  for (const c of CAMPANAS) {
    await prisma.campana.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        vertical: c.vertical,
        nombre: c.nombre,
        ciudades: JSON.stringify(["Ciudad de México", "Guadalajara", "Monterrey", "Puebla", "Querétaro"]),
        maxPorDia: 30,
      },
    });
    console.log(`  ✅ Campaña: ${c.nombre}`);
  }

  console.log(`\n  ${CAMPANAS.length} campañas creadas. Ejecuta: npm run list`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
