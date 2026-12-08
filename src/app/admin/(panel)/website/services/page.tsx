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
  if (slug === 'insurance') return <section className="adm-card adm-sec">
    <h2>Insurance advertisement & information notice</h2>
    <p>Publishing the completed insurance notice enables the supplied Quotezone affiliate link in the website header, with its advertisement label and commission disclosure. Insurance applications take place on the external provider’s website.</p>
    <p><Link href="/admin/website/pages">Edit the insurance information notice (IDD) in Terms & privacy →</Link></p>
  </section>;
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
