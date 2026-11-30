import assert from 'node:assert/strict';
import test from 'node:test';
import { publicPages, isPublicPageSlug } from './public-page-content';
import { parsePageCopy, resolvePageCopy } from './page-copy';

test('public page editors accept their defaults and persist only known changed fields', () => {
  for (const page of Object.values(publicPages)) {
    const copy = resolvePageCopy(page.groups, null);
    const keys = Object.values(page.groups).flatMap(group => Object.keys(group));
    assert.equal(keys.length, new Set(keys).size, page.label);
    const form = new FormData();
    for (const [key, value] of Object.entries(copy)) form.set('copy-' + key, value);
    assert.deepEqual(parsePageCopy(page.groups, form), {}, page.label);
    const key = keys[0];
    form.set('copy-' + key, '<script>plain text, never markup</script>');
    form.set('copy-unknown', 'not saved');
    const parsed = parsePageCopy(page.groups, form);
    assert.deepEqual(parsed, { [key]: '<script>plain text, never markup</script>' });
    assert.equal(resolvePageCopy(page.groups, parsed)[key], '<script>plain text, never markup</script>');
    form.delete('copy-' + key);
    assert.equal(typeof parsePageCopy(page.groups, form), 'string', 'Incomplete submissions cannot erase page content');
  }
  for (const slug of ['__proto__', 'constructor', '../legal', 'home/other']) assert.equal(isPublicPageSlug(slug), false);
});

test('corrupt saved copy falls back to defaults and does not introduce markup or unknown fields', () => {
  const groups = { Header: { title: 'Home', intro: 'Welcome' } };
  assert.deepEqual(resolvePageCopy(groups, { title: 'x'.repeat(251), intro: null, href: 'javascript:bad()' }), { title: 'Home', intro: 'Welcome' });
  assert.deepEqual(resolvePageCopy(groups, ['wrong shape']), { title: 'Home', intro: 'Welcome' });
});
