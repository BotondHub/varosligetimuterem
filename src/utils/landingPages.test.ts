import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import rawSiteData from '../data/siteData.json';
import { SERVICES_LIST } from '../components/ServicesPage';
import {
  LANDING_PAGES,
  findLandingPageByPath,
  resolveLandingVariant,
  serviceNameToSlugPath,
} from '../data/landingPages';
import { normalizePath } from './siteRouter';

const EXPECTED_FINAL_28_SERVICES = [
  'Rajztanfolyam felnőtteknek',
  'Rajztanítás gyerekeknek',
  'Művészetterápia gyerekeknek',
  'Rajztanulás gyerekeknek',
  '3D rajztanfolyam',
  'Rajzoktatás felnőtteknek',
  'Rajzszakkör gyerekeknek',
  'Képzőművészeti oktatás',
  'Műterem',
  'Rajzszakkör',
  'Festő workshop',
  'Rajziskola felnőtteknek',
  'Jobb agyféltekés rajztanfolyam felnőtteknek',
  'Rajziskola gyerekeknek',
  'Festészet oktatás',
  'Rajzoktatás gyerekeknek',
  'Művészetterápia Budapest',
  'Rajztanfolyam',
  'Rajztanfolyam gyerekeknek',
  'Jobb agyféltekés rajztanfolyam gyerekeknek',
  'Rajz workshop',
  'Alkotó workshop',
  'Jobb agyféltekés rajztanfolyam',
  'Kreatív élmény ajándék',
  'Rajziskola',
  'Rajztanulás',
  'Páros élményfestés',
  'Művészetterápia felnőtteknek',
] as const;

const REMOVED_LEGACY_REDIRECTS: Array<[string, string, string]> = [
  ['/rajzoktatas/', '/rajziskola/', 'Rajziskola'],
  ['/rajztanitas/', '/rajztanulas/', 'Rajztanulás'],
  [
    '/jobb-agyfeltekes-rajzolas/',
    '/jobb-agyfeltekes-rajztanfolyam/',
    'Jobb agyféltekés rajztanfolyam',
  ],
  ['/kepzomuveszeti-tanfolyam/', '/kepzomuveszeti-oktatas/', 'Képzőművészeti oktatás'],
  ['/muveszetterapia/', '/muveszetterapia-budapest/', 'Művészetterápia Budapest'],
  ['/rajztanfolyam-budapest/', '/rajztanfolyam/', 'Rajztanfolyam'],
  ['/rajziskola-budapest/', '/rajziskola/', 'Rajziskola'],
  [
    '/jobb-agyfeltekes-rajztanfolyam-budapest/',
    '/jobb-agyfeltekes-rajztanfolyam/',
    'Jobb agyféltekés rajztanfolyam',
  ],
  ['/rajzoktatas-gyerekeknek-budapest/', '/rajzoktatas-gyerekeknek/', 'Rajzoktatás gyerekeknek'],
  ['/festeszet-oktatas-budapest/', '/festeszet-oktatas/', 'Festészet oktatás'],
  ['/rajzoktatas-budapest/', '/rajziskola/', 'Rajziskola'],
];

const NEW_OR_RESTORED_SLUGS = new Set([
  '/festo-workshop/',
  '/muveszetterapia-budapest/',
  '/rajz-workshop/',
  '/alkoto-workshop/',
  '/kreativ-elmeny-ajandek/',
  '/paros-elmenyfestes/',
]);

test('SERVICES_LIST matches the exact 28-item finalized list without numbering or duplicates', () => {
  assert.equal(SERVICES_LIST.length, 28);
  assert.equal(LANDING_PAGES.length, 28);
  assert.deepEqual([...SERVICES_LIST], [...EXPECTED_FINAL_28_SERVICES]);

  const seenNames = new Set<string>();
  for (const serviceName of SERVICES_LIST) {
    assert.equal(
      /^\d/.test(serviceName) && !serviceName.startsWith('3D '),
      false,
      `Service should not start with numbering prefix: ${serviceName}`
    );
    assert.equal(seenNames.has(serviceName), false, `Duplicate service: ${serviceName}`);
    seenNames.add(serviceName);

    const expectedPath = serviceNameToSlugPath(serviceName);
    const found = findLandingPageByPath(expectedPath);
    assert.ok(found, `Missing landing page for ${serviceName} (${expectedPath})`);
    assert.equal(found.serviceName, serviceName);
  }
});

