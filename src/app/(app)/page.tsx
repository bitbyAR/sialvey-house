import { DashboardView } from '@/components/DashboardView';
import { todayISO } from '@/lib/format';
import { requirePage } from '@/lib/server/auth';
import { getTransactions } from '@/lib/server/data';
import { loadMonth } from '@/lib/server/month';
import { byCategory } from '@/lib/summary';

export default async function DashboardPage() {
  await requirePage();
  const [data, all] = await Promise.all([loadMonth(), getTransactions()]);
  return <DashboardView today={todayISO()} current={data.current} budgets={data.budgets}
    series={data.series} txs={data.txs} breakdown={byCategory(data.txs, 'expense')}
    recent={all.slice(0, 6)} categories={data.categories} />;
}
