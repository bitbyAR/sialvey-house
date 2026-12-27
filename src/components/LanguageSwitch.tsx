'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { setLanguageAction } from '@/app/actions';
import { useLang } from './lang';

export function LanguageSwitch() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const choose = (next: string) => start(async () => {
    await setLanguageAction(next);
    router.refresh();
  });
  return (
    <div className="segmented" role="group" aria-label={t.language}>
      {[['en', 'English'], ['ur', 'اردو']].map(([code, label]) => (
        <button key={code} type="button" lang={code} disabled={pending}
          aria-pressed={lang === code} onClick={() => choose(code)}>{label}</button>
      ))}
    </div>
  );
}
