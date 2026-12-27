import { NextResponse, type NextRequest } from 'next/server';
import { toCSV } from '@/lib/csv';
import { addMonths, dayName, isValidMonth, monthStart, retentionCutoff, todayISO } from '@/lib/format';
import { categoryName, strings } from '@/lib/i18n';
import { isLoggedIn } from '@/lib/server/auth';
import { getBudgetEntries, getCategories, getTransactions } from '@/lib/server/data';
import { getLang } from '@/lib/server/lang';
import { totals } from '@/lib/summary';

function download(body: string, type: string, name: string) {
  return new NextResponse(body, {
    headers: {
      'Content-Type': `${type}; charset=utf-8`,
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(request: NextRequest) {
  if (!(await isLoggedIn())) return new NextResponse('Unauthorized', { status: 401 });
  const kind = request.nextUrl.searchParams.get('kind');
  const month = request.nextUrl.searchParams.get('month') ?? '';
  const today = todayISO();

  if (kind === 'backup') {
    const [categories, transactions, budgets] = await Promise.all(
      [getCategories(), getTransactions(), getBudgetEntries()]);
    return download(JSON.stringify({ app: 'Sialvey House', exportedOn: today, categories, transactions, budgets }, null, 2),
      'application/json', `sialvey-backup-${today}.json`);
  }

  let range: { from?: string; before?: string };
  if (kind === 'all') range = {};
  else if (kind === 'old') range = { before: retentionCutoff(today) };
  else if (kind === 'month' && isValidMonth(month)) {
    range = { from: monthStart(month), before: monthStart(addMonths(month, 1)) };
  } else return new NextResponse('Bad request', { status: 400 });

  const [lang, categories, txs] = await Promise.all([getLang(), getCategories(), getTransactions(range)]);
  const t = strings[lang];
  const byId = new Map(categories.map((c) => [c.id, c]));
  const rows: (string | number)[][] = [[t.date, t.day, t.type, t.category, t.description, t.amount]];
  for (const x of txs) {
    rows.push([x.date, dayName(x.date, lang), x.type === 'income' ? t.income : t.expense,
      categoryName(byId.get(x.categoryId), lang), x.description, x.amount]);
  }
  const sums = totals(txs);
  rows.push([], [t.totalIncome, sums.income], [t.totalExpenses, sums.expense], [t.balance, sums.balance]);
  return download(toCSV(rows), 'text/csv', `sialvey-${kind === 'month' ? month : `${kind}-${today}`}.csv`);
}
