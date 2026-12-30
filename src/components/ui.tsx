'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLang } from './lang';

type Toast = { text: string; kind: 'ok' | 'warn' | 'error' };
const ToastContext = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast & { id: number }>();
  const show = useCallback((text: string, kind: Toast['kind'] = 'ok') =>
    setToast({ text, kind, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toast && <div key={toast.id} className={`toast ${toast.kind}`}>{toast.text}</div>}
      </div>
    </ToastContext.Provider>
  );
}

export function Modal({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useLang();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} className="modal" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="modal-head">
        <h2>{title}</h2>
        <button type="button" className="btn ghost small" onClick={onClose}>{t.close}</button>
      </div>
      {children}
    </dialog>
  );
}

export function ConfirmDialog({ title, message, confirmLabel, busy, onConfirm, onClose, children }: {
  title: string; message: string; confirmLabel: string; busy: boolean;
  onConfirm: () => void; onClose: () => void; children?: React.ReactNode;
}) {
  const { t } = useLang();
  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      {children}
      <div className="button-row">
        <button type="button" className="btn ghost" onClick={onClose} autoFocus>{t.cancel}</button>
        <button type="button" className="btn danger" onClick={onConfirm} disabled={busy}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function PageHead({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <header className="page-head">
      <div><h1>{title}</h1>{hint && <p>{hint}</p>}</div>
      {children}
    </header>
  );
}

const paths = {
  dashboard: 'M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z',
  expense: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8 12h8',
  income: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M8 12h8M12 8v8',
  history: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  budget: 'M4 7h16v12H4zM4 7l12-3v3M15 13h2',
  reports: 'M5 20V10M12 20V4M19 20v-7',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};
export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth={name === 'more' ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
