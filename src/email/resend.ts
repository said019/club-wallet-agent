import { Resend } from "resend";
import { config, log } from "../config.js";
import { type Vertical } from "../verticals/registry.js";

// ─────────────────────────────────────────────────────────────
// RESEND — Email con branding dinámico por vertical
// ─────────────────────────────────────────────────────────────

const resend = new Resend(config.resend.apiKey);

export interface EmailResult {
  ok: boolean;
  emailId: string | null;
  error: string | null;
}

export async function enviarEmail(params: {
  to: string;
  subject: string;
  bodyText: string;
  nombreNegocio: string;
  ciudad: string;
  vertical: Vertical;
}): Promise<EmailResult> {
  try {
    const html = buildEmailHTML(params);
    const from = `${params.vertical.producto.nombre} <hola@${params.vertical.producto.landingUrl.replace("https://", "")}>`;

    const { data, error } = await resend.emails.send({
      from: config.resend.from, // fallback genérico si no tienes dominio por producto
      to: params.to,
      subject: params.subject,
      html,
      text: params.bodyText,
      tags: [
        { name: "vertical", value: params.vertical.id },
        { name: "ciudad", value: params.ciudad },
        { name: "type", value: "cold-outreach" },
      ],
    });

    if (error) {
      return { ok: false, emailId: null, error: error.message };
    }

    log("📧", `[${params.vertical.id}] Email → ${params.to}`);
    return { ok: true, emailId: data?.id || null, error: null };
  } catch (err: any) {
    return { ok: false, emailId: null, error: err.message };
  }
}

function buildEmailHTML(params: {
  bodyText: string;
  nombreNegocio: string;
  vertical: Vertical;
}): string {
  const v = params.vertical;
  const color = v.producto.colorPrimario;

  const bodyHtml = params.bodyText
    .split("\n")
    .map((line) =>
      line.trim() === ""
        ? "<br>"
        : `<p style="margin:0 0 12px;line-height:1.6;color:#334155;">${line}</p>`
    )
    .join("");

  const featuresHtml = v.features
    .slice(0, 5)
    .map(
      (f) =>
        `<p style="margin:4px 0;font-size:13px;color:#1e293b;">✓ ${f}</p>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:${color};color:white;font-weight:900;font-size:18px;padding:8px 20px;border-radius:10px;">
        ${v.emoji} ${v.producto.nombre}
      </div>
      <p style="font-size:12px;color:#94a3b8;margin:6px 0 0;">Plataforma de gestión para ${v.nombre.toLowerCase()}</p>
    </div>
    <div style="background:white;border-radius:12px;padding:28px;border:1px solid #e2e8f0;">
      ${bodyHtml}
      <div style="background:${color}08;border:1px solid ${color}33;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="margin:0 0 8px;font-weight:700;color:${color};font-size:14px;">¿Qué incluye ${v.producto.nombre}?</p>
        ${featuresHtml}
      </div>
      <div style="text-align:center;margin:24px 0 8px;">
        <a href="${v.producto.demoUrl}" style="display:inline-block;background:${color};color:white;padding:14px 36px;border-radius:8px;font-weight:700;text-decoration:none;font-size:14px;">
          Agendar demo gratuita →
        </a>
      </div>
      <p style="text-align:center;font-size:12px;color:#94a3b8;">15 minutos · Sin compromiso</p>
    </div>
    <div style="text-align:center;margin-top:24px;font-size:11px;color:#94a3b8;">
      <p>${v.producto.nombre} · Plataforma para ${v.nombre.toLowerCase()}</p>
      <p><a href="${v.producto.landingUrl}/unsubscribe" style="color:#94a3b8;">No más correos</a></p>
    </div>
  </div>
</body>
</html>`;
}
