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
  assert.equal(postsByPath.get('/bemutatkozas/mi-tortenik-a-muteremben/')?.gallery.length, 3);
  assert.equal(postsByPath.get('/en/instruction/what-is-happening-in-the-studio/')?.gallery.length, 3);
  assert.equal(postsByPath.get('/bemutatkozas/hogyan-kezdunk/')?.gallery.length, 10);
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
  const kiketGallery = postsByPath.get('/bemutatkozas/kiket-var-a-muterem/')?.gallery ?? [];
  assert.equal(kiketGallery.length, 25);
  assert.deepEqual(
    kiketGallery.slice(-3).map((img) => img.thumb),
    [
      '/wp-content/uploads/2024/01/85.jpg',
      '/wp-content/uploads/2024/01/kkvamt2.jpg',
      '/wp-content/uploads/2024/01/kkvamt1.jpg',
    ]
  );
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
  for (const page of nonChildrenPages) {
    assert.equal(page.teacherApproach, undefined, `Unexpected teacherApproach on ${page.serviceName}`);
  }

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

