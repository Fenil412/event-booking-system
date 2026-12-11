import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/utils/cn.js';

export function CopyButton({ value, label = 'Copy ID', className }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  if (!value) return null;

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(value));
      }
      setCopied(true);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Unable to copy');
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-surface-border bg-surface-muted text-ink-secondary transition-colors hover:border-brand-indigo/50 hover:text-brand-indigo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
        copied && 'border-emerald-500/40 bg-[var(--success-bg)] text-[var(--success)]',
        className
      )}
    >
      {copied ? (
        <Check className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
    </button>
  );
}

export default CopyButton;
