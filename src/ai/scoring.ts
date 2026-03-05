import type { ProspectRaw } from "../scraper/google-places.js";

// ─────────────────────────────────────────────────────────────
// SCORING — Priorización de prospects
// ─────────────────────────────────────────────────────────────
// Score 0-100. Mayor = más probable que convierta.

export function calcularScore(prospect: ProspectRaw): number {
  let score = 50; // base

  // ── Tiene teléfono (podemos contactar por WhatsApp) ──
  if (prospect.telefono) score += 15;

  // ── Tiene email ──
  if (prospect.email) score += 10;

  // ── Rating bajo-medio = más necesitan ayuda ──
  if (prospect.rating > 0 && prospect.rating < 4.0) score += 10;
  if (prospect.rating >= 4.0 && prospect.rating < 4.5) score += 5;
  // Rating 4.5+ probablemente ya están bien organizados

  // ── Pocas reseñas = negocio nuevo, más receptivo ──
  if (prospect.totalReviews > 0 && prospect.totalReviews < 20) score += 10;
  if (prospect.totalReviews >= 20 && prospect.totalReviews < 50) score += 5;

  // ── NO tiene website = necesita digitalización ──
  if (!prospect.website) score += 10;

  // ── Tiene website (demuestra interés en digital) ──
  if (prospect.website) score += 5;

  // Clamp 0-100
  return Math.max(0, Math.min(100, score));
}

/**
 * Clasifica un prospect por su score.
 */
export function clasificarScore(score: number): string {
  if (score >= 80) return "🔥 Alta prioridad";
  if (score >= 60) return "🟡 Media prioridad";
  if (score >= 40) return "🔵 Normal";
  return "⚪ Baja prioridad";
}
