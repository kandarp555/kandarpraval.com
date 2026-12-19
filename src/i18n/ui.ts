/** Har page pe aane wale common shabd (footer, Next, breadcrumb) - teeno bhashaon mein. */
import type { Lang } from './langs';

export const UI: Record<Lang, {
  home: string; next: string; footBig: string; footEm: string; legal: string;
  notTranslated: string; links: Record<string, string>;
}> = {
  en: {
    home: 'Home', next: 'Next', footBig: 'Have something worth finding?', footEm: "Let's talk.",
    legal: 'Kalol, Gujarat · Nothing here is financial advice.',
    notTranslated: '',
    links: { '/research': 'Research', '/lab': 'Lab', '/work/archive': 'All websites', '/life#thoughts': 'Writing', '/now': 'Now', '/media': 'Photos', '/faq': 'FAQ', '/contact': 'Contact', '/sitemap': 'Sitemap', '/privacy': 'Privacy' },
  },
  hi: {
    home: 'होम', next: 'आगे', footBig: 'क्या आपका काम लोगों तक पहुँचना चाहिए?', footEm: 'बात करते हैं।',
    legal: 'कलोल, गुजरात · यहाँ कुछ भी वित्तीय सलाह नहीं है।',
    notTranslated: 'ये पेज अभी सिर्फ़ अंग्रेज़ी में है। हिंदी जल्द आएगा।',
    links: { '/research': 'रिसर्च', '/lab': 'लैब', '/work/archive': 'सभी वेबसाइट', '/life#thoughts': 'लेख', '/now': 'अभी', '/media': 'फ़ोटो', '/faq': 'सवाल-जवाब', '/contact': 'संपर्क', '/sitemap': 'साइटमैप', '/privacy': 'प्राइवेसी' },
  },
  gu: {
    home: 'હોમ', next: 'આગળ', footBig: 'શું તમારું કામ લોકો સુધી પહોંચવું જોઈએ?', footEm: 'ચાલો વાત કરીએ.',
    legal: 'કલોલ, ગુજરાત · અહીં કંઈ પણ નાણાકીય સલાહ નથી.',
    notTranslated: 'આ પેજ હાલ ફક્ત અંગ્રેજીમાં છે. ગુજરાતી જલ્દી આવશે.',
    links: { '/research': 'રિસર્ચ', '/lab': 'લૅબ', '/work/archive': 'બધી વેબસાઇટ', '/life#thoughts': 'લેખ', '/now': 'હાલ', '/media': 'ફોટો', '/faq': 'પ્રશ્નોત્તરી', '/contact': 'સંપર્ક', '/sitemap': 'સાઇટમેપ', '/privacy': 'પ્રાઇવસી' },
  },
};
