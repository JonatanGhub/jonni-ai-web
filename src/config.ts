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
export const GITHUB_ALLOW = ['presto-mcp-server', 'sketchup-mcp', 'beebole-mcp', 'jonni-ai-web', 'Torneig_Local_Padel_2026_vinroma'];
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
