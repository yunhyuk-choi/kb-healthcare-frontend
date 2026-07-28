import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  invalid?: boolean;
}

// React 19: ref is a plain prop. Pure presentational input — no domain logic.
export function Input({ className, invalid, ref, ...rest }: InputProps) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-fg outline-none transition-colors',
        'placeholder:text-fg-subtle focus:border-primary aria-[invalid=true]:border-danger',
        className,
      )}
      {...rest}
    />
  );
}
