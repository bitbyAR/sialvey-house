'use client';

import { useState, useTransition } from 'react';
import { addCategoryAction, addTransactionAction, updateTransactionAction } from '@/app/actions';
import { dayName, sum, todayISO } from '@/lib/format';
import { categoryName, errorText, fill } from '@/lib/i18n';
import type { BudgetRow, Category, ErrorCode, Tx, TxType } from '@/lib/types';
import { CatIcon } from './CatIcon';
import { Money, useLang } from './lang';
import { useToast } from './ui';

// randomUUID is missing on plain http (for example a phone on home Wi-Fi).
function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function TransactionForm({ type, categories, editing, onSaved, budgets }: {
  type: TxType; categories: Category[]; editing?: Tx; onSaved?: (tx: { categoryId: string; date: string }) => void;
  budgets?: BudgetRow[];
}) {
  const { t, lang } = useLang();
  const toast = useToast();
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [added, setAdded] = useState<Category[]>([]);
  const [newName, setNewName] = useState<string>();
  const [clientId, setClientId] = useState('');
  const [error, setError] = useState<ErrorCode>();
  const [saving, startSaving] = useTransition();

  const options = [...categories, ...added.filter((a) => !categories.some((c) => c.id === a.id))]
    .filter((c) => c.type === type);
  const limit = budgets?.find((b) => b.categoryId === categoryId && b.budget > 0);
  const left = limit ? sum([limit.budget, -limit.spent]) : 0;
  // A changed form is a new record; an unchanged retry keeps its id.
  const change = <T,>(set: (v: T) => void) => (value: T) => { set(value); setClientId(''); setError(undefined); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const id = clientId || newId();
    setClientId(id);
    const input = { clientId: id, type, amount, categoryId, description, date };
    startSaving(async () => {
      try {
        const result = editing
          ? await updateTransactionAction(editing.id, input)
          : await addTransactionAction(input);
        if (!result.ok) return setError(result.error);
        toast(editing ? t.saved : type === 'expense' ? t.savedExpense : t.savedIncome);
        if (!editing) { setAmount(''); setDescription(''); setClientId(''); }
        onSaved?.({ categoryId, date });
      } catch {
        setError('server');
      }
    });
  }

  function addCategory() {
    startSaving(async () => {
      try {
        const result = await addCategoryAction(type, newName ?? '');
        if (!result.ok) return setError(result.error);
        setAdded((list) => [...list, result.data]);
        change(setCategoryId)(result.data.id);
        setNewName(undefined);
      } catch {
        setError('server');
      }
    });
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label className="field">
        <span>{t.amount}</span>
        <input className="amount-input" name="amount" inputMode="decimal" dir="ltr" autoComplete="off"
          placeholder="0" value={amount} onChange={(e) => change(setAmount)(e.target.value)} />
      </label>

      <div className="field">
        <fieldset className="chips" id={`category-${type}`}>
          <legend>{type === 'expense' ? t.category : t.source}</legend>
          {options.map((c) => (
            <label key={c.id} className="chip">
              <input type="radio" name={`category-${type}`} value={c.id} checked={categoryId === c.id}
                onChange={() => change(setCategoryId)(c.id)} />
              <CatIcon category={c} />
              <span>{categoryName(c, lang)}</span>
            </label>
          ))}
        </fieldset>
        {limit && (
          <p className={`budget-note ${left < 0 ? 'over' : ''}`}>
            {fill(left < 0 ? t.catBudgetOver : t.catBudgetLeft, { a: '§' }).split('§')[0]}
            <Money value={Math.abs(left)} />
            {fill(left < 0 ? t.catBudgetOver : t.catBudgetLeft, { a: '§' }).split('§')[1]}
          </p>
        )}
        {newName === undefined ? (
          <button type="button" className="link-button" onClick={() => setNewName('')}>+ {t.newCategory}</button>
        ) : (
          <div className="inline-add">
            <input aria-label={t.categoryName} placeholder={t.categoryName} maxLength={40} dir="auto" autoFocus
              value={newName} onChange={(e) => { setNewName(e.target.value); setError(undefined); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }} />
            <button type="button" className="btn small" onClick={addCategory} disabled={saving}>{t.add}</button>
            <button type="button" className="btn ghost small" onClick={() => setNewName(undefined)}>{t.cancel}</button>
          </div>
        )}
      </div>

      <label className="field">
        <span>{t.description} <small>({t.optional})</small></span>
        <input name="description" maxLength={200} dir="auto" value={description}
          onChange={(e) => change(setDescription)(e.target.value)} />
      </label>

      <div className="field-pair">
        <label className="field">
          <span>{t.date}</span>
          <input type="date" name="date" min="2000-01-01" max="2100-12-31" value={date}
            onChange={(e) => change(setDate)(e.target.value)} />
        </label>
        <div className="field">
          <span>{t.day}</span>
          <output className="day-output">{date ? dayName(date, lang) : '—'}</output>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{errorText(error, lang)}</p>}

      <button className={`btn primary wide ${type}`} disabled={saving}>
        {saving ? t.saving : editing ? t.saveChanges : type === 'expense' ? t.saveExpense : t.saveIncome}
      </button>
    </form>
  );
}
