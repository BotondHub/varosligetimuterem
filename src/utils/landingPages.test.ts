import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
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
import { distributeMasonryColumns } from './masonryLayout';
import type { GalleryImage } from '../types/site';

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
    '/foglalkozasok/',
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

const UNIFIED_6_WORKSHOP_STUDIO_SERVICES = new Set([
  'Műterem',
  'Rajz workshop',
  'Festő workshop',
  'Alkotó workshop',
  'Páros élményfestés',
  'Képzőművészeti oktatás',
]);

test('all 28 landing pages have unique SEO titles, meta descriptions, headlines, and exact unified copy for the target service groups', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const headlines = new Set<string>();
  const nonUnifiedOffers = new Set<string>();
  let unifiedCount = 0;
  let adultUnifiedCount = 0;
  let jobbAgyfeltekesCount = 0;
  let unified6WorkshopStudioCount = 0;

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

    if (lp.path !== '/muveszetterapia-felnotteknek/') {
      assert.ok(
        lp.heroHeadline.toLowerCase().includes(lp.serviceName.toLowerCase()),
        `Hero headline should include "${lp.serviceName}": ${lp.heroHeadline}`
      );
    }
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
          lp.details.whyChooseThis?.includes('2002 óta sokan már 5, 10 vagy akár 20 éve') &&
            lp.details.whyChooseThis?.includes('és a teljes kikapcsolódást.'),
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
      } else if (UNIFIED_6_WORKSHOP_STUDIO_SERVICES.has(lp.serviceName)) {
        unified6WorkshopStudioCount++;
        assert.equal(lp.unifiedContent, true, `${lp.serviceName} must have unifiedContent: true`);
        const expectedHeadline = `Több mint ${lp.serviceName.toLowerCase()}: kreatív találkozóhely a Városliget mellett, ahol gyerekek és felnőttek, hasonló érdeklődésű emberek között, felszabadultan alkothatsz.`;
        assert.equal(lp.heroHeadline, expectedHeadline);
        assert.equal(lp.heroHeadlineB, expectedHeadline);
        assert.equal(
          lp.heroSubtitle,
          'Akár teljesen az alapoktól indulsz, akár évek után vennél újra ceruzát a kezedbe, személyre szabottan segítünk a fejlődésben.'
        );
        assert.equal(lp.introHeading, 'Hogyan működik?');
        assert.equal(
          lp.introLead,
          [
            'Nálunk nem mindenki ugyanazt a csendéletet másolja. Ehelyett egy közös nyelv és gondolkodásmód kialakítása a cél, miközben mindenki a saját maga által választott témájú és technikájú képen dolgozik.',
            'Egyszerre rajzolnak az újonnan érkezők, és festenek a már régebb óta alkotók. Felnőttek és gyerekek egyaránt jelen vannak a műteremben, így egymástól is lehet tanulni.',
            'Lehet alkalmanként vagy heti rendszerességgel dolgozni a műteremben. Mindenkit megvár a készülő képe, bármikor szeretné folytatni.',
            'A folyamatos bátorítást és szakmai segítséget Varga Zsófia adja, aki maga is szívesen fogadja mások hozzászólását az éppen készülő festményéhez.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whatWeOffer,
          [
            'Egyéniségednek és vágyaidnak megfelelően foglalkozhatsz rajzolással, festészettel vagy bármely színes technikával.',
            'Nálunk a festészet és a rajz nem különül el: mindkettő segíti a másikban való fejlődést. Akár egyszerre több képet is készíthetsz, rajzolhatsz és festhetsz – minden csak kedv kérdése.',
            'Lehetőség van célirányosan, gyorsabban és arányosan megtanulni rajzolni, de ez nem kötelező. Sokan több év festés után fognak bele a rajztanulásba.',
            'A helyszínen választhatsz fotókat inspirációként, vagy csendéletet is beállíthatsz. Minden elképzelést és vágyat igyekszünk megvalósítani.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whatYouGet,
          [
            'A térábrázolást és a mélység érzékeltetését mindenképpen elsajátíthatod, akár tájkép, akár bármilyen általad választott téma feldolgozása során, képről képre haladva.',
            'Sokan a komponálásban, a saját színek és anyagok használatának felfedezésében lelik örömüket. Ők lassabban, saját tempójukban, szinte észrevétlenül tanulják meg a klasszikus, arányos rajzolást.',
            'De akár néhány alkalom alatt is eljuthatsz a perspektivikus ábrázolástól és az arányok pontos mérésétől a szerkezetes rajzolásig.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whyChooseThis,
          [
            '2002 óta sokan már 5, 10 vagy akár 20 éve látogatják a műtermet. Az alkotás életük részévé vált.',
            'Eközben hétről hétre új érdeklődők érkeznek. Mindegy, hogy egyszeri alkalommal vagy rendszeresen veszel részt a foglalkozásokon: a műteremben az alkotás örömét és a teljes kikapcsolódás lehetőségét élheted meg.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.benefitsLead,
          'Mindenki a saját szintjéről indul, és a saját tempójában fejlődik.'
        );
        assert.deepEqual(lp.details.benefits, [
          'Valódi műtermi hangulat Budapest XIV. kerületében, a Városliget mellett.',
          'Személyre szabott szakmai segítség és folyamatos bátorítás.',
          'Szabad témaválasztás és többféle alkotótechnika kipróbálása.',
          'Felnőttek és gyerekek számára is nyitott, inspiráló alkotói közeg.',
          'Lehetőség egyszeri alkalomra és rendszeres műtermi munkára is.',
        ]);
        assert.equal(
          lp.scheduleNote,
          'Rugalmas érkezés csütörtökön, pénteken és szombaton, 14:00 és 21:00 között.'
        );
      } else if (lp.path === '/muveszetterapia-felnotteknek/') {
        assert.equal(lp.unifiedContent, undefined);
        assert.equal(lp.heroHeadline, 'A szabad alkotás gyógyító nyugalma');
        assert.equal(lp.heroHeadlineB, 'A szabad alkotás gyógyító nyugalma');
        assert.equal(
          lp.heroSubtitle,
          'Amikor az alkotás segít megállni és önmagadra figyelni.'
        );
        assert.equal(
          lp.introLead,
          [
            'Ez a műterem a már 5–10–20 éve visszajárók számára egyfajta „menedék”, ahol otthonos légkörben élhetik meg a teljes szabadságot rajzolás és festés által.',
            'Egy-egy alkalmi kreatív tevékenység után is sikerélménnyel, feltöltődve, felszabadult érzéssel térhetsz haza, mintha egy rövid, de kalandos utazáson vettél volna részt.',
            'A személyes út, amelyen eljutsz a kész képig, majd a képről képre való folyamatos fejlődés segíthet az élet más területein is: tükröt tart eléd, rálátást adhat életed kérdéseire, és segíthet jobban megismerni önmagadat.',
            'Alkotás közben sokszor lehetőséged van kilépni a komfortzónádból, meghaladni önmagadat, mintha egy világ körüli út kalandjait élnéd át.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whatWeOffer,
          'Nyugodt, de jókedvű elmélyülést az alkotásban, az önkifejezés felszabadult örömét és végül a sikerélmény érzését.'
        );
        assert.equal(
          lp.details.whatYouGetHeading,
          'Mit kínálunk a foglalkozások során?'
        );
        assert.equal(
          lp.details.whatYouGet,
          [
            'Teljes szabadságot az anyag- és témaválasztásban.',
            'Alkotás közben szakmai segítséget kapsz, ha elakadnál a képkészítés folyamatában.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whoIsItFor,
          'Mindenkinek, aki kreatív csatornán keresztül szeretne lazítani, oldani a feszültséget, és részt venni egy kép elkészítésének kalandjában.'
        );
        assert.deepEqual(lp.details.benefits, [
          'Harmóniát, kitartást és önbizalmat adhat a mindennapokhoz.',
          'Előképzettség nélkül is megtapasztalható a kreatív alkotás öröme.',
          'Lehetőséget ad a kikapcsolódásra, az önkifejezésre és a saját alkotói út felfedezésére.',
        ]);
        assert.equal(
          lp.scheduleNote,
          'Rugalmas érkezés csütörtökön, pénteken és szombaton, 14:00-tól 21:00-ig, a Városliget mellett.'
        );
      } else if (lp.path === '/muveszetterapia-gyerekeknek/') {
        assert.equal(lp.unifiedContent, undefined);
        assert.equal(lp.heroHeadline, 'Több mint művészetterápia gyerekeknek:');
        assert.equal(lp.heroHeadlineB, 'Több mint művészetterápia gyerekeknek:');
        assert.equal(lp.introHeading, 'A szabad alkotás gyógyító nyugalma');
        assert.equal(
          lp.introSubtitle,
          'Amikor az alkotás segít megállni és önmagadra figyelni.'
        );
        assert.equal(
          lp.introLead,
          [
            'Ez a műterem a már 5–10–20 éve visszajárók számára egyfajta „menedék”, ahol otthonos légkörben élhetik meg a teljes szabadságot rajzolás és festés által.',
            'Egy-egy alkalmi kreatív tevékenység után is sikerélménnyel, feltöltődve, felszabadult érzéssel térhetsz haza, mintha egy rövid, de kalandos utazáson vettél volna részt.',
            'A személyes út, amelyen eljutsz a kész képig, majd a képről képre való folyamatos fejlődés segíthet az élet más területein is: tükröt tart eléd, rálátást adhat életed kérdéseire, és segíthet jobban megismerni önmagadat.',
            'Alkotás közben sokszor lehetőséged van kilépni a komfortzónádból, meghaladni önmagadat, mintha egy világ körüli út kalandjait élnéd át.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whatWeOffer,
          'Nyugodt, de jókedvű elmélyülést az alkotásban, az önkifejezés felszabadult örömét és végül a sikerélmény érzését.'
        );
        assert.equal(
          lp.details.whatYouGetHeading,
          'Mit kínálunk a foglalkozások során?'
        );
        assert.equal(
          lp.details.whatYouGet,
          [
            'Teljes szabadságot az anyag- és témaválasztásban.',
            'Alkotás közben szakmai segítséget kapsz, ha elakadnál a képkészítés folyamatában.',
          ].join('\n\n')
        );
        assert.equal(
          lp.details.whoIsItFor,
          'Mindenkinek, aki kreatív csatornán keresztül szeretne lazítani, oldani a feszültséget, és részt venni egy kép elkészítésének kalandjában.'
        );
        assert.equal(lp.details.whyChooseThis, undefined);
        assert.equal(lp.teacherApproach, undefined);
        assert.deepEqual(lp.details.benefits, [
          'Harmóniát, kitartást és önbizalmat adhat a mindennapokhoz.',
          'Előképzettség nélkül is megtapasztalható a kreatív alkotás öröme.',
          'Lehetőséget ad a kikapcsolódásra, az önkifejezésre és a saját alkotói út felfedezésére.',
        ]);
        assert.equal(
          lp.scheduleNote,
          'Rugalmas érkezés csütörtökön, pénteken és szombaton, 14:00-tól 21:00-ig, a Városliget mellett.'
        );
      } else if (
        lp.path === '/rajzszakkor-gyerekeknek/' ||
        lp.path === '/rajztanfolyam-gyerekeknek/' ||
        lp.path === '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/' ||
        lp.path === '/rajziskola-gyerekeknek/' ||
        lp.path === '/rajztanitas-gyerekeknek/'
      ) {
        assert.equal(lp.unifiedContent, undefined, `Unexpected unifiedContent on ${lp.serviceName}`);
        assert.equal(lp.scheduleNote, undefined, `Unexpected scheduleNote on ${lp.serviceName}`);
        assert.ok(lp.details.whoIsItFor, `Missing whoIsItFor on ${lp.serviceName}`);
      } else {
        assert.equal(lp.unifiedContent, undefined, `Unexpected unifiedContent on ${lp.serviceName}`);
        assert.equal(lp.scheduleNote, undefined, `Unexpected scheduleNote on ${lp.serviceName}`);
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
  assert.equal(unified6WorkshopStudioCount, 6);
});

const BLUE_SKY_PLACEHOLDER_MD5 = '41ce9de73c8a472f61b82b15025711d3';

function isValidImageMagic(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return true;
  // WEBP (RIFF....WEBP)
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}

function assertValidDiskImage(rel: string, context: string) {
  const diskPath = path.join(process.cwd(), 'public', rel);
  assert.equal(fs.existsSync(diskPath), true, `Missing image on disk for ${context}: ${rel}`);
  // Verify exact case-sensitive filename match in directory
  const dirEntries = fs.readdirSync(path.dirname(diskPath));
  assert.equal(
    dirEntries.includes(path.basename(diskPath)),
    true,
    `Case mismatch on disk for ${context}: ${rel}`
  );
  const buf = fs.readFileSync(diskPath);
  assert.ok(buf.length > 32, `Empty/corrupt image on disk for ${context}: ${rel}`);
  assert.equal(
    isValidImageMagic(buf),
    true,
    `Invalid image header/magic bytes on disk for ${context}: ${rel}`
  );
  const md5 = crypto.createHash('md5').update(buf).digest('hex');
  assert.notEqual(
    md5,
    BLUE_SKY_PLACEHOLDER_MD5,
    `Blue-sky placeholder detected for ${context}: ${rel}`
  );
}

test('every image referenced across all 28 landing pages, siteData (including HTML), and components exists as a valid image on disk', () => {
  for (const lp of LANDING_PAGES) {
    const imgs = [
      lp.heroImage,
      lp.sectionImage,
      ...(lp.childrenArtworkMarquee ?? []),
      ...(lp.artTherapyArtworkMarquee ?? []),
    ];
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

  const uploadRe = /\/wp-content\/uploads\/[^"'\s<>\\)]+/g;
  const checkHtmlUploads = (html: string, context: string) => {
    const matches = html.match(uploadRe) ?? [];
    for (const rel of matches) {
      assertValidDiskImage(rel, context);
    }
  };

  for (const page of rawSiteData.pages) {
    if (page.heroBg) assertValidDiskImage(page.heroBg, `page ${page.path} heroBg`);
    if (page.contentHtml) checkHtmlUploads(page.contentHtml, `page ${page.path} contentHtml`);
    for (const g of page.gallery ?? []) {
      assertValidDiskImage(g.thumb, `page ${page.path} gallery.thumb`);
      assertValidDiskImage(g.full, `page ${page.path} gallery.full`);
    }
  }

  for (const post of rawSiteData.posts) {
    if (post.featuredImage) {
      assertValidDiskImage(post.featuredImage, `post ${post.path} featuredImage`);
    }
    if (post.contentHtml) checkHtmlUploads(post.contentHtml, `post ${post.path} contentHtml`);
    for (const g of post.gallery ?? []) {
      assertValidDiskImage(g.thumb, `post ${post.path} gallery.thumb`);
      assertValidDiskImage(g.full, `post ${post.path} gallery.full`);
    }
  }

  // Verify zero blue-sky placeholder files remain in public/wp-content/uploads/2024/01
  const uploadsDir = path.join(process.cwd(), 'public/wp-content/uploads/2024/01');
  for (const fileName of fs.readdirSync(uploadsDir)) {
    const buf = fs.readFileSync(path.join(uploadsDir, fileName));
    assert.equal(isValidImageMagic(buf), true, `Corrupt file in uploads: ${fileName}`);
    const md5 = crypto.createHash('md5').update(buf).digest('hex');
    assert.notEqual(md5, BLUE_SKY_PLACEHOLDER_MD5, `Blue-sky placeholder still in uploads: ${fileName}`);
  }

  // Verify key restored pages and galleries
  const byPath = new Map(rawSiteData.pages.map((p) => [p.path, p]));
  const postsByPath = new Map(rawSiteData.posts.map((p) => [p.path, p]));

  assert.ok(postsByPath.get('/bemutatkozas/idobeni-kotetlenseg/')?.contentHtml.includes('/wp-content/uploads/2024/01/24.jpg'));
  assert.ok(postsByPath.get('/en/instruction/no-strict-timetable/')?.contentHtml.includes('/wp-content/uploads/2024/01/24.jpg'));
  assert.equal(postsByPath.get('/bemutatkozas/mi-tortenik-a-muteremben/')?.gallery.length, 18);
  assert.equal(postsByPath.get('/en/instruction/what-is-happening-in-the-studio/')?.gallery.length, 3);
  const hogyanKezdunkPost = postsByPath.get('/bemutatkozas/hogyan-kezdunk/');
  assert.ok(hogyanKezdunkPost);
  assert.equal(hogyanKezdunkPost.gallery.length, 10);
  assert.equal(hogyanKezdunkPost.contentHtml.includes('sanyi1.jpg'), false);
  assert.equal(hogyanKezdunkPost.contentHtml.includes('sanyi2.jpg'), false);
  assert.equal(hogyanKezdunkPost.contentHtml.includes('Sanyi drapéria'), false);
  assert.equal(hogyanKezdunkPost.contentHtml.includes('Sanyi festménye'), false);
  assert.equal(hogyanKezdunkPost.contentHtml.includes('kb-row-layout-id100_082633-2d'), false);
  assert.ok(
    hogyanKezdunkPost.contentHtml.includes('/wp-content/uploads/2024/01/45.jpg') &&
      hogyanKezdunkPost.contentHtml.includes('/wp-content/uploads/2024/01/44.jpg') &&
      hogyanKezdunkPost.contentHtml.includes(
        'MINDEN EMBER MÁSHOGY LÁT, MÁSHOGY RAJZOL, MÁS TECHNIKÁT ALAKÍT KI'
      )
  );
  assert.equal(postsByPath.get('/en/instruction/how-do-we-start/')?.gallery.length, 10);
  assert.ok(postsByPath.get('/bemutatkozas/rajzfelveteli-elokeszites/')?.contentHtml.includes('/wp-content/uploads/2024/01/76.jpg'));
  assert.ok(postsByPath.get('/en/instruction/preparing-for-a-drawing-entrance-examination/')?.contentHtml.includes('/wp-content/uploads/2024/01/76.jpg'));
  assert.equal(byPath.get('/covid/'), undefined);
  assert.equal(byPath.get('/en/covid-2/'), undefined);
  assert.equal(byPath.get('/alkotasok/falfestmenyek-faldekoraciok/')?.gallery.length, 48);
  assert.equal(byPath.get('/en/arts/wall-decorations/')?.gallery.length, 48);
  assert.equal(byPath.get('/festmenyek-grafikak/')?.gallery.length, 142);
  assert.equal(byPath.get('/en/arts/paintings-graphics/')?.gallery.length, 142);
  assert.equal(postsByPath.get('/alkotasok/fabri-krisztian/')?.featuredImage, '/wp-content/uploads/2024/01/artist_350w_500h_6.jpg');
  assert.equal(postsByPath.get('/alkotasok/rakoczi-andras/')?.featuredImage, '/wp-content/uploads/2024/01/1122.webp');
  const kiketPost = postsByPath.get('/bemutatkozas/kiket-var-a-muterem/');
  assert.ok(kiketPost);
  assert.ok(
    kiketPost.contentHtml.includes('Várunk mindenkit, aki kreatív időtöltésre') &&
      kiketPost.contentHtml.includes('/wp-content/uploads/2024/01/81.jpg'),
    'Top intro copy and main photo 81.jpg must remain intact on /bemutatkozas/kiket-var-a-muterem/'
  );
  const kiketGallery: GalleryImage[] = kiketPost.gallery ?? [];
  assert.equal(kiketGallery.length, 66);
  assert.equal(
    new Set(kiketGallery.map((img) => img.thumb)).size,
    66,
    'Gallery on /bemutatkozas/kiket-var-a-muterem/ must not contain duplicate images'
  );
  assert.deepEqual(
    kiketGallery.slice(0, 6).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/IMG_20261106_173148.jpg',
      '/wp-content/uploads/2024/01/IMG_20261113_193244.jpg',
      '/wp-content/uploads/2024/01/IMG_20261120_174557.jpg',
      '/wp-content/uploads/2024/01/IMG_20261120_174649.jpg',
      '/wp-content/uploads/2024/01/IMG_20261128_173543.jpg',
      '/wp-content/uploads/2024/01/P1030089.JPG',
    ]
  );
  assert.deepEqual(
    kiketGallery.slice(39, 43).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/IMG_20260911_144950.jpg',
      '/wp-content/uploads/2024/01/IMG_20261010_201718.jpg',
      '/wp-content/uploads/2024/01/83.jpg',
      '/wp-content/uploads/2024/01/1.webp',
    ]
  );
  assert.deepEqual(
    kiketGallery.slice(-3).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/85.jpg',
      '/wp-content/uploads/2024/01/kkvamt2.jpg',
      '/wp-content/uploads/2024/01/kkvamt1.jpg',
    ]
  );
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(
    appSrc.includes("matchedPost.path === '/bemutatkozas/kiket-var-a-muterem/'") &&
      appSrc.includes("'pinterest'"),
    'App.tsx must use pinterest masonry variant exclusively for /bemutatkozas/kiket-var-a-muterem/'
  );
  const masonrySrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/MasonryGallery.tsx'),
    'utf8'
  );
  assert.ok(
    masonrySrc.includes('flex items-start gap-3 w-full max-w-full') &&
      masonrySrc.includes('flex-1 min-w-0 flex flex-col gap-3'),
    'MasonryGallery pinterest variant must use uniform gap-3 flex columns for gap-free masonry packing'
  );
  for (const item of kiketGallery) {
    assert.ok(
      typeof item.width === 'number' &&
        item.width > 0 &&
        typeof item.height === 'number' &&
        item.height > 0,
      `Missing EXIF-corrected width/height on ${item.thumb}`
    );
  }
  for (const colCount of [2, 3, 4]) {
    const packed = distributeMasonryColumns(kiketGallery, colCount);
    assert.equal(packed.length, colCount);
    const placedIndices = packed.flat().map((entry) => entry.index);
    assert.equal(placedIndices.length, 66);
    assert.equal(new Set(placedIndices).size, 66);
    // Top row preserves exact left-to-right order of the first N newly added images
    for (let c = 0; c < colCount; c++) {
      assert.equal(packed[c][0].index, c);
    }
    const colHeights = packed.map((col) =>
      col.reduce((sum, { img }) => sum + (img.height! / img.width!) + 0.04, 0)
    );
    const spread = Math.max(...colHeights) - Math.min(...colHeights);
    assert.ok(
      spread < 1.8,
      `Expected tightly balanced ${colCount}-column Pinterest masonry (spread=${spread.toFixed(2)})`
    );
  }

  const miTortenikPost = postsByPath.get('/bemutatkozas/mi-tortenik-a-muteremben/');
  assert.ok(miTortenikPost);
  assert.ok(
    miTortenikPost.contentHtml.includes('Itt a KELL szó ismeretlen!') &&
      miTortenikPost.contentHtml.includes('/wp-content/uploads/2024/01/64.jpg'),
    'Top intro copy and main photo 64.jpg must remain intact on /bemutatkozas/mi-tortenik-a-muteremben/'
  );
  const miTortenikGallery: GalleryImage[] = miTortenikPost.gallery ?? [];
  assert.equal(miTortenikGallery.length, 18);
  assert.equal(
    new Set(miTortenikGallery.map((img) => img.thumb)).size,
    18,
    'Gallery on /bemutatkozas/mi-tortenik-a-muteremben/ must not contain duplicate images'
  );
  assert.deepEqual(
    miTortenikGallery.map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/20180427_174737.jpg',
      '/wp-content/uploads/2024/01/20180504_175754.jpg',
      '/wp-content/uploads/2024/01/20180511_162229.jpg',
      '/wp-content/uploads/2024/01/20180616_172237.jpg',
      '/wp-content/uploads/2024/01/20200228_192830.jpg',
      '/wp-content/uploads/2024/01/20210128_161937.jpg',
      '/wp-content/uploads/2024/01/20210219_165735.jpg',
      '/wp-content/uploads/2024/01/IMG_20170727_184444.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_184115.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_200838.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_200910.jpg',
      '/wp-content/uploads/2024/01/IMG_20170810_215116.jpg',
      '/wp-content/uploads/2024/01/IMG_20260710_163300.jpg',
      '/wp-content/uploads/2024/01/IMG_20260917_155256.jpg',
      '/wp-content/uploads/2024/01/IMG_20261120_174621.jpg',
      '/wp-content/uploads/2024/01/65.jpg',
      '/wp-content/uploads/2024/01/68.jpg',
      '/wp-content/uploads/2024/01/69.jpg',
    ]
  );
  assert.ok(
    appSrc.includes("matchedPost.path === '/bemutatkozas/mi-tortenik-a-muteremben/'"),
    'App.tsx must use pinterest masonry variant on /bemutatkozas/mi-tortenik-a-muteremben/'
  );
  for (const item of miTortenikGallery) {
    assert.ok(
      typeof item.width === 'number' &&
        item.width > 0 &&
        typeof item.height === 'number' &&
        item.height > 0,
      `Missing EXIF-corrected width/height on ${item.thumb}`
    );
  }
  for (const colCount of [2, 3, 4]) {
    const packed = distributeMasonryColumns(miTortenikGallery, colCount);
    assert.equal(packed.length, colCount);
    assert.equal(packed.flat().length, 18);
    for (let c = 0; c < colCount; c++) {
      assert.equal(packed[c][0].index, c);
    }
  }

  const anyagokPost = postsByPath.get('/bemutatkozas/anyagok-eszkozok/');
  assert.ok(anyagokPost);
  assert.ok(
    anyagokPost.contentHtml.includes('A műteremben minden anyag és eszköz megtalálható.') &&
      anyagokPost.contentHtml.includes('/wp-content/uploads/2024/01/25.jpg'),
    'Top intro copy and main photo 25.jpg must remain intact on /bemutatkozas/anyagok-eszkozok/'
  );
  assert.deepEqual(
    (anyagokPost.gallery ?? []).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/27.jpg',
      '/wp-content/uploads/2024/01/20210708_153252.jpg',
    ]
  );
  assert.ok(
    appSrc.includes("matchedPost.path === '/bemutatkozas/anyagok-eszkozok/'") &&
      appSrc.includes("'grid2'"),
    'App.tsx must use grid2 layout exclusively on /bemutatkozas/anyagok-eszkozok/'
  );

  const rajziskolaKepekben = byPath.get('/rajziskola-kepekben/');
  assert.ok(rajziskolaKepekben);
  const rajziskolaGallery: GalleryImage[] = rajziskolaKepekben.gallery ?? [];
  assert.equal(rajziskolaGallery.length, 96);
  assert.equal(
    new Set(rajziskolaGallery.map((img) => img.thumb)).size,
    96,
    'Gallery on /rajziskola-kepekben/ must not contain duplicate images'
  );
  assert.equal(
    rajziskolaGallery.some((img) =>
      img.thumb.includes('IMG_20170804_202556.jpg')
    ),
    false,
    'IMG_20170804_202556.jpg must be removed from /rajziskola-kepekben/'
  );
  // Group 1 (40 remaining files, chronological) -> Group 2 (15 files, chronological) -> Original 41 images
  assert.deepEqual(
    rajziskolaGallery.slice(0, 3).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/IMG_20170727_182445.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_195747.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_195919.jpg',
    ]
  );
  assert.deepEqual(
    rajziskolaGallery.slice(39, 42).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/P1030089.JPG',
      '/wp-content/uploads/2024/01/IMG_20170727_184444.jpg',
      '/wp-content/uploads/2024/01/IMG_20170804_184115.jpg',
    ]
  );
  assert.deepEqual(
    rajziskolaGallery.slice(54, 57).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/IMG_20261120_174621.jpg',
      '/wp-content/uploads/2024/01/1137.jpg',
      '/wp-content/uploads/2024/01/1138.jpg',
    ]
  );
  assert.equal(
    rajziskolaGallery[95].thumb,
    '/wp-content/uploads/2024/01/1145.jpg'
  );
  assert.equal(
    byPath.get('/en/drawing-school-in-pictures/')?.gallery.length,
    41,
    'English gallery must remain untouched'
  );
  assert.ok(
    appSrc.includes("matchedPage.path === '/rajziskola-kepekben/'"),
    'App.tsx must use pinterest masonry variant on /rajziskola-kepekben/'
  );
  for (const item of rajziskolaGallery) {
    assert.ok(
      typeof item.width === 'number' &&
        item.width > 0 &&
        typeof item.height === 'number' &&
        item.height > 0,
      `Missing EXIF-corrected width/height on /rajziskola-kepekben/ image ${item.thumb}`
    );
  }
  for (const colCount of [2, 3, 4]) {
    const packed = distributeMasonryColumns(rajziskolaGallery, colCount);
    assert.equal(packed.length, colCount);
    assert.equal(packed.flat().length, 96);
    assert.equal(new Set(packed.flat().map((entry) => entry.index)).size, 96);
    for (let c = 0; c < colCount; c++) {
      assert.equal(packed[c][0].index, c);
    }
    const colHeights = packed.map((col) =>
      col.reduce((sum, { img }) => sum + (img.height! / img.width!) + 0.04, 0)
    );
    const spread = Math.max(...colHeights) - Math.min(...colHeights);
    assert.ok(
      spread < 1.8,
      `Expected tightly balanced ${colCount}-column Pinterest masonry on /rajziskola-kepekben/ (spread=${spread.toFixed(2)})`
    );
  }

  const festmenyekPage = byPath.get('/festmenyek-grafikak/');
  assert.ok(festmenyekPage);
  const festmenyekGallery: GalleryImage[] = festmenyekPage.gallery ?? [];
  assert.equal(festmenyekGallery.length, 142);
  assert.deepEqual(
    festmenyekGallery.slice(0, 8).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/1330.jpg',
      '/wp-content/uploads/2024/01/1456.jpg',
      '/wp-content/uploads/2024/01/230.jpg',
      '/wp-content/uploads/2024/01/229.jpg',
      '/wp-content/uploads/2024/01/228.jpg',
      '/wp-content/uploads/2024/01/227.jpg',
      '/wp-content/uploads/2024/01/226.jpg',
      '/wp-content/uploads/2024/01/225.jpg',
    ]
  );
  for (const item of festmenyekGallery) {
    assert.ok(
      typeof item.width === 'number' &&
        item.width > 0 &&
        typeof item.height === 'number' &&
        item.height > 0,
      `Missing width/height on /festmenyek-grafikak/ image ${item.thumb}`
    );
  }
  assert.ok(
    appSrc.includes("matchedPage.path === '/festmenyek-grafikak/'") &&
      appSrc.includes("'pinterest'"),
    'App.tsx must use pinterest masonry layout on /festmenyek-grafikak/'
  );
  for (const colCount of [2, 3, 4]) {
    const packed = distributeMasonryColumns(festmenyekGallery, colCount);
    assert.equal(packed.length, colCount);
    assert.equal(packed.flat().length, 142);
    for (let c = 0; c < colCount; c++) {
      assert.equal(packed[c][0].index, c);
    }
    const colHeights = packed.map((col) =>
      col.reduce((sum, { img }) => sum + (img.height! / img.width!) + 0.04, 0)
    );
    const spread = Math.max(...colHeights) - Math.min(...colHeights);
    assert.ok(
      spread < 1.5,
      `Expected tightly balanced ${colCount}-column Pinterest masonry on /festmenyek-grafikak/ (spread=${spread.toFixed(2)})`
    );
  }

  const falfestmenyekPage = byPath.get('/alkotasok/falfestmenyek-faldekoraciok/');
  assert.ok(falfestmenyekPage);
  const falfestmenyekGallery: GalleryImage[] = falfestmenyekPage.gallery ?? [];
  assert.equal(falfestmenyekGallery.length, 48);
  assert.equal(
    new Set(falfestmenyekGallery.map((img) => img.thumb)).size,
    48,
    'Expected 48 unique images on /alkotasok/falfestmenyek-faldekoraciok/'
  );
  for (const item of falfestmenyekGallery) {
    assert.ok(
      typeof item.width === 'number' &&
        item.width > 0 &&
        typeof item.height === 'number' &&
        item.height > 0,
      `Missing width/height on /alkotasok/falfestmenyek-faldekoraciok/ image ${item.thumb}`
    );
  }
  assert.ok(
    appSrc.includes("matchedPage.path === '/alkotasok/falfestmenyek-faldekoraciok/'") &&
      appSrc.includes("'pinterest'"),
    'App.tsx must use pinterest masonry layout on /alkotasok/falfestmenyek-faldekoraciok/'
  );
  for (const colCount of [2, 3, 4]) {
    const packed = distributeMasonryColumns(falfestmenyekGallery, colCount);
    assert.equal(packed.length, colCount);
    assert.equal(packed.flat().length, 48);
    assert.equal(new Set(packed.flat().map((entry) => entry.index)).size, 48);
    for (let c = 0; c < colCount; c++) {
      assert.equal(packed[c][0].index, c);
    }
    const colHeights = packed.map((col) =>
      col.reduce((sum, { img }) => sum + (img.height! / img.width!) + 0.04, 0)
    );
    const spread = Math.max(...colHeights) - Math.min(...colHeights);
    assert.ok(
      spread < 1.5,
      `Expected tightly balanced ${colCount}-column Pinterest masonry on /alkotasok/falfestmenyek-faldekoraciok/ (spread=${spread.toFixed(2)})`
    );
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
  assert.equal(
    landingComp.includes('page.badgeText'),
    false,
    'Hero blue badge (page.badgeText) must not be rendered on the 28 service landing pages'
  );
  assert.equal(
    landingComp.includes('bg-[#1283c0]/90'),
    false,
    'Blue hero badge decoration must be completely removed from ServiceLandingPage.tsx'
  );
  assert.ok(
    landingComp.includes("title: 'Varga Zsófia'") &&
      landingComp.includes(
        "'személyre szólóan segít minden kép folyamatában és a képről képre fejlődésben.'"
      ) &&
      landingComp.includes(
        '<strong className="font-bold">{pillar.title}</strong>'
      ),
    'Expected only Varga Zsófia to be bold in the updated studio pillar sentence'
  );
  assert.equal(
    landingComp.includes('1988–1996'),
    false,
    'Old 1988–1996 biography text must be removed from ServiceLandingPage.tsx'
  );
  assert.equal(
    landingComp.includes('salzburgi szabadiskolai'),
    false,
    'Old Salzburg biography text must be removed from ServiceLandingPage.tsx'
  );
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
  const EXPECTED_CHILDREN_MARQUEE = [
    '/wp-content/uploads/2024/01/20200228_192844.jpg',
    '/wp-content/uploads/2024/01/20200229_184940.jpg',
    '/wp-content/uploads/2024/01/20210423_195825.jpg',
    '/wp-content/uploads/2024/01/20230602_162535.JPG',
    '/wp-content/uploads/2024/01/20230609_152059.JPG',
    '/wp-content/uploads/2024/01/20230708_174534.jpg',
    '/wp-content/uploads/2024/01/IMG_20170811_161814.jpg',
    '/wp-content/uploads/2024/01/IMG_20260417_152438.jpg',
    '/wp-content/uploads/2024/01/IMG_20261106_175358.jpg',
    '/wp-content/uploads/2024/01/IMG_20261121_180530.jpg',
  ];

  for (const page of nonChildrenPages) {
    assert.equal(page.teacherApproach, undefined, `Unexpected teacherApproach on ${page.serviceName}`);
    assert.equal(
      page.childrenArtworkMarquee,
      undefined,
      `Unexpected childrenArtworkMarquee on non-children page ${page.serviceName}`
    );
  }

  for (const page of childrenPages) {
    assert.deepEqual(
      page.childrenArtworkMarquee,
      EXPECTED_CHILDREN_MARQUEE,
      `childrenArtworkMarquee mismatch on ${page.serviceName}`
    );
  }

  const landingSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  const whatYouGetIdx = landingSrc.indexOf('Mit kapsz a foglalkozások során?');
  const marqueeIdx = landingSrc.indexOf('<ChildrenArtworkMarquee');
  const teacherApproachIdx = landingSrc.indexOf('A tanár szemlélete');
  assert.ok(whatYouGetIdx > 0 && marqueeIdx > whatYouGetIdx && teacherApproachIdx > marqueeIdx, 'ChildrenArtworkMarquee must be placed between Mit kapsz a foglalkozások során? and A tanár szemlélete');

  const uniqueIntroLeads = new Set<string>();
  const uniqueOffers = new Set<string>();
  const uniqueWhatYouGet = new Set<string>();
  const uniqueWhyChoose = new Set<string>();
  const uniqueTeacherApproaches = new Set<string>();

  const EXPECTED_VERBATIM_CHILDREN_INTRO =
    'A mai világban napról napra fontosabbá válik hogy a gyerekek megőrizzék a bennük rejlő kreatívitást. Ebben a műteremben minden igyekezettel tartjuk ezt szem előtt. Önálló feladat választással kezdődik a legnagyobb szabadságot megadva az anyag használatban. A gyerekek fantáziájára bízunk mindent de a képkészítés folyamatában lépésről lépésre végigkísérjük. Először önbizalmat adunk. Lassanként helyzettől függően érjük el hogy meghaladják önmagukat hogy megérkezzenek a "jól megérdemelt munka eredménye" érzéshez. Mivel a műteremben együtt rajzol, fest a legkülönbözőbb korosztály így a gyerekek láthatják ahogy festmények akár hetek, hónapok során készülnek el. Így fejlődik kitartásuk, koncenrációjuk. Itt a gyerekeket egyenrangú partnerként  kezeljük: ők ugyanúgy részesévé válnak a műterem életének, ugyanúgy elfogadjuk véleményüket, hozzászólásaikat. Azon vagyunk hogy folyamatos fejlődést éljenek meg mindenféle diktátum nélkül. Kizárólag saját örömükre. A műterembe sok gimnazista, egyetemista jár akik 7-8-9 évesen kezdték - ma már olajfestményeket készítenek.';

  for (const page of childrenPages) {
    const expectedChildrenHeadline = `Több mint ${page.serviceName.toLowerCase()}:`;
    assert.equal(page.heroHeadline, expectedChildrenHeadline);
    assert.equal(page.heroHeadlineB, expectedChildrenHeadline);
    assert.equal(
      page.heroSubtitle.split('\n\n').join(' '),
      EXPECTED_VERBATIM_CHILDREN_INTRO,
      `Verbatim children's hero intro mismatch on ${page.serviceName}`
    );

    // /muveszetterapia-gyerekeknek/ preserves the children's hero intro verbatim
    // while using the unified art-therapy lower content below the hero
    if (page.path === '/muveszetterapia-gyerekeknek/') {
      assert.equal(page.details.benefits.length, 3);
      assert.equal(page.teacherApproach, undefined);
      continue;
    }

    assert.ok(page.teacherApproach, `Missing teacherApproach on ${page.serviceName}`);
    assert.ok(page.introLead.includes('\n\n'), `Expected multi-paragraph introLead on ${page.serviceName}`);
    assert.ok(page.details.whatWeOffer.includes('\n\n'), `Expected multi-paragraph whatWeOffer on ${page.serviceName}`);
    assert.ok(page.details.whatYouGet.includes('\n\n'), `Expected multi-paragraph whatYouGet on ${page.serviceName}`);
    assert.ok(page.details.whyChooseThis?.includes('\n\n'), `Expected multi-paragraph whyChooseThis on ${page.serviceName}`);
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
    const SHARED_CHILDREN_SLUGS = new Set([
      '/rajzszakkor-gyerekeknek/',
      '/rajztanfolyam-gyerekeknek/',
      '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/',
      '/rajziskola-gyerekeknek/',
      '/rajztanitas-gyerekeknek/',
    ]);

    if (!SHARED_CHILDREN_SLUGS.has(page.path)) {
      assert.ok(combinedText.includes('7–9 éves') && combinedText.includes('olajfestmény'), `Missing 7–9 éves / olajfestmény progression on ${page.serviceName}`);
    }
    assert.ok(combinedText.includes('sablon'), `Missing sablonmentesség theme on ${page.serviceName}`);

    uniqueIntroLeads.add(page.introLead);
    uniqueOffers.add(page.details.whatWeOffer);
    uniqueWhatYouGet.add(page.details.whatYouGet);
    assert.ok(page.details.whyChooseThis, `Missing whyChooseThis on ${page.serviceName}`);
    uniqueWhyChoose.add(page.details.whyChooseThis);
    uniqueTeacherApproaches.add(page.teacherApproach);
  }

  // 5 children's pages share the verbatim Rajzszakkör gyerekeknek lower sections; 2 remain distinct
  assert.equal(uniqueIntroLeads.size, 3);
  assert.equal(uniqueOffers.size, 3);
  assert.equal(uniqueWhatYouGet.size, 3);
  assert.equal(uniqueWhyChoose.size, 3);
  assert.equal(uniqueTeacherApproaches.size, 3);

  const kidsDrawingClub = findLandingPageByPath('/rajzszakkor-gyerekeknek/');
  assert.ok(kidsDrawingClub);
  assert.equal(
    kidsDrawingClub.details.whyChooseThis,
    [
      'Az alkotás során minden gyermek a saját ötleteiből indulhat ki, és a saját tempójában fejlődhet. Nem kész mintákat kell lemásolniuk, hanem fokozatosan fedezhetik fel, hogyan valósíthatják meg saját elképzeléseiket.',
      'Minden elkészült kép újabb sikerélményt ad. Közben fejlődik a gyerekek megfigyelőképessége, türelme, kitartása és koncentrációja. Megtanulják, hogy egy alkotás nem mindig egyetlen alkalom alatt készül el, hanem apró lépésekből, sok felfedezésből és próbálkozásból áll.',
      'A műteremben mindenki a saját útját járhatja. Nincs összehasonlítgatás vagy elvárás, hogy mindenkinek ugyanúgy kell alkotnia. A cél, hogy a gyerekek örömmel, önbizalommal és egyre nagyobb önállósággal fedezzék fel a bennük rejlő kreativitást.',
    ].join('\n\n')
  );
  assert.equal(kidsDrawingClub.details.whyChooseThis?.includes('Zsófia'), false);

  const expectedCopiedChildrenTargets: Array<[string, string]> = [
    [
      '/rajztanfolyam-gyerekeknek/',
      'Mit ad a rajztanfolyam gyerekeknek a nyitott műteremben?',
    ],
    [
      '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/',
      'Mit ad a jobb agyféltekés rajztanfolyam gyerekeknek a nyitott műteremben?',
    ],
    [
      '/rajziskola-gyerekeknek/',
      'Mit ad a rajziskola gyerekeknek a nyitott műteremben?',
    ],
    [
      '/rajztanitas-gyerekeknek/',
      'Mit ad a rajztanítás gyerekeknek a nyitott műteremben?',
    ],
  ];

  for (const [targetPath, expectedHeading] of expectedCopiedChildrenTargets) {
    const targetPage = findLandingPageByPath(targetPath);
    assert.ok(targetPage, `Missing target page ${targetPath}`);
    assert.equal(targetPage.introHeading, expectedHeading);
    assert.equal(targetPage.introHeading.toLowerCase().includes('rajzszakkör'), false);
    assert.equal(targetPage.inquiryHeading.toLowerCase().includes('rajzszakkör'), false);
    assert.equal(targetPage.introLead, kidsDrawingClub.introLead);
    assert.deepEqual(targetPage.details, kidsDrawingClub.details);
    assert.equal(targetPage.teacherApproach, kidsDrawingClub.teacherApproach);
    assert.equal(targetPage.transparencyNote, kidsDrawingClub.transparencyNote);
  }

  for (const slug of [
    '/rajzszakkor-gyerekeknek/',
    '/rajztanitas-gyerekeknek/',
    '/rajztanfolyam-gyerekeknek/',
  ]) {
    const found = findLandingPageByPath(slug);
    assert.ok(found, `Missing page ${slug}`);
    assert.equal(
      found.sectionImage,
      '/wp-content/uploads/2024/01/20230602_162535.JPG',
      `Expected updated sectionImage on ${slug}`
    );
  }

  const kidsRightBrain = findLandingPageByPath(
    '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/'
  );
  assert.ok(kidsRightBrain);
  assert.equal(
    kidsRightBrain.sectionImage,
    '/wp-content/uploads/2024/01/20230609_152059.JPG'
  );

  const kidsArtTherapy = findLandingPageByPath('/muveszetterapia-gyerekeknek/');
  assert.ok(kidsArtTherapy);
  const adultArtTherapy = findLandingPageByPath('/muveszetterapia-felnotteknek/');
  assert.ok(adultArtTherapy);
  assert.equal(kidsArtTherapy.introHeading, adultArtTherapy.heroHeadline);
  assert.equal(kidsArtTherapy.introSubtitle, adultArtTherapy.heroSubtitle);
  assert.equal(kidsArtTherapy.introLead, adultArtTherapy.introLead);
  assert.equal(kidsArtTherapy.details.whatWeOffer, adultArtTherapy.details.whatWeOffer);
  assert.equal(kidsArtTherapy.details.whatYouGet, adultArtTherapy.details.whatYouGet);
  assert.equal(kidsArtTherapy.details.whoIsItFor, adultArtTherapy.details.whoIsItFor);
  assert.deepEqual(kidsArtTherapy.details.benefits, adultArtTherapy.details.benefits);
  assert.equal(kidsArtTherapy.scheduleNote, adultArtTherapy.scheduleNote);
  assert.ok(kidsArtTherapy.transparencyNote?.includes('nem klinikai'));

  const kidsDrawingInstruction = findLandingPageByPath('/rajzoktatas-gyerekeknek/');
  assert.ok(kidsDrawingInstruction);
  assert.ok(
    kidsDrawingInstruction.introLead.includes('Nem merev sablonok alapján tanítunk') ||
      kidsDrawingInstruction.introLead.includes('nem merev sablonok alapján tanítunk'),
    'Missing explicit template-free statement on /rajzoktatas-gyerekeknek/'
  );
  assert.ok(
    kidsDrawingInstruction.introLead.includes('saját tempójában fejlődhet'),
    'Missing own-pace statement on /rajzoktatas-gyerekeknek/'
  );
});

