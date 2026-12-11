import { Check, Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { cn } from '@/utils/cn.js';

export function LanguageSwitcher({ variant = 'dropdown', className }) {
  const { language, languages, changeLanguage } = useLanguage();
  const { t } = useTranslation('common');

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label={t('language.label')}
        className={cn(
          'inline-flex flex-wrap items-center gap-1 rounded-xl border border-surface-border bg-surface-muted p-1',
          className
        )}
      >
        {languages.map((lang) => {
          const active = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => changeLanguage(lang.code)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                active
                  ? 'bg-surface-card text-ink-primary shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              {lang.nativeLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t('language.label')}
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-xl border border-surface-border bg-surface-secondary px-2.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo',
            className
          )}
        >
          <Languages className="h-4 w-4 text-brand-indigo" aria-hidden="true" />
          <span className="uppercase">{language}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className="justify-between"
          >
            <span>{lang.nativeLabel}</span>
            {language === lang.code ? (
              <Check className="h-4 w-4 text-brand-indigo" aria-hidden="true" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default LanguageSwitcher;
