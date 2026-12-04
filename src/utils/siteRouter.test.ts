import test from 'node:test';
import assert from 'node:assert/strict';
import { HEADER_CONFIG } from '../data/siteNavigation';
import {
  normalizePath,
  detectLanguage,
  getAlternateLanguagePath,
  getBreadcrumbs,
  wrapSlideIndex,
  validateInquiryForm,
} from './siteRouter';

test('normalizePath resolves aliases and trailing slashes', () => {
  assert.equal(normalizePath(''), '/');
  assert.equal(normalizePath('/bemutatkozas'), '/bemutatkozas/');
  assert.equal(normalizePath('//rajziskola-kepekben/'), '/rajziskola-kepekben/');
  assert.equal(normalizePath('/wordpress/ajanlasok/'), '/ajanlasok/');
  assert.equal(normalizePath('/hu/varga-zsofia/rolam'), '/varga-zsofia-2/rolam/');
});

test('detectLanguage identifies Hungarian and English routes', () => {
  assert.equal(detectLanguage('/'), 'hu');
  assert.equal(detectLanguage('/bemutatkozas/'), 'hu');
  assert.equal(detectLanguage('/en/home-2/'), 'en');
  assert.equal(detectLanguage('/en/arts/nelson-haniel/'), 'en');
});

test('getAlternateLanguagePath maps between HU and EN equivalents', () => {
  assert.equal(getAlternateLanguagePath('/'), '/en/home-2/');
  assert.equal(getAlternateLanguagePath('/en/home-2/'), '/');
  assert.equal(getAlternateLanguagePath('/arak-elerhetosegek/'), '/en/prices-contact/');
  assert.equal(getAlternateLanguagePath('/en/prices-contact/'), '/arak-elerhetosegek/');
  assert.equal(getAlternateLanguagePath('/alkotasok/varga-sandor/'), '/en/arts/varga-sandor-2/');
});

test('getBreadcrumbs returns parent and leaf items', () => {
  const crumbs = getBreadcrumbs('/bemutatkozas/hogyan-kezdunk/', 'Hogyan kezdünk?', 'hu');
  assert.equal(crumbs.length, 3);
  assert.equal(crumbs[0].label, 'KEZDŐLAP');
  assert.equal(crumbs[1].label, 'BEMUTATKOZÁS');
  assert.equal(crumbs[2].label, 'HOGYAN KEZDÜNK?');
});

test('wrapSlideIndex wraps positively and negatively', () => {
  assert.equal(wrapSlideIndex(0, 13), 0);
  assert.equal(wrapSlideIndex(13, 13), 0);
  assert.equal(wrapSlideIndex(-1, 13), 12);
  assert.equal(wrapSlideIndex(-14, 13), 12);
});

test('validateInquiryForm catches missing required fields and accepts valid input', () => {
  const bad = validateInquiryForm({ name: 'Teszt', email: 'bad', message: '' }, 'hu');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);

  const good = validateInquiryForm(
    { name: 'Anna', email: 'anna@example.com', message: 'Szeretnék jelentkezni.' },
    'hu'
  );
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('Hungarian primary navigation places Foglalkozások between Rajziskola képekben and Alkotások and excludes removed Covid page', () => {
  const primary = HEADER_CONFIG.hu.primary;
  assert.deepEqual(
    primary.map((item) => item.label),
    [
      'Bemutatkozás',
      'Rajziskola képekben',
      'Foglalkozások',
      'Alkotások',
      'Árak / elérhetőségek',
    ]
  );

  assert.equal(
    HEADER_CONFIG.en.primary.some((item) => item.path.includes('covid')),
    false
  );
  assert.equal(normalizePath('/covid/'), '/');
  assert.equal(normalizePath('/en/covid-2/'), '/en/home-2/');
  assert.equal(normalizePath('/szolgaltatasok/'), '/foglalkozasok/');
  assert.equal(normalizePath('/szolgaltatasok'), '/foglalkozasok/');
  assert.equal(normalizePath('/bemutatkozas/szolgaltatasok/'), '/foglalkozasok/');

  const foglItem = primary[2];
  assert.equal(foglItem.label, 'Foglalkozások');
  assert.equal(foglItem.path, '/foglalkozasok/');
  assert.equal(foglItem.children, undefined);

  const crumbs = getBreadcrumbs('/foglalkozasok/', 'Foglalkozások', 'hu');
  assert.deepEqual(crumbs, [
    { label: 'KEZDŐLAP', path: '/' },
    { label: 'FOGLALKOZÁSOK' },
  ]);

  const introChildren = primary[0].children ?? [];
  assert.equal(
    introChildren.some(
      (c) =>
        c.path.includes('szolgaltatasok') ||
        c.path.includes('foglalkozasok') ||
        c.label.toLowerCase().includes('szolgáltatások')
    ),
    false
  );
  assert.equal(introChildren.length, 6);
});
