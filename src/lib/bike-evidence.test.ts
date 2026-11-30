import test from 'node:test';
import assert from 'node:assert/strict';
import { checkDate, publicHistory, publicListingCopy } from './bike-evidence';

test('completed checks require a past date and a nonblank reference, including after cache serialization', () => {
  const date = new Date('2025-04-26T00:00:00Z');
  assert.equal(checkDate(date, 'report-1'), '26 Apr 2025');
  assert.equal(checkDate(date.toISOString(), 'report-1'), '26 Apr 2025');
  assert.equal(checkDate(date, '  '), null);
  assert.equal(checkDate(null, 'report-1'), null);
  assert.equal(checkDate('invalid', 'report-1'), null);
  assert.equal(checkDate('2999-01-01', 'report-1'), null);
});

test('legacy importer defaults are withheld while dated service records remain available', () => {
  const service = { title: 'Service at 8,200 miles', note: 'Oil and filter changed, invoice 34.' };
  assert.deepEqual(publicHistory([
    { title: 'HPI clear', note: 'Not stolen, scrapped or written off. Report present.' },
    { title: 'Fully serviced', note: 'By GearUp before sale' },
    { title: 'Fresh 12 months MOT', note: 'With certificate' },
    { title: '3 years MOT', note: 'With certificate' },
    service,
  ]), [service]);
});

test('seller prose omits unsupported checks while retaining unrelated condition and mileage sentences', () => {
  assert.equal(publicListingCopy('Mark on left panel. Has Just Been Fully Serviced By Us! Only 1.7k miles.'), 'Mark on left panel. Only 1.7k miles.');
  for (const claim of ['Fresh 12 Months Of MOT', '3 years MOT', 'Free Full HPI Report', '120-point inspection', 'Full Service History']) {
    assert.equal(publicListingCopy(claim), '');
  }
});