test('art therapy marquee with exact 7 photos appears exclusively on Művészetterápia Budapest and Művészetterápia felnőtteknek between what-you-get and benefits', () => {
  const EXPECTED_ART_THERAPY_MARQUEE = [
    '/wp-content/uploads/2024/01/20180224_204330.jpg',
    '/wp-content/uploads/2024/01/20190621_163638.jpg',
    '/wp-content/uploads/2024/01/IMG_20260710_163251.jpg',
    '/wp-content/uploads/2024/01/IMG_20261010_201718.jpg',
    '/wp-content/uploads/2024/01/IMG_20261010_201813.jpg',
    '/wp-content/uploads/2024/01/IMG_20261106_173148.jpg',
    '/wp-content/uploads/2024/01/IMG_20261210_171538.jpg',
  ];

  const targetPaths = new Set([
    '/muveszetterapia-budapest/',
    '/muveszetterapia-felnotteknek/',
  ]);

  let matchedCount = 0;
  for (const lp of LANDING_PAGES) {
    if (targetPaths.has(lp.path)) {
      matchedCount++;
      assert.deepEqual(
        lp.artTherapyArtworkMarquee,
        EXPECTED_ART_THERAPY_MARQUEE,
        `artTherapyArtworkMarquee mismatch on ${lp.path}`
      );
      assert.equal(
        lp.childrenArtworkMarquee,
        undefined,
        `Art therapy page ${lp.path} must not reuse childrenArtworkMarquee`
      );
    } else {
      assert.equal(
        lp.artTherapyArtworkMarquee,
        undefined,
        `Unexpected artTherapyArtworkMarquee on ${lp.path}`
      );
    }
  }
  assert.equal(matchedCount, 2);

  const landingSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  const whatYouGetIdx = landingSrc.indexOf('Mit kapsz a foglalkozások során?');
  const artTherapyMarqueeIdx = landingSrc.indexOf('page.artTherapyArtworkMarquee');
  const benefitsIdx = landingSrc.indexOf('Milyen előnyökkel jár a részvétel?');
  assert.ok(
    whatYouGetIdx > 0 &&
      artTherapyMarqueeIdx > whatYouGetIdx &&
      benefitsIdx > artTherapyMarqueeIdx,
    'artTherapyArtworkMarquee must be placed between Mit kapsz a foglalkozások során? and Milyen előnyökkel jár a részvétel?'
  );
});

