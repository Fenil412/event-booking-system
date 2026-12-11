import { AnimatePresence, motion } from 'framer-motion';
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
  const activeKey = theme === 'system' ? 'system' : resolvedTheme;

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
                'relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="theme-segmented-active"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-surface-card shadow-sm"
                />
              ) : null}
              <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
              <span className="relative z-10">{t(`theme.${id}`)}</span>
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
            'relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-surface-border bg-surface-secondary text-ink-primary transition-colors hover:border-brand-indigo/40 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo',
            className
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeKey}
              initial={{ opacity: 0, rotate: -35, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 35, scale: 0.7 }}
              transition={{ duration: 0.22 }}
              className="inline-flex"
            >
              <ActiveIcon className="h-4 w-4" aria-hidden="true" />
            </motion.span>
          </AnimatePresence>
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
