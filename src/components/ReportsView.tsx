'use client';

import { formatDate, formatMonth, sum, todayISO } from '@/lib/format';
import { categoryName, fill } from '@/lib/i18n';
import { categoryIcon } from '@/lib/icons';
import type { BudgetRow, Category, Tx } from '@/lib/types';
import { Money, useLang } from './lang';
import { MonthPicker } from './MonthPicker';
import { Bar, Comparison, Totals } from './Summary';
import { TxList } from './TxList';
import { PageHead } from './ui';

type MonthTotals = { month: string; income: number; expense: number; balance: number };

export function ReportsView({ current, previous, breakdown, budgets, txs, categories }: {
  current: MonthTotals; previous: MonthTotals; breakdown: { categoryId: string; amount: number }[];
  budgets: BudgetRow[]; txs: Tx[]; categories: Category[];
}) {
  const { t, lang } = useLang();
  const byId = new Map(categories.map((c) => [c.id, c]));
  const name = (id: string) => categoryName(byId.get(id), lang);
  const budgeted = budgets.filter((b) => b.budget > 0);

  return (
    <>
      <PageHead title={t.reports}><MonthPicker month={current.month} path="/reports" /></PageHead>
      <div className="print-only">
        <h2>{t.appName} — {t.report}: {formatMonth(current.month, lang)}</h2>
        <p>{fill(t.preparedOn, { date: formatDate(todayISO(), lang) })}</p>
      </div>
      <div className="button-row no-print">
        <button type="button" className="btn" onClick={() => window.print()}>{t.exportPdf}</button>
        <a className="btn" href={`/api/export?kind=month&month=${current.month}`} download>{t.exportCsv}</a>
      </div>
      <p className="muted no-print">{t.pdfHint}</p>

      <Totals {...current} />

      <section className="card">
        <h2>{t.comparison}</h2>
        <Comparison months={[current, previous].map((m) => ({ ...m, label: formatMonth(m.month, lang) }))} />
        <div className="table-scroll"><table className="simple">
          <thead><tr><th /><th className="num">{t.thisMonth}</th><th className="num">{t.lastMonth}</th><th className="num">{t.change}</th></tr></thead>
          <tbody>
            {(['income', 'expense', 'balance'] as const).map((k) => {
              const diff = sum([current[k], -previous[k]]);
              return (
                <tr key={k}>
                  <th>{t[k]}</th>
                  <td className="num"><Money value={current[k]} /></td>
                  <td className="num"><Money value={previous[k]} /></td>
                  <td className="num"><Money value={diff} sign={diff > 0 ? '+' : undefined} /></td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
      </section>

      <section className="card">
        <h2>{t.breakdown}</h2>
        {breakdown.length === 0 ? <p className="empty">{t.noRecords}</p> : (
          <div className="breakdown">
            {breakdown.map((b) => (
              <div className="compare-row" key={b.categoryId}>
                <span><span className="cat-icon" aria-hidden="true">{categoryIcon(byId.get(b.categoryId))}</span><bdi>{name(b.categoryId)}</bdi> <small dir="ltr">{Math.round((b.amount / current.expense) * 100)}%</small></span>
                <Bar value={b.amount} max={breakdown[0].amount} tone="expense" />
                <Money value={b.amount} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>{t.budgetVsActual}</h2>
        {budgeted.length === 0 ? <p className="empty">{t.noBudget}</p> : (
          <div className="table-scroll"><table className="simple">
            <thead><tr><th>{t.category}</th><th className="num">{t.monthlyBudget}</th><th className="num">{t.spent}</th><th className="num">{t.remaining}</th></tr></thead>
            <tbody>
              {budgeted.map((b) => {
                const left = sum([b.budget, -b.spent]);
                return (
                  <tr key={b.categoryId}>
                    <th><bdi>{name(b.categoryId)}</bdi></th>
                    <td className="num"><Money value={b.budget} /></td>
                    <td className="num"><Money value={b.spent} /></td>
                    <td className={`num ${left <= 0 ? 'warn-text' : ''}`}>{left <= 0 && '⚠ '}<Money value={left} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table></div>
        )}
      </section>

      {txs.length > 0 && (
        <section className="card long print-only">
          <h2>{t.history}</h2>
          <TxList txs={txs} categories={categories} />
        </section>
      )}
    </>
  );
}