test('removed services are excluded from SERVICES_LIST & LANDING_PAGES and redirect cleanly', () => {
  const removedNames = [
    'Rajzoktatás',
    'Rajztanítás',
    'Jobb agyféltekés rajzolás',
    'Képzőművészeti tanfolyam',
    'Művészetterápia',
  ];

  for (const name of removedNames) {
    assert.equal(SERVICES_LIST.includes(name), false, `${name} should be removed from SERVICES_LIST`);
    assert.equal(
      LANDING_PAGES.some((lp) => lp.serviceName === name),
      false,
      `${name} should be removed from LANDING_PAGES`
    );
  }

  for (const [legacyPath, expectedTarget, expectedServiceName] of REMOVED_LEGACY_REDIRECTS) {
    assert.equal(
      LANDING_PAGES.some((lp) => lp.path === legacyPath),
      false,
      `Legacy path ${legacyPath} should not remain as a separate LANDING_PAGES entry`
    );
    assert.equal(normalizePath(legacyPath), expectedTarget);
    const resolved = findLandingPageByPath(legacyPath);
    assert.ok(resolved, `Legacy path ${legacyPath} must redirect to an active landing page`);
    assert.equal(resolved.path, expectedTarget);
    assert.equal(resolved.serviceName, expectedServiceName);
  }
});

test('all 28 landing page paths have zero collisions with existing site pages and posts', () => {
  const existing = new Set<string>([
    ...rawSiteData.pages.map((p) => p.path),
    ...rawSiteData.posts.map((p) => p.path),
    '/bemutatkozas/szolgaltatasok/',
  ]);

  const uniquePaths = new Set<string>();
  for (const lp of LANDING_PAGES) {
    assert.equal(existing.has(lp.path), false, `Collision on ${lp.path}`);
    assert.equal(uniquePaths.has(lp.path), false, `Duplicate path ${lp.path}`);
    uniquePaths.add(lp.path);
  }
  assert.equal(uniquePaths.size, 28);
});

const UNIFIED_9_SERVICES = new Set([
  'Rajztanfolyam felnőtteknek',
  '3D rajztanfolyam',
  'Rajzoktatás felnőtteknek',
  'Rajzszakkör',
  'Rajziskola felnőtteknek',
  'Festészet oktatás',
  'Rajztanfolyam',
  'Rajziskola',
  'Rajztanulás',
]);

const JOBB_AGYFELTEKES_2_SERVICES = new Set([
  'Jobb agyféltekés rajztanfolyam felnőtteknek',
  'Jobb agyféltekés rajztanfolyam',
]);

const ADULT_UNIFIED_3_SERVICES = new Set([
  'Rajztanfolyam felnőtteknek',
  'Rajzoktatás felnőtteknek',
  'Rajziskola felnőtteknek',
]);

