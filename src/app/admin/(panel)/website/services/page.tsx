import Link from 'next/link';
import { isServiceSlug, serviceDefaults, workshopRates } from '@/lib/service-content';
import { serviceCopy } from '@/lib/service-copy';
import { requireStaff } from '@/server/auth';
import { getServiceEditor } from '@/server/services/cms';
import { ServiceForm } from './ServiceForm';

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  await requireStaff(['manager', 'admin']);
  const { service } = await searchParams;
  const slug = typeof service === 'string' && isServiceSlug(service) ? service : 'finance';
  const editor = await getServiceEditor(slug);
  return <>
    <nav aria-label="Service pages" className="adm-service-pages">
      {Object.keys(serviceDefaults).map(page => (
        <Link key={page} href={'/admin/website/services?service=' + page} aria-current={page === slug ? 'page' : undefined}>
          {page.replaceAll('-', ' ')}
        </Link>
      ))}
    </nav>
    <ServiceForm key={slug} slug={slug} {...editor} groups={serviceCopy[slug]} rateLabels={slug === 'workshop' ? workshopRates : []} />
  </>;
}
