'use client';

import Link from 'next/link';
import { useLang } from './lang';

export function Loading() {
  const { t } = useLang();
  return <p className="empty" role="status">{t.loading}</p>;
}

export function Failure({ retry }: { retry: () => void }) {
  const { t } = useLang();
  return (
    <div className="card empty" role="alert">
      <p>{t.somethingWrong}</p>
      <button type="button" className="btn" onClick={retry}>{t.retry}</button>
    </div>
  );
}

export function Missing() {
  const { t } = useLang();
  return <div className="card empty"><p>{t.notFound}</p><Link className="btn" href="/">{t.goHome}</Link></div>;
}