test('all 28 landing pages have unique SEO titles, meta descriptions, headlines, and exact unified copy for the 9 target services and 2 Jobb agyféltekés services', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const headlines = new Set<string>();
  const nonUnifiedOffers = new Set<string>();
  let unifiedCount = 0;
  let adultUnifiedCount = 0;
  let jobbAgyfeltekesCount = 0;

  for (const lp of LANDING_PAGES) {
    assert.ok(
      lp.seoTitle.toLowerCase().includes(lp.serviceName.toLowerCase()),
      `SEO title should include "${lp.serviceName}": ${lp.seoTitle}`
    );
    assert.equal(titles.has(lp.seoTitle), false, `Duplicate seoTitle: ${lp.seoTitle}`);
    assert.equal(
      descriptions.has(lp.metaDescription),
      false,
      `Duplicate metaDescription: ${lp.metaDescription}`
    );

    assert.ok(
      lp.heroHeadline.toLowerCase().includes(lp.serviceName.toLowerCase()),
      `Hero headline should include "${lp.serviceName}": ${lp.heroHeadline}`
    );
    assert.equal(
      headlines.has(lp.heroHeadline),
      false,
      `Duplicate heroHeadline: ${lp.heroHeadline}`
    );
    headlines.add(lp.heroHeadline);

    if (JOBB_AGYFELTEKES_2_SERVICES.has(lp.serviceName)) {
      jobbAgyfeltekesCount++;
      assert.equal(lp.unifiedContent, undefined, `Unexpected unifiedContent on ${lp.serviceName}`);
      const expectedHeadline = `${lp.serviceName}: nyiss ablakot új látásmódokra`;
      assert.equal(lp.heroHeadline, expectedHeadline);
      assert.equal(lp.heroHeadlineB, expectedHeadline);
      assert.equal(lp.heroSubtitle, 'Hogy ne csak másolni tanulj meg.');
      assert.equal(lp.introHeading, 'Mit kapsz nálunk?');
      assert.equal(
        lp.introLead,
        [
          'Sokan azért keresnek jobb agyféltekés rajzolási módszert, mert úgy gondolják, hogy egy új látásmód segítségével bárki megtanulhat rajzolni.',
          'Ez így igaz: mi újabb és újabb ablakokat nyitunk ki a világra rajzolás és festés közben. Ezáltal nemcsak a rajzolás, hanem maga a látásmód is fejleszthető.',
        ].join('\n\n')
      );
      assert.equal(
        lp.details.whatWeOffer,
        [
          'A puszta másoláson túl az arányos, élethű ábrázolás technikáját is megtanulhatod.',
          'Emellett mindenki felfedezheti saját látásmódját, nemcsak a rajzolás, hanem a képben való gondolkodás, a komponálás és az anyagok szabad használata által is.',
        ].join('\n\n')
      );
      assert.equal(
        lp.details.whoIsItFor,
        'Azoknak, akik vágynak arra, hogy újabb és újabb látásmódokkal szemléljék a világot, és ezáltal megtanuljanak rajzolni, akár élethűen is.'
      );
      assert.equal(
        lp.details.whatYouGet,
        [
          'Nemcsak másolni tanulsz meg. Egy összetettebb, mégis gyors, logikus és könnyen elsajátítható módszert sajátíthatsz el, ha szeretnél arányosan rajzolni fotóról vagy akár a valóságról.',
          'Mindezt személyre szabott oktatás keretében.',
          'A pontos rajzolás mellett mindenki élvezetesen találhat rá a saját látásmódjára és egyéni technikájára.',
        ].join('\n\n')
      );
      assert.equal(
        lp.details.whyChooseThis,
        'Nem kell egyetlen intenzív hétvégébe sűrítened a tanulást. Saját tempódban, a műtermi foglalkozások során, folyamatos szakmai segítséggel fejlődhetsz.'
      );
      assert.deepEqual(lp.details.benefits, [
        'Segít feloldani a belső „nem tudok rajzolni” gátlást.',
        'Az új látásmód a festészetben is megjelenik majd.',
        'Rugalmas érkezés a Városliget mellett, 14:00 és 21:00 között.',
      ]);
    } else {
      if (UNIFIED_9_SERVICES.has(lp.serviceName)) {
        unifiedCount++;
        assert.equal(lp.unifiedContent, true, `${lp.serviceName} must have unifiedContent: true`);
        assert.ok(
          lp.heroHeadline.startsWith('Több mint egy '),
          `Unified hero headline should personalize with service name: ${lp.heroHeadline}`
        );
        if (ADULT_UNIFIED_3_SERVICES.has(lp.serviceName)) {
          adultUnifiedCount++;
          const expectedAdultHeadline = `Több mint egy ${lp.serviceName.toLowerCase()}: Kreatív találkozóhely a Városliget mellett, ahol hasonló érdeklődésű emberek között felszabadultan alkothatsz.`;
          assert.equal(lp.heroHeadline, expectedAdultHeadline);
          assert.equal(lp.heroHeadlineB, expectedAdultHeadline);
        } else {
          assert.ok(
            lp.heroHeadline.includes(
              ': kreatív találkozóhely a Városliget mellett, ahol gyerekek, felnőttek és hasonló érdeklődésű emberek között felszabadultan alkothatsz.'
            ),
            `Unexpected heroHeadline on non-adult unified page ${lp.path}: ${lp.heroHeadline}`
          );
        }
        assert.ok(
          lp.heroSubtitle.includes('Akár teljesen az alapoktól indulsz'),
          `Missing unified heroSubtitle on ${lp.path}`
        );
        assert.equal(lp.introHeading, 'Hogyan működik?');
        assert.ok(
          lp.introLead.includes('Nálunk nem mindenki ugyanazt a csendéletet másolja.') &&
            lp.introLead.includes('Varga Zsófia adja, aki maga is szívesen fogadja'),
          `Missing unified introLead paragraphs on ${lp.path}`
        );
        assert.ok(
          lp.details.whatWeOffer.includes('Egyéniségednek és vágyaidnak megfelelően') &&
            lp.details.whatWeOffer.includes('Igyekszünk minden elképzelést és vágyat megvalósítani.'),
          `Missing unified whatWeOffer on ${lp.path}`
        );
        assert.ok(
          lp.details.whatYouGet.includes('A térábrázolást és a mélység érzékeltetését') &&
            lp.details.whatYouGet.includes('a szerkezetes rajzolásig.'),
          `Missing unified whatYouGet on ${lp.path}`
        );
        assert.ok(
          lp.details.whyChooseThis.includes('2002 óta sokan már 5, 10 vagy akár 20 éve') &&
            lp.details.whyChooseThis.includes('és a teljes kikapcsolódást.'),
          `Missing unified whyChooseThis on ${lp.path}`
        );
        assert.equal(
          lp.details.benefitsLead,
          'Mindenki a saját szintjéről indul, és a saját tempójában fejlődik.'
        );
        assert.deepEqual(lp.details.benefits, [
          'Valódi műtermi hangulat Budapest XIV. kerületében, a Városliget mellett.',
          'Rugalmas érkezés csütörtökön, pénteken és szombaton 14:00 és 21:00 között.',
        ]);
      } else {
        assert.equal(lp.unifiedContent, undefined, `Unexpected unifiedContent on ${lp.serviceName}`);
        assert.ok(lp.details.whoIsItFor, `Missing whoIsItFor on untouched page ${lp.serviceName}`);
        assert.equal(
          nonUnifiedOffers.has(lp.details.whatWeOffer),
          false,
          `Duplicate whatWeOffer on ${lp.path}`
        );
        nonUnifiedOffers.add(lp.details.whatWeOffer);
      }
    }

    titles.add(lp.seoTitle);
    descriptions.add(lp.metaDescription);
  }
  assert.equal(unifiedCount, 9);
  assert.equal(adultUnifiedCount, 3);
  assert.equal(jobbAgyfeltekesCount, 2);
});

