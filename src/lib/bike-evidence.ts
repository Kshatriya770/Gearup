type RecordedDate = Date | string | null;

export function checkDate(date: RecordedDate, reference: string | null) {
  if (!date || !reference?.trim()) return null;
  const checked = new Date(date);
  if (!Number.isFinite(checked.getTime()) || checked.getTime() > Date.now()) return null;
  return checked.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// Listing copy may contain seller statements about checks without supporting records.
// Publish verified checks separately and leave the staff's original text intact.
export function publicListingCopy(value: string | null) {
  return (value ?? '').split(/(?<=[.!?])\s+|\n+/)
    .filter(sentence => !/\b(?:hpi|120[- ]point|fully serviced|full service history|fresh (?:\d+ months? (?:of )?)?mot|\d+ (?:months?|years?) (?:of )?mot|mot certificate)\b/i.test(sentence))
    .join(' ');
}

export function publicHistory<T extends { title: string; note: string | null }>(rows: T[]) {
  return rows.filter(({ title, note }) => {
    if (/\bhpi\b|\b120[- ]point\b/i.test(title + ' ' + (note ?? ''))) return false;
    if (title === 'Fully serviced' && note === 'By GearUp before sale') return false;
    return !(['Fresh 12 months MOT', '3 years MOT'].includes(title) && note === 'With certificate');
  });
}
