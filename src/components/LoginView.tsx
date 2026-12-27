'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { loginAction } from '@/app/actions';
import { errorText } from '@/lib/i18n';
import type { ErrorCode } from '@/lib/types';
import { LanguageSwitch } from './LanguageSwitch';
import { useLang } from './lang';

export function LoginView() {
  const { t, lang } = useLang();
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<ErrorCode>();
  const [busy, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      try {
        const result = await loginAction(pin);
        if (result.ok) router.replace('/');
        else { setError(result.error); setPin(''); }
      } catch {
        setError('server');
      }
    });
  }

  return (
    <main className="login">
      <form className="card form" onSubmit={submit}>
        <div className="brand"><strong>{t.appName}</strong><span>{t.tagline}</span></div>
        <label className="field">
          <span>{t.pinTitle}</span>
          <input className="pin-input" type="password" inputMode="numeric" autoComplete="current-password"
            aria-label={t.pin} maxLength={8} dir="ltr" autoFocus value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(undefined); }} />
        </label>
        {error && <p className="form-error" role="alert">{errorText(error, lang)}</p>}
        <button className="btn primary wide" disabled={busy || pin.length < 6}>{busy ? t.checking : t.unlock}</button>
        <LanguageSwitch />
      </form>
    </main>
  );
}
