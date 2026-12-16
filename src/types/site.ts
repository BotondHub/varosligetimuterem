export interface GalleryImage {
  thumb: string;
  full: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface TestimonialItem {
  img: string;
  quote: string;
  name: string;
}

export interface PageEntry {
  id: number;
  slug: string;
  path: string;
  lang: 'hu' | 'en';
  title: string;
  heroBg: string;
  gallery: GalleryImage[];
  contentHtml: string;
}

export interface PostEntry {
  id: number;
  slug: string;
  path: string;
  lang: 'hu' | 'en';
  category: 'alkotasok' | 'arts' | 'bemutatkozas' | 'instruction';
  title: string;
  featuredImage: string;
  excerpt: string;
  gallery: GalleryImage[];
  contentHtml: string;
}

export interface HomeData {
  quote: string;
  section1Title: string;
  section1BtnText: string;
  section1BtnHref: string;
  section2Title: string;
  section2Phone: string;
  section3Title: string;
  section3BtnText: string;
  section3BtnHref: string;
  testimonials: TestimonialItem[];
}

export interface SiteData {
  hu: { home: HomeData };
  en: { home: HomeData };
  pages: PageEntry[];
  posts: PostEntry[];
}

export interface NavSubItem {
  label: string;
  path: string;
}

export interface NavItem {
  label: string;
  path: string;
  children?: NavSubItem[];
}
