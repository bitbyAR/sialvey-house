import { DashboardView } from '@/components/DashboardView';
import { requirePage } from '@/lib/server/auth';
import { getTransactions } from '@/lib/server/data';
import { loadMonth } from '@/lib/server/month';

export default async function DashboardPage() {
  await requirePage();
  const [data, all] = await Promise.all([loadMonth(), getTransactions()]);
  return <DashboardView current={data.current} previous={data.previous} budgets={data.budgets}
    recent={all.slice(0, 5)} categories={data.categories} />;
}
