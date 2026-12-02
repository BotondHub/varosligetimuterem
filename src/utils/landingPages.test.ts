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

test('all 28 landing pages have unique SEO titles, meta descriptions, headlines, and offers', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const headlines = new Set<string>();
  const offers = new Set<string>();

  for (const lp of LANDING_PAGES) {
    assert.ok(
      lp.seoTitle.toLowerCase().includes(lp.serviceName.toLowerCase()),
      `SEO title should include "${lp.serviceName}": ${lp.seoTitle}`
    );
    assert.ok(
      lp.heroHeadline.toLowerCase().includes(lp.serviceName.toLowerCase()),
      `Hero headline should include "${lp.serviceName}": ${lp.heroHeadline}`
    );
    assert.equal(titles.has(lp.seoTitle), false, `Duplicate seoTitle: ${lp.seoTitle}`);
    assert.equal(
      descriptions.has(lp.metaDescription),
      false,
      `Duplicate metaDescription: ${lp.metaDescription}`
    );
    assert.equal(
      headlines.has(lp.heroHeadline),
      false,
      `Duplicate heroHeadline: ${lp.heroHeadline}`
    );
    assert.equal(
      offers.has(lp.details.whatWeOffer),
      false,
      `Duplicate whatWeOffer on ${lp.path}`
    );

    titles.add(lp.seoTitle);
    descriptions.add(lp.metaDescription);
    headlines.add(lp.heroHeadline);
    offers.add(lp.details.whatWeOffer);
  }
});

test('every image referenced across all 28 landing pages is verified on disk or in siteData, and new/restored pages exist on disk', () => {
  const siteJsonText = JSON.stringify(rawSiteData);

  for (const lp of LANDING_PAGES) {
    const imgs = [lp.heroImage, lp.sectionImage, ...lp.trustGallery.map((g) => g.src)];
    for (const rel of imgs) {
      const diskPath = path.join(process.cwd(), 'public', rel);
      const existsOnDisk = fs.existsSync(diskPath);
      if (NEW_OR_RESTORED_SLUGS.has(lp.path)) {
        assert.equal(
          existsOnDisk,
          true,
          `New/restored landing page ${lp.path} should reference on-disk image ${rel}`
        );
      } else {
        assert.equal(
          existsOnDisk || siteJsonText.includes(rel),
          true,
          `Missing image ${rel} referenced on ${lp.path} (neither on disk nor in siteData)`
        );
      }
    }
    assert.ok(lp.testimonialIndices.length >= 2);
    for (const idx of lp.testimonialIndices) {
      assert.ok(
        idx >= 0 && idx < rawSiteData.hu.home.testimonials.length,
        `Invalid testimonial index ${idx} on ${lp.path}`
      );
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
