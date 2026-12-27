import { addMonths, monthOf, sum } from './format.ts';
import type { BudgetRow, Tx, TxType } from './types.ts';

export function inMonth(txs: Tx[], month: string): Tx[] {
  return txs.filter((t) => monthOf(t.date) === month);
}

export function total(txs: Tx[], type: TxType): number {
  return sum(txs.filter((t) => t.type === type).map((t) => t.amount));
}

export function totals(txs: Tx[]) {
  const income = total(txs, 'income');
  const expense = total(txs, 'expense');
  return { income, expense, balance: sum([income, -expense]) };
}

export function byCategory(txs: Tx[], type: TxType): { categoryId: string; amount: number }[] {
  const groups = new Map<string, number[]>();
  for (const t of txs) {
    if (t.type !== type) continue;
    groups.set(t.categoryId, [...(groups.get(t.categoryId) ?? []), t.amount]);
  }
  return [...groups]
    .map(([categoryId, amounts]) => ({ categoryId, amount: sum(amounts) }))
    .sort((a, b) => b.amount - a.amount);
}

export interface BudgetEntry { categoryId: string; month: string; amount: number }

/** The latest entry at or before the month wins, for each category. */
export function effectiveBudgets(entries: BudgetEntry[], month: string): Map<string, number> {
  const latest = new Map<string, BudgetEntry>();
  for (const e of entries) {
    if (e.month > month) continue;
    const current = latest.get(e.categoryId);
    if (!current || e.month > current.month) latest.set(e.categoryId, e);
  }
  return new Map([...latest].map(([id, e]) => [id, e.amount]));
}

export function budgetRows(categoryIds: string[], budgets: Map<string, number>, monthTxs: Tx[]): BudgetRow[] {
  const spent = new Map(byCategory(monthTxs, 'expense').map((c) => [c.categoryId, c.amount]));
  return categoryIds.map((categoryId) => ({
    categoryId,
    budget: budgets.get(categoryId) ?? 0,
    spent: spent.get(categoryId) ?? 0,
  }));
}

export const previousMonth = (month: string) => addMonths(month, -1);
