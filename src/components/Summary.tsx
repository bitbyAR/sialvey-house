'use client';

import { Money, useLang } from './lang';

export function Totals({ income, expense, balance }: { income: number; expense: number; balance: number }) {
  const { t } = useLang();
  return (
    <div className="stats">
      <div className="card stat income"><span>{t.totalIncome}</span><strong><Money value={income} /></strong></div>
      <div className="card stat expense"><span>{t.totalExpenses}</span><strong><Money value={expense} /></strong></div>
      <div className={`card stat balance ${balance < 0 ? 'negative' : ''}`}>
        <span>{t.balance}</span><strong><Money value={balance} /></strong>
      </div>
    </div>
  );
}

export function Bar({ value, max, tone }: { value: number; max: number; tone: 'income' | 'expense' | 'ok' | 'over' }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return <div className="bar" aria-hidden="true"><div className={tone} style={{ width: `${percent}%` }} /></div>;
}

export function Comparison({ months }: { months: { label: string; income: number; expense: number }[] }) {
  const { t } = useLang();
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  return (
    <div className="comparison">
      {months.map((m) => (
        <div key={m.label}>
          <h3>{m.label}</h3>
          {(['income', 'expense'] as const).map((kind) => (
            <div className="compare-row" key={kind}>
              <span>{t[kind]}</span><Bar value={m[kind]} max={max} tone={kind} /><Money value={m[kind]} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
