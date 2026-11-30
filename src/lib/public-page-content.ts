import { homeCopy } from './public-page-copy/home';
import { contactCopy } from './public-page-copy/contact';
import { faqCopy } from './public-page-copy/faq';
import { blogCopy } from './public-page-copy/blog';
import { accessoriesCopy } from './public-page-copy/accessories';
import { legalCopy } from './public-page-copy/legal';
import { stockCopy } from './public-page-copy/stock';
import type { PageCopyGroups } from './page-copy';

export const publicPages = {
  home: { label: 'Home', path: '/', groups: homeCopy },
  stock: { label: 'Motorbikes', path: '/used-bikes', groups: stockCopy },
  contact: { label: 'Contact', path: '/contact', groups: contactCopy },
  faq: { label: 'FAQ hub', path: '/faq', groups: faqCopy },
  blog: { label: 'Blog landing', path: '/blog', groups: blogCopy },
  accessories: { label: 'Accessories', path: '/accessories', groups: accessoriesCopy },
  legal: { label: 'Legal hub', path: '/legal', groups: legalCopy },
} satisfies Record<string, { label: string; path: string; groups: PageCopyGroups }>;

export type PublicPageSlug = keyof typeof publicPages;
export const isPublicPageSlug = (value: string): value is PublicPageSlug => Object.hasOwn(publicPages, value);
