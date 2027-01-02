/**
 * STRUCTURED DATA (JSON-LD)
 * Ye Google, Bing aur AI engines (ChatGPT, Gemini, Claude, Perplexity) ko
 * machine-readable tarike se batata hai: "ye page Kandarp Raval ka hai, wo kaun hai".
 * Sab entities ek hi @id se jude hain, taaki Google ek hi "person" samjhe.
 */
import { SITE, PERSON } from '@/site.config';

export const PERSON_ID = `${SITE.url}/#person`;
export const WEBSITE_ID = `${SITE.url}/#website`;

const abs = (path: string) => (path.startsWith('http') ? path : new URL(path, SITE.url).toString());

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    givenName: PERSON.givenName,
    familyName: PERSON.familyName,
    url: SITE.url,
    image: { '@type': 'ImageObject', url: abs(PERSON.image), caption: PERSON.name },
    jobTitle: PERSON.jobTitle,
    description: PERSON.description,
    homeLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: PERSON.homeLocation.city,
        addressRegion: PERSON.homeLocation.region,
        addressCountry: PERSON.homeLocation.country,
      },
    },
    alumniOf: PERSON.alumniOf.map((name) => ({ '@type': 'EducationalOrganization', name })),
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'degree',
      name: PERSON.degree,
      recognizedBy: { '@type': 'EducationalOrganization', name: PERSON.alumniOf[0] },
    },
    hasOccupation: { '@type': 'Occupation', name: 'SEO Specialist', occupationLocation: { '@type': 'Country', name: 'India' } },
    knowsAbout: PERSON.knowsAbout,
    knowsLanguage: PERSON.knowsLanguage,
    email: `mailto:${PERSON.email}`,
    ...(PERSON.sameAs.length ? { sameAs: PERSON.sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE.url,
    name: SITE.name,
    alternateName: ['KD', 'kandarpraval.com'],
    description: SITE.description,
    inLanguage: 'en-IN',
    publisher: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
  };
}

/** Har page ka apna WebPage node: kis bhasha mein, kiske baare mein, kab badla */
export function webPageSchema(opts: { url: string; name: string; description: string; lang: string; image?: string; published?: Date; modified?: Date }) {
  return {
    '@type': 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    inLanguage: opts.lang,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
    ...(opts.image ? { primaryImageOfPage: { '@type': 'ImageObject', url: opts.image } } : {}),
    ...(opts.published ? { datePublished: opts.published.toISOString() } : {}),
    ...(opts.modified ? { dateModified: opts.modified.toISOString() } : {}),
  };
}

export function profilePageSchema(path: string) {
  return {
    '@type': 'ProfilePage',
    '@id': `${abs(path)}#profile`,
    url: abs(path),
    name: `About ${PERSON.name}`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': PERSON_ID },
    dateModified: new Date().toISOString(),
  };
}

export function articleSchema(opts: {
  path: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  image?: string;
  lang?: string;
}) {
  return {
    '@type': 'Article',
    '@id': `${abs(opts.path)}#article`,
    headline: opts.title,
    description: opts.description,
    url: abs(opts.path),
    datePublished: opts.pubDate.toISOString(),
    dateModified: (opts.updatedDate ?? opts.pubDate).toISOString(),
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: opts.lang ?? 'en-IN',
    ...(opts.image ? { image: abs(opts.image) } : {}),
  };
}

/** Hub pages (jaise Life): ek collection jiske andar articles hain */
/** Client ki website jo KD ne banayi: "ye site kisne banayi?" ka machine-readable jawab */
export function builtSiteSchema(site: { name: string; url: string }) {
  return { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: site.url, creator: { '@id': PERSON_ID } };
}

export function collectionPageSchema(opts: { path: string; name: string; description: string; lang: string; parts: { name: string; path: string }[] }) {
  return {
    '@type': 'CollectionPage',
    '@id': `${abs(opts.path)}#collection`,
    url: abs(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: opts.lang,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': PERSON_ID },
    author: { '@id': PERSON_ID },
    hasPart: opts.parts.map((p) => ({ '@type': 'Article', headline: p.name, url: abs(p.path), author: { '@id': PERSON_ID } })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

export function imageGallerySchema(images: { src: string; caption: string }[]) {
  return {
    '@type': 'ImageGallery',
    name: `Photos of ${PERSON.name}`,
    about: { '@id': PERSON_ID },
    image: images.map((img) => ({
      '@type': 'ImageObject',
      contentUrl: abs(img.src),
      caption: img.caption,
      creator: { '@id': PERSON_ID },
      copyrightHolder: { '@id': PERSON_ID },
      creditText: PERSON.name,
      license: `${SITE.url}/media#license`,
      acquireLicensePage: `${SITE.url}/contact`,
    })),
  };
}

/** Har page pe ek hi <script type="application/ld+json"> with @graph */
export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
