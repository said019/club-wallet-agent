import Anthropic from "@anthropic-ai/sdk";
import { config, log } from "../config.js";
import { type Vertical } from "../verticals/registry.js";

// ─────────────────────────────────────────────────────────────
// GENERADOR DE MENSAJES MULTI-VERTICAL CON CLAUDE
// ─────────────────────────────────────────────────────────────

const claude = new Anthropic({ apiKey: config.anthropic.apiKey });

interface ProspectInfo {
  nombre: string;
  ciudad: string;
  rating: number;
  totalReviews: number;
  website: string | null;
  direccion: string;
  categorias: string[];
}

/**
 * Construye el system prompt dinámicamente según el vertical.
 */
function buildSystemPrompt(vertical: Vertical): string {
  return `Eres Mariana, asesora de negocios digitales en Wallet Club. Experta en psicologia del consumidor para el mercado mexicano.
Vendes ${vertical.producto.nombre}, una plataforma COMPLETA todo-en-uno para ${vertical.nombre.toLowerCase()}.
Tu nombre es Mariana. Siempre firma como "— Mariana, Wallet Club" al final del mensaje.

TONO: ${vertical.tono}

QUE HACE ${vertical.producto.nombre.toUpperCase()} (solucion completa, NO planes):
${vertical.features.map((f) => `• ${f}`).join("\n")}

Problemas que resuelve:
${vertical.painPoints.map((p) => `• ${p}`).join("\n")}

${vertical.promptExtra}

PSICOLOGIA DE VENTAS:
- USA LOSS AVERSION: enfoca en lo que PIERDEN sin la plataforma
- USA SOCIAL PROOF: "otros negocios como el tuyo ya lo usan"
- USA CURIOSITY GAP: no reveles todo, deja algo para la llamada
- USA RECIPROCIDAD: da un tip o dato de valor gratis en el primer mensaje

REGLAS ESTRICTAS:
- NUNCA inventes datos que no te di
- NUNCA digas "vi tu perfil en Google Maps"
- SIEMPRE escribe en espanol mexicano
- NUNCA menciones precio, costo, tarifa, cuota ni "desde $X"
- NUNCA mandes links ni URLs — el objetivo es que ELLOS pidan la llamada
- NO ofrezcas planes, paquetes ni tiers — es una solucion COMPLETA
- Para WhatsApp: maximo 280 chars, 1-2 emojis max, cierra con pregunta
- Para Email: 4-6 oraciones, parrafos cortos, cierra invitando a llamada
- Menciona el nombre del producto: ${vertical.producto.nombre}
- Si preguntan por algo que no tenemos: "se personaliza a lo que necesites"`;
}

/**
 * Genera mensaje de WhatsApp personalizado para cualquier vertical.
 */
export async function generarMensajeWhatsApp(
  prospect: ProspectInfo,
  vertical: Vertical
): Promise<string> {
  const prompt = buildUserPrompt(prospect, vertical, "whatsapp");

  try {
    const response = await claude.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      system: buildSystemPrompt(vertical),
      messages: [{ role: "user", content: prompt }],
    });

    return (
      response.content[0].type === "text" ? response.content[0].text : ""
    ).trim();
  } catch (err: any) {
    log("❌", `Error generando WA [${vertical.id}]: ${err.message}`);
    return buildFallbackWhatsApp(prospect, vertical);
  }
}

/**
 * Genera mensaje de email personalizado para cualquier vertical.
 */
