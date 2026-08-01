import es from '@/i18n/messages/es.json';
import en from '@/i18n/messages/en.json';

const MESSAGES = { es, en };

const LABELS = {
  es: {
    experience: 'Experiencia',
    education: 'Formación académica',
    projects: 'Proyectos en producción',
    method: 'Cómo trabajo',
    profile: 'Perfil',
    contact: 'Contacto',
  },
  en: {
    experience: 'Experience',
    education: 'Education',
    projects: 'Projects in production',
    method: 'How I work',
    profile: 'Profile',
    contact: 'Contact',
  },
};

const TIMELINE = {
  es: [
    { year: '2018', label: 'Ingeniería' },
    { year: '2022', label: 'Máster' },
    { year: '2024', label: 'IGEX' },
    { year: '2026', label: 'NeoNexAI' },
  ],
  en: [
    { year: '2018', label: 'Engineering' },
    { year: '2022', label: "Master's" },
    { year: '2024', label: 'IGEX' },
    { year: '2026', label: 'NeoNexAI' },
  ],
};

const PROJECT_KEYS = ['p1', 'p2', 'p3', 'p4', 'p5'] as const;
const METHOD_KEYS = ['hitl', 'discipline', 'curiosity'] as const;

export type CvLocale = keyof typeof MESSAGES;

export function getCvContent(locale: CvLocale) {
  const m = MESSAGES[locale];
  const L = LABELS[locale];

  return {
    name: m.hero.name,
    roles: m.hero.roles,
    intro: m.hero.intro,
    email: 'j.garcia.r93@outlook.com',
    phone: '+34 620 033 053',
    location: locale === 'es' ? 'Castellón, España' : 'Castellón, Spain',
    github: 'github.com/JonatanGhub',
    githubUrl: 'https://github.com/JonatanGhub',
    linkedin: 'linkedin.com/in/jonatan-garcia-ripolles',
    linkedinUrl: 'https://www.linkedin.com/in/jonatan-garcia-ripolles/',
    site: 'jonni-ai.com',
    siteUrl: 'https://jonni-ai.com',

    quote: m.manifesto.line,
    experience: [m.path.now, m.path.igex, m.path.resto],
    education: [m.path.master, m.path.degree],
    stack: [m.stack.ai, m.stack.dev, m.stack.eng],
    stackTitle: m.stack.title,
    languagesLabel: m.stack.langLabel,
    languages: m.stack.langs,

    // La web enseña los proyectos; el PDF también, o no es el mismo CV.
    projects: PROJECT_KEYS.map((k) => ({
      num: k.replace('p', '0'),
      ...m.projects[k],
    })),
    projectsLead: m.projects.lead,
    method: METHOD_KEYS.map((k) => m.work[k]),

    experienceLabel: L.experience,
    educationLabel: L.education,
    projectsLabel: L.projects,
    methodLabel: L.method,
    profileLabel: L.profile,
    contactLabel: L.contact,
    tagline: m.footer.tagline,
    timeline: TIMELINE[locale],
  };
}
