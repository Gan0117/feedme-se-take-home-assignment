import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'destructiveOutline'
  | 'vip'
  | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gold hover:bg-brand-gold-hover text-ink-primary shadow-xs hover:shadow-sm disabled:bg-brand-gold-soft disabled:text-ink-primary/45 disabled:shadow-none disabled:cursor-not-allowed',
  secondary:
    'bg-surface-canvas hover:bg-surface-warm/80 text-ink-primary border border-ink-primary/25 hover:border-border-strong disabled:opacity-45 disabled:cursor-not-allowed',
  destructive:
    'bg-brand-red hover:bg-brand-red-hover text-white shadow-xs hover:shadow-sm disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed',
  destructiveOutline:
    'bg-surface-canvas hover:bg-status-cancelled-bg text-brand-red border border-brand-red/70 hover:border-brand-red disabled:opacity-45 disabled:cursor-not-allowed',
  vip:
    'bg-ink-primary hover:bg-ink-primary/90 text-brand-gold border border-ink-primary shadow-xs hover:shadow-sm disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed',
  ghost:
    'bg-transparent hover:bg-surface-muted text-ink-primary disabled:opacity-45 disabled:cursor-not-allowed',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-150 motion-safe:active:scale-[0.98] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface IconStepperButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export function CircularStepperButton({
  label,
  className = '',
  children,
  ...rest
}: IconStepperButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-gold text-ink-primary font-bold shadow-xs transition-all duration-150 hover:bg-brand-gold-hover motion-safe:active:scale-95 disabled:bg-brand-gold-soft disabled:text-ink-primary/40 disabled:shadow-none disabled:active:scale-100 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
