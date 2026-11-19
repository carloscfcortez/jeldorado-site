'use client';

import { useEffect, useState } from 'react';
import { cn, getOpenStatus, type OpenStatus } from '@/lib/utils';
import type { OpeningHoursDay } from '@/types';

/** "Aberto agora, fecha às 18h" — calculado no fuso de Cuiabá, atualiza a cada minuto. */
export function OpenStatusBadge({
  hours,
  className,
  tone = 'dark',
}: {
  hours: OpeningHoursDay[];
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(hours));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [hours]);

  if (!status) return null;

  return (
    <span className={cn('inline-flex items-center gap-2 text-sm', className)}>
      <span
        aria-hidden
        className={cn(
          'size-2 rounded-full',
          status.open ? 'bg-ubatuba shadow-[0_0_0_3px] shadow-ubatuba/25' : 'bg-stone-light',
          tone === 'light' && status.open && 'bg-[#7fc77a] shadow-[#7fc77a]/25',
        )}
      />
      {status.label}
    </span>
  );
}
