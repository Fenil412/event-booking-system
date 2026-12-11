import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu.jsx';
import { useTheme } from '@/hooks/useTheme.js';
import { cn } from '@/utils/cn.js';

const THEME_ITEMS = [
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
  { id: 'system', icon: Monitor },
];

export function ThemeSwitcher({ variant = 'dropdown', className }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useTranslation('common');

  const ActiveIcon = theme === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label={t('theme.label')}
        className={cn(
          'inline-flex items-center rounded-xl border border-surface-border bg-surface-muted p-1',
          className
        )}
      >
        {THEME_ITEMS.map(({ id, icon: Icon }) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                active
                  ? 'bg-surface-card text-ink-primary shadow-sm'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(`theme.${id}`)}</span>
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
          aria-label={t('theme.label')}
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-secondary text-ink-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo',
            className
          )}
        >
          <ActiveIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {THEME_ITEMS.map(({ id, icon: Icon }) => (
          <DropdownMenuItem
            key={id}
            onClick={() => setTheme(id)}
            className={cn(theme === id && 'bg-surface-muted font-semibold text-brand-indigo')}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{t(`theme.${id}`)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ThemeSwitcher;
