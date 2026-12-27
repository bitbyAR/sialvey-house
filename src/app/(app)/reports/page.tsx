import { ReportsView } from '@/components/ReportsView';
import { requirePage } from '@/lib/server/auth';
import { loadMonth } from '@/lib/server/month';
import { byCategory } from '@/lib/summary';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requirePage();
  const data = await loadMonth((await searchParams).month);
  return <ReportsView {...data} breakdown={byCategory(data.txs, 'expense')} />;
}
