import { useEffect, useRef, type ReactNode } from 'react';
import s from './Dialog.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the dialog */
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

/**
 * Modal dialog on the native <dialog>: showModal() makes the rest of the page inert (focus stays inside),
 * Esc closes it, a click on the backdrop closes it, and focus returns to the element that opened it.
 */
export function Dialog({ open, onClose, labelledBy, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`${s.dialog} ${className ?? ''}`}
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClose={() => {
        onClose();
        // If the opener is gone (e.g. the row was deleted), keep focus in the page instead of losing it.
        const target = opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>('main');
        target?.focus();
      }}
      // The dialog element itself is only hit outside the panel, i.e. on the backdrop.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className={s.panel}>{open && children}</div>
    </dialog>
  );
}
