import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliseNavigation } from './navigation-content';

test('CMS navigation preserves known destinations and safely merges incomplete data', () => {
  const nav = normaliseNavigation({ main: [null, { href: 'javascript:alert(1)', label: 'Injected', order: 0 }, { href: '/finance', label: 'Funding', visible: false, order: 0 }, { href: '/used-bikes', label: '', order: -1 }] });
  assert.ok(!nav.main.some(item => item.href.startsWith('javascript:')));
  assert.equal(nav.main.find(item => item.href === '/finance')?.label, 'Funding');
  assert.equal(nav.main.find(item => item.href === '/finance')?.visible, false);
  assert.equal(nav.main.find(item => item.href === '/used-bikes')?.label, 'Motorbikes');
  assert.ok(normaliseNavigation(null).mobile.length > 0);
});
