import { AddView } from '@/components/AddView';
import { requirePage } from '@/lib/server/auth';
import { getTransactions } from '@/lib/server/data';
import { loadMonth } from '@/lib/server/month';

export default async function Page() {
  await requirePage();
  const [data, all] = await Promise.all([loadMonth(), getTransactions()]);
  return <AddView type="income" categories={data.categories} monthTxs={data.txs} budgets={data.budgets}
    latest={all.filter((x) => x.type === 'income').slice(0, 5)} />;
}
