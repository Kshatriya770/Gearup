import { serviceDefaults, type ServiceSlug } from '@/lib/service-content';
import { requireStaff } from '@/server/auth';
import { getServiceContent } from '@/server/services/cms';
import { ServiceForm } from './ServiceForm';

export default async function ServicesPage() {
  await requireStaff(['manager', 'admin']);
  return await Promise.all((Object.keys(serviceDefaults) as ServiceSlug[]).map(async slug =>
    <ServiceForm key={slug} slug={slug} content={await getServiceContent(slug, true)} />
  ));
}