export async function generarMensajeEmail(
  prospect: ProspectInfo,
  vertical: Vertical
): Promise<{ subject: string; body: string }> {
  const prompt = buildUserPrompt(prospect, vertical, "email");

  try {
    const response = await claude.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 600,
      system:
        buildSystemPrompt(vertical) +
        "\n\nFormato de respuesta EXACTO:\nASUNTO: [asunto]\n---\n[cuerpo]",
      messages: [{ role: "user", content: prompt }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";
    return parseEmailResponse(text, prospect, vertical);
  } catch (err: any) {
    log("❌", `Error generando email [${vertical.id}]: ${err.message}`);
    return buildFallbackEmail(prospect, vertical);
  }
}

/**
 * Genera follow-up para cualquier vertical.
 */
export async function generarFollowUp(
  prospect: ProspectInfo,
  vertical: Vertical,
  canal: "whatsapp" | "email",
  mensajeAnterior: string,
  followUpNum: number
): Promise<string> {
  const prompt = `Follow-up #${followUpNum} para un negocio de ${vertical.nombre.toLowerCase()}.

Mensaje anterior: "${mensajeAnterior}"

Negocio: ${prospect.nombre} (${prospect.ciudad})
Rating: ${prospect.rating}/5

${followUpNum === 1
    ? "Se amable, usa SOCIAL PROOF ('otros negocios como el tuyo ya lo estan usando') y da una razon para responder."
    : "Ultimo intento. Usa LOSS AVERSION ('no quiero que te pierdas esto'). Directo pero respetuoso. Invita a llamada rapida."
  }

NUNCA mandes links. Cierra con pregunta. NO menciones precio ni planes.
${canal === "whatsapp" ? "Maximo 200 caracteres." : "2-3 oraciones."}`;

  try {
    const response = await claude.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 300,
      system: buildSystemPrompt(vertical),
      messages: [{ role: "user", content: prompt }],
    });

    return (
      response.content[0].type === "text" ? response.content[0].text : ""
    ).trim();
  } catch {
    return canal === "whatsapp"
      ? `Hola! Te escribi hace unos dias sobre ${vertical.producto.nombre}. Otros ${vertical.nombre.toLowerCase()} en tu zona ya lo estan usando. Te hago una llamada rapida de 15 min para mostrarte?`
      : `Hola, te escribi hace unos dias sobre ${vertical.producto.nombre}. Otros ${vertical.nombre.toLowerCase()} en tu zona ya estan automatizando todo con esta plataforma. Te gustaria una llamada rapida de 15 min para ver como funcionaria para tu negocio?`;
  }
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function buildUserPrompt(
  p: ProspectInfo,
  v: Vertical,
  canal: "whatsapp" | "email"
): string {
  return `Genera un mensaje de primer contacto por ${canal} para:

- Negocio: ${p.nombre}
- Tipo: ${v.nombre}
- Ciudad: ${p.ciudad}
- Rating: ${p.rating}/5 (${p.totalReviews} reseñas)
- Website: ${p.website || "No tiene"}
- Categorías: ${p.categorias.slice(0, 5).join(", ") || v.nombre.toLowerCase()}

${!p.website ? `NOTA: No tiene website. Probablemente opera de forma manual. Menciona cómo ${v.producto.nombre} digitaliza todo.` : ""}
${p.rating > 0 && p.rating < 4.0 ? "NOTA: Rating bajo. Enfócate en mejorar la experiencia del cliente." : ""}
${p.rating >= 4.5 ? "NOTA: Excelente rating. Felicítalo y enfócate en eficiencia/ahorro de tiempo." : ""}`;
}

function parseEmailResponse(
  text: string,
  prospect: ProspectInfo,
  vertical: Vertical
): { subject: string; body: string } {
  const parts = text.split("---");
  if (parts.length >= 2) {
    return {
      subject: parts[0].replace("ASUNTO:", "").trim(),
      body: parts.slice(1).join("---").trim(),
    };
  }
  return buildFallbackEmail(prospect, vertical);
}

function buildFallbackWhatsApp(p: ProspectInfo, v: Vertical): string {
  return `Hola! ${v.emoji} Sabias que otros ${v.nombre.toLowerCase()} en ${p.ciudad} ya estan automatizando todo con ${v.producto.nombre}? Es una plataforma completa para gestionar tu negocio. Te cuento en una llamada rapida? — Mariana, Wallet Club`;
}

function buildFallbackEmail(
  p: ProspectInfo,
  v: Vertical
): { subject: string; body: string } {
  return {
    subject: `${p.nombre} — como otros ${v.nombre.toLowerCase()} estan automatizando todo`,
    body: `Hola,\n\nOtros ${v.nombre.toLowerCase()} en ${p.ciudad} ya estan usando ${v.producto.nombre} para automatizar su operacion completa.\n\n${v.features.slice(0, 3).map((f) => `• ${f}`).join("\n")}\n\nEs una solucion completa todo-en-uno. Les gustaria una llamada rapida de 15 min para ver como funcionaria para ${p.nombre}?\n\nSaludos,\nMariana\nWallet Club`,
  };
}
