'use client';

import { createContext, useContext } from 'react';
import { formatNumber } from '@/lib/format';
import { strings, type Lang } from '@/lib/i18n';

const LangContext = createContext<Lang>('en');

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang() {
  const lang = useContext(LangContext);
  return { lang, t: strings[lang] };
}

export function Money({ value, sign }: { value: number; sign?: '+' | '−' }) {
  const { lang } = useLang();
  const mark = value < 0 ? '−' : (sign ?? '');
  const number = formatNumber(Math.abs(value));
  return (
    <span className="money">
      {lang === 'ur'
        ? <><bdi dir="ltr">{mark}{number}</bdi> روپے</>
        : <bdi dir="ltr">{mark}Rs.&nbsp;{number}</bdi>}
    </span>
  );
}
