/**
 * One Auto API (Rahim's account, 7 Dec): registration lookup and Experian AutoCheck history checks.
 * Pure helpers only, so they can be tested and used by both the DMS and the printable report.
 *
 * - Lookup: /ukvehicledata/vehicleandmodeldetailsfromvrm/v2 (20p per call on pay as you go)
 * - History check: /experian/autocheck/v3 (£2 per call on pay as you go)
 */

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Obj) : {});
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : []);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const int = (v: unknown) => {
  const n = num(v);
  return n !== undefined && Number.isInteger(n) && n >= 0 ? n : undefined;
};
const yes = (v: unknown) => v === true;

// motorcycle makes, model codes and trim letters that stay in capitals
const keepCaps = new Set(['BMW', 'KTM', 'SYM', 'MV', 'CF', 'BSA', 'AJS', 'CCM', 'ABS', 'DCT', 'GT', 'GS', 'GSA', 'RS', 'RR', 'SE', 'SP', 'SC', 'ADV', 'CB', 'CBR', 'CBF', 'CRF', 'VFR', 'NC', 'GSX', 'SV', 'ZX', 'ZZR', 'MT', 'XSR', 'XJ', 'YZF', 'FZ', 'TMAX', 'XMAX', 'NMAX', 'PCX', 'SH', 'VTR', 'RC', 'DUKE', 'LT', 'EV', 'UK', 'GB', 'II', 'III', 'IV', 'TDV6', 'DCI', 'TDI']);

const commonWords = new Set(['AT', 'OF', 'IN', 'ON', 'TO', 'BY', 'OR', 'AN', 'NO', 'IS', 'UP']);

