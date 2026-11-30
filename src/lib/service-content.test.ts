import assert from 'node:assert/strict';
import test from 'node:test';
import { isServiceSlug, parseServiceForm, workshopRates } from './service-content';

test('workshop staff can publish and withdraw a rate without displaying zero or an invented default', () => {
  const form = new FormData();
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
