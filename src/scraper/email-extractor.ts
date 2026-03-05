import axios from "axios";
import * as cheerio from "cheerio";
import { log, sleep } from "../config.js";

// ─────────────────────────────────────────────────────────────
// EXTRACTOR DE EMAILS DESDE WEBSITES
// ─────────────────────────────────────────────────────────────

const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

// Dominios de email que debemos ignorar
const BLACKLIST_DOMAINS = [
  "example.com",
  "sentry.io",
  "wixpress.com",
  "wordpress.org",
  "w3.org",
  "schema.org",
  "googleapis.com",
  "google.com",
  "facebook.com",
  "twitter.com",
  "instagram.com",
  "gravatar.com",
];

// Páginas donde suele estar el email de contacto
const CONTACT_PATHS = [
  "/contacto",
  "/contact",
  "/nosotros",
  "/about",
  "/sobre-nosotros",
  "/about-us",
];

/**
 * Extrae emails de un website, buscando en la página principal
 * y en páginas de contacto comunes.
 */
export async function extraerEmail(website: string): Promise<string | null> {
  const emails = new Set<string>();

  // 1. Buscar en página principal
  const mainEmails = await extraerEmailsDeUrl(website);
  mainEmails.forEach((e) => emails.add(e));

  // 2. Si no encontramos, buscar en páginas de contacto
  if (emails.size === 0) {
    const baseUrl = new URL(website).origin;
    for (const path of CONTACT_PATHS) {
      try {
        const contactEmails = await extraerEmailsDeUrl(baseUrl + path);
        contactEmails.forEach((e) => emails.add(e));
        if (emails.size > 0) break;
        await sleep(500);
      } catch {
        // Ignorar si la página no existe
      }
    }
  }

  // 3. Filtrar y priorizar
  const filtrados = Array.from(emails).filter(validarEmail);

  if (filtrados.length === 0) return null;

  // Priorizar emails que parezcan de contacto
  const prioridad = filtrados.find(
    (e) =>
      e.startsWith("contacto") ||
      e.startsWith("info") ||
      e.startsWith("hola") ||
      e.startsWith("citas") ||
      e.startsWith("recepcion") ||
      e.startsWith("fisio")
  );

  return prioridad || filtrados[0];
}

/**
 * Extrae todos los emails de una URL.
 */
async function extraerEmailsDeUrl(url: string): Promise<string[]> {
  try {
    const { data: html } = await axios.get(url, {
      timeout: 8000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      },
      maxRedirects: 3,
    });

    const emails: string[] = [];

    // Buscar en HTML raw
    const rawMatches = html.match(EMAIL_REGEX) || [];
    emails.push(...rawMatches);

    // Buscar en enlaces mailto:
    const $ = cheerio.load(html);
    $('a[href^="mailto:"]').each((_, el) => {
      const href = $(el).attr("href") || "";
      const email = href.replace("mailto:", "").split("?")[0].trim();
      if (email) emails.push(email);
    });

    return [...new Set(emails.map((e) => e.toLowerCase()))];
  } catch {
    return [];
  }
}

/**
 * Valida que un email es real y no es basura.
 */
function validarEmail(email: string): boolean {
  const lower = email.toLowerCase();

  // Verificar formato básico
  if (!EMAIL_REGEX.test(lower)) return false;

  // Verificar que no sea de un dominio blacklisted
  const domain = lower.split("@")[1];
  if (BLACKLIST_DOMAINS.some((d) => domain.includes(d))) return false;

  // Verificar que no sea un email generado/placeholder
  if (lower.includes("noreply") || lower.includes("no-reply")) return false;
  if (lower.includes("test@") || lower.includes("demo@")) return false;
  if (lower.length > 60) return false;

  return true;
}

/**
 * Extrae emails de múltiples prospects en batch.
 */
export async function extraerEmailsBatch(
  prospects: { website: string | null; placeId: string }[]
): Promise<Map<string, string | null>> {
  const resultados = new Map<string, string | null>();

  for (const p of prospects) {
    if (!p.website) {
      resultados.set(p.placeId, null);
      continue;
    }

    log("🌐", `Extrayendo email de ${p.website}...`);
    const email = await extraerEmail(p.website);
    resultados.set(p.placeId, email);

    if (email) {
      log("📧", `  → ${email}`);
    }

    await sleep(1000); // No saturar los websites
  }

  return resultados;
}
