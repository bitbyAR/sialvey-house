'use client';

import { useState, useTransition } from 'react';
import { deleteTransactionAction } from '@/app/actions';
import { formatDate, formatMonth, monthOf } from '@/lib/format';
import { categoryName, errorText } from '@/lib/i18n';
import { totals } from '@/lib/summary';
import type { Category, Tx } from '@/lib/types';
import { Money, useLang } from './lang';
import { TransactionForm } from './TransactionForm';
import { TxList } from './TxList';
import { ConfirmDialog, Modal, PageHead, useToast } from './ui';

export function HistoryView({ txs, categories, currentMonth }: {
  txs: Tx[]; categories: Category[]; currentMonth: string;
}) {
  const { t, lang } = useLang();
  const toast = useToast();
  const [month, setMonth] = useState(currentMonth);
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Tx>();
  const [deleting, setDeleting] = useState<Tx>();
  const [busy, start] = useTransition();
  const [showFilters, setShowFilters] = useState(false);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const months = [...new Set([currentMonth, ...txs.map((x) => monthOf(x.date))])].sort().reverse();
  const needle = query.trim().toLowerCase();
  const shown = txs.filter((x) => {
    const c = byId.get(x.categoryId);
    return (!month || monthOf(x.date) === month) && (!type || x.type === type)
      && (!category || x.categoryId === category)
      && (!needle || [x.description, c?.name_en, c?.name_ur, String(x.amount)]
        .some((v) => v?.toLowerCase().includes(needle)));
  });
  const groups = [...new Set(shown.map((x) => monthOf(x.date)))];

  const found = totals(shown);

  function remove() {
    start(async () => {
      try {
        const result = await deleteTransactionAction(deleting!.id);
        if (result.ok) toast(t.deleted);
        else toast(errorText(result.error, lang), 'error');
      } catch {
        toast(errorText('server', lang), 'error');
      }
      setDeleting(undefined);
    });
  }

  return (
    <>
      <PageHead title={t.history} hint={t.hHistory} />
      <div className="kpis">
        <div className="kpi"><span>{t.records}</span><strong><bdi>{shown.length}</bdi></strong></div>
        <div className="kpi income"><span>{t.income}</span><strong><Money value={found.income} /></strong></div>
        <div className="kpi expense"><span>{t.expense}</span><strong><Money value={found.expense} /></strong></div>
        <div className="kpi"><span>{t.net}</span><strong><Money value={found.balance} /></strong></div>
      </div>
      <button type="button" className="btn wide filter-toggle" aria-expanded={showFilters}
        onClick={() => setShowFilters(!showFilters)}>{t.filters} {showFilters ? '▴' : '▾'}</button>
      <section className={`card filters ${showFilters ? 'open' : ''}`}>
        <label className="field"><span>{t.month}</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">{t.allMonths}</option>
            {months.map((m) => <option key={m} value={m}>{formatMonth(m, lang)}</option>)}
          </select>
        </label>
        <label className="field"><span>{t.type}</span>
          <select value={type} onChange={(e) => { setType(e.target.value); setCategory(''); }}>
            <option value="">{t.all}</option>
            <option value="income">{t.income}</option>
            <option value="expense">{t.expense}</option>
          </select>
        </label>
        <label className="field"><span>{t.category}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t.all}</option>
            {categories.filter((c) => !type || c.type === type)
              .map((c) => <option key={c.id} value={c.id}>{categoryName(c, lang)}</option>)}
          </select>
        </label>
        <label className="field"><span>{t.search}</span>
          <input type="search" dir="auto" placeholder={t.searchHint} value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </label>
      </section>

      {shown.length === 0 && <p className="card empty">{txs.length ? t.noMatches : t.noRecords}</p>}

      {groups.map((m) => {
        const rows = shown.filter((x) => monthOf(x.date) === m);
        const sums = totals(rows);
        return (
          <section className="card" key={m}>
            <div className="card-head">
              <h2>{formatMonth(m, lang)}</h2>
              <div className="month-totals"><span>{t.records}: <bdi>{rows.length}</bdi></span><span>{t.net}: <Money value={sums.balance} /></span></div>
            </div>
            <TxList txs={rows} categories={categories} onEdit={setEditing} onDelete={setDeleting} />
          </section>
        );
      })}

      {editing && (
        <Modal title={t.editTx} onClose={() => setEditing(undefined)}>
          <TransactionForm type={editing.type} categories={categories} editing={editing}
            onSaved={() => setEditing(undefined)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title={t.confirmDeleteTitle} message={t.confirmDelete} confirmLabel={t.delete}
          busy={busy} onConfirm={remove} onClose={() => setDeleting(undefined)}>
          <p className="confirm-item">
            {formatDate(deleting.date, lang)} · <bdi>{categoryName(byId.get(deleting.categoryId), lang)}</bdi> · <Money value={deleting.amount} />
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
