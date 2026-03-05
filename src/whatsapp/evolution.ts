import axios, { type AxiosInstance } from "axios";
import { config, log } from "../config.js";

// ─────────────────────────────────────────────────────────────
// EVOLUTION API v2 — Cliente WhatsApp
// ─────────────────────────────────────────────────────────────

const api: AxiosInstance = axios.create({
  baseURL: config.evolution.url,
  headers: {
    "Content-Type": "application/json",
    apikey: config.evolution.apiKey,
  },
  timeout: 15000,
});

const INSTANCE = config.evolution.instanceName;

// ─────────────────────────────────────────────────────────────
// SETUP (ejecutar una sola vez)
// ─────────────────────────────────────────────────────────────

/**
 * Crea una instancia de WhatsApp en Evolution.
 * Retorna un QR code en base64 para escanear con WhatsApp.
 */
export async function crearInstancia(): Promise<{
  qrCode: string | null;
  status: string;
}> {
  try {
    const { data } = await api.post("/instance/create", {
      instanceName: INSTANCE,
      integration: "WHATSAPP-BAILEYS",
      qrcode: true,
      webhook: {
        url: config.webhook.url,
        byEvents: true,
        events: [
          "MESSAGES_UPSERT", // mensajes recibidos
          "CONNECTION_UPDATE", // cambios de conexión
        ],
      },
      websocket: false,
    });

    log("✅", "Instancia de Evolution creada");

    return {
      qrCode: data.qrcode?.base64 || null,
      status: data.instance?.status || "unknown",
    };
  } catch (err: any) {
    // Si ya existe, intentar obtener QR
    if (err.response?.status === 409 || err.response?.status === 403) {
      log("ℹ️", "Instancia ya existe, obteniendo QR...");
      return await obtenerQR();
    }
    const msg = err.response?.data?.message || err.response?.data?.error || err.message;
    log("❌", `Error creando instancia: ${msg}`);
    throw new Error(`Evolution API: ${msg}`);
  }
}

/**
 * Obtiene el QR code de una instancia existente.
 */
export async function obtenerQR(): Promise<{
  qrCode: string | null;
  status: string;
}> {
  const { data } = await api.get(`/instance/connect/${INSTANCE}`);
  return {
    qrCode: data.base64 || null,
    status: data.instance?.state || "unknown",
  };
}

/**
 * Verifica el estado de la conexión.
 */
export async function verificarConexion(): Promise<{
  connected: boolean;
  state: string;
  phone: string | null;
}> {
  try {
    const { data } = await api.get(
      `/instance/connectionState/${INSTANCE}`
    );
    return {
      connected: data.instance?.state === "open",
      state: data.instance?.state || "disconnected",
      phone: data.instance?.phoneConnected || null,
    };
  } catch {
    return { connected: false, state: "error", phone: null };
  }
}

// ─────────────────────────────────────────────────────────────
// ENVÍO DE MENSAJES
// ─────────────────────────────────────────────────────────────

export interface SendResult {
  ok: boolean;
  messageId: string | null;
  error: string | null;
}

/**
 * Envía un mensaje de texto por WhatsApp.
 */
export async function enviarTexto(
  telefono: string,
  mensaje: string
): Promise<SendResult> {
  const numero = formatearNumeroMX(telefono);

  try {
    const { data } = await api.post(`/message/sendText/${INSTANCE}`, {
      number: numero,
      text: mensaje,
    });

    log("📱", `WhatsApp enviado a ${numero}`);
    return {
      ok: true,
      messageId: data.key?.id || null,
      error: null,
    };
  } catch (err: any) {
    const errorMsg = err.response?.data?.message || err.message;
    log("❌", `Error WhatsApp a ${numero}: ${errorMsg}`);
    return { ok: false, messageId: null, error: errorMsg };
  }
}

/**
 * Envía un mensaje con imagen (ej: banner de FisioAll).
 */
export async function enviarConImagen(
  telefono: string,
  mensaje: string,
  imagenUrl: string
): Promise<SendResult> {
  const numero = formatearNumeroMX(telefono);

  try {
    const { data } = await api.post(`/message/sendMedia/${INSTANCE}`, {
      number: numero,
      media: imagenUrl,
      mediatype: "image",
      caption: mensaje,
    });

    log("🖼️", `WhatsApp con imagen enviado a ${numero}`);
    return {
      ok: true,
      messageId: data.key?.id || null,
      error: null,
    };
  } catch (err: any) {
    const errorMsg = err.response?.data?.message || err.message;
    log("❌", `Error WhatsApp media a ${numero}: ${errorMsg}`);
    return { ok: false, messageId: null, error: errorMsg };
  }
}

/**
 * Verifica si un número tiene WhatsApp.
 */
export async function verificarNumero(
  telefono: string
): Promise<boolean> {
  const numero = formatearNumeroMX(telefono);

  try {
    const { data } = await api.post(
      `/chat/whatsappNumbers/${INSTANCE}`,
      { numbers: [numero] }
    );
    return data?.[0]?.exists === true;
  } catch {
    return false; // En caso de error, asumir que sí tiene
  }
}

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

/**
 * Formatea un número telefónico mexicano al formato internacional.
 * Entrada: "55 1234 5678", "5512345678", "+52 55 1234 5678", etc.
 * Salida: "5215512345678" (código país + número sin lada)
 */
export function formatearNumeroMX(tel: string): string {
  // Limpiar todo excepto dígitos
  let num = tel.replace(/[^0-9]/g, "");

  // Si ya tiene 52 al inicio (código país México)
  if (num.startsWith("52") && num.length >= 12) {
    return num;
  }

  // Si empieza con 1 (formato viejo de larga distancia), quitar
  if (num.startsWith("1") && num.length === 11) {
    num = num.slice(1);
  }

  // Si es número de 10 dígitos (formato estándar MX)
  if (num.length === 10) {
    return `52${num}`;
  }

  // Si nada matchea, devolver como está con 52 prefijo
  return `52${num}`;
}
