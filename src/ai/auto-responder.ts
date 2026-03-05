import Anthropic from "@anthropic-ai/sdk";
import { config, log } from "../config.js";
import { getVertical, type Vertical } from "../verticals/registry.js";

// -----------------------------------------------------------------
// AUTO-RESPONDER IA — Psicologia de ventas aplicada a WhatsApp
// -----------------------------------------------------------------
// REGLAS DE ORO:
// 1. NUNCA dar precio — primero que VEAN lo que hace la plataforma
// 2. NO mandar links de demo — el objetivo es AGENDAR UNA LLAMADA
// 3. Ofrecer la plataforma como solucion COMPLETA, no planes/paquetes
// 4. Si preguntan algo que no ofrecemos, decir que se personaliza
// 5. Usar psicologia: reciprocidad, loss aversion, social proof, scarcity

const claude = new Anthropic({ apiKey: config.anthropic.apiKey });

type Intencion =
  | "interesado"
  | "quiere_demo"
  | "no_interesado"
  | "no_contactar"
  | "pregunta"
  | "pregunta_precio"
  | "neutro";

interface ConversationContext {
  nombreNegocio: string;
  ciudad: string;
  verticalId: string;
  intencion: Intencion;
  mensajeProspect: string;
  mensajeAnteriorAgente: string | null;
  followUps: number;
}

/**
 * Genera una respuesta automatica segun la intencion del prospect.
 * Retorna null si NO se debe responder (ej: no_contactar).
 */
export async function generarAutoRespuesta(
  ctx: ConversationContext
): Promise<string | null> {
  const vertical = getVertical(ctx.verticalId);

  // No responder si pidio que no lo contacten
  if (ctx.intencion === "no_contactar") {
    return null;
  }

  // No interesado: un ultimo mensaje con loss aversion suave
  if (ctx.intencion === "no_interesado") {
    return buildRespuestaNoInteresado(vertical, ctx.nombreNegocio);
  }

  // Quiere llamada/demo: cerrar la cita directamente
  if (ctx.intencion === "quiere_demo") {
    return buildRespuestaLlamada(vertical, ctx.nombreNegocio);
  }

  // Pregunta de precio: deflectar con valor + agendar llamada
  if (ctx.intencion === "pregunta_precio") {
    return await generarRespuestaPrecio(vertical, ctx);
  }

  // Interesado, pregunta general o neutro: responder con IA + psicologia
  return await generarRespuestaIA(vertical, ctx);
}

// -----------------------------------------------------------------
// RESPUESTAS CON IA (Claude + Psicologia de Marketing)
// -----------------------------------------------------------------

async function generarRespuestaIA(
  vertical: Vertical,
  ctx: ConversationContext
): Promise<string> {
  const systemPrompt = buildAutoResponderSystem(vertical);
  const userPrompt = `El prospect "${ctx.nombreNegocio}" de ${ctx.ciudad} respondio a nuestro mensaje.

Mensaje anterior del agente: "${ctx.mensajeAnteriorAgente || "primer contacto"}"

Respuesta del prospect: "${ctx.mensajeProspect}"

Intencion detectada: ${ctx.intencion}
Numero de follow-ups previos: ${ctx.followUps}

Genera una respuesta por WhatsApp aplicando estas tecnicas:

PSICOLOGIA A USAR segun la intencion:
- Si es "interesado": usa RECIPROCIDAD (dale un tip o dato de valor gratis) + cierra con invitacion a llamada
- Si es "pregunta": responde la pregunta con autoridad, luego usa CURIOSITY GAP ("en la llamada te muestro algo que va a cambiar como operas")
- Si es "neutro": usa SOCIAL PROOF ("negocios como el tuyo en ${ctx.ciudad} ya lo estan usando") + pregunta abierta para enganchar

REGLAS ABSOLUTAS:
- NUNCA des precio, costo, tarifa, cuota, ni "desde $X"
- NUNCA mandes links. El objetivo es que el prospect PIDA la llamada o diga que si
- NO ofrezcas planes ni paquetes — es una solucion COMPLETA todo-en-uno
- Si pregunta por algo que NO tenemos, di que la plataforma se personaliza a sus necesidades
- Maximo 300 caracteres. Es WhatsApp, no email
- Cierra con pregunta que invite a responder (no con link)
- 1-2 emojis max`;

  try {
    const response = await claude.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    return (
      response.content[0].type === "text" ? response.content[0].text : ""
    ).trim();
  } catch (err: any) {
    log("err", `Error auto-respuesta IA [${vertical.id}]: ${err.message}`);
    return buildFallbackInteresado(vertical, ctx.nombreNegocio);
  }
}

