'use client';

import Link from 'next/link';
import { byCategory, totals } from '@/lib/summary';
import type { BudgetRow, Category, Tx, TxType } from '@/lib/types';
import { Breakdown } from './Breakdown';
import { Disclosure } from './Disclosure';
import { Money, useLang } from './lang';
import { TransactionForm } from './TransactionForm';
import { TxList } from './TxList';
import { PageHead } from './ui';

export function AddView({ type, categories, monthTxs, budgets, latest }: {
  type: TxType; categories: Category[]; monthTxs: Tx[]; budgets: BudgetRow[]; latest: Tx[];
}) {
  const { t } = useLang();
  return (
    <>
      <PageHead title={type === 'expense' ? t.addExpense : t.addIncome} hint={type === 'expense' ? t.hExpense : t.hIncome} />
      <div className="entry">
        <section className="card">
          <TransactionForm type={type} categories={categories} budgets={type === 'expense' ? budgets : undefined} />
        </section>
        <div className="entry-side">
          <section className={`card month-card ${type}`}>
            <span>{t.monthSoFar}: {type === 'expense' ? t.expense : t.income}</span>
            <strong><Money value={totals(monthTxs)[type]} /></strong>
          </section>
          <Disclosure label={t.latest} icon="history" color="#4263eb">
            <section className="card">
              {latest.length === 0 ? <p className="empty">{t.noRecords}</p>
                : <div className="compact"><TxList txs={latest} categories={categories} /></div>}
              <Link className="btn wide" href="/history">{t.viewAll}</Link>
            </section>
          </Disclosure>
          <Disclosure label={t.category} icon="reports" color="#e8a100">
            <section className="card">
              <Breakdown items={byCategory(monthTxs, type)} categories={categories} limit={4} />
            </section>
          </Disclosure>
        </div>
      </div>
    </>
  );
}
