'use client';

import { ArrowDown, ArrowUp, ImageOff, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageTitle({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-stone">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'muted' | 'info';
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        tone === 'neutral' && 'bg-carrara text-ink',
        tone === 'success' && 'bg-ubatuba/10 text-ubatuba',
        tone === 'warning' && 'bg-gold/25 text-gold-deep',
        tone === 'muted' && 'bg-line/60 text-stone',
        tone === 'info' && 'bg-sky-100 text-sky-800',
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-[4px] border border-dashed border-line bg-paper px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-md text-sm text-stone">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-paper" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-4 p-4">
          <div className="size-14 animate-pulse rounded-[3px] bg-carrara" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-carrara" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-carrara" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Linha padrão das listas do admin: ordem, miniatura, conteúdo e ações. */
export function ResourceRow({
  thumb,
  thumbFit = 'cover',
  title,
  meta,
  badges,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  extra,
}: {
  thumb?: string | null;
  thumbFit?: 'cover' | 'contain';
  title: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
  onEdit: () => void;
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  extra?: ReactNode;
}) {
  const reorder = onMoveUp !== undefined || onMoveDown !== undefined;
  return (
    <li className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
      {reorder && (
        <div className="flex flex-col">
          <button type="button" onClick={onMoveUp} disabled={!onMoveUp} aria-label="Mover para cima" className="grid size-7 place-items-center rounded text-stone hover:bg-carrara hover:text-ink disabled:opacity-25">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" onClick={onMoveDown} disabled={!onMoveDown} aria-label="Mover para baixo" className="grid size-7 place-items-center rounded text-stone hover:bg-carrara hover:text-ink disabled:opacity-25">
            <ArrowDown className="size-4" />
          </button>
        </div>
      )}
      {thumb !== undefined && (
        <div className="relative size-14 shrink-0 overflow-hidden rounded-[3px] bg-carrara sm:size-16">
          {thumb ? (
            <Image src={thumb} alt="" fill sizes="64px" className={thumbFit === 'contain' ? 'object-contain p-1' : 'object-cover'} />
          ) : (
            <ImageOff className="absolute inset-0 m-auto size-5 text-stone-light" />
          )}
        </div>
      )}
      <button type="button" onClick={onEdit} className="min-w-0 flex-1 text-left">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium hover:underline">{title}</span>
          {badges}
        </span>
        {meta && <span className="mt-0.5 block truncate text-sm text-stone">{meta}</span>}
      </button>
      {extra}
      <div className="flex shrink-0 gap-1">
        <button type="button" onClick={onEdit} aria-label="Editar" className="grid size-9 place-items-center rounded-[3px] text-stone hover:bg-carrara hover:text-ink">
          <Pencil className="size-4" />
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} aria-label="Excluir" className="grid size-9 place-items-center rounded-[3px] text-stone hover:bg-danger/10 hover:text-danger">
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </li>
  );
}

export function ResourceList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-[4px] border border-line bg-paper">{children}</ul>;
}

export function Tabs<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (v: T) => void;
  items: { value: T; label: string; count?: number }[];
}) {
  return (
    <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          type="button"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cn(
            '-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm transition-colors',
            value === item.value ? 'border-ink font-medium text-ink' : 'border-transparent text-stone hover:text-ink',
          )}
        >
          {item.label}
          {item.count !== undefined && <span className="ml-1.5 text-xs text-stone">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-[4px] border border-line bg-paper">
      <header className="border-b border-line px-5 py-4">
        <h2 className="font-sans text-base font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-stone">{description}</p>}
      </header>
      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}
