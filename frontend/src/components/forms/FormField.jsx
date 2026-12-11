import { Label } from '@/components/ui/Input.jsx';
import { cn } from '@/utils/cn.js';

export function FormField({
  id,
  label,
  error,
  hint,
  required = false,
  className,
  children,
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <Label htmlFor={id}>
          {label}
          {required ? (
            <span className="ml-1 text-rose-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}

      {children}

      {hint && !error ? <p className="text-xs text-ink-muted">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-rose-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default FormField;
