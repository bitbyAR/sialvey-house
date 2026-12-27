import { AddView } from '@/components/AddView';
import { requirePage } from '@/lib/server/auth';
import { getCategories } from '@/lib/server/data';

export default async function Page() {
  await requirePage();
  return <AddView type="expense" categories={await getCategories()} />;
}
