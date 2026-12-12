import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  Snowflake,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { bookingApi } from '@/api/bookingApi.js';
import BrandLogo from '@/assets/icons/BrandLogo.jsx';
import CommandMenu from '@/components/common/CommandMenu.jsx';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu.jsx';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/Tooltip.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import useUiStore from '@/store/uiStore.js';
import { ROLES } from '@/utils/constants.js';
import { cn } from '@/utils/cn.js';

export function Navbar() {
  const { t } = useTranslation(['common', 'auth']);
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cmdOpen = useUiStore((s) => s.commandMenuOpen);
  const setCmdOpen = useUiStore((s) => s.setCommandMenuOpen);
  const snowfallEnabled = useUiStore((s) => s.snowfallEnabled);
  const setSnowfallEnabled = useUiStore((s) => s.setSnowfallEnabled);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isAdmin = user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role);

  const upcomingQuery = useQuery({
    queryKey: ['bookings', 'me', 'nav-upcoming'],
    queryFn: async ({ signal }) => {
      try {
        if (!bookingApi?.getMyBookings) return { bookings: [] };
        return await bookingApi.getMyBookings({ page: 1, limit: 25, status: 'CONFIRMED' }, signal);
      } catch {
        return { bookings: [] };
      }
    },
    enabled: Boolean(isAuthenticated),
    staleTime: 60_000,
  });

  const upcomingCount = (upcomingQuery.data?.bookings || []).filter(
    (b) => b.event?.date && new Date(b.event.date).getTime() > Date.now()
  ).length;

  const handleLogout = async () => {
    await logout();
    toast.success(t('auth:messages.logoutSuccess'));
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    cn(
      'relative shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium transition-colors',
      isActive
        ? 'text-brand-indigo dark:text-indigo-200'
        : 'text-ink-secondary hover:bg-surface-muted/60 hover:text-ink-primary'
    );

  const renderAnimatedLink = (to, label, end = false, badgeCount = 0) => (
    <NavLink to={to} end={end} className={navLinkClass}>
      {({ isActive }) => (
        <>
          {isActive ? (
            <motion.span
              layoutId="navbar-active-pill"
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="absolute inset-0 rounded-xl border border-brand-indigo/25 bg-brand-indigo/10"
            />
          ) : null}
          <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
            <span>{label}</span>
            {badgeCount > 0 ? (
              <motion.span
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                className="relative inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-indigo px-1 text-[10px] font-bold text-white shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 animate-ping rounded-full bg-brand-indigo/60"
                />
                <span className="relative z-10">{badgeCount}</span>
              </motion.span>
            ) : null}
          </span>
          {isActive ? (
            <motion.span
              layoutId="navbar-active-underline"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet"
            />
          ) : null}
        </>
      )}
    </NavLink>
  );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 transition-all duration-300',
          scrolled ? 'pt-2 sm:px-4' : ''
        )}
      >
        <div
          className={cn(
            'relative overflow-hidden backdrop-blur-xl transition-all duration-300',
            scrolled
              ? 'mx-auto max-w-7xl rounded-2xl border border-brand-indigo/25 bg-surface-card/90 shadow-xl shadow-indigo-500/10'
              : 'border-b border-surface-border/75 bg-surface-bg/85'
          )}
        >
          {/* Subtle top gradient hairline */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet opacity-80"
          />

          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-5 lg:gap-7">
              <Link
                to="/"
                className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap font-bold tracking-tight text-ink-primary"
              >
                <div className="relative shrink-0">
                  <BrandLogo className="relative z-10 h-9 w-9 rounded-xl shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2" />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-xl bg-gradient-to-r from-brand-indigo/30 to-brand-cyan/30 opacity-0 blur transition-opacity duration-300 group-hover:opacity-100"
                  />
                </div>
                <span className="whitespace-nowrap bg-gradient-to-r from-ink-primary to-ink-secondary bg-clip-text text-base font-extrabold sm:text-lg">
                  {t('common:brand')}
                </span>
              </Link>

              <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
                {renderAnimatedLink('/', t('common:nav.home'), true)}
                {renderAnimatedLink('/events', t('common:nav.explore'))}
                <Link
                  to="/#categories"
                  className="shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted/60 hover:text-ink-primary"
                >
                  {t('common:nav.categories')}
                </Link>
                {isAuthenticated
                  ? renderAnimatedLink('/dashboard/bookings', t('common:nav.myBookings'), false, upcomingCount)
                  : null}
                {isAdmin ? renderAnimatedLink('/admin', t('common:nav.adminPanel')) : null}
              </nav>
            </div>

            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setCmdOpen(true)}
                      className="group inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-surface-border/80 bg-surface-secondary/80 px-3 text-xs text-ink-secondary transition-colors hover:border-brand-indigo/40 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                      aria-label={t('common:nav.commandSearch')}
                    >
                      <Search className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" />
                      <span className="hidden xl:inline">{t('common:actions.search')}</span>
                      <kbd className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                        Ctrl+K
                      </kbd>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{t('common:nav.commandSearch')}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setSnowfallEnabled(!snowfallEnabled)}
                      aria-label="Toggle Ambient Snowfall"
                      aria-pressed={snowfallEnabled}
                      className={cn(
                        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
                        snowfallEnabled
                          ? 'border-brand-cyan/40 bg-brand-cyan/10 text-brand-cyan'
                          : 'border-surface-border/80 bg-surface-secondary/80 text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
                      )}
                    >
                      <Snowflake className={cn('h-4 w-4', snowfallEnabled && 'animate-spin [animation-duration:10s]')} aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {snowfallEnabled ? 'Snowfall: On' : 'Snowfall: Off'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <ThemeSwitcher />
              <LanguageSwitcher />

              {isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-surface-border/80 bg-surface-secondary/80 px-2.5 text-sm font-medium text-ink-primary transition-colors hover:border-brand-indigo/40 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback>
                          {user.name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="max-w-[130px] truncate">{user.name}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuLabel className="flex items-center justify-between">
                      <span className="truncate">{user.email}</span>
                      <Badge variant="indigo">{t(`common:roles.${user.role}`)}</Badge>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isAdmin ? (
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <Shield className="h-4 w-4 text-brand-violet" />
                        <span>{t('common:nav.adminPanel')}</span>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                        <LayoutDashboard className="h-4 w-4" />
                        <span>{t('common:nav.dashboard')}</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => navigate('/dashboard/bookings')}>
                      <Ticket className="h-4 w-4" />
                      <span>{t('common:nav.myBookings')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/profile')}>
                      <User className="h-4 w-4" />
                      <span>{t('common:nav.profile')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                      <Settings className="h-4 w-4" />
                      <span>{t('common:nav.settings')}</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-rose-600 focus:text-rose-600 dark:text-rose-400"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('common:nav.logout')}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/login">{t('common:nav.login')}</Link>
                  </Button>
                  <Button
                    size="sm"
                    asChild
                    className="group relative overflow-hidden bg-gradient-to-r from-brand-indigo to-brand-violet shadow-md shadow-indigo-500/20"
                  >
                    <Link to="/register">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-shimmer"
                      />
                      <span className="relative z-10">{t('common:nav.register')}</span>
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                aria-label={t('common:nav.commandSearch')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-secondary text-ink-primary transition-colors hover:bg-surface-muted"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
              <ThemeSwitcher />
              <LanguageSwitcher />
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-surface-secondary text-ink-primary"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileOpen ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-surface-border bg-surface-secondary/95 backdrop-blur-xl md:hidden"
              >
              <div className="flex flex-col gap-2 px-4 py-4">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-ink-primary hover:bg-surface-muted"
                >
                  {t('common:nav.home')}
                </Link>
                <Link
                  to="/events"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-ink-primary hover:bg-surface-muted"
                >
                  {t('common:nav.explore')}
                </Link>
                {isAuthenticated ? (
                  <>
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl px-3 py-2 text-sm font-medium text-brand-indigo hover:bg-surface-muted"
                      >
                        {t('common:nav.adminPanel')}
                      </Link>
                    ) : (
                      <Link
                        to="/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl px-3 py-2 text-sm font-medium text-ink-primary hover:bg-surface-muted"
                      >
                        {t('common:nav.dashboard')}
                      </Link>
                    )}
                    <Link
                      to="/dashboard/bookings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl px-3 py-2 text-sm font-medium text-ink-primary hover:bg-surface-muted"
                    >
                      {t('common:nav.myBookings')}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 rounded-xl bg-rose-500/10 px-3 py-2 text-left text-sm font-semibold text-rose-500"
                    >
                      {t('common:nav.logout')}
                    </button>
                  </>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <Button variant="outline" className="flex-1" asChild>
                      <Link to="/login" onClick={() => setMobileOpen(false)}>
                        {t('common:nav.login')}
                      </Link>
                    </Button>
                    <Button className="flex-1" asChild>
                      <Link to="/register" onClick={() => setMobileOpen(false)}>
                        {t('common:nav.register')}
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </header>

      <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}

export default Navbar;