async function generarRespuestaPrecio(
  vertical: Vertical,
  ctx: ConversationContext
): Promise<string> {
  const systemPrompt = buildAutoResponderSystem(vertical);
  const userPrompt = `El prospect "${ctx.nombreNegocio}" de ${ctx.ciudad} pregunto por el PRECIO.

Su mensaje: "${ctx.mensajeProspect}"

REGLA ABSOLUTA: NO des precio, ni rango, ni "desde X", ni menciones planes o paquetes.

TECNICAS PSICOLOGICAS A APLICAR:
1. VALIDACION: "que bueno que preguntas" (reciprocidad emocional)
2. REFRAME: cambia la conversacion de "cuanto cuesta" a "cuanto estas perdiendo sin esto" (loss aversion)
3. SOCIAL PROOF: menciona que negocios similares ya lo usan
4. CURIOSITY GAP: menciona 2 funciones clave que le resolverian la vida pero no expliques todo
5. CIERRE SUAVE: invitalo a una llamada rapida de 15 min donde le muestras TODO y le arman algo a su medida
6. NO mandes ningun link — que el prospect diga "si" o "cuando"

Maximo 350 caracteres. WhatsApp. 1-2 emojis max.`;

  try {
    const response = await claude.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 350,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    return (
      response.content[0].type === "text" ? response.content[0].text : ""
    ).trim();
  } catch (err: any) {
    log("err", `Error respuesta precio [${vertical.id}]: ${err.message}`);
    return `Buena pregunta! Mas que el costo, lo importante es cuanto estas dejando de ganar sin un sistema como ${vertical.producto.nombre}. Te puedo mostrar en 15 min como funciona para negocios como ${ctx.nombreNegocio}. Te late una llamada rapida? — Mariana`;
  }
}

// -----------------------------------------------------------------
// SYSTEM PROMPT — Psicologia de Marketing + Social Selling
// -----------------------------------------------------------------

function buildAutoResponderSystem(vertical: Vertical): string {
  return `Eres Mariana, asesora de negocios digitales en Wallet Club. Experta en psicologia del consumidor. Vendes ${vertical.producto.nombre}, una plataforma COMPLETA todo-en-uno para ${vertical.nombre.toLowerCase()}.
Tu nombre es Mariana. Firma como "— Mariana" al final.

PERSONALIDAD: ${vertical.tono}
Canal: WhatsApp. Maximo 300 chars. Casual, directo, humano. 1-2 emojis max.

=== QUE HACE ${vertical.producto.nombre.toUpperCase()} (solucion completa, NO planes) ===
${vertical.features.map((f) => `- ${f}`).join("\n")}

=== PROBLEMAS QUE RESUELVE ===
${vertical.painPoints.map((p) => `- ${p}`).join("\n")}

${vertical.promptExtra}

=== PSICOLOGIA DE VENTAS (aplica en cada mensaje) ===

RECIPROCIDAD: Da valor primero (un tip, un dato, una observacion sobre su negocio) antes de pedir algo.

LOSS AVERSION: Enmarca en terminos de lo que PIERDE sin la plataforma, no lo que gana con ella.
"Cuantos clientes se te van por no dar seguimiento?" > "Gana mas clientes"

SOCIAL PROOF: Menciona que otros negocios similares ya lo usan (sin inventar nombres).
"Otros [tipo negocio] en [ciudad] ya estan automatizando esto"

CURIOSITY GAP: No reveles todo. Deja algo para la llamada.
"Hay una funcion que le va a encantar, en la llamada te la muestro"

COMMITMENT & CONSISTENCY: Haz preguntas donde la respuesta natural sea "si".
"Tu tambien pierdes citas por no tener recordatorios automaticos, verdad?"

SCARCITY (solo si natural): "Esta semana tengo unos horarios disponibles para mostrarte"

FOOT IN THE DOOR: Pide algo pequeno primero (responder una pregunta, confirmar un dato) antes de pedir la llamada.

=== REGLAS ESTRICTAS ===
1. NUNCA menciones precio, costo, tarifa, cuota, mensualidad, ni "desde $X"
2. NUNCA mandes links ni URLs — el objetivo es que EL PROSPECT pida la llamada
3. NO ofrezcas planes, paquetes ni tiers — es una solucion COMPLETA
4. Si preguntan por algo que NO tenemos: "la plataforma se personaliza a lo que necesites, en la llamada vemos tu caso"
5. SIEMPRE responde en espanol mexicano
6. El objetivo FINAL es agendar una llamada/videollamada de 15 min
7. NUNCA digas "agenda aqui" ni mandes calendly/cal.com — tu pide horario directo: "te late manana a las 11?"
8. Se breve. Es WhatsApp, no un email
9. No inventes datos del negocio del prospect
10. Si el prospect ya dijo que si a la llamada, confirma horario y despidete`;
}

