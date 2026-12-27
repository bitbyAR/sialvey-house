'use client';

import Link from 'next/link';
import { formatMonth, sum } from '@/lib/format';
import type { BudgetRow, Category, Tx } from '@/lib/types';
import { Money, useLang } from './lang';
import { Bar, Comparison, Totals } from './Summary';
import { TxList } from './TxList';
import { PageHead } from './ui';

type MonthTotals = { month: string; income: number; expense: number; balance: number };

export function DashboardView({ current, previous, budgets, recent, categories }: {
  current: MonthTotals; previous: MonthTotals; budgets: BudgetRow[]; recent: Tx[]; categories: Category[];
}) {
  const { t, lang } = useLang();
  const set = budgets.filter((b) => b.budget > 0);
  const budget = sum(set.map((b) => b.budget));
  const spent = sum(set.map((b) => b.spent));
  const left = sum([budget, -spent]);
  const reached = set.filter((b) => b.spent >= b.budget).length;

  return (
    <>
      <PageHead title={t.dashboard}><p className="muted">{formatMonth(current.month, lang)}</p></PageHead>
      <div className="quick">
        <Link className="btn primary expense" href="/expense">− {t.addExpense}</Link>
        <Link className="btn primary income" href="/income">+ {t.addIncome}</Link>
      </div>
      <Totals {...current} />

      <section className="card">
        <div className="card-head"><h2>{t.monthlyBudget}</h2><Link href="/budget">{t.viewAll}</Link></div>
        {budget === 0 ? (
          <p className="muted">{t.noBudget}. <Link href="/budget">{t.setBudget}</Link></p>
        ) : (
          <>
            <div className="budget-line">
              <strong className="big"><Money value={budget} /></strong>
              <span>{t.spent}: <Money value={spent} /></span>
              <span className={left < 0 ? 'warn-text' : ''}>
                {left < 0 ? t.overBy : t.remaining}: <Money value={Math.abs(left)} />
              </span>
            </div>
            <Bar value={spent} max={budget} tone={spent >= budget ? 'over' : 'ok'} />
            {reached > 0 && <p className="warn-text">⚠ {t.warnReached}: <bdi>{reached}</bdi></p>}
          </>
        )}
      </section>

      <div className="two-col">
        <section className="card">
          <h2>{t.comparison}</h2>
          <Comparison months={[current, previous].map((m) => ({ ...m, label: formatMonth(m.month, lang) }))} />
        </section>
        <section className="card">
          <div className="card-head"><h2>{t.recent}</h2><Link href="/history">{t.viewAll}</Link></div>
          {recent.length === 0 ? <p className="empty">{t.noRecords}</p> : (
            <div className="compact"><TxList txs={recent} categories={categories} /></div>
          )}
        </section>
      </div>
    </>
  );
}
