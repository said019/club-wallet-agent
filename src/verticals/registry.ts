// ─────────────────────────────────────────────────────────────
// VERTICALES DE NEGOCIO
// ─────────────────────────────────────────────────────────────
// Cada vertical define: queries de búsqueda, mensajes,
// landing page, branding, y pain points específicos.
// Para agregar un nuevo vertical, solo agrega una entrada aquí.

export interface Vertical {
  id: string;
  nombre: string;
  emoji: string;
  // Producto/plataforma que se promociona
  producto: {
    nombre: string;
    landingUrl: string;
    demoUrl: string;
    precioDesde: string;
    colorPrimario: string;
  };
  // Queries para Google Maps
  searchQueries: string[];
  // Pain points del negocio (para que la IA personalice)
  painPoints: string[];
  // Features del producto que resuelven esos pain points
  features: string[];
  // Tono del mensaje
  tono: string;
  // Prompt extra para Claude
  promptExtra: string;
}

// ═══════════════════════════════════════════════════════════════
// REGISTRO DE VERTICALES
// ═══════════════════════════════════════════════════════════════

export const VERTICALES: Record<string, Vertical> = {

  // ── FISIOTERAPIA ──────────────────────────────────────────
  fisio: {
    id: "fisio",
    nombre: "Fisioterapia",
    emoji: "🏥",
    producto: {
      nombre: "FisioAll",
      landingUrl: "https://fisioall.com",
      demoUrl: "https://cal.com/fisioall/demo",
      precioDesde: "$299 MXN/mes",
      colorPrimario: "#0891B2",
    },
    searchQueries: [
      "fisioterapia consultorio",
      "fisioterapeuta",
      "rehabilitación física",
      "terapia física",
      "clínica fisioterapia",
      "consultorio rehabilitación",
    ],
    painPoints: [
      "Agenda en papel o WhatsApp, doble agendan pacientes",
      "Expedientes clínicos en papel, difícil dar seguimiento",
      "No tienen control de cuántas sesiones le quedan al paciente",
      "Cobran en efectivo sin registro, pierden ingresos",
      "No pueden mostrar la evolución del paciente objetivamente",
      "Carga administrativa excesiva que les quita tiempo de atención real",
    ],
    features: [
      "Agenda inteligente con recordatorios automáticos por WhatsApp",
      "Expediente clínico digital estructurado (historial, diagnóstico, evolución, encuestas)",
      "Mapa corporal interactivo con seguimiento visual del progreso",
      "Control de membresías, paquetes de sesiones y cobros automáticos",
      "Biblioteca de ejercicios con video para enviar al paciente",
      "Gráficas de evolución del dolor — el paciente VE su avance",
      "Panel de métricas: tratamientos rentables, pacientes activos, retención",
    ],
    tono: "Profesional pero cercano, como un colega de salud",
    promptExtra: "FisioAll reduce la carga administrativa para que el fisio se enfoque en tratar. El seguimiento visual del progreso mejora adherencia y satisfacción del paciente. El mercado usa mucho WhatsApp — FisioAll lo integra nativo.",
  },

  // ── SPAS (Venus Loyalty) ─────────────────────────────────
  spa: {
    id: "spa",
    nombre: "Spas",
    emoji: "🧖",
    producto: {
      nombre: "Venus Loyalty",
      landingUrl: "https://venusloyalty.com",
      demoUrl: "https://cal.com/venusloyalty/demo",
      precioDesde: "$349 MXN/mes",
      colorPrimario: "#9333EA",
    },
    searchQueries: [
      "spa",
      "spa de relajación",
      "masajes spa",
      "day spa",
      "spa facial corporal",
      "centro de bienestar",
    ],
    painPoints: [
      "Reservaciones por teléfono/WhatsApp, se pierden citas",
      "No tienen sistema de membresías o paquetes recurrentes",
      "Clientas no regresan porque no hay seguimiento ni fidelización",
      "No saben qué tratamientos son más rentables",
      "Cancelaciones y ausencias sin penalización",
    ],
    features: [
      "Tarjetas digitales inteligentes en Apple Wallet / Google Wallet con sellos y membresías",
      "Membresías visuales personalizadas con colores e íconos por tipo de servicio",
      "Agendado de citas online con disponibilidad en tiempo real",
      "Confirmaciones y recordatorios automáticos por WhatsApp",
      "Panel administrativo para gestionar clientas, citas, membresías y reportes",
      "QR y códigos únicos para canjear servicios y validar membresías",
      "Gift cards digitales con historial y canjes",
      "Notificaciones push y métricas de crecimiento y recompensas",
    ],
    tono: "Elegante y relajado, como la experiencia de un spa",
    promptExtra: "Venus Loyalty transforma la experiencia de las clientas con tarjetas digitales en Apple/Google Wallet, membresías visuales y gift cards. La fidelización con wallets es un diferenciador ÚNICO — la clienta lleva la tarjeta del spa en su celular siempre. Más visitas recurrentes, menos cancelaciones.",
  },

  // ── UÑAS / NAIL SALON (Venus Loyalty) ────────────────────
  unas: {
    id: "unas",
    nombre: "Salones de Uñas",
    emoji: "💅",
    producto: {
      nombre: "Venus Loyalty",
      landingUrl: "https://venusloyalty.com",
      demoUrl: "https://cal.com/venusloyalty/demo",
      precioDesde: "$249 MXN/mes",
      colorPrimario: "#EC4899",
    },
    searchQueries: [
      "salón de uñas",
      "nail salon",
      "manicure pedicure",
      "uñas acrílicas",
      "nail bar",
      "estética uñas",
    ],
    painPoints: [
      "Agendan por WhatsApp y se confunden con los horarios",
      "No saben cuánto ganan por servicio",
      "Clientas frecuentes no tienen beneficios ni lealtad",
      "Fotos de trabajos en Instagram pero sin portafolio organizado",
      "No controlan inventario de materiales (acrílico, gel, etc.)",
    ],
    features: [
      "Tarjetas de lealtad digitales en Apple/Google Wallet con sellos visuales",
      "Membresías personalizadas con colores e íconos por tipo de servicio",
      "Agendado online con disponibilidad en tiempo real y confirmación automática",
      "Recordatorios inteligentes por WhatsApp — menos cancelaciones",
      "Gift cards digitales elegantes para regalar servicios",
      "QR y códigos únicos para canjear servicios y validar membresías",
      "Panel admin con reportes de ingresos, citas y métricas de crecimiento",
      "Historial de servicios por clienta (qué diseño llevó, productos usados)",
    ],
    tono: "Fresco, moderno, emoji-friendly, como hablan en redes",
    promptExtra: "Venus Loyalty le da a los salones de uñas un toque premium con tarjetas digitales en el Wallet del celular de la clienta. Los sellos digitales y las gift cards aumentan visitas recurrentes. El portafolio y el historial por clienta personalizan cada visita.",
  },

  // ── PESTAÑAS / LASH STUDIO (Venus Loyalty) ────────────────
  pestanas: {
    id: "pestanas",
    nombre: "Estudios de Pestañas",
    emoji: "👁️",
    producto: {
      nombre: "Venus Loyalty",
      landingUrl: "https://venusloyalty.com",
      demoUrl: "https://cal.com/venusloyalty/demo",
      precioDesde: "$249 MXN/mes",
      colorPrimario: "#A855F7",
    },
    searchQueries: [
      "extensiones de pestañas",
      "lash studio",
      "pestañas pelo por pelo",
      "lash extensions",
      "lifting de pestañas",
      "estudio de pestañas",
    ],
    painPoints: [
      "Rellenos y retiros se agendan por DM/WhatsApp sin control",
      "No saben cuándo toca el relleno de cada clienta",
      "Fotos de antes/después dispersas en el celular",
      "No ofrecen paquetes ni membresías de mantenimiento",
      "Pierden clientas porque no dan seguimiento post-servicio",
    ],
    features: [
      "Tarjetas de lealtad digitales en Apple/Google Wallet con sellos de rellenos",
      "Membresías de mantenimiento personalizadas con recordatorio automático",
      "Agendado online con disponibilidad en tiempo real",
      "Recordatorios automáticos de próximo relleno por WhatsApp",
      "Gift cards digitales — la clienta regala extensiones a sus amigas",
      "QR para validar membresías y canjear servicios en el estudio",
      "Panel admin: citas, clientas, membresías, métricas y reportes",
      "Historial de cada clienta: tipo de curvatura, grosor, estilo, notas",
    ],
    tono: "Femenino, aspiracional, profesional pero cálido",
    promptExtra: "Venus Loyalty automatiza los rellenos recurrentes con recordatorios y membresías de mantenimiento. La tarjeta digital en el Wallet del celular mantiene la marca presente. Las gift cards digitales son un canal de adquisición orgánico — las clientas regalan servicios a amigas y traen clientas nuevas.",
  },

  // ── BARBERÍAS (Braco's Platform) ──────────────────────────
  barberia: {
    id: "barberia",
    nombre: "Barberías",
    emoji: "💈",
    producto: {
      nombre: "Braco's",
      landingUrl: "https://bracos.app",
      demoUrl: "https://cal.com/bracos/demo",
      precioDesde: "$249 MXN/mes",
      colorPrimario: "#1E293B",
    },
    searchQueries: [
      "barbería",
      "barber shop",
      "barbería para caballero",
      "corte de cabello hombre",
      "barbería premium",
      "peluquería masculina",
    ],
    painPoints: [
      "Clientes llegan sin cita y esperan 1+ hora",
      "No saben qué barbero tiene más demanda",
      "No ofrecen membresías de corte mensual",
      "Todo en efectivo, sin control de ingresos reales",
      "No hay lealtad: el cliente va a la que tenga espacio",
      "Certificados de regalo en papel o inexistentes",
    ],
    features: [
      "Agenda de citas en segundos — elige barbero, servicio y horario desde el cel",
      "Membresías VIP con descuento automático en checkout",
      "Certificados de regalo digitales con tarjeta elegante para compartir por WhatsApp",
      "Dashboard en tiempo real: ventas del día, citas pendientes, ingresos del mes",
      "CRM: historial de visitas, gasto total, membresía activa por cliente",
      "Inventario de productos con precios, stock e imágenes",
      "Reportes: ingresos por periodo, servicios más vendidos, método de pago preferido",
      "Recordatorios automáticos de cita por WhatsApp — cero ausencias",
    ],
    tono: "Masculino, directo, sin rodeos, un poco de humor",
    promptExtra: "Braco's es una plataforma digital completa para barberías: agenda, membresías VIP, certificados de regalo digitales, CRM, inventario y reportes. Los certificados de regalo son un diferenciador único — se comparten por WhatsApp con diseño premium. Multi-pago: efectivo, tarjeta o transferencia.",
  },

  // ── FITNESS / GYM (Ophelia) ──────────────────────────────
  fitness: {
    id: "fitness",
    nombre: "Studios Fitness",
    emoji: "🏋️",
    producto: {
      nombre: "Ophelia",
      landingUrl: "https://ophelia.fit",
      demoUrl: "https://cal.com/ophelia/demo",
      precioDesde: "$399 MXN/mes",
      colorPrimario: "#F97316",
    },
    searchQueries: [
      "gimnasio boutique",
      "studio fitness",
      "crossfit box",
      "studio pilates",
      "yoga studio",
      "entrenamiento funcional",
    ],
    painPoints: [
      "Control de membresías en Excel o papel, se pierden cobros",
      "No saben quién viene y quién dejó de venir",
      "Clases con cupo limitado pero sin reservación online",
      "Landing page sin oferta clara ni checkout integrado",
      "Cobros manuales con transferencia sin comprobante organizado",
      "No miden retención ni tasa de abandono real",
    ],
    features: [
      "Landing con oferta clara, clases/paquetes, checkout y carga de comprobante",
      "Agenda de clases, reservas, check-in y control de capacidad",
      "Membresías, clases sueltas, eventos y venta de videos",
      "Flujo de cobranza con verificación de transferencia y seguimiento de órdenes",
      "Fidelización: puntos, wallets (Apple/Google), pases visuales con stamps y vigencia",
      "Recordatorios y notificaciones por email/WhatsApp automáticos",
      "Panel admin con reportes, políticas, descuentos y gestión de catálogo",
    ],
    tono: "Energético, motivacional, directo",
    promptExtra: "Ophelia es la plataforma todo-en-uno que capta, convierte, opera y retiene clientes. No es solo agenda — incluye landing de conversión, checkout, cobranza, wallets digitales y fidelización. Eso es ÚNICO en el mercado fitness de México.",
  },

  // ── CYCLING / INDOOR (Ophelia) ────────────────────────────
  cycling: {
    id: "cycling",
    nombre: "Studios Cycling",
    emoji: "🚴",
    producto: {
      nombre: "Ophelia",
      landingUrl: "https://ophelia.fit",
      demoUrl: "https://cal.com/ophelia/demo",
      precioDesde: "$399 MXN/mes",
      colorPrimario: "#06B6D4",
    },
    searchQueries: [
      "indoor cycling",
      "studio cycling",
      "spinning",
      "clase de spinning",
      "ciclismo indoor",
      "RPM cycling",
    ],
    painPoints: [
      "Reservación de bici por WhatsApp, se duplican lugares",
      "No saben qué bicis están disponibles en tiempo real",
      "Membresías en papel, pierden control de paquetes",
      "Landing sin oferta clara ni checkout para convertir visitantes",
      "Cobros manuales con transferencia sin comprobante organizado",
      "No miden retención ni saben qué riders dejaron de venir",
    ],
    features: [
      "Landing con oferta clara, clases/paquetes, checkout y carga de comprobante",
      "Reservación de clases con mapa interactivo de bicis — el rider elige su lugar",
      "Membresías, clases sueltas, eventos y paquetes con cobro automático",
      "Fidelización: puntos, wallets (Apple/Google), pases con stamps y vigencia",
      "Check-in digital con control de capacidad en tiempo real",
      "Recordatorios y notificaciones automáticas por WhatsApp",
      "Waitlist automática cuando la clase está llena",
      "Panel admin con reportes de ocupación, retención e ingresos por clase",
    ],
    tono: "Intenso, comunitario, premium",
    promptExtra: "Ophelia para cycling incluye el mapa interactivo de bicis que NINGÚN otro sistema en México tiene — el rider elige su lugar favorito. La landing de conversión con checkout integrado y la fidelización con wallets digitales son diferenciadores únicos. Capta, convierte, opera y retiene en un solo lugar.",
  },

  // ── ESTÉTICA CANINA (Groomer Platform) ────────────────────
  estetica_canina: {
    id: "estetica_canina",
    nombre: "Estéticas Caninas",
    emoji: "🐕",
    producto: {
      nombre: "PetGroomPro",
      landingUrl: "https://petgroompro.app",
      demoUrl: "https://cal.com/petgroompro/demo",
      precioDesde: "$249 MXN/mes",
      colorPrimario: "#84CC16",
    },
    searchQueries: [
      "estética canina",
      "grooming canino",
      "peluquería canina",
      "baño y corte perros",
      "pet grooming",
      "estética para mascotas",
    ],
    painPoints: [
      "Citas por WhatsApp sin control, se agendan encima",
      "No registran historial de la mascota (alergias, comportamiento)",
      "Dueños no saben cuándo toca el próximo baño",
      "No ofrecen paquetes mensuales de mantenimiento",
      "Fotos del antes/después se pierden en el celular",
      "Pierden ingresos por ausencias sin depósito previo",
    ],
    features: [
      "Tarjetas de lealtad digitales en Apple & Google Wallet con sellos que cambian de imagen",
      "Geofencing: notificación automática cuando el dueño pasa cerca de la estética",
      "Notificaciones push gratuitas directo a la pantalla de bloqueo",
      "Recordatorios inteligentes 24h y 2h antes de la cita por WhatsApp",
      "Marketing de reactivación: mensajes automáticos a clientes inactivos con ofertas",
      "Fidelización de cumpleaños de mascotas con saludo y promo automática",
      "Notificación premium de 'Mascota Lista' cuando termina el servicio",
      "Página de reservas profesional con anticipos/depósitos opcionales",
      "Precios dinámicos por tamaño de mascota y bloqueos de horario flexibles",
      "Resúmenes automáticos diarios y semanales de ingresos por WhatsApp",
    ],
    tono: "Amigable, tierno, con emojis de mascotas",
    promptExtra: "El diferenciador son las tarjetas de lealtad digitales en Apple/Google Wallet con geofencing — cuando el dueño pasa cerca de la estética le llega una notificación. Eso NO lo tiene nadie. Los recordatorios de cumpleaños de mascotas y la notificación de 'mascota lista' profesionalizan el servicio. Los anticipos online eliminan las ausencias.",
  },

  // ── CANCHAS DE PÁDEL (X4Padel) ──────────────────────────────
  padel: {
    id: "padel",
    nombre: "Canchas de Pádel",
    emoji: "🎾",
    producto: {
      nombre: "X4Padel",
      landingUrl: "https://x4padel.com",
      demoUrl: "https://cal.com/x4padel/demo",
      precioDesde: "$399 MXN/mes",
      colorPrimario: "#16A34A",
    },
    searchQueries: [
      "canchas de padel",
      "padel club",
      "centro de padel",
      "renta cancha padel",
      "club deportivo padel",
      "padel indoor",
    ],
    painPoints: [
      "Reservaciones por WhatsApp, se duplican horarios y pierden canchas",
      "No saben qué horarios tienen más demanda para ajustar precios",
      "Cobran en efectivo sin control de ingresos por cancha",
      "No ofrecen membresías ni paquetes de horas recurrentes",
      "Torneos y ligas organizados en papel o Excel, sin ranking",
      "Clientes no regresan porque no hay comunidad ni seguimiento",
    ],
    features: [
      "PadelCoins: moneda virtual que los jugadores acumulan por partidos y victorias, canjeable en tienda",
      "Rating ELO internacional (1.0 a 7.5) con sistema de niveles y rankings públicos",
      "XP y niveles de cuenta (Bronce, Plata, Oro) que desbloquean estatus premium",
      "Medallas y logros visuales por hitos (racha de victorias, primer partido, etc.)",
      "Torneos y ligas con bracket automático, ranking y tablas de clasificación",
      "Match-making: conecta jugadores del mismo nivel que buscan partido",
      "Player Pass en Apple & Google Wallet con QR para check-in y marca visible",
      "Extensión de tiempo proactiva: detecta cancha libre y envía oferta al jugador",
      "Notificaciones omnicanal (app, email, WhatsApp) con recordatorios inteligentes",
      "Promociones masivas segmentadas por tipo de jugador",
      "Reportes de ocupación y CRM con frecuencia de juego y gastos en POS",
    ],
    tono: "Deportivo, social, competitivo pero amigable",
    promptExtra: "X4Padel no es solo reservas — es un motor de marketing con gamificación. Los PadelCoins, el rating ELO y las ligas crean comunidad y retención. El Player Pass en Apple/Google Wallet mantiene la marca del club en el celular del jugador. La extensión de tiempo proactiva llena canchas vacías automáticamente. NADIE más tiene esto en México.",
  },
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

export function getVertical(id: string): Vertical {
  const v = VERTICALES[id];
  if (!v) {
    const disponibles = Object.keys(VERTICALES).join(", ");
    throw new Error(`Vertical "${id}" no existe. Disponibles: ${disponibles}`);
  }
  return v;
}

export function listarVerticales(): Vertical[] {
  return Object.values(VERTICALES);
}

export function getVerticalIds(): string[] {
  return Object.keys(VERTICALES);
}
