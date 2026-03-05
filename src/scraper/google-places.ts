import axios from "axios";
import { config, sleep, log } from "../config.js";

// ─────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────

export interface ProspectRaw {
  placeId: string;
  nombre: string;
  direccion: string;
  telefono: string | null;
  website: string | null;
  rating: number;
  totalReviews: number;
  lat: number;
  lng: number;
  ciudad: string;
  estado_geo: string;
  categorias: string[];
  email: string | null;
}

// ─────────────────────────────────────────────────────────────
// GOOGLE PLACES API (New) — Text Search
// ─────────────────────────────────────────────────────────────

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.location",
  "places.types",
  "nextPageToken",
].join(",");

/**
 * Busca negocios de fisioterapia en una ciudad usando Google Places API (New).
 * Itera automáticamente por pageToken para obtener todos los resultados.
 */
export async function buscarEnCiudad(
  query: string,
  ciudad: string,
  estado_geo: string
): Promise<ProspectRaw[]> {
  const prospects: ProspectRaw[] = [];
  let pageToken: string | undefined;

  do {
    try {
      const body: Record<string, any> = {
        textQuery: `${query} ${ciudad} México`,
        languageCode: "es",
        maxResultCount: 20,
      };

      if (pageToken) {
        body.pageToken = pageToken;
      }

      const { data } = await axios.post(
        "https://places.googleapis.com/v1/places:searchText",
        body,
        {
          headers: {
            "X-Goog-Api-Key": config.google.apiKey,
            "X-Goog-FieldMask": FIELD_MASK,
          },
          timeout: 15000,
        }
      );

      for (const place of data.places || []) {
        prospects.push({
          placeId: place.id,
          nombre: place.displayName?.text || "Sin nombre",
          direccion: place.formattedAddress || "",
          telefono:
            place.nationalPhoneNumber ||
            place.internationalPhoneNumber ||
            null,
          website: place.websiteUri || null,
          rating: place.rating || 0,
          totalReviews: place.userRatingCount || 0,
          lat: place.location?.latitude || 0,
          lng: place.location?.longitude || 0,
          ciudad,
          estado_geo,
          categorias: place.types || [],
          email: null, // se extrae después del website
        });
      }

      pageToken = data.nextPageToken;

      // Respetar rate limits de Google
      if (pageToken) {
        await sleep(2000);
      }
    } catch (err: any) {
      if (err.response?.status === 429) {
        log("⏳", `Rate limit de Google, esperando 10s...`);
        await sleep(10000);
        continue;
      }
      log("❌", `Error en Places API: ${err.message}`);
      break;
    }
  } while (pageToken);

  return prospects;
}

/**
 * Busca en una ciudad con múltiples queries para maximizar resultados.
 * Deduplica por placeId.
 */
export async function buscarTodoEnCiudad(
  ciudad: string,
  estado_geo: string,
  queries: string[]
): Promise<ProspectRaw[]> {
  const todosMap = new Map<string, ProspectRaw>();

  for (const query of queries) {
    log("🔍", `Buscando "${query}" en ${ciudad}...`);
    const resultados = await buscarEnCiudad(query, ciudad, estado_geo);

    for (const p of resultados) {
      if (!todosMap.has(p.placeId)) {
        todosMap.set(p.placeId, p);
      }
    }

    // Pausa entre queries
    await sleep(1500);
  }

  const prospects = Array.from(todosMap.values());
  log("📊", `${ciudad}: ${prospects.length} negocios únicos encontrados`);
  return prospects;
}
