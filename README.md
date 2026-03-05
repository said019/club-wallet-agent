# 🤖 Agente de Prospección — Multi-Vertical

Un solo sistema que busca negocios en Google Maps y les envía mensajes personalizados para promocionar tus plataformas. Soporta **8 verticales** simultáneamente.

## Verticales incluidos

| ID | Negocio | Producto | Emoji |
|----|---------|----------|-------|
| `fisio` | Fisioterapeutas | FisioAll | 🏥 |
| `spa` | Spas | SpaAll | 🧖 |
| `unas` | Salones de Uñas | NailPro | 💅 |
| `pestanas` | Estudios de Pestañas | LashPro | 👁️ |
| `barberia` | Barberías | BarberPro | 💈 |
| `fitness` | Studios Fitness | FitAll | 🏋️ |
| `cycling` | Studios Cycling | CycleAll | 🚴 |
| `estetica_canina` | Estéticas Caninas | PetGroomPro | 🐕 |

Agregar un nuevo vertical = agregar una entrada en `src/verticals/registry.ts`. Nada más.

## Setup rápido

```bash
npm install
cp .env.example .env          # ← configurar API keys
cd docker && docker compose up -d && cd ..
npm run db:push
npm run db:seed               # crea 8 campañas (una por vertical)
npm run setup:evolution       # escanear QR de WhatsApp
```

## Comandos CLI

```bash
# Listar verticales
npm run list

# Scrape por vertical
npm run scrape -- --vertical fisio --ciudad "CDMX"
npm run scrape -- --vertical spa --ciudad "Guadalajara"
npm run scrape -- --all                    # todos los verticales

# Campaña (enviar mensajes)
npm run campaign -- --vertical unas
npm run campaign -- --all

# Follow-ups
npm run followup -- --vertical barberia
npm run followup -- --all

# Estadísticas
npm run stats

# Modo automático (cron + webhook)
npm start
```

## Cómo agregar un nuevo vertical

Edita `src/verticals/registry.ts` y agrega:

```typescript
nuevo_vertical: {
  id: "nuevo_vertical",
  nombre: "Mi Nuevo Negocio",
  emoji: "✨",
  producto: {
    nombre: "NuevoApp",
    landingUrl: "https://nuevoapp.com",
    demoUrl: "https://cal.com/nuevoapp/demo",
    precioDesde: "$299 MXN/mes",
    colorPrimario: "#FF6B6B",
  },
  searchQueries: ["query1", "query2", "query3"],
  painPoints: ["problema 1", "problema 2"],
  features: ["feature 1", "feature 2"],
  tono: "Descripción del tono de comunicación",
  promptExtra: "Contexto extra para Claude al generar mensajes",
}
```

Luego ejecuta `npm run db:seed` para crear la campaña y listo.

## Automatización (cron)

| Hora | Qué hace |
|------|----------|
| 7:00 AM | Scraping (2 verticales × 1 ciudad por día, rota) |
| 9:00 AM | Campaña (envía a prospects nuevos de TODOS los verticales) |
| 2:00 PM | Follow-ups (Lun/Mié/Vie) |

## Estructura

```
src/
├── verticals/registry.ts     ← CONFIGURACIÓN DE VERTICALES (el corazón)
├── scraper/                   ← Google Places + extractor de emails
├── ai/                        ← Claude genera mensajes + scoring
├── whatsapp/                  ← Evolution API v2
├── email/                     ← Resend con templates dinámicos
├── campaign/orchestrator.ts   ← Orquestador multi-vertical
├── webhook/                   ← Recibe respuestas WhatsApp
├── cron/                      ← Automatización
├── dashboard/                 ← Estadísticas
└── scripts/cli.ts             ← CLI unificado
```
