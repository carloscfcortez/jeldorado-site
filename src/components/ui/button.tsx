import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'dark' | 'outline' | 'outline-light' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const base =
  'inline-flex items-center justify-center gap-2 rounded-[3px] font-medium whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0';

const variants: Record<Variant, string> = {
  primary: 'bg-gold text-ink hover:bg-gold-hover',
  dark: 'bg-ink text-paper hover:bg-ink-soft',
  outline: 'border border-ink/25 text-ink hover:border-ink hover:bg-ink/[0.03]',
  'outline-light': 'border border-white/40 text-white hover:border-white hover:bg-white/10',
  ghost: 'text-ink hover:bg-ink/[0.05]',
  danger: 'bg-danger text-white hover:bg-danger/90',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.9375rem]',
  lg: 'h-13 px-7 text-base',
  icon: 'size-10',
};

export function buttonClass({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<'button'> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}

/** Para links externos (WhatsApp, Maps, tel:). */
export function ButtonAnchor({
  variant,
  size,
  className,
  ...props
}: ComponentProps<'a'> & { variant?: Variant; size?: Size }) {
  return <a className={buttonClass({ variant, size, className })} {...props} />;
}
