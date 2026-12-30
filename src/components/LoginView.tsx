'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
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
  const input = useRef<HTMLInputElement>(null);
  // Focus the box only where there is a mouse: on phones it would open a keyboard over the keypad.
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus();
  }, []);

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
      <aside className="login-brand">
        <strong>{t.appName}</strong>
        <p>{t.tagline}</p>
        <ul><li>{t.feat1}</li><li>{t.feat2}</li><li>{t.feat3}</li></ul>
      </aside>
      <form className="card form" onSubmit={submit}>
        <div className="brand"><strong>{t.appName}</strong><span>{t.tagline}</span></div>
        <div className="seal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2" /></svg>
        </div>
        <label className="field">
          <span>{t.pinTitle}</span>
          <input className="pin-input" type="password" inputMode="numeric" autoComplete="current-password"
            aria-label={t.pin} maxLength={8} dir="ltr" ref={input} value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(undefined); }} />
        </label>
        <div className="keypad" dir="ltr">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key) => key === '' ? <span key="gap" /> : (
            <button key={key} type="button" aria-label={key === '⌫' ? t.erase : undefined}
              onClick={() => { setPin((p) => key === '⌫' ? p.slice(0, -1) : (p + key).slice(0, 8)); setError(undefined); }}>
              {key}
            </button>
          ))}
        </div>
        {error && <p className="form-error" role="alert">{errorText(error, lang)}</p>}
        <button className="btn primary wide" disabled={busy || pin.length < 6}>{busy ? t.checking : t.unlock}</button>
        <LanguageSwitch />
      </form>
    </main>
  );
}
