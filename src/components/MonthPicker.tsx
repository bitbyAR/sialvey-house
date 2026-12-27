'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addMonths, formatMonth, isValidMonth } from '@/lib/format';
import { useLang } from './lang';

export function MonthPicker({ month, path }: { month: string; path: string }) {
  const { t, lang } = useLang();
  const router = useRouter();
  return (
    <div className="month-picker no-print">
      <Link className="btn ghost small" href={`${path}?month=${addMonths(month, -1)}`} aria-label={t.previousMonth}>
        {lang === 'ur' ? '→' : '←'}
      </Link>
      <strong>{formatMonth(month, lang)}</strong>
      <Link className="btn ghost small" href={`${path}?month=${addMonths(month, 1)}`} aria-label={t.nextMonth}>
        {lang === 'ur' ? '←' : '→'}
      </Link>
      <input type="month" aria-label={t.month} value={month} min="2000-01" max="2100-12"
        onChange={(e) => isValidMonth(e.target.value) && router.push(`${path}?month=${e.target.value}`)} />
    </div>
  );
}
