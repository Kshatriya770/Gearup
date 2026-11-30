/** Page sections in display order, with stable field keys and their original plain text. */
export type PageCopyGroups = Record<string, Record<string, string>>;

export function copyFieldLabel(key: string) {
  const label = key.replace(/^(?:Link|span|small|strong|button|div|em|th|td|dt|dd|h[1-6]|p|a|b)(?=[A-Z])/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([a-zA-Z])(\d+)/g, '$1 $2');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function copyFieldLimit(original: string) {
  if (original.includes('\n')) return 4000;
  return original.length > 80 ? 1000 : 250;
}

function validCopy(original: string, value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim() || value.length > copyFieldLimit(original)) return false;
  const lines = value.split('\n');
  return lines.length === original.split('\n').length && lines.every(line => line.trim());
}

export function resolvePageCopy(groups: PageCopyGroups, saved: unknown): Record<string, string> {
  const overrides = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved as Record<string, unknown> : {};
  const copy: Record<string, string> = {};
  for (const fields of Object.values(groups)) {
    for (const [key, original] of Object.entries(fields)) {
      const value = overrides[key];
      copy[key] = validCopy(original, value) ? value : original;
    }
  }
  return copy;
}

/** Store changes only. Fields unknown to the page cannot change its structure, links or form controls. */
export function parsePageCopy(groups: PageCopyGroups, form: FormData): Record<string, string> | string {
  const overrides: Record<string, string> = {};
  for (const [section, fields] of Object.entries(groups)) {
    for (const [key, original] of Object.entries(fields)) {
      const raw = form.get('copy-' + key);
      const value = typeof raw === 'string' ? raw.replace(/\r\n?/g, '\n').trim() : '';
      if (!validCopy(original, value)) {
        const lines = original.split('\n').length;
        return `${section} – ${copyFieldLabel(key)} requires ${lines === 1 ? 'one line' : lines + ' non-empty lines'} of text, up to ${copyFieldLimit(original)} characters.`;
      }
      if (value !== original) overrides[key] = value;
    }
  }
  return overrides;
}