/** "HONDA CBR 650 RA" → "Honda CBR 650 RA": title case, keeping model codes and anything with a number. */
export function tidyName(value: unknown) {
  const s = str(value);
  if (!s) return undefined;
  return s
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (/\d/.test(word) || keepCaps.has(upper) || (/^[A-Z]{1,2}$/.test(word) && !commonWords.has(upper))) return word === word.toLowerCase() ? upper : word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function normaliseReg(reg: string) {
  return reg.replace(/\s+/g, '').toUpperCase();
}

export function isValidReg(reg: string) {
  return /^[A-Z0-9]{2,8}$/.test(normaliseReg(reg));
}

/** Fields the DMS bike form can fill from a "Vehicle and Model Details from VRM" result. */
export type VehicleLookup = {
  registration?: string;
  vin?: string;
  make?: string;
  model?: string;
  variant?: string;
  year?: number;
  engineCc?: number;
  colour?: string;
  fuel?: string;
  gearbox?: string;
  previousKeepers?: number;
  /** "Label: value" lines for the spec box */
  spec: string[];
};

export function vehicleFromOneAuto(result: unknown): VehicleLookup {
  const r = obj(result);
  const details = obj(r.vehicle_details);
  const id = obj(details.vehicle_identification);
  const colour = obj(details.colour_details);
  const model = obj(r.model_details);
  const data = obj(model.model_data);
  const ice = obj(obj(model.power_source).ice_details);
  const perf = obj(model.performance);
  const power = obj(perf.power);
  const torque = obj(perf.torque);
  const stats = obj(perf.statistics);
  const weights = obj(model.weights);
  const body = obj(model.body_details);
  const transmission = obj(model.transmission);

  const range = str(data.model_range_desc);
  const desc = str(data.model_desc);
  const firstReg = str(id.first_registration_date);
  const gears = int(transmission.number_gears);
  const type = str(transmission.transmission_type);
  const keepers = list(details.keeper_change_list)[0];

  const spec: string[] = [];
  const add = (label: string, value: string | undefined) => value && spec.push(`${label}: ${value}`);
  const bhp = num(power.power_bhp);
  const ps = num(power.power_ps);
  add('Power', bhp ? `${Math.round(bhp)} bhp${ps ? ` (${Math.round(ps)} PS)` : ''}` : undefined);
  const nm = num(torque.torque_nm);
  add('Torque', nm ? `${Math.round(nm)} Nm` : undefined);
  const cylinders = int(ice.number_cylinders);
  const arrangement = str(ice.cylinder_arrangement);
  add('Engine', [cylinders && `${cylinders}-cylinder`, arrangement && arrangement.length > 1 ? arrangement.toLowerCase() : undefined, str(ice.valve_gear)].filter(Boolean).join(' ') || undefined);
  add('Gearbox', gears ? `${gears}-speed${type ? ` ${type.toLowerCase()}` : ''}` : undefined);
  const top = num(stats.top_speed_mph);
  add('Top speed', top ? `${Math.round(top)} mph` : undefined);
  const kerb = int(weights.min_kerbweight_kg);
  add('Kerb weight', kerb ? `${kerb} kg` : undefined);
  const tank = num(body.fuel_capacity_litres);
  add('Fuel tank', tank ? `${tank} litres` : undefined);
  const mpg = num(obj(model.fuel_economy).combined_mpg);
  add('Economy', mpg ? `${mpg} mpg combined` : undefined);
  const emission = str(data.emission_class);
  add('Emissions', emission);

  return {
    registration: str(id.vehicle_registration_mark),
    vin: str(id.vehicle_identification_number),
    make: tidyName(data.manufacturer_desc ?? id.dvla_manufacturer_desc),
    model: tidyName(range ?? id.dvla_model_desc),
    variant: desc && desc !== range ? tidyName(desc) : undefined,
    year: int(id.manufactured_year) ?? (firstReg ? Number(firstReg.slice(0, 4)) : undefined),
    engineCc: int(ice.engine_capacity_cc),
    colour: tidyName(colour.colour),
    fuel: tidyName(data.ukvd_fuel_type_desc ?? id.dvla_fuel_desc),
    gearbox: type ? `${tidyName(type)}${gears ? `, ${gears}-speed` : ''}` : undefined,
    previousKeepers: keepers ? int(keepers.number_previous_keepers) : undefined,
    spec,
  };
}

/* ---------------------------------------------------------------- history check */

export type CheckStatus = 'clear' | 'warn' | 'info';
export type CheckSection = { key: string; title: string; status: CheckStatus; summary: string; rows: [string, string][][] };
export type CheckReport = {
  registration: string;
  vin?: string;
  vehicle: [string, string][];
  sections: CheckSection[];
  /** no finance, stolen, write-off, high-risk, scrapped or exported records and the VIN matches (if given) */
  clear: boolean;
  dataDate?: string;
};

const ukDate = (v: unknown) => {
  const s = str(v);
  if (!s || !/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
  const [y, m, d] = s.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};
const rows = (pairs: [string, unknown][]): [string, string][] =>
  pairs.map(([k, v]) => [k, typeof v === 'number' ? String(v) : ukDate(v) ?? ''] as [string, string]).filter(([, v]) => v !== '');

const categoryNames: Record<string, string> = {
  A: 'Category A (scrap)',
  B: 'Category B (break)',
  C: 'Category C',
  D: 'Category D',
  S: 'Category S (structural)',
  N: 'Category N (non-structural)',
};

export function reportFromAutoCheck(result: unknown, input: { registration: string; vin?: string | null }): CheckReport {
  const r = obj(result);
  const sections: CheckSection[] = [];
  const section = (key: string, title: string, problems: number, clearText: string, warnText: string, items: [string, string][][], info = false) =>
    sections.push({ key, title, status: problems > 0 ? (info ? 'info' : 'warn') : 'clear', summary: problems > 0 ? warnText : clearText, rows: items });

  const finance = list(r.finance_data_items);
  section('finance', 'Outstanding finance', Math.max(int(r.finance_data_qty) ?? 0, finance.length), 'No outstanding finance recorded.', 'Finance is recorded against this vehicle. Check it has been settled before buying or selling.',
    finance.map((f) => rows([['Finance company', f.finance_company], ['Agreement type', tidyName(f.finance_type)], ['Agreement number', f.finance_agreement_number], ['Start date', f.finance_start_date], ['Term', int(f.finance_term_months) ? `${f.finance_term_months} months` : undefined], ['Contact', f.finance_company_contact_number]])));

  const stolen = list(r.stolen_vehicle_data_items).filter((s) => s.is_stolen !== false);
  section('stolen', 'Stolen', Math.max(stolen.length, list(r.stolen_vehicle_data_items).some((s) => yes(s.is_stolen)) ? 1 : 0), 'Not recorded as stolen.', 'This vehicle is recorded as stolen. Do not proceed and contact the police force below.',
    stolen.map((s) => rows([['Date reported', s.date_reported], ['Police force', s.police_force], ['Contact', s.police_force_contact_number]])));

  const losses = list(r.condition_data_items);
  section('writeoff', 'Insurance write-off', Math.max(int(r.condition_data_qty) ?? 0, losses.length), 'No insurance write-off recorded.', 'An insurance write-off or loss is recorded against this vehicle.',
    losses.map((c) => {
      const cat = str(c.recovered_category);
      return rows([['Category', (cat && categoryNames[cat]) ?? str(c.recovered_category_desc) ?? cat], ['Status', tidyName(c.vehicle_status)], ['Date of loss', c.date_of_loss], ['Cause of damage', tidyName(c.cause_of_damage)], ['Insurer', c.insurer_name], ['Claim number', c.insurer_claim_number], ['Damage', list(c.damage_location_items).map((d) => str(d.damage_location_desc)).filter(Boolean).join(', ') || undefined]]);
    }));

  const risk = list(r.high_risk_data_items);
  section('highrisk', 'High risk marker', Math.max(int(r.high_risk_data_qty) ?? 0, risk.length), 'No high risk markers.', 'A company has registered an interest in this vehicle. Contact them before proceeding.',
    risk.map((h) => rows([['Type', tidyName(h.high_risk_type)], ['Date of interest', h.date_of_interest], ['Company', h.company_name], ['Contact', h.company_contact_number], ['Reference', h.company_contact_reference], ['Details', h.extra_information]])));

  section('scrapped', 'Scrapped', yes(r.is_scrapped) || yes(r.certificate_of_destruction_issued) ? 1 : 0, 'Not recorded as scrapped.', 'The DVLA records this vehicle as scrapped.',
    yes(r.is_scrapped) || yes(r.certificate_of_destruction_issued) ? [rows([['Scrapped date', r.scrapped_date], ['Certificate of destruction', yes(r.certificate_of_destruction_issued) ? 'Issued' : undefined]])] : []);

  const exported = yes(r.is_exported);
  section('exported', 'Exported', exported ? 1 : 0, 'Not recorded as exported.', 'The DVLA records this vehicle as exported.', exported ? [rows([['Export date', r.exported_date]])] : []);

  const imported = yes(r.is_imported) || yes(r.is_non_eu_import);
  section('imported', 'Imported', imported ? 1 : 0, 'Not recorded as imported.', 'This vehicle was imported.', imported ? [rows([['Import date', r.imported_date], ['Non-EU import', yes(r.is_non_eu_import) ? 'Yes' : undefined]])] : [], true);

  const plates = list(r.cherished_data_items);
  section('plates', 'Plate changes', Math.max(int(r.cherished_data_qty) ?? 0, plates.length), 'No plate changes recorded.', `${plates.length || r.cherished_data_qty} plate change${plates.length === 1 ? '' : 's'} recorded.`,
    plates.map((p) => rows([['Date', p.cherished_plate_transfer_date], ['Previous plate', p.previous_vehicle_registration_mark], ['New plate', p.current_vehicle_registration_mark], ['Transfer type', p.transfer_type]])), true);

  const colours = list(r.colour_data_items);
  const colourQty = Math.max(int(r.colour_changes_qty) ?? 0, int(r.number_previous_colours) ?? 0);
  section('colour', 'Colour changes', colourQty, 'No colour changes recorded.', 'The registered colour has changed.',
    colours.map((c) => rows([['Previous colours', c.number_previous_colours], ['Last colour', tidyName(c.last_colour)], ['Date of change', c.date_of_last_colour_change]])), true);

  const keepers = list(r.keeper_data_items);
  const previousKeepers = int(keepers[0]?.number_previous_keepers);
  sections.push({ key: 'keepers', title: 'Keepers', status: 'info', summary: previousKeepers !== undefined ? `${previousKeepers} previous keeper${previousKeepers === 1 ? '' : 's'}.` : 'No keeper history returned.', rows: keepers.map((k) => rows([['Previous keepers', k.number_previous_keepers], ['Last keeper change', k.date_of_last_keeper_change]])) });

  const mileage = list(r.mileage_data_items);
  if (mileage.length) sections.push({ key: 'mileage', title: 'Mileage records', status: 'info', summary: `${mileage.length} mileage reading${mileage.length === 1 ? '' : 's'} on record.`, rows: mileage.map((m) => rows([['Date', m.date_of_mileage_observation], ['Mileage', m.mileage_observed], ['Source', m.source_of_mileage_observation]])) });

  const searches = list(r.previous_search_items);
  sections.push({ key: 'searches', title: 'Previous searches', status: 'info', summary: searches.length ? `Checked ${searches.length} time${searches.length === 1 ? '' : 's'} before.` : 'No previous searches recorded.', rows: searches.map((s) => rows([['Date', s.date_of_search], ['Time', s.time_of_search], ['Business type', tidyName(s.business_type_searching)]])) });

  const vinGiven = Boolean(input.vin);
  if (vinGiven && r.does_vehicle_identification_number_match === false) {
    sections.unshift({ key: 'vin', title: 'VIN check', status: 'warn', summary: 'The VIN on our record does not match the registration. Check the VIN on the frame.', rows: [rows([['VIN checked', input.vin], ['VIN on record', r.vehicle_identification_number]])] });
  }

  const vehicle = rows([
    ['Registration', r.vehicle_registration_mark ?? input.registration],
    ['Make', tidyName(r.dvla_manufacturer_desc)],
    ['Model', tidyName(r.dvla_model_desc)],
    ['Colour', tidyName(r.colour)],
    ['Fuel', tidyName(r.dvla_fuel_desc)],
    ['Engine', int(r.engine_capacity_cc) ? `${r.engine_capacity_cc} cc` : undefined],
    ['Year of manufacture', r.manufactured_year],
    ['First registered', r.first_registration_date],
    ['VIN', r.vehicle_identification_number],
    ['Last V5C issued', list(r.v5c_data_items)[0]?.date_v5c_issued],
  ]);

  return {
    registration: str(r.vehicle_registration_mark) ?? input.registration,
    vin: str(r.vehicle_identification_number) ?? input.vin ?? undefined,
    vehicle,
    sections,
    clear: !sections.some((s) => s.status === 'warn'),
    dataDate: ukDate(r.date_last_updated),
  };
}
