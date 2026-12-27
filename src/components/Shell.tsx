'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { logoutAction } from '@/app/actions';
import { fill } from '@/lib/i18n';
import { formatDate } from '@/lib/format';
import { LanguageSwitch } from './LanguageSwitch';
import { useLang } from './lang';
import { Icon, type IconName } from './ui';

export function Shell({ oldCount, cutoff, children }: {
  oldCount: number; cutoff: string; children: React.ReactNode;
}) {
  const { t, lang } = useLang();
  const path = usePathname();
  const [more, setMore] = useState(false);
  const items: { href: string; label: string; icon: IconName }[] = [
    { href: '/', label: t.dashboard, icon: 'dashboard' },
    { href: '/expense', label: t.addExpense, icon: 'expense' },
    { href: '/income', label: t.addIncome, icon: 'income' },
    { href: '/history', label: t.history, icon: 'history' },
    { href: '/budget', label: t.budget, icon: 'budget' },
    { href: '/reports', label: t.reports, icon: 'reports' },
    { href: '/settings', label: t.settings, icon: 'settings' },
  ];
  const link = (item: (typeof items)[number], extra = '') => (
    <Link key={item.href} href={item.href} onClick={() => setMore(false)}
      className={`nav-link ${extra}`} aria-current={path === item.href ? 'page' : undefined}>
      <Icon name={item.icon} /><span>{item.label}</span>
    </Link>
  );

  return (
    <div className="shell">
      <aside className="sidebar no-print">
        <div className="brand"><strong>{t.appName}</strong><span>{t.tagline}</span></div>
        <nav>{items.map((i) => link(i))}</nav>
        <div className="sidebar-foot">
          <LanguageSwitch />
          <form action={logoutAction}><button className="btn ghost small">{t.logout}</button></form>
        </div>
      </aside>

      <header className="topbar no-print">
        <strong className="brand-name">{t.appName}</strong>
        <LanguageSwitch />
        <form action={logoutAction}><button className="btn ghost small">{t.logout}</button></form>
      </header>

      <main>
        {oldCount > 0 && (
          <div className="banner no-print" role="status">
            <span>{fill(t.oldBanner, { n: oldCount, date: formatDate(cutoff, lang) })}</span>
            <Link href="/settings#old" className="btn small">{t.review}</Link>
          </div>
        )}
        {children}
      </main>

      <nav className="tabbar no-print">
        {more && <div className="more-menu">{items.slice(4).map((i) => link(i))}</div>}
        {items.slice(0, 4).map((i) => link(i, 'tab'))}
        <button type="button" className="nav-link tab" aria-expanded={more} onClick={() => setMore(!more)}
          aria-current={items.slice(4).some((i) => i.href === path) ? 'page' : undefined}>
          <Icon name="more" /><span>{t.more}</span>
        </button>
      </nav>
    </div>
  );
}
