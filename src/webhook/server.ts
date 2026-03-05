import http from "node:http";
import { prisma } from "../db/prisma.js";
import { config, log, randomDelay } from "../config.js";
import {
  enviarTexto,
  verificarConexion,
  crearInstancia,
  obtenerQR,
} from "../whatsapp/evolution.js";
import {
  generarAutoRespuesta,
  detectarIntencion,
} from "../ai/auto-responder.js";
import {
  getKPIs, getStatsPorVertical, getStatsPorCiudad,
  getFunnel, getProspects, getMensajesProspect,
  getLogsRecientes, getActividadReciente, getActividadDiaria,
  getCampanas,
  getConfigCiudades, addCiudad, removeCiudad, setCiudades,
} from "../dashboard/api.js";
import { getDashboardHTML } from "../dashboard/ui.js";

// -----------------------------------------------------------------
// WEBHOOK — Recibe respuestas de WhatsApp via Evolution API
// -----------------------------------------------------------------

/**
 * Inicia el servidor webhook para recibir eventos de Evolution API.
 */
export function iniciarWebhookServer(): http.Server {
  const server = http.createServer(async (req, res) => {
    // Health check
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }));
      return;
    }

    // Dashboard UI
    if (req.method === "GET" && (req.url === "/" || req.url === "/dashboard")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(getDashboardHTML());
      return;
    }

    // Dashboard API
    if (req.method === "GET" && req.url?.startsWith("/api/")) {
      try {
        const result = await handleApiRoute(req.url);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err: any) {
        res.writeHead(err.status || 500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // WhatsApp API (POST actions)
    if (req.method === "POST" && req.url?.startsWith("/api/whatsapp/")) {
      try {
        const result = await handleWhatsAppAction(req.url);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err: any) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // Config API (POST actions — ciudades CRUD)
    if (req.method === "POST" && req.url?.startsWith("/api/config/")) {
      try {
        const body = await parseBody(req);
        const result = await handleConfigAction(req.url, body);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err: any) {
        res.writeHead(err.status || 500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // Webhook de Evolution
    if (req.method === "POST" && req.url === "/webhook/whatsapp") {
      try {
        const body = await parseBody(req);
        await procesarEvento(body);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
      } catch (err: any) {
        log("x", `Error webhook: ${err.message}`);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // 404
    res.writeHead(404);
    res.end("Not found");
  });

  server.listen(config.webhook.port, () => {
    log("web", `Webhook server escuchando en puerto ${config.webhook.port}`);
  });

  return server;
}

// -----------------------------------------------------------------
// PROCESAMIENTO DE EVENTOS
// -----------------------------------------------------------------

async function procesarEvento(body: any) {
  const event = body.event;

  switch (event) {
    case "messages.upsert":
      await procesarMensajeRecibido(body.data);
      break;

    case "connection.update":
      log("conn", `WhatsApp: ${body.data?.state || "unknown"}`);
      break;

    default:
      break;
  }
}

/**
 * Procesa un mensaje recibido por WhatsApp y responde automaticamente.
 */
async function procesarMensajeRecibido(data: any) {
  // Ignorar mensajes enviados por nosotros
  if (data.key?.fromMe) return;

  const remoteJid = data.key?.remoteJid || "";
  const telefono = remoteJid.replace("@s.whatsapp.net", "");

  // Extraer texto del mensaje
  const texto =
    data.message?.conversation ||
    data.message?.extendedTextMessage?.text ||
    data.message?.imageMessage?.caption ||
    "";

  // Ignorar mensajes no textuales
  if (!texto) {
    log("skip", `Mensaje no textual de ${telefono}`);
    return;
  }

  log("msg", `Respuesta de ${telefono}: "${texto.substring(0, 100)}"`);

  // Buscar el prospect en DB
  const prospect = await prisma.prospect.findFirst({
    where: {
      OR: [
        { telefono: { contains: telefono.slice(-10) } },
        { telefono: { contains: telefono } },
      ],
    },
  });

  if (!prospect) {
    log("warn", `Prospect no encontrado para ${telefono}`);
    return;
  }

  // Detectar intencion con el nuevo detector (incluye pregunta_precio)
  const intencion = detectarIntencion(texto);

  // Mapear a estado del funnel
  const nuevoEstado = mapearEstado(intencion, prospect.estado);

  // Actualizar prospect
  await prisma.prospect.update({
    where: { id: prospect.id },
    data: {
      estado: nuevoEstado as any,
      ultimaRespuesta: texto,
      fechaRespuesta: new Date(),
    },
  });

  // Guardar mensaje entrante
  await prisma.mensaje.create({
    data: {
      prospectId: prospect.id,
      canal: "whatsapp",
      direccion: "entrada",
      contenido: texto,
      tipo: "texto",
      enviado: true,
      enviadoAt: new Date(),
    },
  });

  log(
    "funnel",
    `${prospect.nombre}: ${prospect.estado} -> ${nuevoEstado} (${intencion})`
  );

  // --- AUTO-RESPUESTA ---
  // No responder si ya esta en no_contactar
  if (nuevoEstado === "no_contactar") {
    log("stop", `${prospect.nombre}: marcado como no_contactar, no se responde`);
    return;
  }

  // Delay para parecer humano (5-15 seg)
  await randomDelay(5, 15);

  // Generar respuesta con IA
  const respuesta = await generarAutoRespuesta({
    nombreNegocio: prospect.nombre,
    ciudad: prospect.ciudad,
    verticalId: prospect.vertical,
    intencion,
    mensajeProspect: texto,
    mensajeAnteriorAgente: prospect.mensajeEnviado,
    followUps: prospect.followUps,
  });

  if (!respuesta) {
    log("skip", `${prospect.nombre}: sin respuesta (intencion: ${intencion})`);
    return;
  }

  // Enviar respuesta por WhatsApp
  const resultado = await enviarTexto(prospect.telefono!, respuesta);

  // Guardar mensaje de salida
  await prisma.mensaje.create({
    data: {
      prospectId: prospect.id,
      canal: "whatsapp",
      direccion: "salida",
      contenido: respuesta,
      tipo: "texto",
      enviado: resultado.ok,
      enviadoAt: resultado.ok ? new Date() : undefined,
      externalId: resultado.messageId,
      error: resultado.error,
    },
  });

  if (resultado.ok) {
    log(
      "reply",
      `${prospect.nombre} [${intencion}] -> respondido automaticamente`
    );
  } else {
    log("err", `Error respondiendo a ${prospect.nombre}: ${resultado.error}`);
  }
}

// -----------------------------------------------------------------
// MAPEO DE INTENCION A ESTADO
// -----------------------------------------------------------------

type Intencion =
  | "interesado"
  | "quiere_demo"
  | "no_interesado"
  | "no_contactar"
  | "pregunta"
  | "pregunta_precio"
  | "neutro";

function mapearEstado(intencion: Intencion, estadoActual: string): string {
  switch (intencion) {
    case "quiere_demo":
      return "demo_agendada";
    case "interesado":
    case "pregunta_precio":
      return "interesado";
    case "pregunta":
    case "neutro":
      return "respondio";
    case "no_interesado":
      return "no_interesado";
    case "no_contactar":
      return "no_contactar";
    default:
      return "respondio";
  }
}

// -----------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------

async function handleApiRoute(rawUrl: string): Promise<any> {
  const url = new URL(rawUrl, "http://localhost");
  const path = url.pathname;
  const params = url.searchParams;

  switch (path) {
    case "/api/kpis":
      return getKPIs();
    case "/api/verticales":
      return getStatsPorVertical();
    case "/api/ciudades":
      return getStatsPorCiudad();
    case "/api/funnel":
      return getFunnel();
    case "/api/prospects":
      return getProspects({
        vertical: params.get("vertical") || undefined,
        estado: params.get("estado") || undefined,
        ciudad: params.get("ciudad") || undefined,
        busqueda: params.get("busqueda") || undefined,
        page: parseInt(params.get("page") || "1"),
        limit: parseInt(params.get("limit") || "50"),
      });
    case "/api/actividad":
      return getActividadReciente(parseInt(params.get("limit") || "30"));
    case "/api/chart":
      return getActividadDiaria();
    case "/api/logs":
      return getLogsRecientes();
    case "/api/campanas":
      return getCampanas();
    case "/api/whatsapp/status":
      return verificarConexion();
    case "/api/config/ciudades":
      return getConfigCiudades();
    default:
      // /api/mensajes/:prospectId
      if (path.startsWith("/api/mensajes/")) {
        const prospectId = path.replace("/api/mensajes/", "");
        return getMensajesProspect(prospectId);
      }
      const err: any = new Error("API route not found");
      err.status = 404;
      throw err;
  }
}

async function handleConfigAction(url: string, body: any): Promise<any> {
  if (url === "/api/config/ciudades/add") {
    if (!body.nombre || !body.estado) {
      const err: any = new Error("Se requiere nombre y estado");
      err.status = 400;
      throw err;
    }
    return addCiudad(body.nombre, body.estado);
  }
  if (url === "/api/config/ciudades/remove") {
    if (!body.nombre) {
      const err: any = new Error("Se requiere nombre");
      err.status = 400;
      throw err;
    }
    return removeCiudad(body.nombre);
  }
  if (url === "/api/config/ciudades/set") {
    if (!Array.isArray(body.ciudades)) {
      const err: any = new Error("Se requiere array de ciudades");
      err.status = 400;
      throw err;
    }
    return setCiudades(body.ciudades);
  }
  const err: any = new Error("Config action not found");
  err.status = 404;
  throw err;
}

async function handleWhatsAppAction(url: string): Promise<any> {
  if (url === "/api/whatsapp/connect") {
    return crearInstancia();
  }
  if (url === "/api/whatsapp/qr") {
    return obtenerQR();
  }
  const err: any = new Error("WhatsApp action not found");
  err.status = 404;
  throw err;
}

function parseBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}
