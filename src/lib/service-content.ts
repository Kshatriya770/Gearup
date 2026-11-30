import { parsePageCopy, resolvePageCopy } from './page-copy';
import { serviceCopy } from './service-copy';

export const serviceDefaults = {
  finance: 'Explore monthly payment estimates and speak to our team about finance for a bike.',
  insurance: 'Ask GearUp about the bike details you need to arrange cover with your insurer.',
  'part-exchange': 'Request a valuation and tell us which bike you would like to part-exchange yours against.',
  'sell-your-bike': 'Tell us about your motorcycle and request a valuation from our buying team.',
  workshop: 'Request an MOT, service or repair. Our workshop will confirm the work, price and appointment with you.',
  delivery: 'Tell us which bike you want and where it needs to go. Our team will confirm delivery or collection arrangements.',
  warranty: 'Ask about the warranty terms, inspection record and history checks available for the bike you are considering.',
  about: 'Meet GearUp Motorcycles and find out how to contact our sales and workshop teams.',
} as const;

export type ServiceSlug = keyof typeof serviceDefaults;
export const isServiceSlug = (value: string): value is ServiceSlug => Object.hasOwn(serviceDefaults, value);
export const workshopRates = ['Motorcycle MOT', 'MOT collection and return', 'Pre-MOT check', 'Interim service', 'Full service', 'Tyre fitting', 'Chain and sprocket kit', 'Brake pads', 'Diagnostics and repairs'];
export type ServiceContent = { intro: string; body: string; rates: string[]; copy: Record<string, string> };

type FieldsInGroups<Groups> = { [Group in keyof Groups]: keyof Groups[Group] }[keyof Groups] & string;
type ServiceCopyKey<Slug extends ServiceSlug> = Slug extends ServiceSlug ? FieldsInGroups<(typeof serviceCopy)[Slug]> : never;

function validRate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{1,5}(?:\.\d{1,2})?$/.test(value) && Number(value) > 0;
}

/** Service records saved before the section editor contain only an intro, body and rates. */
export function resolveServiceContent<Slug extends ServiceSlug>(slug: Slug, saved: unknown) {
  const record = saved && typeof saved === 'object' ? saved as Partial<ServiceContent> : {};
  const rates = Array.isArray(record.rates) ? record.rates : [];
  return {
    intro: typeof record.intro === 'string' && record.intro.trim() ? record.intro : serviceDefaults[slug],
    body: typeof record.body === 'string' ? record.body : '',
    rates: slug === 'workshop' ? workshopRates.map((_, i) => validRate(rates[i]) ? Number(rates[i]).toFixed(2) : '') : [],
    copy: resolvePageCopy(serviceCopy[slug], record.copy) as Record<ServiceCopyKey<Slug>, string>,
  };
}

export function parseServiceForm(slug: ServiceSlug, form: FormData): ServiceContent | string {
  const intro = form.get('intro');
  const body = form.get('body');
  if (typeof intro !== 'string' || !intro.trim() || intro.trim().length > 450) return 'Enter an introduction of 1 to 450 characters.';
  if (typeof body !== 'string' || body.trim().length > 4000) return 'Use up to 4,000 characters for the service details.';
  const rates: string[] = [];
  if (slug === 'workshop') {
    for (const [i, label] of workshopRates.entries()) {
      const value = form.get('rate-' + i);
      if (typeof value !== 'string' || (value && !validRate(value))) return 'Enter a positive price in pounds for ' + label + ', or leave it blank.';
      rates.push(value ? Number(value).toFixed(2) : '');
    }
  }
  const copy = parsePageCopy(serviceCopy[slug], form);
  if (typeof copy === 'string') return copy;
  return { intro: intro.trim(), body: body.trim(), rates, copy };
}
