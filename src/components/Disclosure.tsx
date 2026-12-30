'use client';

import { useId, useState } from 'react';
import { Icon, type IconName } from './ui';

/** A big button that opens and closes a section, so the screen stays short. */
export function Disclosure({ label, icon, color, children }: {
  label: string; icon: IconName; color: string; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="disclosure">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        style={{ '--tile': color } as React.CSSProperties}>
        <span><Icon name={icon} /></span>{label}<span className="chevron" aria-hidden="true">▾</span>
      </button>
      {open && <div id={id}>{children}</div>}
    </div>
  );
}
