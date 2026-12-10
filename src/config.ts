// Site-level switches. CV content comes from src/data/cv.json
// (exported from /workspace/cv/v2/build.py by ../scripts/export_content.py).
// The phone number is intentionally NOT part of this site (decided 2026-12-05).

export const SITE_URL = 'https://jonni-ai.com';
export const OWNER = 'Jónatan García Ripollés';
export const EMAIL = 'j.garcia.r93@outlook.com';
/** WhatsApp username (shown as text; WhatsApp usernames are searched inside the app). */
export const WHATSAPP_USERNAME = 'jonataan.garcia';
export const WHATSAPP_URL = 'https://wa.me/jonataan.garcia';

/** Contact form endpoint (same origin; backend in ../contact-api, proxied by nginx). */
export const CONTACT_ENDPOINT = '/api/contact';

/** Self-hosted, cookie-free Umami. Only tracks on jonni-ai.com (data-domains). */
export const UMAMI = { src: 'https://stats.jonni-ai.com/script.js', websiteId: '2b8eef91-4f62-4dff-9f22-48d4b0c21b85', domains: 'jonni-ai.com' };

/** GitHub projects. Live data via same-origin nginx cache proxy (/api/github/ -> api.github.com),
 *  so visitors' browsers never talk to GitHub directly. Build-time snapshot is the fallback. */
export const GITHUB_USER = 'JonatanGhub';
export const GITHUB_PROXY = '/api/github';
/** Repos shown (in this order). Any public repo whose name or topics contain "mcp" is added automatically. */
export const GITHUB_ALLOW = ['presto-mcp-server', 'sketchup-mcp', 'beebole-mcp', 'MS365-LOCAL-MCP', 'jonni-ai-web', 'Torneig_Local_Padel_2026_vinroma'];
/** Screenshot (public/projects/*.webp, 800x500) shown on the repo cards. */
export const GITHUB_SHOT: Record<string, string> = {
  'presto-mcp-server': '/projects/presto-mcp-server.webp',
  'sketchup-mcp': '/projects/sketchup-mcp.webp',
  'beebole-mcp': '/projects/beebole-mcp.webp',
  'MS365-LOCAL-MCP': '/projects/ms365-local-mcp.webp',
  'jonni-ai-web': '/projects/jonni-ai-web.webp',
  'Torneig_Local_Padel_2026_vinroma': '/projects/torneig-padel.webp',
};
/** Site-side repo descriptions per language (override the GitHub description on the cards). */
export const GITHUB_DESC: Record<string, { es: string; en: string }> = {
  'presto-mcp-server': {
    es: 'Servidor MCP para Presto (RIB Software): automatización COM en vivo y lectura de archivos BC3 (FIEBDC-3).',
    en: 'MCP server for Presto (RIB Software): live COM automation and BC3 (FIEBDC-3) parsing.',
  },
  'sketchup-mcp': {
    es: 'Servidor MCP reforzado para manejar SketchUp desde Claude: sin ejecución arbitraria de código y con 13 herramientas controladas.',
    en: 'Hardened MCP server to drive SketchUp from Claude: no arbitrary code execution, 13 curated tools.',
  },
  'beebole-mcp': {
    es: 'Servidor MCP para el control horario de Beebole: herramientas seleccionadas y acceso GraphQL completo a app.beebole.com.',
    en: 'MCP server for Beebole time tracking: curated tools plus full GraphQL passthrough for app.beebole.com.',
  },
  'jonni-ai-web': {
    es: 'Código fuente de esta web: CV bilingüe ES/EN, analítica sin cookies y un asistente de chat sobre el CV.',
    en: 'Source code of this website: bilingual ES/EN CV, cookieless analytics and a CV chat assistant.',
  },
  'MS365-LOCAL-MCP': {
    es: 'Servidor MCP local de Outlook / Microsoft 365 (Microsoft Graph) para Claude y otros agentes de IA: correo, calendario, contactos y To Do; OneDrive, SharePoint y Teams en solo lectura. Nunca envía correos: deja borradores. Solo Windows.',
    en: 'Local Outlook / Microsoft 365 MCP server (Microsoft Graph) for Claude and other AI agents: mail, calendar, contacts and To Do; OneDrive, SharePoint and Teams read-only. Never sends email: it leaves drafts. Windows only.',
  },
  'Torneig_Local_Padel_2026_vinroma': {
    es: 'Web de gestión del torneo local de pádel de les Coves de Vinromà (2026): inscripciones, cuadros, resultados y clasificación.',
    en: 'Management website for the local padel tournament of les Coves de Vinromà (2026): registrations, brackets, results and standings.',
  },
};
/** Shown as "coming soon" cards until the repo is public. Empty now that the three MCP repos are public. */
export const GITHUB_UPCOMING: string[] = [];

