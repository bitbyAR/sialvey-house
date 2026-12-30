'use client';

import Link from 'next/link';
import { dayName, formatDate, sum } from '@/lib/format';
import { categoryName } from '@/lib/i18n';
import type { BudgetRow, Category, Tx } from '@/lib/types';
import { Breakdown } from './Breakdown';
import { CatIcon } from './CatIcon';
import { CountUp } from './CountUp';
import { Disclosure } from './Disclosure';
import { Money, useLang } from './lang';
import { Bar } from './Summary';
import { TrendChart, type MonthPoint } from './TrendChart';
import { TxList } from './TxList';
import { Icon, PageHead } from './ui';

type MonthTotals = { month: string; income: number; expense: number; balance: number };

export function DashboardView({ today, current, budgets, series, txs, breakdown, recent, categories }: {
  today: string; current: MonthTotals; budgets: BudgetRow[]; series: MonthPoint[];
  txs: Tx[]; breakdown: { categoryId: string; amount: number }[]; recent: Tx[]; categories: Category[];
}) {
  const { t, lang } = useLang();
  const byId = new Map(categories.map((c) => [c.id, c]));
  const set = budgets.filter((b) => b.budget > 0);
  const budget = sum(set.map((b) => b.budget));
  const spent = sum(set.map((b) => b.spent));
  const left = sum([budget, -spent]);
  const used = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const spentSoFar = sum(txs.filter((x) => x.type === 'expense' && x.date <= today).map((x) => x.amount));
  const daily = Math.round(spentSoFar / Number(today.slice(8)));
  const biggest = txs.filter((x) => x.type === 'expense').sort((a, b) => b.amount - a.amount)[0];

  const actions = [
    ['/expense', t.addExpense, 'expense', '#e8590c'], ['/income', t.addIncome, 'income', '#099268'],
    ['/history', t.history, 'history', '#4263eb'], ['/budget', t.budget, 'budget', '#ae3ec9'],
    ['/reports', t.reports, 'reports', '#e8a100'], ['/settings', t.settings, 'settings', '#495057'],
  ] as const;

  return (
    <>
      <PageHead title={t.dashboard}>
        <span className="today">{dayName(today, lang)}{lang === 'ur' ? '،' : ','} {formatDate(today, lang)}</span>
      </PageHead>

      <div className="bank-top">
        <section className={`bank-card ${current.balance < 0 ? 'negative' : ''}`}>
          <div className="stat balance"><span>{t.balance}</span><strong><CountUp value={current.balance} /></strong></div>
          <div className="bank-pair">
            <div className="stat income"><i aria-hidden="true">↓</i><span>{t.totalIncome}</span><strong><CountUp value={current.income} /></strong></div>
            <div className="stat expense"><i aria-hidden="true">↑</i><span>{t.totalExpenses}</span><strong><CountUp value={current.expense} /></strong></div>
          </div>
          {budget > 0 && (
            <Link className="bank-budget" href="/budget">
              <span>{t.budgetUsed}: <bdi dir="ltr">{used}%</bdi></span>
              <span>{left < 0 ? t.overBy : t.remaining}: <Money value={Math.abs(left)} /></span>
              <Bar value={spent} max={budget} tone={spent >= budget ? 'over' : 'ok'} />
            </Link>
          )}
        </section>

        <nav className="tiles" aria-label={t.dashboard}>
          {actions.map(([href, label, icon, color]) => (
            <Link key={href} href={href} style={{ '--tile': color } as React.CSSProperties}>
              <span><Icon name={icon} /></span>{label}
            </Link>
          ))}
        </nav>
      </div>

      <Disclosure label={t.recent} icon="history" color="#4263eb">
        <section className="card">
          {recent.length === 0 ? <p className="empty">{t.noRecords}</p>
            : <div className="compact"><TxList txs={recent} categories={categories} /></div>}
          <Link className="btn wide" href="/history">{t.viewAll}</Link>
        </section>
      </Disclosure>

      <Disclosure label={t.monthDetails} icon="reports" color="#e8a100">
      <div className="split wide-left">
        <section className="card">
          <h2>{t.sixMonths}</h2>
          <TrendChart series={series} />
        </section>
        <section className="card">
          <h2>{t.whereMoney}</h2>
          <Breakdown items={breakdown} categories={categories} limit={5} />
        </section>
      </div>

        <section className="card facts">
          <h2>{t.monthSoFar}</h2>
          <dl>
            <div><dt>{t.dailyAvg}</dt><dd><Money value={daily} /></dd></div>
            <div><dt>{t.biggest}</dt><dd>{biggest ? (
              <span className="big-item"><CatIcon category={byId.get(biggest.categoryId)} />
                <bdi>{categoryName(byId.get(biggest.categoryId), lang)}</bdi><Money value={biggest.amount} /></span>
            ) : '—'}</dd></div>
            <div><dt>{t.entries}</dt><dd><bdi>{txs.length}</bdi></dd></div>
          </dl>
          {set.filter((b) => b.spent >= b.budget).map((b) => (
            <p className="alert" key={b.categoryId}>⚠ <bdi>{categoryName(byId.get(b.categoryId), lang)}</bdi>: {t.warnReached}</p>
          ))}
        </section>
      </Disclosure>
    </>
  );
}
