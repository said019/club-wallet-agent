import "dotenv/config";
import { generarAutoRespuesta, detectarIntencion } from "./ai/auto-responder.js";

// -----------------------------------------------------------------
// SIMULACION DE CONVERSACION — Prueba del auto-responder
// -----------------------------------------------------------------
// Simula una conversacion completa con un prospect de fisioterapia
// para ver como responde el agente en cada escenario.

const VERTICAL = "fisio";
const PROSPECT = "Centro de Rehabilitacion Vital";
const CIUDAD = "Guadalajara";

interface MensajeSimulado {
  turno: number;
  rol: "prospect" | "agente";
  mensaje: string;
  intencion?: string;
}

const CONVERSACION_PROSPECT = [
  // 1. Respuesta neutra inicial
  "Hola, quien eres?",
  // 2. Pregunta general
  "Como funciona tu plataforma?",
  // 3. Muestra interes
  "Suena interesante, cuentame mas",
  // 4. Pregunta por precio (la prueba clave)
  "Y cuanto cuesta? Cual es el precio mensual?",
  // 5. Quiere demo
  "Ok me interesa verlo, cuando podemos agendar una demo?",
];

const CONVERSACION_EXTRAS = [
  // Escenarios adicionales individuales
  { msg: "No gracias, ya tenemos un sistema", desc: "NO INTERESADO" },
  { msg: "Deja de mandarme mensajes, esto es spam", desc: "NO CONTACTAR" },
  { msg: "Que tipos de ejercicios tienen en la biblioteca?", desc: "PREGUNTA GENERAL" },
  { msg: "Cuanto cobran? Tienen algun paquete o plan?", desc: "PREGUNTA PRECIO (variante)" },
  { msg: "Va, sale, mandame el link", desc: "INTERESADO DIRECTO" },
];

async function simularConversacion() {
  console.log("\n" + "=".repeat(70));
  console.log("  SIMULACION DE CONVERSACION COMPLETA");
  console.log("  Prospect: " + PROSPECT + " | Ciudad: " + CIUDAD);
  console.log("  Vertical: " + VERTICAL);
  console.log("=".repeat(70) + "\n");

  let mensajeAnteriorAgente: string | null = null;
  let followUps = 0;

  for (let i = 0; i < CONVERSACION_PROSPECT.length; i++) {
    const msg = CONVERSACION_PROSPECT[i];
    const intencion = detectarIntencion(msg);

    console.log(`--- Turno ${i + 1} ---`);
    console.log(`PROSPECT: "${msg}"`);
    console.log(`Intencion detectada: [${intencion}]`);

    const respuesta = await generarAutoRespuesta({
      nombreNegocio: PROSPECT,
      ciudad: CIUDAD,
      verticalId: VERTICAL,
      intencion,
      mensajeProspect: msg,
      mensajeAnteriorAgente,
      followUps,
    });

    if (respuesta) {
      console.log(`AGENTE: "${respuesta}"`);
      mensajeAnteriorAgente = respuesta;
    } else {
      console.log(`AGENTE: [no responde]`);
    }
    console.log("");
  }

  // --- Escenarios individuales ---
  console.log("\n" + "=".repeat(70));
  console.log("  ESCENARIOS ADICIONALES (independientes)");
  console.log("=".repeat(70) + "\n");

  for (const extra of CONVERSACION_EXTRAS) {
    const intencion = detectarIntencion(extra.msg);

    console.log(`--- ${extra.desc} ---`);
    console.log(`PROSPECT: "${extra.msg}"`);
    console.log(`Intencion detectada: [${intencion}]`);

    const respuesta = await generarAutoRespuesta({
      nombreNegocio: PROSPECT,
      ciudad: CIUDAD,
      verticalId: VERTICAL,
      intencion,
      mensajeProspect: extra.msg,
      mensajeAnteriorAgente: "Hola! Vi que manejan rehabilitacion fisica en Guadalajara. FisioAll les ayuda a digitalizar su consultorio.",
      followUps: 0,
    });

    if (respuesta) {
      console.log(`AGENTE: "${respuesta}"`);
    } else {
      console.log(`AGENTE: [no responde - marcado como ${intencion}]`);
    }
    console.log("");
  }

  console.log("=".repeat(70));
  console.log("  FIN DE SIMULACION");
  console.log("=".repeat(70) + "\n");
}

simularConversacion().catch(console.error);
