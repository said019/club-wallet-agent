import "dotenv/config";

// ─────────────────────────────────────────────────────────────
// CONFIGURACIÓN CENTRAL
// ─────────────────────────────────────────────────────────────

export const config = {
  // Google Places
  google: {
    apiKey: env("GOOGLE_PLACES_API_KEY"),
  },

  // Evolution API (WhatsApp)
  evolution: {
    url: env("EVOLUTION_API_URL", "http://localhost:8080"),
    apiKey: env("EVOLUTION_API_KEY"),
    instanceName: env("EVOLUTION_INSTANCE_NAME", "fisioall-prospecting"),
  },

  // Resend (Email)
  resend: {
    apiKey: env("RESEND_API_KEY"),
    from: env("EMAIL_FROM", "FisioAll <hola@fisioall.com>"),
  },

  // Claude API
  anthropic: {
    apiKey: env("ANTHROPIC_API_KEY"),
  },

  // Webhook
  webhook: {
    url: env("WEBHOOK_URL", "http://localhost:3001/webhook/whatsapp"),
    port: parseInt(env("WEBHOOK_PORT", "3001")),
  },

  // URLs
  urls: {
    landing: env("LANDING_URL", "https://fisioall.com"),
    demo: env("DEMO_CALENDAR_URL", "https://cal.com/fisioall/demo"),
  },

  // Límites del agente
  limits: {
    maxWhatsappPorDia: parseInt(env("MAX_WHATSAPP_POR_DIA", "30")),
    maxEmailsPorDia: parseInt(env("MAX_EMAILS_POR_DIA", "100")),
    whatsappDelayMinSecs: parseInt(env("WHATSAPP_DELAY_MIN_SECS", "30")),
    whatsappDelayMaxSecs: parseInt(env("WHATSAPP_DELAY_MAX_SECS", "60")),
    followupDias: parseInt(env("FOLLOWUP_DIAS", "3")),
    maxFollowups: parseInt(env("MAX_FOLLOWUPS", "2")),
  },
} as const;

// ─────────────────────────────────────────────────────────────
// CIUDADES OBJETIVO (expandir según necesidad)
// ─────────────────────────────────────────────────────────────

export interface Ciudad {
  nombre: string;
  estado: string;
}

export let CIUDADES_MX: Ciudad[] = [
  { nombre: "Ciudad de México", estado: "CDMX" },
  { nombre: "Guadalajara", estado: "Jalisco" },
  { nombre: "Monterrey", estado: "Nuevo León" },
  { nombre: "Puebla", estado: "Puebla" },
  { nombre: "Querétaro", estado: "Querétaro" },
  { nombre: "Mérida", estado: "Yucatán" },
  { nombre: "León", estado: "Guanajuato" },
  { nombre: "Tijuana", estado: "Baja California" },
  { nombre: "Cancún", estado: "Quintana Roo" },
  { nombre: "San Luis Potosí", estado: "San Luis Potosí" },
  { nombre: "Aguascalientes", estado: "Aguascalientes" },
  { nombre: "Toluca", estado: "Estado de México" },
  { nombre: "Chihuahua", estado: "Chihuahua" },
  { nombre: "Morelia", estado: "Michoacán" },
  { nombre: "Oaxaca", estado: "Oaxaca" },
];

export function getCiudades(): Ciudad[] {
  return CIUDADES_MX;
}

export function agregarCiudad(nombre: string, estado: string): Ciudad[] {
  const existe = CIUDADES_MX.some(
    (c) => c.nombre.toLowerCase() === nombre.toLowerCase()
  );
  if (!existe) {
    CIUDADES_MX.push({ nombre, estado });
  }
  return CIUDADES_MX;
}

export function eliminarCiudad(nombre: string): Ciudad[] {
  CIUDADES_MX = CIUDADES_MX.filter(
    (c) => c.nombre.toLowerCase() !== nombre.toLowerCase()
  );
  return CIUDADES_MX;
}

export function reordenarCiudades(ciudades: Ciudad[]): Ciudad[] {
  CIUDADES_MX = ciudades;
  return CIUDADES_MX;
}

// Queries de búsqueda para Google Maps
export const SEARCH_QUERIES = [
  "fisioterapia consultorio",
  "fisioterapeuta",
  "rehabilitación física",
  "terapia física",
  "clínica fisioterapia",
  "consultorio fisioterapia",
];

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function env(key: string, fallback?: string): string {
  const val = process.env[key] ?? fallback;
  if (!val) throw new Error(`Variable de entorno faltante: ${key}`);
  return val;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export function randomDelay(minSecs: number, maxSecs: number): Promise<void> {
  const ms = (minSecs + Math.random() * (maxSecs - minSecs)) * 1000;
  return sleep(ms);
}

export function log(emoji: string, msg: string, ...args: any[]) {
  const timestamp = new Date().toLocaleTimeString("es-MX", { hour12: false });
  console.log(`[${timestamp}] ${emoji} ${msg}`, ...args);
}
