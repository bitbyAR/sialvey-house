'use client';

import { dayName, formatDate } from '@/lib/format';
import { categoryName } from '@/lib/i18n';
import { categoryIcon } from '@/lib/icons';
import type { Category, Tx } from '@/lib/types';
import { Money, useLang } from './lang';

/** A table on wide screens; the same rows turn into cards on phones (see CSS). */
export function TxList({ txs, categories, onEdit, onDelete, selected, onToggle }: {
  txs: Tx[]; categories: Category[];
  onEdit?: (tx: Tx) => void; onDelete?: (tx: Tx) => void;
  selected?: Set<string>; onToggle?: (id: string) => void;
}) {
  const { t, lang } = useLang();
  const byId = new Map(categories.map((c) => [c.id, c]));
  return (
    <table className="tx-table">
      <thead>
        <tr>
          {onToggle && <th />}
          <th>{t.date}</th><th>{t.day}</th><th>{t.type}</th><th>{t.category}</th><th>{t.description}</th>
          <th className="num">{t.amount}</th>
          {onEdit && <th className="no-print">{t.actions}</th>}
        </tr>
      </thead>
      <tbody>
        {txs.map((tx) => (
          <tr key={tx.id} className={tx.type}>
            {onToggle && (
              <td className="c-check">
                <input type="checkbox" checked={selected!.has(tx.id)} onChange={() => onToggle(tx.id)}
                  aria-label={`${formatDate(tx.date, lang)} ${categoryName(byId.get(tx.categoryId), lang)} ${tx.amount}`} />
              </td>
            )}
            <td className="c-date">{formatDate(tx.date, lang)}</td>
            <td className="c-day">{dayName(tx.date, lang)}</td>
            <td className="c-type"><span className={`tag ${tx.type}`}>{tx.type === 'income' ? t.income : t.expense}</span></td>
            <td className="c-category"><span className="cat-icon" aria-hidden="true">{categoryIcon(byId.get(tx.categoryId))}</span><bdi>{categoryName(byId.get(tx.categoryId), lang)}</bdi></td>
            <td className="c-description"><bdi>{tx.description}</bdi></td>
            <td className={`c-amount num ${tx.type}`}><Money value={tx.amount} sign={tx.type === 'income' ? '+' : '−'} /></td>
            {onEdit && (
              <td className="c-actions no-print">
                <button type="button" className="btn ghost small" onClick={() => onEdit(tx)}>{t.edit}</button>
                <button type="button" className="btn ghost small danger-text" onClick={() => onDelete!(tx)}>{t.delete}</button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