test('all 28 service landing pages exclude "Betekintés a műterembe és a tanulók munkáiba" and preserve "Résztvevőink mondták rólunk"', () => {
  assert.equal(LANDING_PAGES.length, 28);
  for (const lp of LANDING_PAGES) {
    assert.equal(
      'trustGallery' in lp,
      false,
      `trustGallery data must be completely removed from ${lp.path}`
    );
    assert.ok(
      lp.testimonialIndices.length >= 2,
      `Expected preserved testimonials on ${lp.path}`
    );
    for (const idx of lp.testimonialIndices) {
      const testimonial = rawSiteData.hu.home.testimonials[idx];
      assert.ok(
        testimonial && testimonial.name && testimonial.quote,
        `Invalid testimonial at index ${idx} on ${lp.path}`
      );
    }
  }

  const landingSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  assert.equal(
    landingSrc.includes('Betekintés a műterembe'),
    false,
    'Removed gallery heading must not exist in ServiceLandingPage.tsx'
  );
  assert.equal(
    landingSrc.includes('Valódi fotók a foglalkozásainkról'),
    false,
    'Removed gallery description must not exist in ServiceLandingPage.tsx'
  );
  assert.equal(
    landingSrc.includes('trustGallery'),
    false,
    'trustGallery must not be referenced in ServiceLandingPage.tsx'
  );

  const pillarsIdx = landingSrc.indexOf(
    'Miért válaszd a Városligeti Nyitott Műtermet?'
  );
  const testimonialsIdx = landingSrc.indexOf('Résztvevőink mondták rólunk');
  const formIdx = landingSrc.indexOf('id="erdeklodes-urlap"');
  assert.ok(
    pillarsIdx > 0 && testimonialsIdx > pillarsIdx && formIdx > testimonialsIdx,
    'Résztvevőink mondták rólunk must remain intact directly between studio pillars and inquiry form'
  );
});

