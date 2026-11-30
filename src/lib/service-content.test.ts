import assert from 'node:assert/strict';
import test from 'node:test';
import { isServiceSlug, parseServiceForm, resolveServiceContent, serviceDefaults, workshopRates, type ServiceSlug } from './service-content';
import { serviceCopy } from './service-copy';

function serviceForm(slug: ServiceSlug, saved?: unknown) {
  const content = resolveServiceContent(slug, saved);
  const form = new FormData();
  form.set('intro', content.intro);
  form.set('body', content.body);
  content.rates.forEach((rate, i) => form.set('rate-' + i, rate));
  for (const [key, text] of Object.entries(content.copy)) form.set('copy-' + key, text);
  return form;
}

test('workshop staff can publish and withdraw a rate without displaying zero or an invented default', () => {
  const form = serviceForm('workshop');
  form.set('intro', ' Ask the workshop ');
  form.set('body', 'Bring your service record.');
  workshopRates.forEach((_, i) => form.set('rate-' + i, ''));
  form.set('rate-1', '40.5');
  const value = parseServiceForm('workshop', form);
  assert.ok(typeof value !== 'string');
  assert.equal(value.intro, 'Ask the workshop');
  assert.deepEqual(value.rates.slice(0, 3), ['', '40.50', '']);
  for (const invalid of ['-1', '0', '1e3', '20.001', '£20', '999999']) {
    form.set('rate-1', invalid);
    assert.equal(typeof parseServiceForm('workshop', form), 'string');
  }
});

test('CMS accepts known services and rejects unbounded content', () => {
  assert.equal(isServiceSlug('__proto__'), false);
  assert.equal(isServiceSlug('../legal'), false);
  assert.equal(isServiceSlug('delivery'), true);
  const form = new FormData();
  form.set('intro', 'Delivery');
  form.set('body', 'x'.repeat(4001));
  assert.equal(typeof parseServiceForm('delivery', form), 'string');
});


test('every service default can be edited and reset without persisting a duplicate of the page', () => {
  for (const slug of Object.keys(serviceDefaults) as ServiceSlug[]) {
    const form = serviceForm(slug);
    const names = Object.values(serviceCopy[slug]).flatMap(fields => Object.keys(fields));
    assert.equal(new Set(names).size, names.length, slug + ' contains duplicate keys');
    const original = parseServiceForm(slug, form);
    assert.ok(typeof original !== 'string', slug);
    assert.deepEqual(original.copy, {});
    form.set('copy-heroHeading', 'New page title');
    form.set('copy-unknown', 'ignored');
    const saved = parseServiceForm(slug, form);
    assert.ok(typeof saved !== 'string');
    assert.deepEqual(saved.copy, { heroHeading: 'New page title' });
    const reread = resolveServiceContent(slug, saved);
    assert.equal(reread.copy.heroHeading, 'New page title');
    assert.ok(reread.copy.heroAccent);
    const reset = serviceForm(slug, saved);
    reset.set('copy-heroHeading', resolveServiceContent(slug, {}).copy.heroHeading);
    const cleared = parseServiceForm(slug, reset);
    assert.ok(typeof cleared !== 'string');
    assert.deepEqual(cleared.copy, {});
  }
});

test('legacy saves retain their existing copy and published rates when the section editor opens', () => {
  const before = { intro: 'Local workshop', body: 'Bring your paperwork.', rates: ['28.00', '', '9.5'] };
  const content = resolveServiceContent('workshop', before);
  assert.equal(content.intro, before.intro);
  assert.equal(content.body, before.body);
  assert.deepEqual(content.rates.slice(0, 3), ['28.00', '', '9.50']);
  assert.equal(content.copy.motTitle, 'Motorcycle MOT');
  assert.equal(resolveServiceContent('workshop', { rates: [null, 0, {}, '-99'] }).rates.join(''), '');
  assert.equal(resolveServiceContent('delivery', { copy: { heroHeading: null, unknownKey: 'x' } }).copy.heroHeading, 'Your bike.');
});

test('omitted, blank or oversized copy fields fail before the editor can replace existing text', () => {
  for (const invalid of [null, '  ', 'x'.repeat(251), 'A\nB']) {
    const form = serviceForm('delivery');
    if (invalid === null) form.delete('copy-heroHeading');
    else form.set('copy-heroHeading', invalid);
    assert.match(String(parseServiceForm('delivery', form)), /Page header/);
  }
});

test('the six editable inspection lists keep the numbering and 120-check total', () => {
  const form = serviceForm('warranty');
  const lists = [...form.entries()].filter(([key]) => key.endsWith('CheckItems'));
  assert.deepEqual(lists.map(([, value]) => String(value).split('\n').length), [24, 16, 18, 14, 20, 28]);
  const [key, first] = lists[0];
  form.set(key, String(first).replace('Engine oil level and condition', 'Engine oil condition and level').replaceAll('\n', '\r\n'));
  const accepted = parseServiceForm('warranty', form);
  assert.ok(typeof accepted !== 'string');
  assert.match(accepted.copy.engineCheckItems, /^Engine oil condition and level\n/);
  form.set(key, String(first).split('\n').slice(1).join('\n'));
  assert.match(String(parseServiceForm('warranty', form)), /24 non-empty lines/);
});
