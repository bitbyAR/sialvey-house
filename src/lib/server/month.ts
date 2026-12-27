import 'server-only';
import { addMonths, isValidMonth, monthOf, monthStart, todayISO } from '../format';
import { budgetRows, effectiveBudgets, inMonth, previousMonth, totals } from '../summary';
import { getBudgetEntries, getCategories, getTransactions } from './data';

/** Everything the dashboard, budget and report pages need for one month. */
export async function loadMonth(requested?: string) {
  const month = requested && isValidMonth(requested) ? requested : monthOf(todayISO());
  const before = previousMonth(month);
  const [categories, txs, entries] = await Promise.all([
    getCategories(),
    getTransactions({ from: monthStart(before), before: monthStart(addMonths(month, 1)) }),
    getBudgetEntries(),
  ]);
  const monthTxs = inMonth(txs, month);
  return {
    categories,
    txs: monthTxs,
    current: { month, ...totals(monthTxs) },
    previous: { month: before, ...totals(inMonth(txs, before)) },
    budgets: budgetRows(
      categories.filter((c) => c.type === 'expense').map((c) => c.id),
      effectiveBudgets(entries, month),
      monthTxs),
  };
}