test('all 20 non-children service landing pages use 16485584893822408974.jpeg as sectionImage while all 8 children pages remain untouched', () => {
  const TARGET_20 = new Set([
    '/rajztanfolyam-felnotteknek/',
    '/3d-rajztanfolyam/',
    '/rajzoktatas-felnotteknek/',
    '/kepzomuveszeti-oktatas/',
    '/muterem/',
    '/rajzszakkor/',
    '/festo-workshop/',
    '/rajziskola-felnotteknek/',
    '/jobb-agyfeltekes-rajztanfolyam-felnotteknek/',
    '/festeszet-oktatas/',
    '/muveszetterapia-budapest/',
    '/rajztanfolyam/',
    '/rajz-workshop/',
    '/alkoto-workshop/',
    '/jobb-agyfeltekes-rajztanfolyam/',
    '/kreativ-elmeny-ajandek/',
    '/rajziskola/',
    '/rajztanulas/',
    '/paros-elmenyfestes/',
    '/muveszetterapia-felnotteknek/',
  ]);

  const CHILDREN_8_EXPECTED: Record<string, string> = {
    '/rajztanitas-gyerekeknek/': '/wp-content/uploads/2024/01/20230602_162535.JPG',
    '/muveszetterapia-gyerekeknek/': '/wp-content/uploads/2024/01/muvterapiagy1.jpg',
    '/rajztanulas-gyerekeknek/': '/wp-content/uploads/2024/01/83.jpg',
    '/rajzszakkor-gyerekeknek/': '/wp-content/uploads/2024/01/20230602_162535.JPG',
    '/rajziskola-gyerekeknek/': '/wp-content/uploads/2024/01/1140.jpg',
    '/rajzoktatas-gyerekeknek/': '/wp-content/uploads/2024/01/12.jpg',
    '/rajztanfolyam-gyerekeknek/': '/wp-content/uploads/2024/01/20230602_162535.JPG',
    '/jobb-agyfeltekes-rajztanfolyam-gyerekeknek/':
      '/wp-content/uploads/2024/01/20230609_152059.JPG',
  };

  let updatedCount = 0;
  let preservedChildrenCount = 0;

  for (const lp of LANDING_PAGES) {
    if (TARGET_20.has(lp.path)) {
      updatedCount++;
      assert.equal(
        lp.sectionImage,
        '/wp-content/uploads/2024/01/16485584893822408974.jpeg',
        `Expected 16485584893822408974.jpeg on ${lp.path}`
      );
    } else if (lp.path in CHILDREN_8_EXPECTED) {
      preservedChildrenCount++;
      assert.equal(
        lp.sectionImage,
        CHILDREN_8_EXPECTED[lp.path],
        `Children page ${lp.path} sectionImage must remain untouched`
      );
      assert.notEqual(
        lp.sectionImage,
        '/wp-content/uploads/2024/01/16485584893822408974.jpeg',
        `Children page ${lp.path} must not use 16485584893822408974.jpeg`
      );
    } else {
      assert.fail(`Unexpected landing page path: ${lp.path}`);
    }
  }

  assert.equal(updatedCount, 20);
  assert.equal(preservedChildrenCount, 8);

  for (const relFile of [
    'src/components/ServiceLandingPage.tsx',
    'src/components/InquiryForm.tsx',
    'src/components/InquiryPage.tsx',
    'src/components/PricesContactPage.tsx',
  ]) {
    const src = fs.readFileSync(path.join(process.cwd(), relFile), 'utf8');
    assert.equal(
      src.includes('Festőművész-rajztanár, a műterem vezetője'),
      false,
      `Removed contact subtitle must not appear in ${relFile}`
    );
  }

  const landingSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ServiceLandingPage.tsx'),
    'utf8'
  );
  assert.ok(
    landingSrc.includes('/wp-content/uploads/2024/01/erdeklodes.jpg') &&
      landingSrc.includes('Varga Zsófia'),
    'Varga Zsófia name and portrait must remain intact in ServiceLandingPage.tsx'
  );
});

