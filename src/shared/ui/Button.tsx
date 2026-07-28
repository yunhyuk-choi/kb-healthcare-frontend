import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed';

// Disabled state uses the `disabled`/`disabled-fg` tokens — matches the
// requirement example (primary: blue, disabled: gray).
const variants: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-fg hover:bg-primary-hover disabled:bg-disabled disabled:text-disabled-fg',
  danger:
    'bg-danger text-danger-fg hover:bg-danger-hover disabled:bg-disabled disabled:text-disabled-fg',
  ghost: 'bg-transparent text-fg hover:bg-muted disabled:text-disabled-fg',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...rest} />;
}
