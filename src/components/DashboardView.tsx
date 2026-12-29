'use client';

import Link from 'next/link';
import { formatMonth, sum } from '@/lib/format';
import type { BudgetRow, Category, Tx } from '@/lib/types';
import { Money, useLang } from './lang';
import { CountUp } from './CountUp';
import { Comparison } from './Summary';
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

  const used = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  return (
    <>
      <PageHead title={t.dashboard}><p className="month-pill">{formatMonth(current.month, lang)}</p></PageHead>

      <section className={`hero ${current.balance < 0 ? 'negative' : ''}`}>
        <div className="stat balance">
          <span>{t.balance}</span>
          <strong><CountUp value={current.balance} /></strong>
        </div>
        <div className="hero-pair">
          <div className="stat income"><span>▲ {t.totalIncome}</span><strong><CountUp value={current.income} /></strong></div>
          <div className="stat expense"><span>▼ {t.totalExpenses}</span><strong><CountUp value={current.expense} /></strong></div>
        </div>
        <div className="quick">
          <Link className="btn primary expense" href="/expense">− {t.addExpense}</Link>
          <Link className="btn primary income" href="/income">+ {t.addIncome}</Link>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>{t.monthlyBudget}</h2><Link href="/budget">{t.viewAll}</Link></div>
        {budget === 0 ? (
          <p className="muted">{t.noBudget}. <Link href="/budget">{t.setBudget}</Link></p>
        ) : (
          <div className="gauge-row">
            <div className={`gauge ${spent >= budget ? 'over' : ''}`} aria-hidden="true"
              style={{ '--used': Math.min(100, used) } as React.CSSProperties}>
              <bdi dir="ltr">{used}%</bdi>
            </div>
            <dl>
              <div><dt>{t.monthlyBudget}</dt><dd><Money value={budget} /></dd></div>
              <div><dt>{t.spent}</dt><dd><Money value={spent} /></dd></div>
              <div className={left < 0 ? 'warn-text' : ''}><dt>{left < 0 ? t.overBy : t.remaining}</dt><dd><Money value={Math.abs(left)} /></dd></div>
            </dl>
            {reached > 0 && <p className="warn-text">⚠ {t.warnReached}: <bdi>{reached}</bdi></p>}
          </div>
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
