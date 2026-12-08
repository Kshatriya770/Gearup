/** Show submitted preferences as requests; never infer a confirmed appointment. */
export function viewingPreferences(data: unknown): { label: string; value: string }[] {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
  return Object.entries(data).filter(([key, value]) => /date|time|day|view|visit/i.test(key) && typeof value === 'string' && value.trim()).map(([key, value]) => ({
    label: key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' '), value: String(value),
  }));
}
