import Link from 'next/link';
import { requireStaff } from '@/server/auth';
import { getPageEditor } from '@/server/services/page-content';
import { isPublicPageSlug, publicPages, type PublicPageSlug } from '@/lib/public-page-content';
import { ContentForm } from './ContentForm';

export const metadata = { title: 'Website · Page content' };

export default async function PageContentAdmin({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireStaff(['manager', 'admin']);
  const requested = (await searchParams).page ?? 'home';
  const slug = isPublicPageSlug(requested) ? requested : 'home';
  const editor = await getPageEditor(slug);
  return <>
    <h1>Page content</h1>
    <p>Choose a page to edit its headings, descriptions and calls to action. Use Services for the eight service and information pages; other Website tabs manage menus, business details, hero slides, reviews, FAQs, policies and articles.</p>
    <nav className="adm-tabs" aria-label="Page to edit">
      {(Object.keys(publicPages) as PublicPageSlug[]).map(key => <Link key={key} href={'/admin/website/content?page=' + key} aria-current={key === slug ? 'page' : undefined} className={key === slug ? 'on' : undefined}>{publicPages[key].label}</Link>)}
    </nav>
    <p><Link href={publicPages[slug].path} target="_blank" rel="noopener">View this page ↗</Link></p>
    <ContentForm key={slug} slug={slug} {...editor} />
  </>;
}
