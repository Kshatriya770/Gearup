import { NavigationForm } from '@/components/admin/NavigationForm';
import { requireStaff } from '@/server/auth';
import { getNavigation } from '@/server/services/navigation';
export const metadata = { title: 'Website · Navigation' };
export default async function NavigationPage() {
  await requireStaff(['manager', 'admin']);
  return <NavigationForm value={await getNavigation(true)} />;
}
