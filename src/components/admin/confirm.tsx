'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

type Options = { title: string; description?: string; confirmLabel?: string };

/** Confirmação acessível (substitui window.confirm). */
export function useConfirm() {
  const ref = useRef<HTMLDialogElement>(null);
  const resolver = useRef<(value: boolean) => void>(null);
  const [options, setOptions] = useState<Options>({ title: '' });

  const confirm = useCallback((opts: Options) => {
    setOptions(opts);
    ref.current?.showModal();
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    ref.current?.close();
  };

  const dialog: ReactNode = (
    <dialog
      ref={ref}
      onCancel={() => finish(false)}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[4px] bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/40"
    >
      <div className="p-6">
        <h2 className="font-sans text-lg font-semibold">{options.title}</h2>
        {options.description && <p className="mt-2 text-sm text-stone">{options.description}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => finish(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={() => finish(true)} autoFocus>
            {options.confirmLabel ?? 'Excluir'}
          </Button>
        </div>
      </div>
    </dialog>
  );

  return { confirm, dialog };
}
