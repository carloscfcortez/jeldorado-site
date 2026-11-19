'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Painel lateral (dialog nativo) usado pelos formulários do admin. */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  size = 'lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: 'md' | 'lg';
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        'fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/40',
        size === 'lg' ? 'max-w-2xl' : 'max-w-lg',
      )}
    >
      {open && (
        <div className="flex h-full flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h2 className="font-sans text-lg font-semibold">{title}</h2>
              {description && <p className="mt-1 text-sm text-stone">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="-mt-1 -mr-2 grid size-9 place-items-center rounded-[3px] text-stone hover:bg-carrara hover:text-ink"
            >
              <X className="size-5" />
            </button>
          </header>
          <div className="min-h-0 flex-1">{children}</div>
        </div>
      )}
    </dialog>
  );
}

/** Corpo rolável + rodapé fixo com ações, para formulários dentro do Sheet. */
export function SheetForm({
  onSubmit,
  children,
  footer,
}: {
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex h-full flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">{children}</div>
      <div className="flex items-center justify-end gap-2 border-t border-line bg-paper px-6 py-4">{footer}</div>
    </form>
  );
}
