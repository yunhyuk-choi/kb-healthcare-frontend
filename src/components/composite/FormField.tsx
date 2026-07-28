import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  /** Must match the `id` of the control rendered as children. */
  htmlFor: string;
  error?: string;
  helper?: string;
  children: ReactNode;
}

/** Id convention so the control can wire aria-describedby: `${htmlFor}-error` / `-helper`. */
export const fieldDescriptionId = (htmlFor: string, kind: 'error' | 'helper') =>
  `${htmlFor}-${kind}`;

/**
 * Composite: Label + control + Error/Helper — standardized so every form field
 * looks and behaves the same (architecture.md: composite 계층으로 일관성 강제).
 * The error is announced (role="alert") and conveyed as text, not color alone (a11y).
 */
export function FormField({ label, htmlFor, error, helper, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-fg">
        {label}
      </label>
      {children}
      {error ? (
        <p id={fieldDescriptionId(htmlFor, 'error')} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={fieldDescriptionId(htmlFor, 'helper')} className="text-xs text-fg-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