function assertValidDiskImage(rel: string, context: string) {
  const diskPath = path.join(process.cwd(), 'public', rel);
  assert.equal(fs.existsSync(diskPath), true, `Missing image on disk for ${context}: ${rel}`);
  const buf = fs.readFileSync(diskPath);
  assert.ok(buf.length > 32, `Empty/corrupt image on disk for ${context}: ${rel}`);
  const head = buf.slice(0, 64).toString('utf8').trim().toLowerCase();
  assert.equal(
    head.startsWith('<!doctype') || head.startsWith('<html'),
    false,
    `HTML stub masquerading as image on disk for ${context}: ${rel}`
  );
}

test('every image referenced across all 28 landing pages and all siteData pages/posts is verified as a real image file on disk', () => {
  for (const lp of LANDING_PAGES) {
    const imgs = [lp.heroImage, lp.sectionImage, ...lp.trustGallery.map((g) => g.src)];
    for (const rel of imgs) {
      assertValidDiskImage(rel, `landing page ${lp.path}`);
    }
    assert.ok(lp.testimonialIndices.length >= 2);
    for (const idx of lp.testimonialIndices) {
      assert.ok(
        idx >= 0 && idx < rawSiteData.hu.home.testimonials.length,
        `Invalid testimonial index ${idx} on ${lp.path}`
      );
    }
  }

  for (const page of rawSiteData.pages) {
    if (page.heroBg) assertValidDiskImage(page.heroBg, `page ${page.path} heroBg`);
    for (const g of page.gallery ?? []) {
      assertValidDiskImage(g.thumb, `page ${page.path} gallery.thumb`);
      assertValidDiskImage(g.full, `page ${page.path} gallery.full`);
    }
  }

  for (const post of rawSiteData.posts) {
    if (post.featuredImage) {
      assertValidDiskImage(post.featuredImage, `post ${post.path} featuredImage`);
    }
    for (const g of post.gallery ?? []) {
      assertValidDiskImage(g.thumb, `post ${post.path} gallery.thumb`);
      assertValidDiskImage(g.full, `post ${post.path} gallery.full`);
    }
  }
});

