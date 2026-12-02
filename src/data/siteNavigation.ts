import type { Lang } from '../utils/siteRouter';
import type { NavItem } from '../types/site';

export const HEADER_CONFIG: Record<
  Lang,
  {
    homePath: string;
    logoAlt: string;
    interestedLabel: string;
    interestedPath: string;
    langSwitchLabel: string;
    secondary: NavItem;
    primary: NavItem[];
    footerColumns: {
      heading: string;
      headingPath: string;
      links: NavSubItem[];
    }[];
    copyright: string;
  }
> = {
  hu: {
    homePath: '/',
    logoAlt: 'Városligeti Nyitott Műterem',
    interestedLabel: 'Érdeklődöm!',
    interestedPath: '/erdeklodes/',
    langSwitchLabel: 'en',
    secondary: {
      label: 'Varga Zsófia',
      path: '/varga-zsofia-2/',
      children: [
        { label: 'Rólam', path: '/varga-zsofia-2/rolam/' },
        { label: 'Festmények, grafikák', path: '/festmenyek-grafikak/' },
        {
          label: 'Falfestmények, faldekorációk',
          path: '/alkotasok/falfestmenyek-faldekoraciok/',
        },
      ],
    },
    primary: [
      {
        label: 'Bemutatkozás',
        path: '/bemutatkozas/',
        children: [
          {
            label: 'Kiket vár a műterem?',
            path: '/bemutatkozas/kiket-var-a-muterem/',
          },
          {
            label: 'Időbeni kötetlenség',
            path: '/bemutatkozas/idobeni-kotetlenseg/',
          },
          {
            label: 'Anyagok-eszközök',
            path: '/bemutatkozas/anyagok-eszkozok/',
          },
          {
            label: 'Mi történik a műteremben',
            path: '/bemutatkozas/mi-tortenik-a-muteremben/',
          },
          {
            label: 'Hogyan kezdünk?',
            path: '/bemutatkozas/hogyan-kezdunk/',
          },
          {
            label: 'Rajzfelvételi előkészítés',
            path: '/bemutatkozas/rajzfelveteli-elokeszites/',
          },
          {
            label: 'Szolgáltatások',
            path: '/bemutatkozas/szolgaltatasok/',
          },
        ],
      },
      { label: 'Rajziskola képekben', path: '/rajziskola-kepekben/' },
      { label: 'Covid képekben', path: '/covid/' },
      { label: 'Alkotások', path: '/alkotasok/' },
      { label: 'Árak / elérhetőségek', path: '/arak-elerhetosegek/' },
    ],
    footerColumns: [
      {
        heading: 'Bemutatkozás',
        headingPath: '/bemutatkozas/',
        links: [
          {
            label: 'Kiket vár a műterem?',
            path: '/bemutatkozas/kiket-var-a-muterem/',
          },
          {
            label: 'Időbeni kötetlenség',
            path: '/bemutatkozas/idobeni-kotetlenseg/',
          },
          {
            label: 'Anyagok-eszközök',
            path: '/bemutatkozas/anyagok-eszkozok/',
          },
          {
            label: 'Mi történik a műteremben?',
            path: '/bemutatkozas/mi-tortenik-a-muteremben/',
          },
          { label: 'Hogyan kezdünk?', path: '/bemutatkozas/hogyan-kezdunk/' },
          {
            label: 'Rajzfelvételi előkészítés',
            path: '/bemutatkozas/rajzfelveteli-elokeszites/',
          },
        ],
      },
      {
        heading: 'Rajziskola képekben',
        headingPath: '/rajziskola-kepekben/',
        links: [],
      },
      {
        heading: 'Alkotások',
        headingPath: '/alkotasok/',
        links: [],
      },
      {
        heading: 'Árak / elérhetőségek',
        headingPath: '/arak-elerhetosegek/',
        links: [],
      },
      {
        heading: 'Varga Zsófia',
        headingPath: '/varga-zsofia-2/',
        links: [
          { label: 'Rólam', path: '/varga-zsofia-2/rolam/' },
          {
            label: 'Falfestmények, faldekorációk',
            path: '/alkotasok/falfestmenyek-faldekoraciok/',
          },
          { label: 'Festmények, grafikák', path: '/festmenyek-grafikak/' },
        ],
      },
    ],
    copyright: '© 2026 Városligeti Nyitott Műterem',
  },
  en: {
    homePath: '/en/home-2/',
    logoAlt: 'The Open Studio in Városliget',
    interestedLabel: 'Interested!',
    interestedPath: '/en/interested/',
    langSwitchLabel: 'hu',
    secondary: {
      label: 'Varga Zsófia',
      path: '/en/varga-zsofia/',
      children: [
        { label: 'About me', path: '/en/varga-zsofia/about-me/' },
        { label: 'Paintings, graphics', path: '/en/arts/paintings-graphics/' },
        { label: 'Wall decorations', path: '/en/arts/wall-decorations/' },
      ],
    },
    primary: [
      {
        label: 'Introduction',
        path: '/en/introduction/',
        children: [
          { label: 'Who we invite?', path: '/en/instruction/who-we-invite/' },
          {
            label: 'No strict timetable',
            path: '/en/instruction/no-strict-timetable/',
          },
          {
            label: 'Materials and tools',
            path: '/en/instruction/materials-and-tools/',
          },
          {
            label: 'What is happening in the studio?',
            path: '/en/instruction/what-is-happening-in-the-studio/',
          },
          { label: 'How do we start?', path: '/en/instruction/how-do-we-start/' },
          {
            label: 'Preparing for a drawing entrance examination',
            path: '/en/instruction/preparing-for-a-drawing-entrance-examination/',
          },
        ],
      },
      {
        label: 'Drawing school in pictures',
        path: '/en/drawing-school-in-pictures/',
      },
      { label: 'Covid', path: '/en/covid-2/' },
      { label: 'Arts', path: '/en/arts/' },
      { label: 'Prices/contact', path: '/en/prices-contact/' },
    ],
    footerColumns: [
      {
        heading: 'Introduction',
        headingPath: '/en/introduction/',
        links: [
          { label: 'Who we invite?', path: '/en/instruction/who-we-invite/' },
          {
            label: 'Timelessness',
            path: '/en/instruction/no-strict-timetable/',
          },
          {
            label: 'Materials and tools',
            path: '/en/instruction/materials-and-tools/',
          },
          {
            label: 'What is happening in the studio?',
            path: '/en/instruction/what-is-happening-in-the-studio/',
          },
          { label: 'How do we start?', path: '/en/instruction/how-do-we-start/' },
          {
            label: 'Preparing for a drawing entrance examination',
            path: '/en/instruction/preparing-for-a-drawing-entrance-examination/',
          },
        ],
      },
      {
        heading: 'Drawing school in pictures',
        headingPath: '/en/drawing-school-in-pictures/',
        links: [],
      },
      {
        heading: 'Creations',
        headingPath: '/en/arts/',
        links: [],
      },
      {
        heading: 'Prices/contact',
        headingPath: '/en/prices-contact/',
        links: [],
      },
      {
        heading: 'Varga Zsófia',
        headingPath: '/en/varga-zsofia/',
        links: [
          { label: 'About me', path: '/en/varga-zsofia/about-me/' },
          {
            label: 'Paintings, graphics',
            path: '/en/arts/paintings-graphics/',
          },
          { label: 'Wall decorations', path: '/en/arts/wall-decorations/' },
        ],
      },
    ],
    copyright: '© 2026 The Open Studio in Városliget',
  },
};

interface NavSubItem {
  label: string;
  path: string;
}
