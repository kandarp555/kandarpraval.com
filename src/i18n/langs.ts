/** Site ki bhashaayein. Nayi bhasha = yahan ek line + src/i18n/content.ts mein text. */
export type Lang = 'en' | 'hi' | 'gu';

export const LANGS: Record<Lang, { short: string; name: string; htmlLang: string; ogLocale: string; home: string }> = {
  en: { short: 'EN', name: 'English', htmlLang: 'en-IN', ogLocale: 'en_IN', home: '/' },
  hi: { short: 'हि', name: 'हिंदी', htmlLang: 'hi-IN', ogLocale: 'hi_IN', home: '/hi' },
  gu: { short: 'ગુ', name: 'ગુજરાતી', htmlLang: 'gu-IN', ogLocale: 'gu_IN', home: '/gu' },
};
