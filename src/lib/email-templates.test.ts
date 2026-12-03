import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLeadEmail, buildOrderEmail, buildPasswordResetEmail, emailWebUrl, renderEmail, type OrderEmailData } from './email-templates';
import { getEmailPreviews } from './email-previews';

const order: OrderEmailData = {
  id: 'test-order', reference: 'TEST-001', firstName: 'Alex', bikeName: 'Keeway RKS 125', depositAmount: 9900,
  balanceDue: 179600, amountPaid: 9500, items: [], discountTotal: 0, deliveryFee: 0, fulfilment: 'collection', review: true,
};

test('user content is escaped in HTML but readable in plain text; executable links are rejected', () => {
  const value = '<img src=x onerror="alert(1)"> & O\'Brien';
  const email = renderEmail({ heading: value, paragraphs: [value], rows: [[value, value]], cta: { label: value, href: 'https://example.com/?a=1&b=2' } });
  assert.ok(!email.html.includes('<img src=x'));
  assert.ok(email.html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; O&#39;Brien'));
  assert.ok(email.text.includes(value));
  assert.ok(email.html.includes('https://example.com/?a=1&amp;b=2'));
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'https://user:pass@example.com/', '//example.com']) {
    assert.throws(() => emailWebUrl(url));
  }
});

test('payment-review emails show actual funds received without confirming a reservation', () => {
  for (const audience of ['customer', 'staff'] as const) {
    const email = buildOrderEmail(order, audience);
    assert.ok(email.text.includes('Payment received: £95.00'));
    assert.ok(email.text.includes('Requested reservation deposit: £99.00'));
    assert.ok(email.text.includes('not confirmed'));
    assert.ok(!email.text.includes('Reservation deposit paid'));
    assert.ok(!email.text.includes('Bike balance remaining'));
    assert.ok(!email.html.includes('Reservation confirmed'));
  }
});

test('confirmed deposits and accessory fulfilment have correct amounts and next steps', () => {
  const reserved = buildOrderEmail({ ...order, review: false, amountPaid: 9900 }, 'customer');
  assert.ok(reserved.text.includes('Reservation deposit paid: £99.00'));
  assert.ok(reserved.text.includes('Bike balance remaining: £1,796.00'));
  assert.ok(!reserved.text.includes('within the hour'));
  const collection = buildOrderEmail({ ...order, bikeName: null, review: false }, 'customer');
  assert.ok(collection.text.includes('Please wait for confirmation before collecting.'));
  assert.ok(!collection.text.includes('dispatch'));
  const delivery = buildOrderEmail({ ...order, bikeName: null, review: false, fulfilment: 'delivery', deliveryFee: 600 }, 'customer');
  assert.ok(delivery.text.includes('Postage / delivery charge: £6.00'));
  assert.ok(delivery.text.includes('not a dispatch notification'));
});

test('sensitive finance and insurance fields stay out of customer and staff mail', () => {
  for (const type of ['finance', 'insurance'] as const) {
    for (const audience of ['customer', 'staff'] as const) {
      const email = buildLeadEmail({ type, id: 'private-id', name: 'Alex', fields: { 'Date of birth': '01/02/1987', 'Annual income': '43210', 'Address': 'Private Road 42', 'Custom question': 'Secret answer' } }, audience);
      for (const secret of ['01/02/1987', '43210', 'Private Road 42', 'Secret answer']) {
        assert.ok(!email.html.includes(secret));
        assert.ok(!email.text.includes(secret));
      }
      if (audience === 'staff') assert.ok(email.html.includes('/admin/leads/private-id'));
    }
  }
});

test('all existing mail paths have previews, unique keys, logo, text alternative and public links', () => {
  const previews = getEmailPreviews();
  assert.equal(previews.length, 30);
  assert.equal(new Set(previews.map(item => item.key)).size, 30);
  assert.equal(previews.filter(item => item.audience === 'staff').length, 14);
  for (const preview of previews) {
    assert.ok(preview.html.includes('cid:gearup-logo'), preview.key);
    assert.ok(preview.html.includes('DESIGN PREVIEW'), preview.key);
    assert.ok(preview.text.includes('Sample data only'), preview.key);
    assert.ok(!preview.html.includes('localhost'), preview.key);
    assert.ok(Buffer.byteLength(preview.html) < 90000, preview.key);
    assert.ok(preview.text.length > 250, preview.key);
    assert.ok(preview.html.includes('mailto:sales@gearupmotorcycles.co.uk'), preview.key);
  }
});

test('production auth mail excludes preview copy and includes a usable fallback URL', () => {
  const url = 'https://gearup.example/reset-password?token=abc&callbackURL=%2Faccount';
  const email = buildPasswordResetEmail({ name: 'Alex', url });
  assert.ok(!email.html.includes('DESIGN PREVIEW'));
  assert.ok(email.html.includes('Button not working?'));
  assert.ok(email.text.includes(url));
  assert.ok(email.text.includes('one hour'));
});
