'use client';

import { categoryName } from '@/lib/i18n';
import type { Category } from '@/lib/types';
import { CatIcon } from './CatIcon';
import { Money, useLang } from './lang';
import { Bar } from './Summary';

export function Breakdown({ items, categories, limit }: {
  items: { categoryId: string; amount: number }[]; categories: Category[]; limit?: number;
}) {
  const { t, lang } = useLang();
  const byId = new Map(categories.map((c) => [c.id, c]));
  const total = items.reduce((s, i) => s + i.amount, 0);
  if (!items.length) return <p className="empty">{t.noRecords}</p>;
  return (
    <ul className="breakdown">
      {items.slice(0, limit).map((b) => (
        <li key={b.categoryId}>
          <CatIcon category={byId.get(b.categoryId)} />
          <span className="b-name"><bdi>{categoryName(byId.get(b.categoryId), lang)}</bdi> <small dir="ltr">{Math.round((b.amount / total) * 100)}%</small></span>
          <span className="b-amount"><Money value={b.amount} /></span>
          <Bar value={b.amount} max={items[0].amount} tone={byId.get(b.categoryId)?.type === 'income' ? 'income' : 'expense'} />
        </li>
      ))}
    </ul>
  );
}
