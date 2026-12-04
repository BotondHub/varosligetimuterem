export type Lang = 'hu' | 'en';

const PATH_ALIASES: Record<string, string> = {
  '/wordpress/ajanlasok/': '/ajanlasok/',
  '/hu/varga-zsofia/rolam/': '/varga-zsofia-2/rolam/',
  '/alkotasok/festmenyek-grafikak/': '/festmenyek-grafikak/',
  '/en/': '/en/home-2/',
  '/en/introduction/no-strict-timetable/': '/en/instruction/no-strict-timetable/',
  '/en/introduction/who-we-invite/': '/en/instruction/who-we-invite/',
  '/en/introduction/materials-and-tools/': '/en/instruction/materials-and-tools/',
  '/en/introduction/what-is-happening-in-the-studio/': '/en/instruction/what-is-happening-in-the-studio/',
  '/en/introduction/how-do-we-start/': '/en/instruction/how-do-we-start/',
  '/en/introduction/preparing-for-a-drawing-entrance-examination/':
    '/en/instruction/preparing-for-a-drawing-entrance-examination/',
  '/rajzoktatas/': '/rajziskola/',
  '/rajztanitas/': '/rajztanulas/',
  '/jobb-agyfeltekes-rajzolas/': '/jobb-agyfeltekes-rajztanfolyam/',
  '/kepzomuveszeti-tanfolyam/': '/kepzomuveszeti-oktatas/',
  '/muveszetterapia/': '/muveszetterapia-budapest/',
  '/rajztanfolyam-budapest/': '/rajztanfolyam/',
  '/rajziskola-budapest/': '/rajziskola/',
  '/jobb-agyfeltekes-rajztanfolyam-budapest/': '/jobb-agyfeltekes-rajztanfolyam/',
  '/rajzoktatas-gyerekeknek-budapest/': '/rajzoktatas-gyerekeknek/',
  '/festeszet-oktatas-budapest/': '/festeszet-oktatas/',
  '/rajzoktatas-budapest/': '/rajziskola/',
  '/covid/': '/',
  '/en/covid-2/': '/en/home-2/',
  '/szolgaltatasok/': '/foglalkozasok/',
  '/bemutatkozas/szolgaltatasok/': '/foglalkozasok/',
};

const HU_TO_EN_MAP: Record<string, string> = {
  '/': '/en/home-2/',
  '/bemutatkozas/': '/en/introduction/',
  '/bemutatkozas/kiket-var-a-muterem/': '/en/instruction/who-we-invite/',
  '/bemutatkozas/idobeni-kotetlenseg/': '/en/instruction/no-strict-timetable/',
  '/bemutatkozas/anyagok-eszkozok/': '/en/instruction/materials-and-tools/',
  '/bemutatkozas/mi-tortenik-a-muteremben/': '/en/instruction/what-is-happening-in-the-studio/',
  '/bemutatkozas/hogyan-kezdunk/': '/en/instruction/how-do-we-start/',
  '/bemutatkozas/rajzfelveteli-elokeszites/':
    '/en/instruction/preparing-for-a-drawing-entrance-examination/',
  '/rajziskola-kepekben/': '/en/drawing-school-in-pictures/',
  '/alkotasok/': '/en/arts/',
  '/en/alkotasok/': '/en/arts/',
  '/arak-elerhetosegek/': '/en/prices-contact/',
  '/erdeklodes/': '/en/interested/',
  '/varga-zsofia-2/': '/en/varga-zsofia/',
  '/varga-zsofia-2/rolam/': '/en/varga-zsofia/about-me/',
  '/festmenyek-grafikak/': '/en/arts/paintings-graphics/',
  '/alkotasok/falfestmenyek-faldekoraciok/': '/en/arts/wall-decorations/',
  '/ajanlasok/': '/en/testimonial/',
  '/bemutatkozas/partnerek/': '/en/introduction/',
  '/adatvedelmi-nyilatkozat/': '/en/prices-contact/',
};

