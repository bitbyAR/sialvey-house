import { BudgetView } from '@/components/BudgetView';
import { requirePage } from '@/lib/server/auth';
import { loadMonth } from '@/lib/server/month';

export default async function BudgetPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requirePage();
  const data = await loadMonth((await searchParams).month);
  return <BudgetView month={data.current.month} rows={data.budgets} categories={data.categories} />;
}
