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
  alternateName: ['KD', 'Kandarp'],
  givenName: 'Kandarp',
  familyName: 'Raval',
  jobTitle: 'SEO Specialist',
  description:
    'SEO specialist from Gujarat, India. Built and ranked 100+ websites across 10+ industries, from multi-site lead generation networks to local clinics. B.Tech in ICT from Adani Institute of Infrastructure Engineering.',
  image: '/images/kandarp-raval.jpg', // public/images/ mein apni asli photo isi naam se daalo
  homeLocation: { city: 'Kalol', region: 'Gujarat', country: 'IN' },
  alumniOf: 'Adani Institute of Infrastructure Engineering',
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

export const NAV: NavItem[] = [
  { label: 'About', href: '/about' },
  {
    label: 'Life',
    href: '/life',
    children: [
      { label: 'Philosophy', href: '/life/philosophy' },
      { label: 'Thoughts', href: '/life#thoughts' },
      { label: 'Trading journey', href: '/life/trading-journey' },
    ],
  },
  {
    label: 'Work',
    href: '/work',
    children: [
      { label: 'Skills & experience', href: '/work' },
      { label: 'This site (live SEO)', href: '/work/this-site' },
    ],
  },
  { label: 'Lab', href: '/lab' },
  { label: 'Now', href: '/now' },
];

export const FOOTER_LINKS: NavItem[] = [
  { label: 'Contact', href: '/contact' },
  { label: 'Media & photos', href: '/media' },
  { label: 'FAQ', href: '/faq' },
  { label: 'RSS', href: '/rss.xml' },
];
