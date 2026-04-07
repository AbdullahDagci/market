import { useId, type ReactNode } from 'react';
import { cn } from '../../lib/utils/cn';

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  required,
  error,
  description,
  children,
  className,
}: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const descId = `${id}-desc`;

  const describedBy = [error ? errorId : null, description ? descId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium leading-none">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>

      <div aria-describedby={describedBy}>{children}</div>

      {error && (
        <p id={errorId} className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      {description && !error && (
        <p id={descId} className="text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}