/** "Chatea con mi CV" widget (Groq backend behind nginx /api/chat, see contact-api/chat.py). */
export const CHAT_WIDGET = true;
export const CHAT_ENDPOINT = '/api/chat';

export const THEMES = [
  { id: 'glass', num: '01', slug: 'liquid-glass', label: 'Liquid Glass', short: 'Glass', color: '#eaf0ff' },
  { id: 'aurora', num: '02', slug: 'aurora-dark', label: 'Aurora', short: 'Aurora', color: '#0a0b1c' },
  { id: 'terminal', num: '07', slug: 'terminal-dark-tech', label: 'Terminal', short: 'Terminal', color: '#0d1117' },
  { id: 'clay', num: '08', slug: 'claymorphism', label: 'Clay', short: 'Clay', color: '#f4ecff' },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
export const DEFAULT_THEME: ThemeId = 'glass';

export const pdfPath = (t: (typeof THEMES)[number], lang: 'es' | 'en') =>
  `/cv/CV-Jonatan-Garcia-${t.num}-${t.slug}-${lang.toUpperCase()}.pdf`;

export const LEGAL = {
  es: { notice: '/aviso-legal/', privacy: '/privacidad/' },
  en: { notice: '/en/legal-notice/', privacy: '/en/privacy/' },
} as const;

/** Websites built by Jónatan. Descriptions only restate what each site shows about itself. */
export const WEBS: { name: string; url: string; shot: string; es: string; en: string }[] = [
  {
    name: 'igex.es', url: 'https://igex.es/', shot: '/projects/igex-es.webp',
    es: 'Web corporativa de iGEX: consultoría energética, tecnología y certificación para empresas industriales (software LuzIA, gestión de CAEs, ISO 50001 y energías renovables).',
    en: 'Corporate website of iGEX: energy consulting, technology and certification for industrial companies (LuzIA software, CAE management, ISO 50001 and renewables).',
  },
  {
    name: 'exclusivas-energeticas.com', url: 'https://exclusivas-energeticas.com/', shot: '/projects/exclusivas-energeticas.webp',
    es: 'Compra y gestión de energía para la industria: compra y mercado, facturas y costes, ajuste técnico, generación propia, CO2 y la plataforma MindEE.',
    en: 'Energy purchasing and management for industry: market and purchasing, invoices and costs, technical adjustment, self-generation, CO2 and the MindEE platform.',
  },
  {
    name: 'gladiusgym.es', url: 'https://gladiusgym.es/', shot: '/projects/gladiusgym.webp',
    es: 'Web de Gladius Gym (Castellón): gimnasio y artes marciales con dos salas de pesas, ring de boxeo y tatami; clases, horarios y tarifas.',
    en: 'Website of Gladius Gym (Castellón): gym and martial arts with two weight rooms, a boxing ring and a tatami; classes, schedules and prices.',
  },
  {
    name: 'biowarrior.es', url: 'https://biowarrior.es/', shot: '/projects/biowarrior.webp',
    es: 'Tienda online de suplementos y nutrición deportiva en Castellón: proteínas, creatina, aminoácidos, vitaminas y pre-entrenos, con envío o recogida en Gladius Gym.',
    en: 'Online shop for sports supplements and nutrition in Castellón: protein, creatine, amino acids, vitamins and pre-workouts, with delivery or pick-up at Gladius Gym.',
  },
];
