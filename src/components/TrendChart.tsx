'use client';

import { useState } from 'react';
import { formatMonth, monthStart } from '@/lib/format';
import { Money, useLang } from './lang';

export type MonthPoint = { month: string; income: number; expense: number };

const compact = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

/** Rounds the axis top up to a friendly number. */
function niceMax(value: number) {
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 4, 5, 10].map((m) => m * step).find((m) => m >= value)!;
}

export function TrendChart({ series }: { series: MonthPoint[] }) {
  const { t, lang } = useLang();
  const [active, setActive] = useState(series.length - 1);
  const top = niceMax(Math.max(1000, ...series.flatMap((m) => [m.income, m.expense])));
  const short = (month: string) => new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK-u-nu-latn-ca-gregory' : 'en-GB',
    { month: 'short', timeZone: 'UTC' }).format(new Date(`${monthStart(month)}T00:00:00Z`));
  const point = series[Math.min(active, series.length - 1)];
  return (
    <div className="trend">
      <div className="legend">
        <span><i className="income" />{t.income}</span><span><i className="expense" />{t.expense}</span>
      </div>
      <div className="readout" aria-live="polite">
        <strong>{formatMonth(point.month, lang)}</strong>
        <span>{t.income}: <b><Money value={point.income} /></b></span>
        <span>{t.expense}: <b><Money value={point.expense} /></b></span>
      </div>
      <div className="plot" dir="ltr">
        <div className="axis" aria-hidden="true">{[top, top / 2, 0].map((v) => <span key={v}>{compact(v)}</span>)}</div>
        <div className="columns">
          {series.map((m, i) => (
            <button type="button" key={m.month} className="column" aria-pressed={i === active}
              aria-label={`${formatMonth(m.month, lang)}: ${t.income} ${m.income}, ${t.expense} ${m.expense}`}
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
              <span className="pair">
                {(['income', 'expense'] as const).map((k) => (
                  <i key={k} className={k} style={{ height: `${(m[k] / top) * 100}%` }} />
                ))}
              </span>
              <small lang={lang}>{short(m.month)}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
