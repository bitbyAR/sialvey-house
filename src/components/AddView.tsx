'use client';

import type { Category, TxType } from '@/lib/types';
import { useLang } from './lang';
import { TransactionForm } from './TransactionForm';
import { PageHead } from './ui';

export function AddView({ type, categories }: { type: TxType; categories: Category[] }) {
  const { t } = useLang();
  return (
    <div className="narrow">
      <PageHead title={type === 'expense' ? t.addExpense : t.addIncome} />
      <section className="card"><TransactionForm type={type} categories={categories} /></section>
    </div>
  );
}
