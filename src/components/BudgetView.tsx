'use client';

import { useState, useTransition } from 'react';
import { setBudgetAction } from '@/app/actions';
import { sum } from '@/lib/format';
import { categoryName, errorText } from '@/lib/i18n';
import type { BudgetRow, Category } from '@/lib/types';
import { CatIcon } from './CatIcon';
import { Money, useLang } from './lang';
import { MonthPicker } from './MonthPicker';
import { Bar } from './Summary';
import { PageHead, useToast } from './ui';

function Row({ row, category, month }: { row: BudgetRow; category: Category; month: string }) {
  const { t, lang } = useLang();
  const toast = useToast();
  const saved = row.budget ? String(row.budget) : '';
  const [value, setValue] = useState(saved);
  const [busy, start] = useTransition();
  const over = row.budget > 0 && row.spent >= row.budget;
  const left = sum([row.budget, -row.spent]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      try {
        const result = await setBudgetAction(category.id, month, value);
        if (result.ok) toast(t.saved);
        else toast(errorText(result.error, lang), 'error');
      } catch {
        toast(errorText('server', lang), 'error');
      }
    });
  }

  return (
    <li className={`budget-row ${over ? 'is-over' : ''}`} data-category={category.name_en}>
      <div className="budget-name">
        <strong><CatIcon category={category} /><bdi>{categoryName(category, lang)}</bdi></strong>
        <span>{t.spent}: <Money value={row.spent} /></span>
        {row.budget > 0 ? (
          <span className={left < 0 ? 'warn-text' : ''}>
            {left < 0 ? t.overBy : t.remaining}: <Money value={Math.abs(left)} />
          </span>
        ) : <span className="muted">{t.noBudget}</span>}
      </div>
      <form className="budget-form no-print" onSubmit={save}>
        <input inputMode="decimal" dir="ltr" placeholder="0" value={value}
          aria-label={`${t.monthlyBudget}: ${categoryName(category, lang)}`}
          onChange={(e) => setValue(e.target.value)} />
        <button className="btn small" disabled={busy || value === saved}>{busy ? t.saving : t.save}</button>
      </form>
      {row.budget > 0 && <Bar value={row.spent} max={row.budget} tone={over ? 'over' : 'ok'} />}
      {over && <p className="warn-text">⚠ {row.spent > row.budget ? t.warnOver : t.warnReached}</p>}
    </li>
  );
}

export function BudgetView({ month, rows, categories }: {
  month: string; rows: BudgetRow[]; categories: Category[];
}) {
  const { t } = useLang();
  const byId = new Map(categories.map((c) => [c.id, c]));
  const set = rows.filter((r) => r.budget > 0);
  const budget = sum(set.map((r) => r.budget));
  const spent = sum(set.map((r) => r.spent));
  const left = sum([budget, -spent]);
  return (
    <>
      <PageHead title={t.budget} hint={t.hBudget}><MonthPicker month={month} path="/budget" /></PageHead>
      <div className="kpis three">
        <div className="kpi"><span>{t.monthlyBudget}</span><strong><Money value={budget} /></strong></div>
        <div className="kpi expense"><span>{t.spent}</span><strong><Money value={spent} /></strong></div>
        <div className={`kpi ${left < 0 ? 'expense' : 'income'}`}><span>{left < 0 ? t.overBy : t.remaining}</span><strong><Money value={Math.abs(left)} /></strong></div>
      </div>
      <p className="note">{t.budgetHint}</p>
      <ul className="budget-grid">
        {rows.map((r) => (
          <Row key={`${month}-${r.categoryId}-${r.budget}`} row={r} category={byId.get(r.categoryId)!} month={month} />
        ))}
      </ul>
    </>
  );
}
