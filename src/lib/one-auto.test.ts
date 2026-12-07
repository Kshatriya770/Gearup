import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { reportFromAutoCheck, tidyName, vehicleFromOneAuto } from './one-auto';

// One Auto sandbox responses (dummy data, saved 7 Dec 2026)
const fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')).result;

test('one auto: tidies names but keeps model codes', () => {
  assert.equal(tidyName('HONDA'), 'Honda');
  assert.equal(tidyName('HONDA CBR 650 RA'), 'Honda CBR 650 RA');
  assert.equal(tidyName('bmw r 1250 gs'), 'BMW R 1250 GS');
  assert.equal(tidyName('RED'), 'Red');
  assert.equal(tidyName('AT RISK'), 'At Risk');
  assert.equal(tidyName(''), undefined);
});

test('one auto: vehicle lookup fills the DMS bike form fields', () => {
  const v = vehicleFromOneAuto(fixture('one-auto-vehicle.sandbox.json'));
  assert.equal(v.registration, 'AB21ABC');
  assert.equal(v.make, 'Mini');
  assert.equal(v.model, 'Convertible');
  assert.equal(v.variant, 'Cooper D');
  assert.equal(v.year, 2020);
  assert.equal(v.engineCc, 1234);
  assert.equal(v.colour, 'Red');
  assert.equal(v.gearbox, 'Automatic, 1-speed');
  assert.ok(v.spec.some((line) => line.startsWith('Power: 123 bhp')));
  assert.ok(v.spec.includes('Torque: 123 Nm'));
});

test('one auto: vehicle lookup copes with an empty result', () => {
  assert.deepEqual(vehicleFromOneAuto(null), { registration: undefined, vin: undefined, make: undefined, model: undefined, variant: undefined, year: undefined, engineCc: undefined, colour: undefined, fuel: undefined, gearbox: undefined, previousKeepers: undefined, spec: [] });
});

test('one auto: history check flags every problem in the sandbox data', () => {
  const report = reportFromAutoCheck(fixture('one-auto-autocheck.sandbox.json'), { registration: 'AB21ABC' });
  assert.equal(report.clear, false);
  const status = Object.fromEntries(report.sections.map((s) => [s.key, s.status]));
  for (const key of ['finance', 'stolen', 'writeoff', 'highrisk']) assert.equal(status[key], 'warn', key);
  assert.ok(report.sections.find((s) => s.key === 'finance')!.rows[0].some(([k]) => k === 'Finance company'));
});

test('one auto: a vehicle with no records comes back clear', () => {
  const report = reportFromAutoCheck({ vehicle_registration_mark: 'VU70JJX', finance_data_qty: 0, stolen_vehicle_data_qty: 0, condition_data_qty: 0, high_risk_data_qty: 0, is_scrapped: false, is_exported: false }, { registration: 'VU70JJX' });
  assert.equal(report.clear, true);
  assert.equal(report.sections.find((s) => s.key === 'finance')!.summary, 'No outstanding finance recorded.');
});

test('one auto: a VIN that does not match is a warning', () => {
  const report = reportFromAutoCheck({ does_vehicle_identification_number_match: false }, { registration: 'VU70JJX', vin: 'X' });
  assert.equal(report.clear, false);
  assert.equal(report.sections[0].key, 'vin');
});
