import { HistoryView } from '@/components/HistoryView';
import { monthOf, todayISO } from '@/lib/format';
import { requirePage } from '@/lib/server/auth';
import { getCategories, getTransactions } from '@/lib/server/data';

export default async function HistoryPage() {
  await requirePage();
  const [txs, categories] = await Promise.all([getTransactions(), getCategories()]);
  return <HistoryView txs={txs} categories={categories} currentMonth={monthOf(todayISO())} />;
}
