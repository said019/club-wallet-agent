import "dotenv/config";
import { log } from "../config.js";
import { crearInstancia, verificarConexion } from "../whatsapp/evolution.js";
import fs from "node:fs";

// ─────────────────────────────────────────────────────────────
// SCRIPT: Configurar instancia de Evolution API
// ─────────────────────────────────────────────────────────────
// Uso: npm run setup:evolution
// → Crea instancia y muestra QR code para escanear con WhatsApp

async function main() {
  log("📱", "Configurando Evolution API...");

  // Verificar si ya está conectado
  const conn = await verificarConexion();
  if (conn.connected) {
    log("✅", `Ya estás conectado con el número ${conn.phone}`);
    return;
  }

  // Crear instancia y obtener QR
  const { qrCode, status } = await crearInstancia();

  if (!qrCode) {
    log("⚠️", `Estado: ${status}. No se pudo obtener QR.`);
    log("💡", "Asegúrate de que Evolution API está corriendo:");
    log("  ", "cd docker && docker compose up -d");
    process.exit(1);
  }

  // Guardar QR como imagen para escanear
  const qrBase64 = qrCode.replace(/^data:image\/\w+;base64,/, "");
  const qrPath = "qr-whatsapp.png";
  fs.writeFileSync(qrPath, Buffer.from(qrBase64, "base64"));

  console.log("\n╔════════════════════════════════════════════╗");
  console.log("║                                            ║");
  console.log("║  📱 ESCANEA EL QR CON WHATSAPP            ║");
  console.log("║                                            ║");
  console.log("║  1. Abre WhatsApp en tu celular            ║");
  console.log("║  2. Ve a Ajustes → Dispositivos vinculados ║");
  console.log("║  3. Toca 'Vincular un dispositivo'         ║");
  console.log(`║  4. Escanea el archivo: ${qrPath.padEnd(18)}║`);
  console.log("║                                            ║");
  console.log("║  ⚠️  USA UN NÚMERO DEDICADO, NO PERSONAL  ║");
  console.log("║                                            ║");
  console.log("╚════════════════════════════════════════════╝\n");

  log("💾", `QR guardado en: ${qrPath}`);
  log("💡", "Después de escanear, ejecuta de nuevo para verificar la conexión.");

  process.exit(0);
}

main().catch((err) => {
  log("❌", err.message);
  process.exit(1);
});
