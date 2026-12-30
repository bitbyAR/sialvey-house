'use client';

import { useState, useTransition } from 'react';
import { changePinAction, deleteOldAction } from '@/app/actions';
import { formatDate } from '@/lib/format';
import { errorText, fill } from '@/lib/i18n';
import type { Category, ErrorCode, Tx } from '@/lib/types';
import { LanguageSwitch } from './LanguageSwitch';
import { useLang } from './lang';
import { TxList } from './TxList';
import { ConfirmDialog, PageHead, useToast } from './ui';

function PinForm() {
  const { t, lang } = useLang();
  const toast = useToast();
  const [values, setValues] = useState(['', '', '']);
  const [error, setError] = useState<ErrorCode>();
  const [busy, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      try {
        const result = await changePinAction(values[0], values[1], values[2]);
        if (!result.ok) return setError(result.error);
        setValues(['', '', '']);
        setError(undefined);
        toast(t.pinChanged);
      } catch {
        setError('server');
      }
    });
  }

  return (
    <form className="form" onSubmit={submit}>
      {[t.currentPin, t.newPin, t.repeatPin].map((label, i) => (
        <label className="field" key={i}>
          <span>{label}</span>
          <input type="password" inputMode="numeric" autoComplete="off" maxLength={8} dir="ltr" required
            value={values[i]}
            onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value.replace(/\D/g, '') : v)))} />
        </label>
      ))}
      {error && <p className="form-error" role="alert">{errorText(error, lang)}</p>}
      <button className="btn" disabled={busy}>{t.changePin}</button>
    </form>
  );
}

function OldRecords({ old, cutoff, categories }: { old: Tx[]; cutoff: string; categories: Category[] }) {
  const { t, lang } = useLang();
  const toast = useToast();
  const [selected, setSelected] = useState(new Set<string>());
  const [confirm, setConfirm] = useState<string[]>();
  const [exported, setExported] = useState(false);
  const [busy, start] = useTransition();
  const chosen = old.filter((x) => selected.has(x.id)).map((x) => x.id);

  const toggle = (id: string) => setSelected((s) => {
    const next = new Set(s);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  function remove() {
    start(async () => {
      try {
        const result = await deleteOldAction(confirm!);
        if (result.ok) toast(fill(t.deletedCount, { n: result.data }));
        else toast(errorText(result.error, lang), 'error');
        setSelected(new Set());
      } catch {
        toast(errorText('server', lang), 'error');
      }
      setConfirm(undefined);
    });
  }

  if (old.length === 0) return <p className="muted">{t.noOld}</p>;
  return (
    <>
      <p>{fill(t.oldExplain, { date: formatDate(cutoff, lang) })}</p>
      <p><strong>{fill(t.oldBanner, { n: old.length, date: formatDate(cutoff, lang) })}</strong></p>
      <p className="muted">{t.oldNote}</p>
      <div className="button-row">
        <a className="btn" href="/api/export?kind=old" download onClick={() => setExported(true)}>{t.exportOld}</a>
        <label className="check">
          <input type="checkbox" checked={chosen.length === old.length}
            onChange={() => setSelected(new Set(chosen.length === old.length ? [] : old.map((x) => x.id)))} />
          {t.selectAll}
        </label>
      </div>
      <div className="scroll-box">
        <TxList txs={old} categories={categories} selected={selected} onToggle={toggle} />
      </div>
      <div className="button-row">
        <button type="button" className="btn ghost danger-text" disabled={!chosen.length} onClick={() => setConfirm(chosen)}>
          {fill(t.deleteSelected, { n: chosen.length })}
        </button>
        <button type="button" className="btn danger" onClick={() => setConfirm(old.map((x) => x.id))}>
          {fill(t.deleteAllOld, { n: old.length })}
        </button>
      </div>
      {confirm && (
        <ConfirmDialog title={t.oldRecords} message={fill(t.confirmOld, { n: confirm.length })}
          confirmLabel={t.delete} busy={busy} onConfirm={remove} onClose={() => setConfirm(undefined)}>
          {!exported && (
            <p className="warn-text">⚠ {t.notExported}{' '}
              <a href="/api/export?kind=old" download onClick={() => setExported(true)}>{t.exportOld}</a>
            </p>
          )}
        </ConfirmDialog>
      )}
    </>
  );
}

export function SettingsView({ old, cutoff, categories }: { old: Tx[]; cutoff: string; categories: Category[] }) {
  const { t } = useLang();
  return (
    <>
      <PageHead title={t.settings} hint={t.hSettings} />
      <section className="card" id="old">
        <h2>{t.oldRecords}</h2>
        <OldRecords old={old} cutoff={cutoff} categories={categories} />
      </section>
      <div className="settings-grid">
        <section className="card">
          <h2>{t.changePin}</h2><PinForm />
        </section>
        <div>
          <section className="card"><h2>{t.language}</h2><LanguageSwitch /></section>
          <section className="card">
            <h2>{t.backup}</h2>
            <p className="muted">{t.backupHint}</p>
            <div className="button-row">
              <a className="btn" href="/api/export?kind=all" download>{t.allCsv}</a>
              <a className="btn" href="/api/export?kind=backup" download>{t.fullBackup}</a>
            </div>
          </section>
          <section className="card"><h2>{t.about}</h2><p><strong>{t.appName}</strong> 1.0</p><p className="muted">{t.aboutText}</p><p>{t.addHome}</p></section>
        </div>
      </div>
    </>
  );
}
