import { Eye, EyeOff, Lock } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { Input } from '@/components/ui/Input.jsx';
import { cn } from '@/utils/cn.js';

export const PasswordInput = forwardRef(
  ({ className, showIcon = true, error, ...props }, ref) => {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        {showIcon ? (
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
        ) : null}

        <Input
          ref={ref}
          type={visible ? 'text' : 'password'}
          error={error}
          className={cn(showIcon ? 'pl-10 pr-10' : 'pr-10', className)}
          {...props}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label="Toggle password visibility"
          aria-pressed={visible}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink-primary focus:outline-none focus-visible:text-brand-indigo"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
