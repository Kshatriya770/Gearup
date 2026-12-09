export type ValuationQuery = { registration?: string | string[]; mileage?: string | string[]; condition?: string | string[] };

/** Bound URL-supplied values before showing them in either valuation form. */
export function valuationPrefill(query: ValuationQuery) {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';
  const registration = first(query.registration).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 8);
  const miles = first(query.mileage).replace(/[,\s]/g, '');
  const mileage = /^\d{1,6}$/.test(miles) && Number(miles) <= 500_000 ? String(Number(miles)) : '';
  const rawCondition = first(query.condition);
  const condition = ['Excellent', 'Good', 'Fair', 'Needs work'].includes(rawCondition) ? rawCondition : '';
  return { registration, mileage, condition };
}

export function valuationHref(path: '/part-exchange' | '/sell-your-bike', registration: string, mileage: string, condition = '') {
  const values = valuationPrefill({ registration, mileage, condition });
  const query = new URLSearchParams();
  if (values.registration) query.set('registration', values.registration);
  if (values.mileage) query.set('mileage', values.mileage);
  if (values.condition) query.set('condition', values.condition);
  if (path === '/part-exchange') return `/part-exchange/valuation${query.size ? `?${query}` : ''}`;
  return `${path}${query.size ? `?${query}` : ''}#value`;
}