test('findLandingPageByPath normalizes missing slashes, redirects legacy routes, and selects A/B variants', () => {
  const page = findLandingPageByPath('/muveszetterapia-budapest');
  assert.ok(page);
  assert.equal(page.serviceName, 'Művészetterápia Budapest');

  const redirected = findLandingPageByPath('/muveszetterapia');
  assert.ok(redirected);
  assert.equal(redirected.path, '/muveszetterapia-budapest/');

  const varA = resolveLandingVariant(page, '');
  assert.equal(varA.variant, 'a');
  assert.equal(varA.headline, page.heroHeadline);

  const varB = resolveLandingVariant(page, '?v=b');
  assert.equal(varB.variant, 'b');
  assert.equal(varB.headline, page.heroHeadlineB);

  assert.equal(page.heroHeadline, 'Művészetterápia Budapest: A szabad alkotás gyógyító nyugalma');
  assert.equal(page.heroSubtitle, 'Amikor az alkotás segít megállni és önmagadra figyelni.');
  assert.ok(page.introLead.includes('Ez a műterem azok számára is menedék'));
  assert.ok(page.introLead.includes('mintha egy világkörüli út kalandjait élnéd át.'));
  assert.equal(
    page.details.whatWeOffer,
    'Nyugodt, de jókedvű elmélyülést az alkotásban, az önkifejezés felszabadult örömét és végül a sikerélmény érzését.'
  );
  assert.ok(page.details.whatYouGet.includes('Teljes szabadság az anyag- és témaválasztásban.'));
  assert.ok(
    page.details.whatYouGet.includes(
      'Alkotás közben személyre szabott szakmai segítséget kapsz, ha elakadnál a képkészítés folyamatában.'
    )
  );
  assert.equal(
    page.details.whoIsItFor,
    'Mindenkinek, aki kreatív csatornán keresztül szeretne lazítani, oldani a feszültséget, kiszakadni a hétköznapokból, és részt venni egy kép elkészítésének izgalmas kalandjában.'
  );
  assert.deepEqual(page.details.benefits, [
    'Harmóniát, kitartást és önbizalmat támogató alkotói élményt adhat a mindennapokhoz.',
    'Előképzettség nélkül is megtapasztalhatod a kreatív alkotás felszabadító örömét.',
    'Rugalmas érkezés csütörtökön, pénteken és szombaton 14:00 és 21:00 között, a Városliget mellett.',
  ]);
});

test('all session and pass prices are updated to 10 000 Ft and 85 000 Ft while color material fees remain unchanged', () => {
  const filesToCheck = [
    'src/components/PricesContactPage.tsx',
    'src/components/ServiceLandingPage.tsx',
    'src/data/landingPages.ts',
    'src/data/siteData.json',
  ];

  for (const relPath of filesToCheck) {
    const content = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    assert.equal(
      /\b(?:8[ .,]?000|70[ .,]?000)\b/.test(content),
      false,
      `Old session/pass price still present in ${relPath}`
    );
    assert.ok(content.includes('10 000 Ft'), `Expected "10 000 Ft" in ${relPath}`);
    assert.ok(content.includes('85 000 Ft'), `Expected "85 000 Ft" in ${relPath}`);
  }

  const pricesContact = fs.readFileSync(
    path.join(process.cwd(), 'src/components/PricesContactPage.tsx'),
    'utf8'
  );
  assert.ok(pricesContact.includes('színes anyagok használata 1000,-2000-HUF'));

  const landingComp = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  assert.ok(landingComp.includes('Színes anyagok használata: 1 000–2 000,- HUF'));
  assert.ok(landingComp.includes('színes anyaghasználat +1 000–2 000 Ft'));
});

const CHILDREN_8_SERVICES = [
  'Rajztanítás gyerekeknek',
  'Művészetterápia gyerekeknek',
  'Rajztanulás gyerekeknek',
  'Rajzszakkör gyerekeknek',
  'Rajziskola gyerekeknek',
  'Rajzoktatás gyerekeknek',
  'Rajztanfolyam gyerekeknek',
  'Jobb agyféltekés rajztanfolyam gyerekeknek',
] as const;

