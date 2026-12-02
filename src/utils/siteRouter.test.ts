import test from 'node:test';
import assert from 'node:assert/strict';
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
