/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — website ki "single source of truth"
 *  Naam, links, menu, social profiles: sab yahin se badlo.
 *  Har page, schema (Google ke liye) aur footer yahin se padhta hai.
 * ─────────────────────────────────────────────────────────────
 */

export const SITE = {
  url: 'https://kandarpraval.com',
  name: 'Kandarp Raval',
  shortName: 'KD',
  // Google title ke liye: "Kandarp Raval — <tagline>"
  tagline: 'SEO, Web & Builder from Kalol, Gujarat',
  description:
    'Kandarp Raval (KD) — SEO and organic growth specialist from Kalol, Gujarat. 100+ websites managed, technical SEO, web builds, and experiments in the Lab. Story, philosophy, work and writing.',
  locale: 'en_IN',
  lang: 'en',
  twitterHandle: '', // e.g. '@kandarpraval' — khali chhodo agar nahi hai
  defaultOgImage: '/og/default.png',
  themeColor: '#FBFAF7',
  indexable: false, // content final hone pe true karna
};

/**
 * PERSON — ye data Google Knowledge Graph ko batata hai "Kandarp Raval kaun hai".
 * sameAs mein SIRF wahi profiles daalo jo sach mein tumhare hain aur jinme
 * wapas kandarpraval.com ka link hai. Yahi sabse strong identity signal hai.
 */
export const PERSON = {
  name: 'Kandarp Raval',
  alternateName: ['KD', 'Kandarp', 'कंदर्प रावल', 'કંદર્પ રાવલ'],
  givenName: 'Kandarp',
  familyName: 'Raval',
  jobTitle: 'SEO Specialist',
  description:
    'SEO specialist from Gujarat, India. Built and ranked 100+ websites across 10+ industries, from multi-site lead generation networks to local clinics. B.Tech in ICT from Adani Institute of Infrastructure Engineering.',
  image: '/images/kandarp-raval.jpg', // public/images/ mein apni asli photo isi naam se daalo
  homeLocation: { city: 'Kalol', region: 'Gujarat', country: 'IN' },
  alumniOf: ['Adani Institute of Infrastructure Engineering', 'Joyful International Learning Academy'],
  degree: 'B.Tech in Information & Communication Technology',
  knowsAbout: [
    'Search Engine Optimization',
    'Technical SEO',
    'Local SEO',
    'Answer Engine Optimization',
    'Lead Generation',
    'Web Development',
    'HTML',
    'CSS',
    'JavaScript',
    'Google Search Console',
  ],
  knowsLanguage: ['Gujarati', 'Hindi', 'English'],
  email: 'hello@kandarpraval.com', // TODO KD: Cloudflare Email Routing se ye address banega
  // Har profile ke bio/website field mein https://kandarpraval.com zaroor daalo.
  sameAs: [
    'https://www.linkedin.com/in/kandarp-raval',
    'https://github.com/kandarp555',
    'https://www.instagram.com/kandarparaval',
    'https://www.youtube.com/@kandarpraval555',
  ] as string[],
};

export type NavItem = { label: string; href: string; children?: NavItem[] };

// Menu: sirf 3 cheezein. Baaki sab footer mein.
export const NAV: NavItem[] = [
  { label: 'Work', href: '/work' },
  { label: 'Life', href: '/life' },
  { label: 'About', href: '/about' },
];

export const FOOTER_LINKS: NavItem[] = [
  { label: 'Lab', href: '/lab' },
  { label: 'All websites', href: '/work/archive' },
  { label: 'Writing', href: '/life#thoughts' },
  { label: 'Now', href: '/now' },
  { label: 'Photos', href: '/media' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
  { label: 'Sitemap', href: '/sitemap' },
];
