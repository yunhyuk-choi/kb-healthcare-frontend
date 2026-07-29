import type { Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn } from '@/lib/cn';

// Track + thumb styling (semantic tokens only). A native <button role="switch">
// gets keyboard Space/Enter activation for free.
const trackVariants = tv({
  base: 'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60',
  variants: {
    checked: {
      true: 'border-primary bg-primary',
      false: 'border-border bg-muted',
    },
  },
  defaultVariants: { checked: false },
});

const thumbVariants = tv({
  base: 'inline-block h-5 w-5 rounded-full bg-surface shadow transition-transform',
  variants: {
    checked: {
      true: 'translate-x-5',
      false: 'translate-x-0.5',
    },
  },
  defaultVariants: { checked: false },
});

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Visible text label rendered beside the switch (also names it for a11y). */
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Reusable, controlled, accessible switch (presentational only — no domain logic).
 * Generic on/off toggle; callers own the meaning of `checked`. React 19: ref is a
 * plain prop (no forwardRef).
 *
 * A11y: a native <button> is not a labelable element, so a visible `label` names
 * the switch via `aria-label` (not a wrapping <label>). Falls back to the passed
 * `aria-label` when there is no visible text.
 */
export function Switch({
  checked,
  onCheckedChange,
  label,
  'aria-label': ariaLabel,
  disabled,
  className,
  ref,
}: SwitchProps) {
  const control = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? ariaLabel}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(trackVariants({ checked }), !label && className)}
    >
      <span aria-hidden className={thumbVariants({ checked })} />
    </button>
  );

  if (!label) return control;

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {control}
      <span aria-hidden className="text-sm font-medium text-fg select-none">
        {label}
      </span>
    </span>
  );
}