const EN_TO_HU_MAP: Record<string, string> = Object.entries(HU_TO_EN_MAP).reduce(
  (acc, [hu, en]) => {
    if (!acc[en]) acc[en] = hu;
    return acc;
  },
  {} as Record<string, string>
);
EN_TO_HU_MAP['/en/alkotasok/'] = '/alkotasok/';
EN_TO_HU_MAP['/en/proba-arts/'] = '/alkotasok/';

export function normalizePath(rawPath: string): string {
  if (!rawPath) return '/';
  let p = rawPath.split('?')[0].split('#')[0].trim();
  p = p.replace(/\/+/g, '/');
  if (!p.startsWith('/')) p = '/' + p;
  if (p.length > 1 && !p.endsWith('/')) p += '/';
  return PATH_ALIASES[p] || p;
}

export function detectLanguage(rawPath: string): Lang {
  const p = normalizePath(rawPath);
  if (p.startsWith('/en/')) return 'en';
  return 'hu';
}

export function getAlternateLanguagePath(rawPath: string): string {
  const p = normalizePath(rawPath);
  const lang = detectLanguage(p);
  if (lang === 'hu') {
    if (HU_TO_EN_MAP[p]) return HU_TO_EN_MAP[p];
    if (p.startsWith('/alkotasok/')) {
      const slug = p.replace('/alkotasok/', '').replace(/\/$/, '');
      return `/en/arts/${slug}-2/`;
    }
    return '/en/home-2/';
  } else {
    if (EN_TO_HU_MAP[p]) return EN_TO_HU_MAP[p];
    if (p.startsWith('/en/arts/')) {
      const slug = p
        .replace('/en/arts/', '')
        .replace(/\/$/, '')
        .replace(/-2$/, '');
      return `/alkotasok/${slug}/`;
    }
    return '/';
  }
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export function getBreadcrumbs(
  rawPath: string,
  title: string,
  lang: Lang
): BreadcrumbItem[] {
  const p = normalizePath(rawPath);
  const homeLabel = lang === 'en' ? 'HOME PAGE' : 'KEZDŐLAP';
  const homePath = lang === 'en' ? '/en/home-2/' : '/';
  const crumbs: BreadcrumbItem[] = [{ label: homeLabel, path: homePath }];

  if (p.startsWith('/bemutatkozas/') && p !== '/bemutatkozas/') {
    crumbs.push({ label: 'BEMUTATKOZÁS', path: '/bemutatkozas/' });
  } else if (p.startsWith('/en/instruction/')) {
    crumbs.push({ label: 'INTRODUCTION', path: '/en/introduction/' });
  } else if (p.startsWith('/alkotasok/') && p !== '/alkotasok/' && p !== '/alkotasok/falfestmenyek-faldekoraciok/') {
    crumbs.push({ label: 'ALKOTÁSOK', path: '/alkotasok/' });
  } else if (
    p.startsWith('/en/arts/') &&
    p !== '/en/arts/' &&
    p !== '/en/arts/paintings-graphics/' &&
    p !== '/en/arts/wall-decorations/'
  ) {
    crumbs.push({ label: 'ARTS', path: '/en/arts/' });
  } else if (p === '/varga-zsofia-2/rolam/') {
    crumbs.push({ label: 'VARGA ZSÓFIA', path: '/varga-zsofia-2/' });
  } else if (p === '/en/varga-zsofia/about-me/') {
    crumbs.push({ label: 'VARGA ZSÓFIA', path: '/en/varga-zsofia/' });
  }

  crumbs.push({ label: title.toUpperCase() });
  return crumbs;
}

export function wrapSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export interface InquiryInput {
  name: string;
  email: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<'email' | 'message', string>>;
}

export function validateInquiryForm(
  input: InquiryInput,
  lang: Lang
): ValidationResult {
  const errors: Partial<Record<'email' | 'message', string>> = {};
  const emailTrimmed = (input.email || '').trim();
  const messageTrimmed = (input.message || '').trim();

  if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email =
      lang === 'en'
        ? 'Please enter a valid email address.'
        : 'Kérjük, adj meg egy érvényes e-mail címet.';
  }
  if (!messageTrimmed) {
    errors.message =
      lang === 'en'
        ? 'Please enter your message.'
        : 'Kérjük, írd meg az üzeneted.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
