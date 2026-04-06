import { config } from "../config.js";

// -----------------------------------------------------------------
// DASHBOARD UI — HTML completo servido inline
// -----------------------------------------------------------------

export function getDashboardHTML(): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agente Multi-Vertical | Dashboard</title>
<style>
  :root {
    --bg: #0f172a;
    --bg2: #1e293b;
    --bg3: #334155;
    --border: #475569;
    --text: #f1f5f9;
    --text2: #94a3b8;
    --text3: #64748b;
    --green: #22c55e;
    --red: #ef4444;
    --blue: #3b82f6;
    --yellow: #eab308;
    --purple: #a855f7;
    --cyan: #06b6d4;
    --orange: #f97316;
    --pink: #ec4899;
  }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:var(--bg); color:var(--text); min-height:100vh; }

  /* NAV */
  .nav { background:var(--bg2); border-bottom:1px solid var(--border); padding:12px 24px; display:flex; align-items:center; gap:16px; position:sticky; top:0; z-index:100; }
  .nav-title { font-size:18px; font-weight:800; letter-spacing:-0.5px; }
  .nav-tabs { display:flex; gap:4px; margin-left:32px; }
  .nav-tab { padding:6px 14px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:500; color:var(--text2); background:transparent; border:none; transition:all .15s; }
  .nav-tab:hover { color:var(--text); background:var(--bg3); }
  .nav-tab.active { color:var(--text); background:var(--blue); }
  .nav-status { margin-left:auto; display:flex; align-items:center; gap:8px; font-size:12px; color:var(--text2); }
  .dot { width:8px; height:8px; border-radius:50%; background:var(--green); animation:pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }

  /* LAYOUT */
  .container { max-width:1400px; margin:0 auto; padding:20px 24px; }
  .page { display:none; }
  .page.active { display:block; }

  /* GRID */
  .grid { display:grid; gap:16px; }
  .grid-4 { grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); }
  .grid-3 { grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); }
  .grid-2 { grid-template-columns:repeat(auto-fit,minmax(400px,1fr)); }

  /* CARDS */
  .card { background:var(--bg2); border:1px solid var(--border); border-radius:12px; padding:20px; }
  .card-title { font-size:12px; text-transform:uppercase; letter-spacing:1px; color:var(--text3); margin-bottom:8px; font-weight:600; }
  .card-value { font-size:32px; font-weight:800; letter-spacing:-1px; }
  .card-sub { font-size:12px; color:var(--text2); margin-top:4px; }
  .card-value.green { color:var(--green); }
  .card-value.blue { color:var(--blue); }
  .card-value.yellow { color:var(--yellow); }
  .card-value.purple { color:var(--purple); }
  .card-value.red { color:var(--red); }
  .card-value.cyan { color:var(--cyan); }

  /* SECTION */
  .section { margin-top:24px; }
  .section-title { font-size:16px; font-weight:700; margin-bottom:12px; display:flex; align-items:center; gap:8px; }

  /* TABLE */
  .table-wrap { overflow-x:auto; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th { text-align:left; padding:10px 12px; background:var(--bg3); color:var(--text2); font-weight:600; font-size:11px; text-transform:uppercase; letter-spacing:.5px; white-space:nowrap; }
  td { padding:10px 12px; border-bottom:1px solid var(--border); white-space:nowrap; }
  tr:hover td { background:rgba(59,130,246,.05); }

  /* BADGES */
  .badge { display:inline-block; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; }
  .badge-nuevo { background:#1e3a5f; color:#60a5fa; }
  .badge-contactado { background:#1e3a3f; color:#67e8f9; }
  .badge-respondio { background:#1e3a2f; color:#4ade80; }
  .badge-interesado { background:#3a2f1e; color:#fbbf24; }
  .badge-demo_agendada { background:#2f1e3a; color:#c084fc; }
  .badge-convertido { background:#1e3a1e; color:#22c55e; }
  .badge-no_interesado { background:#3a1e1e; color:#f87171; }
  .badge-no_contactar { background:#3a1e1e; color:#ef4444; }
  .badge-rebotado { background:#2a2a2a; color:#9ca3af; }
  .badge-en_cola { background:#1e2e3a; color:#7dd3fc; }

  /* VERTICAL BAR */
  .vbar { display:flex; align-items:center; gap:10px; padding:12px; border-radius:8px; background:var(--bg); margin-bottom:8px; }
  .vbar-color { width:4px; height:40px; border-radius:2px; flex-shrink:0; }
  .vbar-info { flex:1; }
  .vbar-name { font-weight:700; font-size:14px; }
  .vbar-producto { font-size:11px; color:var(--text2); }
  .vbar-stats { display:flex; gap:16px; }
  .vbar-stat { text-align:center; }
  .vbar-stat-val { font-weight:800; font-size:16px; }
  .vbar-stat-label { font-size:10px; color:var(--text3); text-transform:uppercase; }

  /* FUNNEL */
  .funnel { display:flex; flex-direction:column; gap:6px; }
  .funnel-row { display:flex; align-items:center; gap:12px; }
  .funnel-label { width:140px; font-size:12px; color:var(--text2); text-align:right; }
  .funnel-bar-bg { flex:1; height:28px; background:var(--bg); border-radius:6px; overflow:hidden; position:relative; }
  .funnel-bar { height:100%; border-radius:6px; transition:width .5s ease; display:flex; align-items:center; padding-left:8px; font-size:11px; font-weight:700; min-width:fit-content; }
  .funnel-count { width:50px; text-align:right; font-size:13px; font-weight:700; }

  /* CHAT */
  .chat-list { max-height:500px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; }
  .chat-msg { padding:8px 12px; border-radius:8px; font-size:13px; max-width:85%; line-height:1.4; }
  .chat-msg.salida { background:var(--blue); color:white; align-self:flex-end; border-bottom-right-radius:2px; }
  .chat-msg.entrada { background:var(--bg3); color:var(--text); align-self:flex-start; border-bottom-left-radius:2px; }
  .chat-meta { font-size:10px; color:var(--text3); margin-top:2px; }
  .chat-meta.right { text-align:right; }

  /* FILTERS */
  .filters { display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap; }
  .filter-select, .filter-input {
    padding:6px 12px; border-radius:6px; border:1px solid var(--border);
    background:var(--bg2); color:var(--text); font-size:13px; outline:none;
  }
  .filter-select:focus, .filter-input:focus { border-color:var(--blue); }

  /* ACTIONS */
  .action-group { display:flex; align-items:center; gap:6px; }
  .action-btn {
    display:inline-flex; align-items:center; justify-content:center;
    padding:4px 10px; border-radius:6px; border:1px solid var(--border);
    background:var(--bg3); color:var(--text); cursor:pointer;
    font-size:11px; font-weight:700; text-decoration:none;
  }
  .action-btn:hover { filter:brightness(1.08); }
  .action-btn.whatsapp {
    background:rgba(34,197,94,.15);
    border-color:rgba(34,197,94,.45);
    color:#86efac;
  }
  .action-btn:disabled {
    opacity:.45;
    cursor:not-allowed;
    filter:none;
  }

  /* CHART (simple CSS) */
  .chart { display:flex; align-items:flex-end; gap:4px; height:120px; padding-top:8px; }
  .chart-bar-group { flex:1; display:flex; flex-direction:column; align-items:center; gap:2px; height:100%; justify-content:flex-end; }
  .chart-bars { display:flex; gap:2px; align-items:flex-end; width:100%; justify-content:center; }
  .chart-bar { width:8px; border-radius:2px 2px 0 0; transition:height .5s ease; min-height:2px; }
  .chart-label { font-size:9px; color:var(--text3); margin-top:4px; writing-mode:vertical-lr; transform:rotate(180deg); height:40px; }

  /* LOG */
  .log-entry { padding:8px 12px; border-bottom:1px solid rgba(71,85,105,.3); font-size:12px; display:flex; gap:12px; align-items:center; }
  .log-tipo { font-weight:700; width:70px; font-size:11px; text-transform:uppercase; }
  .log-detalle { flex:1; color:var(--text2); }
  .log-fecha { color:var(--text3); font-size:11px; white-space:nowrap; }

  /* MODAL */
  .modal-overlay { display:none; position:fixed; inset:0; background:rgba(0,0,0,.6); z-index:200; justify-content:center; align-items:center; }
  .modal-overlay.open { display:flex; }
  .modal { background:var(--bg2); border:1px solid var(--border); border-radius:16px; width:90%; max-width:700px; max-height:80vh; overflow-y:auto; padding:24px; }
  .modal-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
  .modal-close { background:none; border:none; color:var(--text2); font-size:20px; cursor:pointer; }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width:6px; }
  ::-webkit-scrollbar-track { background:var(--bg); }
  ::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }

  .loading { text-align:center; padding:40px; color:var(--text3); }

  /* WHATSAPP */
  .wa-connected { display:flex; align-items:center; gap:12px; padding:16px; background:rgba(34,197,94,.1); border:1px solid rgba(34,197,94,.3); border-radius:8px; }
  .wa-connected .wa-dot { width:12px; height:12px; border-radius:50%; background:var(--green); flex-shrink:0; }
  .wa-disconnected { display:flex; align-items:center; gap:12px; padding:16px; background:rgba(239,68,68,.1); border:1px solid rgba(239,68,68,.3); border-radius:8px; }
  .wa-disconnected .wa-dot { width:12px; height:12px; border-radius:50%; background:var(--red); flex-shrink:0; }
  .wa-qr-img { max-width:300px; border-radius:12px; border:4px solid white; margin:0 auto; display:block; }
  .wa-phone { font-size:24px; font-weight:800; color:var(--green); }

  /* RESPONSIVE */
  @media(max-width:768px) {
    .nav-tabs { margin-left:8px; }
    .nav-tab { padding:4px 10px; font-size:12px; }
    .grid-4 { grid-template-columns:repeat(2,1fr); }
    .grid-2 { grid-template-columns:1fr; }
    .vbar-stats { flex-wrap:wrap; gap:8px; }
  }
</style>
</head>
<body>

<!-- NAV -->
<nav class="nav">
  <span class="nav-title">Agente Multi-Vertical</span>
  <div class="nav-tabs">
    <button class="nav-tab active" data-page="overview">Overview</button>
    <button class="nav-tab" data-page="verticales">Verticales</button>
    <button class="nav-tab" data-page="prospects">Prospects</button>
    <button class="nav-tab" data-page="actividad">Actividad</button>
    <button class="nav-tab" data-page="logs">Logs</button>
    <button class="nav-tab" data-page="whatsapp">WhatsApp</button>
    <button class="nav-tab" data-page="config">Config</button>
  </div>
  <div class="nav-status">
    <div class="dot"></div>
    <span>Agente activo</span>
    <span id="last-update"></span>
  </div>
</nav>

<div class="container">

<!-- ============ OVERVIEW ============ -->
<div class="page active" id="page-overview">
  <div class="grid grid-4" id="kpi-cards"></div>

  <div class="grid grid-2 section">
    <div class="card">
      <div class="card-title">Funnel de Conversion</div>
      <div id="funnel-chart" class="funnel"></div>
    </div>
    <div class="card">
      <div class="card-title">Actividad Ultimos 14 Dias</div>
      <div id="activity-chart" class="chart"></div>
      <div style="display:flex;gap:16px;margin-top:8px;justify-content:center;">
        <span style="font-size:11px;color:var(--text3);"><span style="color:var(--blue);">&#9632;</span> Enviados</span>
        <span style="font-size:11px;color:var(--text3);"><span style="color:var(--green);">&#9632;</span> Respuestas</span>
        <span style="font-size:11px;color:var(--text3);"><span style="color:var(--purple);">&#9632;</span> Scrapeados</span>
      </div>
    </div>
  </div>

  <div class="grid grid-2 section">
    <div class="card">
      <div class="card-title">Top Ciudades</div>
      <div id="ciudades-table" class="table-wrap"></div>
    </div>
    <div class="card">
      <div class="card-title">Actividad Reciente</div>
      <div id="recent-activity" class="chat-list" style="max-height:300px;"></div>
    </div>
  </div>
</div>

<!-- ============ VERTICALES ============ -->
<div class="page" id="page-verticales">
  <div class="section">
    <div class="section-title">Performance por Vertical</div>
    <div id="verticales-list"></div>
  </div>
  <div class="section">
    <div class="card">
      <div class="card-title">Comparativa de Verticales</div>
      <div id="verticales-table" class="table-wrap"></div>
    </div>
  </div>
</div>

<!-- ============ PROSPECTS ============ -->
<div class="page" id="page-prospects">
  <div class="filters">
    <select class="filter-select" id="filter-vertical"><option value="">Todos los verticales</option></select>
    <select class="filter-select" id="filter-estado">
      <option value="">Todos los estados</option>
      <option value="nuevo">Nuevo</option>
      <option value="contactado">Contactado</option>
      <option value="respondio">Respondio</option>
      <option value="interesado">Interesado</option>
      <option value="demo_agendada">Demo agendada</option>
      <option value="convertido">Convertido</option>
      <option value="no_interesado">No interesado</option>
      <option value="no_contactar">No contactar</option>
      <option value="rebotado">Rebotado</option>
    </select>
    <input class="filter-input" id="filter-busqueda" placeholder="Buscar nombre, email, tel..." style="width:240px;">
    <button class="nav-tab" onclick="loadProspects()" style="background:var(--blue);color:white;">Buscar</button>
  </div>
  <div class="card">
    <div class="table-wrap" id="prospects-table"></div>
    <div id="prospects-pagination" style="display:flex;justify-content:center;gap:8px;margin-top:12px;"></div>
  </div>
</div>

<!-- ============ ACTIVIDAD ============ -->
<div class="page" id="page-actividad">
  <div class="card">
    <div class="card-title">Mensajes Recientes (Entrada y Salida)</div>
    <div id="full-activity" class="table-wrap"></div>
  </div>
</div>

<!-- ============ LOGS ============ -->
<div class="page" id="page-logs">
  <div class="card">
    <div class="card-title">Logs de Ejecucion</div>
    <div id="logs-list"></div>
  </div>
</div>

<!-- ============ WHATSAPP ============ -->
<div class="page" id="page-whatsapp">

  <!-- Status card -->
  <div class="grid grid-2">
    <div class="card" id="wa-status-card">
      <div class="card-title">Estado de Conexion</div>
      <div id="wa-status" class="loading">Verificando...</div>
    </div>
    <div class="card">
      <div class="card-title">Configuracion de Evolution API</div>
      <div style="font-size:13px;color:var(--text2);line-height:1.8;">
        <div><strong style="color:var(--text);">URL:</strong> <code style="background:var(--bg);padding:2px 6px;border-radius:4px;">${config.evolution.url}</code></div>
        <div><strong style="color:var(--text);">Instancia:</strong> <code style="background:var(--bg);padding:2px 6px;border-radius:4px;">${config.evolution.instanceName}</code></div>
        <div><strong style="color:var(--text);">Webhook:</strong> <code style="background:var(--bg);padding:2px 6px;border-radius:4px;">${config.webhook.url}</code></div>
      </div>
    </div>
  </div>

  <!-- QR Section -->
  <div class="section">
    <div class="card" id="wa-qr-section" style="text-align:center;">
      <div class="card-title">Vincular WhatsApp</div>
      <div id="wa-qr-container" style="padding:20px;">
        <p style="color:var(--text2);font-size:14px;margin-bottom:16px;">Conecta el WhatsApp de tu negocio para enviar y recibir mensajes automaticamente.</p>
        <button id="wa-connect-btn" onclick="connectWhatsApp()" style="background:var(--green);color:white;font-size:14px;padding:10px 24px;border:none;border-radius:8px;cursor:pointer;">
          Conectar WhatsApp
        </button>
        <div id="wa-qr-display" style="margin-top:20px;"></div>
      </div>
    </div>
  </div>

  <!-- Pasos -->
  <div class="section">
    <div class="card">
      <div class="card-title">Como conectar paso a paso</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-top:8px;">
        <div style="background:var(--bg);border-radius:8px;padding:16px;">
          <div style="font-size:24px;font-weight:800;color:var(--blue);margin-bottom:8px;">1</div>
          <div style="font-weight:700;margin-bottom:4px;">Asegurate que Evolution API este corriendo</div>
          <div style="font-size:12px;color:var(--text2);">Necesitas tener Evolution API levantado en tu servidor. Si usas Docker:<br><code style="background:var(--bg2);padding:2px 4px;border-radius:3px;font-size:11px;">docker compose up -d</code></div>
        </div>
        <div style="background:var(--bg);border-radius:8px;padding:16px;">
          <div style="font-size:24px;font-weight:800;color:var(--blue);margin-bottom:8px;">2</div>
          <div style="font-weight:700;margin-bottom:4px;">Haz click en "Conectar WhatsApp"</div>
          <div style="font-size:12px;color:var(--text2);">Esto crea la instancia en Evolution y genera un codigo QR para vincular tu telefono.</div>
        </div>
        <div style="background:var(--bg);border-radius:8px;padding:16px;">
          <div style="font-size:24px;font-weight:800;color:var(--blue);margin-bottom:8px;">3</div>
          <div style="font-weight:700;margin-bottom:4px;">Escanea el QR con WhatsApp</div>
          <div style="font-size:12px;color:var(--text2);">Abre WhatsApp > Ajustes > Dispositivos vinculados > Vincular un dispositivo. Escanea el QR que aparece arriba.</div>
        </div>
        <div style="background:var(--bg);border-radius:8px;padding:16px;">
          <div style="font-size:24px;font-weight:800;color:var(--blue);margin-bottom:8px;">4</div>
          <div style="font-weight:700;margin-bottom:4px;">Listo! El agente empezara a trabajar</div>
          <div style="font-size:12px;color:var(--text2);">Una vez conectado, el agente puede enviar mensajes y responder automaticamente cuando un prospect conteste.</div>
        </div>
      </div>
      <div style="margin-top:16px;padding:12px;background:#3a2f1e;border:1px solid #92400e;border-radius:8px;">
        <strong style="color:#fbbf24;">Importante:</strong>
        <span style="color:#fde68a;font-size:13px;"> Usa un numero dedicado para el negocio, NO tu numero personal. WhatsApp puede bloquear numeros que envien muchos mensajes automaticos.</span>
      </div>
    </div>
  </div>

</div>

<!-- ===================== CONFIG ===================== -->
<div class="page" id="page-config">

  <div class="section">
    <div class="card">
      <div class="card-title">Ciudades Objetivo</div>
      <p style="color:var(--text2);font-size:13px;margin-bottom:16px;">Configura las ciudades donde el agente buscara prospectos. Los cambios aplican inmediatamente.</p>

      <!-- Add city form -->
      <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;">
        <input type="text" id="cfg-ciudad-nombre" placeholder="Nombre de ciudad" style="flex:1;min-width:180px;padding:8px 12px;border-radius:6px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:13px;">
        <input type="text" id="cfg-ciudad-estado" placeholder="Estado" style="flex:1;min-width:140px;padding:8px 12px;border-radius:6px;border:1px solid var(--border);background:var(--bg);color:var(--text);font-size:13px;">
        <button onclick="addCiudadConfig()" style="padding:8px 20px;border-radius:6px;border:none;background:var(--green);color:white;font-weight:600;cursor:pointer;font-size:13px;">+ Agregar</button>
      </div>

      <!-- Cities list -->
      <div id="cfg-ciudades-list" class="loading" style="font-size:13px;">Cargando ciudades...</div>
    </div>
  </div>

</div>

</div><!-- /container -->

<!-- MODAL para conversacion -->
<div class="modal-overlay" id="modal-chat">
  <div class="modal">
    <div class="modal-header">
      <strong id="modal-chat-title">Conversacion</strong>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div id="modal-chat-body" class="chat-list"></div>
  </div>
</div>

<script>
// -----------------------------------------------------------------
// STATE
// -----------------------------------------------------------------
let currentPage = 'overview';
let prospectsPage = 1;
let verticalesData = [];

// -----------------------------------------------------------------
// NAV
// -----------------------------------------------------------------
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const page = tab.dataset.page;
    if (!page) return;
    const pageEl = document.getElementById('page-' + page);
    if (!pageEl) return;
    pageEl.classList.add('active');
    currentPage = page;
    loadPage(page);
  });
});

// -----------------------------------------------------------------
// API
// -----------------------------------------------------------------
async function api(endpoint) {
  const res = await fetch('/api/' + endpoint);
  return res.json();
}

// -----------------------------------------------------------------
// LOAD PAGES
// -----------------------------------------------------------------
async function loadPage(page) {
  switch(page) {
    case 'overview': await loadOverview(); break;
    case 'verticales': await loadVerticales(); break;
    case 'prospects': await loadProspects(); break;
    case 'actividad': await loadActividad(); break;
    case 'logs': await loadLogs(); break;
    case 'whatsapp': await loadWhatsApp(); break;
    case 'config': await loadConfig(); break;
  }
}

// -----------------------------------------------------------------
// OVERVIEW
// -----------------------------------------------------------------
async function loadOverview() {
  const [kpis, funnel, ciudades, actividad, chart] = await Promise.all([
    api('kpis'), api('funnel'), api('ciudades'), api('actividad?limit=15'), api('chart'),
  ]);

  // KPIs
  document.getElementById('kpi-cards').innerHTML = [
    kpiCard('Total Prospects', kpis.totalProspects, '', ''),
    kpiCard('Nuevos (sin contactar)', kpis.nuevos, 'blue', ''),
    kpiCard('Contactados', kpis.contactados, '', ''),
    kpiCard('Respondieron', kpis.respondieron, 'green', kpis.tasaRespuesta + '% tasa'),
    kpiCard('Interesados', kpis.interesados, 'yellow', ''),
    kpiCard('Demos Agendadas', kpis.demosAgendadas, 'purple', ''),
    kpiCard('Convertidos', kpis.convertidos, 'green', kpis.tasaConversion + '% conversion'),
    kpiCard('Mensajes Hoy', kpis.mensajesHoy, 'cyan', kpis.mensajesSemana + ' esta semana'),
  ].join('');

  // Funnel
  const maxFunnel = Math.max(...funnel.map(f => f.count), 1);
  const funnelColors = {
    nuevo:'#3b82f6', en_cola:'#7dd3fc', contactado:'#06b6d4', respondio:'#22c55e',
    interesado:'#eab308', demo_agendada:'#a855f7', convertido:'#16a34a',
    no_interesado:'#f87171', no_contactar:'#ef4444', rebotado:'#6b7280',
  };
  document.getElementById('funnel-chart').innerHTML = funnel.map(f => {
    const pct = Math.max((f.count / maxFunnel) * 100, 2);
    return '<div class="funnel-row">' +
      '<span class="funnel-label">' + f.estado.replace(/_/g,' ') + '</span>' +
      '<div class="funnel-bar-bg"><div class="funnel-bar" style="width:'+pct+'%;background:'+(funnelColors[f.estado]||'#64748b')+';">' + (f.count > 0 ? f.count : '') + '</div></div>' +
      '<span class="funnel-count">' + f.count + '</span></div>';
  }).join('');

  // Chart
  const maxChart = Math.max(...chart.map(d => Math.max(d.enviados, d.respuestas, d.scrapeados)), 1);
  document.getElementById('activity-chart').innerHTML = chart.map(d => {
    const he = Math.max((d.enviados / maxChart) * 100, 2);
    const hr = Math.max((d.respuestas / maxChart) * 100, 2);
    const hs = Math.max((d.scrapeados / maxChart) * 100, 2);
    const label = d.fecha.slice(5);
    return '<div class="chart-bar-group">' +
      '<div class="chart-bars">' +
        '<div class="chart-bar" style="height:'+he+'%;background:var(--blue);" title="Enviados: '+d.enviados+'"></div>' +
        '<div class="chart-bar" style="height:'+hr+'%;background:var(--green);" title="Respuestas: '+d.respuestas+'"></div>' +
        '<div class="chart-bar" style="height:'+hs+'%;background:var(--purple);" title="Scrapeados: '+d.scrapeados+'"></div>' +
      '</div>' +
      '<span class="chart-label">' + label + '</span></div>';
  }).join('');

  // Ciudades
  document.getElementById('ciudades-table').innerHTML =
    '<table><thead><tr><th>Ciudad</th><th>Total</th><th>Contactados</th><th>Respondieron</th><th>Tasa</th></tr></thead><tbody>' +
    ciudades.map(c =>
      '<tr><td><strong>' + c.ciudad + '</strong></td><td>' + c.total + '</td><td>' + c.contactados + '</td><td>' + c.respondieron + '</td><td>' + c.tasaRespuesta + '%</td></tr>'
    ).join('') + '</tbody></table>';

  // Actividad reciente
  document.getElementById('recent-activity').innerHTML = actividad.map(a => {
    const cls = a.direccion === 'salida' ? 'salida' : 'entrada';
    const arrow = a.direccion === 'salida' ? '&rarr;' : '&larr;';
    return '<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:6px;">' +
      '<div style="min-width:100px;"><strong style="font-size:12px;">' + a.prospectNombre.substring(0,20) + '</strong><br><span style="font-size:10px;color:var(--text3);">' + a.vertical + ' | ' + a.ciudad + '</span></div>' +
      '<div class="chat-msg ' + cls + '" style="font-size:12px;">' + arrow + ' ' + a.contenido + '</div></div>';
  }).join('');

  document.getElementById('last-update').textContent = new Date().toLocaleTimeString('es-MX',{hour12:false});
}

function kpiCard(title, value, color, sub) {
  return '<div class="card"><div class="card-title">' + title + '</div>' +
    '<div class="card-value ' + color + '">' + (value ?? 0).toLocaleString() + '</div>' +
    (sub ? '<div class="card-sub">' + sub + '</div>' : '') + '</div>';
}

// -----------------------------------------------------------------
// VERTICALES
// -----------------------------------------------------------------
async function loadVerticales() {
  const stats = await api('verticales');
  verticalesData = stats;

  // Cards
  document.getElementById('verticales-list').innerHTML = stats.map(v =>
    '<div class="vbar">' +
      '<div class="vbar-color" style="background:' + v.color + ';"></div>' +
      '<div class="vbar-info"><div class="vbar-name">' + v.emoji + ' ' + v.nombre + '</div><div class="vbar-producto">' + v.producto + '</div></div>' +
      '<div class="vbar-stats">' +
        vbarStat(v.total, 'Total') +
        vbarStat(v.nuevos, 'Nuevos') +
        vbarStat(v.contactados, 'Contact.') +
        vbarStat(v.respondieron, 'Respond.') +
        vbarStat(v.interesados, 'Interes.') +
        vbarStat(v.demos, 'Demos') +
        vbarStat(v.convertidos, 'Convert.') +
        vbarStat(v.tasaRespuesta + '%', 'Tasa Resp.') +
      '</div></div>'
  ).join('');

  // Table
  document.getElementById('verticales-table').innerHTML =
    '<table><thead><tr><th>Vertical</th><th>Producto</th><th>Total</th><th>Nuevos</th><th>Contactados</th><th>Respondieron</th><th>Interesados</th><th>Demos</th><th>Convertidos</th><th>Tasa Resp.</th></tr></thead><tbody>' +
    stats.map(v =>
      '<tr><td>' + v.emoji + ' <strong>' + v.nombre + '</strong></td><td style="color:' + v.color + ';">' + v.producto + '</td>' +
      '<td>' + v.total + '</td><td>' + v.nuevos + '</td><td>' + v.contactados + '</td><td>' + v.respondieron + '</td>' +
      '<td>' + v.interesados + '</td><td>' + v.demos + '</td><td>' + v.convertidos + '</td><td><strong>' + v.tasaRespuesta + '%</strong></td></tr>'
    ).join('') + '</tbody></table>';

  // Populate filter
  const sel = document.getElementById('filter-vertical');
  if (sel.options.length <= 1) {
    stats.forEach(v => { const o = document.createElement('option'); o.value = v.id; o.textContent = v.emoji + ' ' + v.nombre; sel.appendChild(o); });
  }
}

function vbarStat(val, label) {
  return '<div class="vbar-stat"><div class="vbar-stat-val">' + val + '</div><div class="vbar-stat-label">' + label + '</div></div>';
}

// -----------------------------------------------------------------
// PROSPECTS
// -----------------------------------------------------------------
async function loadProspects(page) {
  if (page) prospectsPage = page;
  const params = new URLSearchParams();
  const v = document.getElementById('filter-vertical').value;
  const e = document.getElementById('filter-estado').value;
  const b = document.getElementById('filter-busqueda').value;
  if (v) params.set('vertical', v);
  if (e) params.set('estado', e);
  if (b) params.set('busqueda', b);
  params.set('page', prospectsPage);

  const data = await api('prospects?' + params.toString());

  document.getElementById('prospects-table').innerHTML =
    '<table><thead><tr><th>Nombre</th><th>Vertical</th><th>Ciudad</th><th>Estado</th><th>Score</th><th>Tel</th><th>Email</th><th>Rating</th><th>Canal</th><th>Follow-ups</th><th>Acciones</th></tr></thead><tbody>' +
    data.prospects.map(p =>
      '<tr>' +
      '<td><strong>' + p.nombre + '</strong></td>' +
      '<td>' + p.vertical + '</td>' +
      '<td>' + p.ciudad + '</td>' +
      '<td><span class="badge badge-' + p.estado + '">' + p.estado.replace(/_/g,' ') + '</span></td>' +
      '<td>' + (p.score || 0) + '</td>' +
      '<td>' + (p.telefono || '-') + '</td>' +
      '<td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;">' + (p.email || '-') + '</td>' +
      '<td>' + (p.rating ? p.rating.toFixed(1) : '-') + '</td>' +
      '<td>' + (p.canal || '-') + '</td>' +
      '<td>' + p.followUps + '</td>' +
      '<td><div class="action-group">' +
      (p.telefono
        ? '<button class="action-btn whatsapp" onclick="openWhatsAppConversation(\\'' + p.telefono + '\\')">WhatsApp</button>'
        : '<button class="action-btn whatsapp" disabled>Sin tel</button>') +
      '<button class="action-btn" onclick="openChat(\\'' + p.id + '\\',\\'' + p.nombre.replace(/'/g,'') + ' (' + p.ciudad + ')' + '\\')">Ver chat</button>' +
      '</div></td>' +
      '</tr>'
    ).join('') + '</tbody></table>';

  // Pagination
  let pag = '';
  for (let i = 1; i <= data.totalPages; i++) {
    pag += '<button class="nav-tab' + (i === data.page ? ' active' : '') + '" onclick="loadProspects(' + i + ')" style="font-size:12px;padding:4px 10px;">' + i + '</button>';
  }
  document.getElementById('prospects-pagination').innerHTML =
    '<span style="font-size:12px;color:var(--text2);align-self:center;">' + data.total + ' prospects</span>' + pag;
}

// -----------------------------------------------------------------
// CHAT MODAL
// -----------------------------------------------------------------
async function openChat(prospectId, title) {
  document.getElementById('modal-chat-title').textContent = title;
  document.getElementById('modal-chat-body').innerHTML = '<div class="loading">Cargando...</div>';
  document.getElementById('modal-chat').classList.add('open');

  const msgs = await api('mensajes/' + prospectId);
  document.getElementById('modal-chat-body').innerHTML = msgs.map(m => {
    const cls = m.direccion === 'salida' ? 'salida' : 'entrada';
    const time = new Date(m.createdAt).toLocaleString('es-MX', {hour12:false, month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'});
    return '<div class="chat-msg ' + cls + '">' + m.contenido + '</div>' +
      '<div class="chat-meta' + (m.direccion === 'salida' ? ' right' : '') + '">' + time + ' | ' + m.canal + (m.error ? ' | ERR: ' + m.error : '') + '</div>';
  }).join('') || '<div class="loading">Sin mensajes</div>';
}

function closeModal() {
  document.getElementById('modal-chat').classList.remove('open');
}
document.getElementById('modal-chat').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

function normalizeWhatsAppPhone(telefono) {
  let numero = (telefono || '').replace(/[^0-9]/g, '');
  if (!numero) return '';
  if (numero.startsWith('521') && numero.length === 13) return '52' + numero.slice(3);
  if (numero.startsWith('52') && numero.length >= 12) return numero;
  if (numero.startsWith('1') && numero.length === 11) numero = numero.slice(1);
  if (numero.length === 10) return '52' + numero;
  return numero;
}

function openWhatsAppConversation(telefono) {
  const numero = normalizeWhatsAppPhone(telefono);
  if (!numero) {
    alert('Este prospecto no tiene un telefono valido.');
    return;
  }
  window.open('https://wa.me/' + numero, '_blank', 'noopener,noreferrer');
}

// -----------------------------------------------------------------
// ACTIVIDAD
// -----------------------------------------------------------------
async function loadActividad() {
  const data = await api('actividad?limit=100');
  document.getElementById('full-activity').innerHTML =
    '<table><thead><tr><th>Fecha</th><th>Direccion</th><th>Prospect</th><th>Vertical</th><th>Ciudad</th><th>Canal</th><th>Mensaje</th><th>Estado</th></tr></thead><tbody>' +
    data.map(a => {
      const time = new Date(a.fecha).toLocaleString('es-MX',{hour12:false, month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
      const cls = a.direccion === 'salida' ? 'color:var(--blue)' : 'color:var(--green)';
      return '<tr><td style="white-space:nowrap;">' + time + '</td>' +
        '<td style="' + cls + ';font-weight:700;">' + (a.direccion === 'salida' ? 'ENVIADO' : 'RECIBIDO') + '</td>' +
        '<td><strong>' + a.prospectNombre + '</strong></td>' +
        '<td>' + a.vertical + '</td><td>' + a.ciudad + '</td><td>' + a.canal + '</td>' +
        '<td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + a.contenido + '</td>' +
        '<td>' + (a.error ? '<span style="color:var(--red);">ERR</span>' : (a.enviado ? 'OK' : '-')) + '</td></tr>';
    }).join('') + '</tbody></table>';
}

// -----------------------------------------------------------------
// LOGS
// -----------------------------------------------------------------
async function loadLogs() {
  const logs = await api('logs');
  document.getElementById('logs-list').innerHTML = logs.map(l => {
    const time = new Date(l.createdAt).toLocaleString('es-MX',{hour12:false, month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    const tipoColor = l.tipo === 'scrape' ? 'var(--purple)' : l.tipo === 'campaign' ? 'var(--blue)' : 'var(--text2)';
    return '<div class="log-entry">' +
      '<span class="log-tipo" style="color:' + tipoColor + ';">' + l.tipo + '</span>' +
      '<span style="color:var(--text3);width:60px;">' + (l.vertical || '-') + '</span>' +
      '<span style="color:var(--text3);width:100px;">' + (l.ciudad || '-') + '</span>' +
      '<span class="log-detalle">' + l.detalle + '</span>' +
      '<span class="log-fecha">' + time + '</span></div>';
  }).join('') || '<div class="loading">Sin logs</div>';
}

// -----------------------------------------------------------------
// WHATSAPP
// -----------------------------------------------------------------
async function loadWhatsApp() {
  const statusEl = document.getElementById('wa-status');
  const qrDisplay = document.getElementById('wa-qr-display');
  const connectBtn = document.getElementById('wa-connect-btn');

  statusEl.innerHTML = '<div class="loading" style="padding:12px;">Verificando conexion...</div>';

  try {
    const status = await api('whatsapp/status');

    if (status.connected) {
      statusEl.innerHTML =
        '<div class="wa-connected">' +
          '<div class="wa-dot"></div>' +
          '<div>' +
            '<div style="font-weight:700;color:var(--green);font-size:16px;">Conectado</div>' +
            (status.phone ? '<div class="wa-phone">' + status.phone + '</div>' : '') +
            '<div style="font-size:12px;color:var(--text2);margin-top:4px;">WhatsApp esta vinculado y listo para enviar/recibir mensajes.</div>' +
          '</div>' +
        '</div>';
      connectBtn.style.display = 'none';
      qrDisplay.innerHTML = '<p style="color:var(--green);font-size:14px;margin-top:12px;">Todo listo! Tu WhatsApp esta conectado.</p>';
    } else {
      statusEl.innerHTML =
        '<div class="wa-disconnected">' +
          '<div class="wa-dot"></div>' +
          '<div>' +
            '<div style="font-weight:700;color:var(--red);font-size:16px;">Desconectado</div>' +
            '<div style="font-size:12px;color:var(--text2);margin-top:2px;">Estado: ' + (status.state || 'sin conexion') + '</div>' +
            '<div style="font-size:12px;color:var(--text2);">Haz click en "Conectar WhatsApp" para vincular tu numero.</div>' +
          '</div>' +
        '</div>';
      connectBtn.style.display = '';
      connectBtn.textContent = 'Conectar WhatsApp';
      connectBtn.disabled = false;
    }
  } catch (err) {
    statusEl.innerHTML =
      '<div class="wa-disconnected">' +
        '<div class="wa-dot"></div>' +
        '<div>' +
          '<div style="font-weight:700;color:var(--red);">Evolution API no disponible</div>' +
          '<div style="font-size:12px;color:var(--text2);margin-top:2px;">Asegurate de que Evolution API esta corriendo en el servidor.</div>' +
        '</div>' +
      '</div>';
  }
}

async function connectWhatsApp() {
  const btn = document.getElementById('wa-connect-btn');
  const qrDisplay = document.getElementById('wa-qr-display');

  btn.textContent = 'Conectando...';
  btn.disabled = true;
  qrDisplay.innerHTML = '<div class="loading" style="padding:20px;">Creando instancia y generando QR...</div>';

  try {
    const res = await fetch('/api/whatsapp/connect', { method: 'POST' });
    const data = await res.json();

    if (data.error) {
      qrDisplay.innerHTML = '<p style="color:var(--red);">Error: ' + data.error + '</p>';
      btn.textContent = 'Reintentar';
      btn.disabled = false;
      return;
    }

    if (data.qrCode) {
      showQR(data.qrCode);
      btn.textContent = 'Regenerar QR';
      btn.disabled = false;
      // Poll status every 5s to detect when scanned
      startQRPolling();
    } else if (data.status === 'open') {
      qrDisplay.innerHTML = '<p style="color:var(--green);font-size:14px;">Ya esta conectado!</p>';
      btn.style.display = 'none';
      loadWhatsApp(); // refresh status
    } else {
      // Try to get QR
      const qrRes = await fetch('/api/whatsapp/qr', { method: 'POST' });
      const qrData = await qrRes.json();
      if (qrData.qrCode) {
        showQR(qrData.qrCode);
        btn.textContent = 'Regenerar QR';
        btn.disabled = false;
        startQRPolling();
      } else {
        qrDisplay.innerHTML = '<p style="color:var(--yellow);">Instancia creada pero no se obtuvo QR. Estado: ' + (data.status || 'unknown') + '. Intenta de nuevo en unos segundos.</p>';
        btn.textContent = 'Reintentar';
        btn.disabled = false;
      }
    }
  } catch (err) {
    qrDisplay.innerHTML = '<p style="color:var(--red);">Error de conexion. Verifica que Evolution API este corriendo.</p>';
    btn.textContent = 'Reintentar';
    btn.disabled = false;
  }
}

function showQR(qrBase64) {
  const qrDisplay = document.getElementById('wa-qr-display');
  // qrBase64 can be a data URI or raw base64
  const src = qrBase64.startsWith('data:') ? qrBase64 : 'data:image/png;base64,' + qrBase64;
  qrDisplay.innerHTML =
    '<div style="background:white;display:inline-block;padding:16px;border-radius:12px;margin-top:12px;">' +
      '<img src="' + src + '" class="wa-qr-img" alt="QR WhatsApp">' +
    '</div>' +
    '<p style="color:var(--text2);font-size:13px;margin-top:12px;">Escanea este codigo con WhatsApp en tu celular.<br>El QR expira en ~60 segundos.</p>';
}

let qrPollInterval = null;
function startQRPolling() {
  if (qrPollInterval) clearInterval(qrPollInterval);
  let attempts = 0;
  qrPollInterval = setInterval(async () => {
    attempts++;
    if (attempts > 24) { // 2 min max
      clearInterval(qrPollInterval);
      qrPollInterval = null;
      return;
    }
    try {
      const status = await api('whatsapp/status');
      if (status.connected) {
        clearInterval(qrPollInterval);
        qrPollInterval = null;
        loadWhatsApp(); // refresh everything
      }
    } catch {}
  }, 5000);
}

// -----------------------------------------------------------------
// CONFIG — CIUDADES
// -----------------------------------------------------------------
async function loadConfig() {
  const ciudades = await api('config/ciudades');
  renderCiudadesList(ciudades);
}

function renderCiudadesList(ciudades) {
  const el = document.getElementById('cfg-ciudades-list');
  if (!ciudades || ciudades.length === 0) {
    el.innerHTML = '<p style="color:var(--text3);">No hay ciudades configuradas.</p>';
    return;
  }
  let html = '<table class="table"><thead><tr><th>Ciudad</th><th>Estado</th><th></th></tr></thead><tbody>';
  ciudades.forEach(c => {
    html += '<tr>';
    html += '<td style="font-weight:600;">' + c.nombre + '</td>';
    html += '<td style="color:var(--text2);">' + c.estado + '</td>';
    html += '<td style="text-align:right;"><button onclick="removeCiudadConfig(\\'' + c.nombre.replace(/'/g, "\\\\'") + '\\')" style="padding:4px 10px;border-radius:4px;border:1px solid var(--red);background:transparent;color:var(--red);cursor:pointer;font-size:12px;">Eliminar</button></td>';
    html += '</tr>';
  });
  html += '</tbody></table>';
  el.innerHTML = html;
}

async function addCiudadConfig() {
  const nombre = document.getElementById('cfg-ciudad-nombre').value.trim();
  const estado = document.getElementById('cfg-ciudad-estado').value.trim();
  if (!nombre || !estado) { alert('Ingresa nombre y estado de la ciudad'); return; }
  try {
    const result = await fetch('/api/config/ciudades/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, estado })
    }).then(r => r.json());
    document.getElementById('cfg-ciudad-nombre').value = '';
    document.getElementById('cfg-ciudad-estado').value = '';
    renderCiudadesList(result);
  } catch (e) { alert('Error al agregar ciudad: ' + e.message); }
}

async function removeCiudadConfig(nombre) {
  if (!confirm('Eliminar ' + nombre + ' de las ciudades objetivo?')) return;
  try {
    const result = await fetch('/api/config/ciudades/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre })
    }).then(r => r.json());
    renderCiudadesList(result);
  } catch (e) { alert('Error al eliminar ciudad: ' + e.message); }
}

// -----------------------------------------------------------------
// INIT
// -----------------------------------------------------------------
loadOverview();

// Auto-refresh every 30s
setInterval(() => { if (currentPage === 'overview') loadOverview(); }, 30000);
</script>
</body>
</html>`;
}
