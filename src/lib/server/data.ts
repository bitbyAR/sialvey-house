import 'server-only';
import { monthOf, monthStart, retentionCutoff, todayISO } from '../format';
import type { BudgetEntry } from '../summary';
import type { Category, Tx, TxType } from '../types';
import { db } from './db';

const PAGE = 1000; // Supabase returns at most 1,000 rows per request.

interface TxRow {
  id: string; type: TxType; amount: number | string; description: string; txn_date: string;
  expense_category_id: string | null; income_category_id: string | null;
}

/** Transactions from `from` (inclusive) to `before` (exclusive), newest first. */
export async function getTransactions(range: { from?: string; before?: string } = {}): Promise<Tx[]> {
  const out: Tx[] = [];
  for (let start = 0; ; ) {
    let q = db().from('transactions')
      .select('id,type,amount,description,txn_date,expense_category_id,income_category_id')
      .order('txn_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id')
      .range(start, start + PAGE - 1);
    if (range.from) q = q.gte('txn_date', range.from);
    if (range.before) q = q.lt('txn_date', range.before);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    for (const r of data as TxRow[]) {
      out.push({
        id: r.id, type: r.type, amount: Number(r.amount), description: r.description, date: r.txn_date,
        categoryId: (r.type === 'expense' ? r.expense_category_id : r.income_category_id)!,
      });
    }
    if (data.length === 0) return out;
    start += data.length;
  }
}

export async function getCategories(): Promise<Category[]> {
  const load = async (type: TxType) => {
    const { data, error } = await db().from(`${type}_categories`)
      .select('id,name_en,name_ur').order('sort_order').order('created_at');
    if (error) throw new Error(error.message);
    return data.map((c) => ({ ...c, type }) as Category);
  };
  const [expense, income] = await Promise.all([load('expense'), load('income')]);
  return [...expense, ...income];
}

export async function getBudgetEntries(): Promise<BudgetEntry[]> {
  const out: BudgetEntry[] = [];
  for (let start = 0; ; ) {
    const { data, error } = await db().from('monthly_budgets')
      .select('category_id,month,amount').order('month').order('category_id')
      .range(start, start + PAGE - 1);
    if (error) throw new Error(error.message);
    for (const r of data) {
      out.push({ categoryId: r.category_id, month: monthOf(r.month), amount: Number(r.amount) });
    }
    if (data.length === 0) return out;
    start += data.length;
  }
}

export async function countOld(): Promise<number> {
  const { count, error } = await db().from('transactions')
    .select('id', { count: 'exact', head: true })
    .lt('txn_date', retentionCutoff(todayISO()));
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function setBudgetEntry(categoryId: string, month: string, amount: number) {
  const { error } = await db().from('monthly_budgets').upsert(
    { category_id: categoryId, month: monthStart(month), amount, updated_at: new Date().toISOString() },
    { onConflict: 'category_id,month' });
  if (error) throw new Error(error.message);
}
