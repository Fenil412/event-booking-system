import { Command } from 'cmdk';
import { Calendar, Compass, LayoutDashboard, Search, Shield, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.js';
import { useEventsList } from '@/hooks/useEvents.js';
import { ROLES } from '@/utils/constants.js';

export function CommandMenu({ open, onOpenChange }) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const { user, isAuthenticated } = useAuth();
  const { data } = useEventsList({ page: 1, limit: 6, upcoming: 'true' });

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const go = (to) => {
    onOpenChange(false);
    setSearch('');
    navigate(to);
  };

  const events = data?.events || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-surface-border bg-surface-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Menu">
          <div className="flex items-center gap-2 border-b border-surface-border px-4">
            <Search className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder={t('nav.commandSearch')}
              className="h-12 w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              autoFocus
            />
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-ink-secondary">
              {t('actions.search')}
            </Command.Empty>

            <Command.Group heading={t('footer.platform')} className="px-2 py-1 text-xs font-semibold text-ink-muted">
              <Command.Item
                onSelect={() => go('/events')}
                className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-primary aria-selected:bg-surface-muted"
              >
                <Compass className="h-4 w-4 text-brand-indigo" />
                <span>{t('nav.explore')}</span>
              </Command.Item>

              {isAuthenticated ? (
                <>
                  {!(user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role)) ? (
                    <Command.Item
                      onSelect={() => go('/dashboard')}
                      className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-primary aria-selected:bg-surface-muted"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand-indigo" />
                      <span>{t('nav.dashboard')}</span>
                    </Command.Item>
                  ) : null}
                  <Command.Item
                    onSelect={() => go('/dashboard/bookings')}
                    className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-primary aria-selected:bg-surface-muted"
                  >
                    <Ticket className="h-4 w-4 text-brand-indigo" />
                    <span>{t('nav.myBookings')}</span>
                  </Command.Item>
                </>
              ) : null}

              {user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role) ? (
                <Command.Item
                  onSelect={() => go('/admin')}
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-primary aria-selected:bg-surface-muted"
                >
                  <Shield className="h-4 w-4 text-brand-violet" />
                  <span>{t('nav.adminPanel')}</span>
                </Command.Item>
              ) : null}
            </Command.Group>

            {events.length > 0 ? (
              <Command.Group heading={t('status.upcoming')} className="mt-2 px-2 py-1 text-xs font-semibold text-ink-muted">
                {events.map((ev) => (
                  <Command.Item
                    key={ev.id}
                    value={`${ev.name} ${ev.venue} ${ev.category}`}
                    onSelect={() => go(`/events/${ev.id}`)}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-ink-primary aria-selected:bg-surface-muted"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Calendar className="h-4 w-4 shrink-0 text-brand-cyan" />
                      <span className="truncate">{ev.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-ink-muted">{ev.venue}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

export default CommandMenu;
