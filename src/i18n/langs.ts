/** Site ki bhashaayein. Nayi bhasha = yahan ek line + src/i18n/ mein text. */
export type Lang = 'en' | 'hi' | 'gu';

export const LANGS: Record<Lang, { short: string; name: string; htmlLang: string; ogLocale: string; home: string }> = {
  en: { short: 'EN', name: 'English', htmlLang: 'en-IN', ogLocale: 'en_IN', home: '/' },
  hi: { short: 'हि', name: 'हिंदी', htmlLang: 'hi-IN', ogLocale: 'hi_IN', home: '/hi' },
  gu: { short: 'ગુ', name: 'ગુજરાતી', htmlLang: 'gu-IN', ogLocale: 'gu_IN', home: '/gu' },
};

/** Jo pages teeno bhashaon mein bane hain. Naya translated page = yahan add karo. */
export const TRANSLATED = ['/', '/about', '/work', '/life', '/contact', '/life/philosophy', '/faq', '/lab', '/now', '/life/trading-journey', '/media'];

/** English path ko chuni hui bhasha ke path mein badlo (agar translated hai) */
export function lp(lang: Lang, href: string): string {
  if (lang === 'en') return href;
  const [path, hash] = href.split('#');
  if (!TRANSLATED.includes(path)) return href;
  return (path === '/' ? `/${lang}` : `/${lang}${path}`) + (hash ? `#${hash}` : '');
}

/** Ek English path ke teeno versions (hreflang ke liye) */
export const alts = (path: string) => ({ en: path, hi: lp('hi', path), gu: lp('gu', path) });
