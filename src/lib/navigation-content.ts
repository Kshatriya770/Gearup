import { mainNav, mobileNav, footerNav, type NavItem } from './navigation';

export const navigationGroups = [
  { key: 'main', title: 'Main menu', items: mainNav },
  { key: 'mobile', title: 'Mobile menu', items: mobileNav },
  ...footerNav.map((group, i) => ({ key: `footer${i}`, title: `Footer: ${group.title}`, items: group.links })),
];
export type EditableNavItem = NavItem & { visible: boolean; order: number };
export type NavigationContent = Record<string, EditableNavItem[]>;

/** Destinations/icons are fixed known routes; only text, order and visibility are editable. */
export function normaliseNavigation(input: unknown): NavigationContent {
  const saved = typeof input === 'object' && input !== null ? input as Record<string, unknown> : {};
  return Object.fromEntries(navigationGroups.map(group => {
    const entries = Array.isArray(saved[group.key]) ? saved[group.key] as Record<string, unknown>[] : [];
    return [group.key, group.items.map((item, index) => {
      const entry = entries.find(x => x && x.href === item.href);
      const label = typeof entry?.label === 'string' && entry.label.trim() ? entry.label.trim().slice(0, 28) : item.label;
      const order = typeof entry?.order === 'number' && Number.isSafeInteger(entry.order) && entry.order >= 0 && entry.order <= 100 ? entry.order : index;
      return { ...item, label, order, visible: entry?.visible !== false };
    }).sort((a, b) => a.order - b.order)];
  }));
}