// -----------------------------------------------------------------
// RESPUESTAS PREDEFINIDAS (sin IA)
// -----------------------------------------------------------------

function buildRespuestaNoInteresado(
  vertical: Vertical,
  nombre: string
): string {
  // Loss aversion suave + puerta abierta
  return `Entendido, ${nombre.split(" ")[0]}! Sin problema. Solo para que lo tengas en cuenta: otros ${vertical.nombre.toLowerCase()} en tu zona ya estan automatizando todo esto y les esta funcionando muy bien. Si en algun momento quieres verlo, aqui estamos. Exito! — Mariana`;
}

function buildRespuestaLlamada(vertical: Vertical, nombre: string): string {
  // Cierre directo — sin link, pide horario
  return `Perfecto! Te hago una llamada rapida de 15 min para mostrarte como funciona ${vertical.producto.nombre} con todo lo que incluye para ${nombre}. Que dia y hora te queda mejor esta semana? — Mariana`;
}

function buildFallbackInteresado(
  vertical: Vertical,
  nombre: string
): string {
  const feature = vertical.features[0];
  // Curiosity gap + cierre suave
  return `Que bien que te interesa! ${vertical.producto.nombre} tiene cosas que van a cambiar como operas ${nombre.split(" ")[0]}, como ${feature.toLowerCase()}. Te cuento en 15 min por llamada? Que horario te funciona? — Mariana`;
}

// -----------------------------------------------------------------
// DETECCION DE INTENCION MEJORADA (con precio)
// -----------------------------------------------------------------

export function detectarIntencion(texto: string): Intencion {
  const lower = texto.toLowerCase().trim();

  // No contactar
  const noContactar = [
    "no me escribas", "no me contactes", "no me mandes",
    "spam", "bloquear", "deja de", "elimina mi", "borra mi",
  ];
  if (noContactar.some((kw) => lower.includes(kw))) return "no_contactar";

  // No interesado
  const noInteresado = [
    "no me interesa", "no gracias", "no necesito",
    "no estoy interesado", "ya tengo", "no por el momento",
    "ahora no", "no thank",
  ];
  if (noInteresado.some((kw) => lower.includes(kw))) return "no_interesado";

  // Pregunta de precio (ANTES de quiere_demo para capturarlo)
  const precio = [
    "precio", "costo", "cuanto cuesta", "cuanto vale",
    "tarifa", "cuota", "mensualidad", "paquete",
    "plan", "cotizacion", "cotizar", "presupuesto",
    "cuanto es", "cuanto cobran", "cuanto sale",
  ];
  if (precio.some((kw) => lower.includes(kw))) return "pregunta_precio";

  // Quiere llamada/demo
  const quiereDemo = [
    "demo", "mostrar", "ensenar", "ver como",
    "agenda", "cuando", "horario", "disponib",
    "reunion", "llamada", "videollamada", "zoom", "meet",
    "si dale", "si va", "si me late", "claro que si",
    "a que hora", "que dia",
  ];
  if (quiereDemo.some((kw) => lower.includes(kw))) return "quiere_demo";

  // Interesado
  const interesado = [
    "si", "me interesa", "cuentame", "dime mas",
    "funciona", "suena bien", "interesante", "claro",
    "va", "sale", "orale", "perfecto", "mandame", "enviame",
  ];
  if (interesado.some((kw) => lower.includes(kw))) return "interesado";

  // Pregunta general
  if (lower.includes("?") || lower.startsWith("que") || lower.startsWith("como")) {
    return "pregunta";
  }

  return "neutro";
}
