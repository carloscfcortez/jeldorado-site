'use client';

import { useEffect, useState } from 'react';
import { cn, formatDayHours, nowInBusinessTz, WEEKDAYS } from '@/lib/utils';
import type { OpeningHoursDay } from '@/types';

const ORDER = [1, 2, 3, 4, 5, 6, 0];

/** Tabela de horários com o dia de hoje destacado (calculado no fuso de Cuiabá). */
export function OpeningHoursTable({ hours }: { hours: OpeningHoursDay[] }) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(nowInBusinessTz().day), []);

  return (
    <dl className="divide-y divide-line text-[0.9375rem]">
      {ORDER.map((d) => {
        const isToday = d === today;
        return (
          <div key={d} className={cn('flex justify-between gap-4 py-2.5', isToday && 'font-medium')}>
            <dt>
              {WEEKDAYS[d]}
              {isToday && <span className="ml-2 text-sm font-normal text-gold-deep">hoje</span>}
            </dt>
            <dd className={cn('text-right', !isToday && 'text-stone')}>
              {formatDayHours(hours.find((h) => h.day === d))}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
