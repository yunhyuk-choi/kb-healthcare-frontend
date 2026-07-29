import { tv } from 'tailwind-variants';
import { cn } from '@/lib/cn';

// Segment styling (semantic tokens only): active = primary, inactive = muted/fg.
export const buttonGroupItemVariants = tv({
  base: 'cursor-pointer px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
  variants: {
    active: {
      true: 'bg-primary text-primary-fg',
      false: 'bg-muted text-fg-muted hover:text-fg',
    },
  },
  defaultVariants: { active: false },
});

export interface ButtonGroupOption<T> {
  label: string;
  value: T;
}

interface ButtonGroupProps<T> {
  options: ButtonGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Required accessible name for the segmented group (a11y). */
  'aria-label': string;
  className?: string;
}

/**
 * Reusable, controlled segmented button group (presentational only).
 * Generic over the option value type. React 19: no forwardRef needed.
 */
export function ButtonGroup<T>({
  options,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
}: ButtonGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex divide-x divide-border overflow-hidden rounded-control border border-border',
        className,
      )}
    >
      {options.map((option) => {
        const active = Object.is(option.value, value);
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={buttonGroupItemVariants({ active })}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
