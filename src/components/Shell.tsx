'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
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
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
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
        <nav>
          {([[t.gOverview, ['/', '/reports']], [t.gEntries, ['/expense', '/income', '/history']], [t.gManage, ['/budget', '/settings']]] as const)
            .map(([group, hrefs]) => (
              <div className="nav-group" key={group}>
                <h2>{group}</h2>
                {hrefs.map((h) => link(items.find((i) => i.href === h)!))}
              </div>
            ))}
        </nav>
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
        {offline && <div className="banner offline no-print" role="alert">⚠ {t.offline}</div>}
        {oldCount > 0 && (
          <div className="banner no-print" role="status">
            <span>{fill(t.oldBanner, { n: oldCount, date: formatDate(cutoff, lang) })}</span>
            <Link href="/settings#old" className="btn small">{t.review}</Link>
          </div>
        )}
        {children}
      </main>

      <nav className="tabbar no-print">
        {more && <div className="more-menu">{[4, 5, 6].map((i) => link(items[i]))}</div>}
        {[0, 3].map((i) => link(items[i], 'tab'))}
        {link(items[1], 'tab fab')}
        {link(items[2], 'tab')}
        <button type="button" className="nav-link tab" aria-expanded={more} onClick={() => setMore(!more)}
          aria-current={items.slice(4).some((i) => i.href === path) ? 'page' : undefined}>
          <Icon name="more" /><span>{t.more}</span>
        </button>
      </nav>
    </div>
  );
}
