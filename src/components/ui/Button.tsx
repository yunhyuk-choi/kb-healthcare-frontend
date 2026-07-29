import type { ButtonHTMLAttributes, Ref } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';
import { cn } from '@/lib/cn';

export const buttonVariants = tv({
  // cursor-pointer: Tailwind v4 preflight defaults buttons to the default cursor,
  // so we opt back in (disabled:cursor-not-allowed still wins when disabled).
  base: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed',
  variants: {
    // Disabled uses the disabled/disabled-fg tokens (design example: primary=blue, disabled=gray).
    variant: {
      primary:
        'bg-primary text-primary-fg hover:bg-primary-hover disabled:bg-disabled disabled:text-disabled-fg',
      danger:
        'bg-danger text-danger-fg hover:bg-danger-hover disabled:bg-disabled disabled:text-disabled-fg',
      ghost: 'bg-transparent text-fg hover:bg-muted disabled:text-disabled-fg',
    },
    size: {
      md: 'px-4 py-2 text-sm',
      sm: 'px-3 py-1.5 text-xs',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  ref?: Ref<HTMLButtonElement>;
}

// React 19: ref is a plain prop (no forwardRef).
export function Button({ variant, size, className, type = 'button', ref, ...rest }: ButtonProps) {
  return (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...rest} />
  );
}