test("all 8 children's service pages incorporate Varga Zsófia's tailored teaching philosophy without leaking to other 20 pages", () => {
  const childrenSet = new Set<string>(CHILDREN_8_SERVICES);
  const childrenPages = LANDING_PAGES.filter((lp) => childrenSet.has(lp.serviceName));
  assert.equal(childrenPages.length, 8);

  const nonChildrenPages = LANDING_PAGES.filter((lp) => !childrenSet.has(lp.serviceName));
  assert.equal(nonChildrenPages.length, 20);
  for (const page of nonChildrenPages) {
    assert.equal(page.teacherApproach, undefined, `Unexpected teacherApproach on ${page.serviceName}`);
  }

  const uniqueIntroLeads = new Set<string>();
  const uniqueOffers = new Set<string>();
  const uniqueWhatYouGet = new Set<string>();
  const uniqueWhyChoose = new Set<string>();
  const uniqueTeacherApproaches = new Set<string>();

  for (const page of childrenPages) {
    assert.ok(page.teacherApproach, `Missing teacherApproach on ${page.serviceName}`);
    assert.ok(page.introLead.includes('\n\n'), `Expected multi-paragraph introLead on ${page.serviceName}`);
    assert.ok(page.details.whatWeOffer.includes('\n\n'), `Expected multi-paragraph whatWeOffer on ${page.serviceName}`);
    assert.ok(page.details.whatYouGet.includes('\n\n'), `Expected multi-paragraph whatYouGet on ${page.serviceName}`);
    assert.ok(page.details.whyChooseThis.includes('\n\n'), `Expected multi-paragraph whyChooseThis on ${page.serviceName}`);
    assert.ok(page.teacherApproach.includes('\n\n'), `Expected multi-paragraph teacherApproach on ${page.serviceName}`);
    assert.equal(page.details.benefits.length, 3, `Expected 3 benefits on ${page.serviceName}`);

    const combinedText = [
      page.introLead,
      page.details.whatWeOffer,
      page.details.whoIsItFor,
      page.details.whatYouGet,
      page.details.whyChooseThis,
      page.teacherApproach,
      ...page.details.benefits,
    ]
      .join(' ')
      .toLowerCase();

    assert.ok(combinedText.includes('kreativitás'), `Missing kreativitás theme on ${page.serviceName}`);
    assert.ok(combinedText.includes('önbizalom') || combinedText.includes('önbizalmat'), `Missing önbizalom theme on ${page.serviceName}`);
    assert.ok(combinedText.includes('kitartás'), `Missing kitartás theme on ${page.serviceName}`);
    assert.ok(/egyenrangú (?:partner|tag)/.test(combinedText), `Missing egyenrangú partner/tag theme on ${page.serviceName}`);
    assert.ok(combinedText.includes('7–9 éves') && combinedText.includes('olajfestmény'), `Missing 7–9 éves / olajfestmény progression on ${page.serviceName}`);
    assert.ok(combinedText.includes('sablon'), `Missing sablonmentesség theme on ${page.serviceName}`);

    uniqueIntroLeads.add(page.introLead);
    uniqueOffers.add(page.details.whatWeOffer);
    uniqueWhatYouGet.add(page.details.whatYouGet);
    uniqueWhyChoose.add(page.details.whyChooseThis);
    uniqueTeacherApproaches.add(page.teacherApproach);
  }

  assert.equal(uniqueIntroLeads.size, 8);
  assert.equal(uniqueOffers.size, 8);
  assert.equal(uniqueWhatYouGet.size, 8);
  assert.equal(uniqueWhyChoose.size, 8);
  assert.equal(uniqueTeacherApproaches.size, 8);

  const kidsArtTherapy = findLandingPageByPath('/muveszetterapia-gyerekeknek/');
  assert.ok(kidsArtTherapy);
  const therapyCombined = [
    kidsArtTherapy.heroHeadline,
    kidsArtTherapy.heroSubtitle,
    kidsArtTherapy.introLead,
    kidsArtTherapy.details.whatWeOffer,
    kidsArtTherapy.details.whatYouGet,
    kidsArtTherapy.details.whyChooseThis,
    kidsArtTherapy.teacherApproach ?? '',
  ]
    .join(' ')
    .toLowerCase();
  assert.equal(/gyógyít|diagnózis|betegség/.test(therapyCombined), false);
  assert.ok(kidsArtTherapy.transparencyNote?.includes('nem klinikai'));

  for (const templateFreeSlug of ['/rajziskola-gyerekeknek/', '/rajzoktatas-gyerekeknek/']) {
    const found = findLandingPageByPath(templateFreeSlug);
    assert.ok(found);
    assert.ok(
      found.introLead.includes('Nem merev sablonok alapján tanítunk') ||
        found.introLead.includes('nem merev sablonok alapján tanítunk'),
      `Missing explicit template-free statement on ${templateFreeSlug}`
    );
    assert.ok(
      found.introLead.includes('saját tempójában fejlődhet'),
      `Missing own-pace statement on ${templateFreeSlug}`
    );
  }
});

