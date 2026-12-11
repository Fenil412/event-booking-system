import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Snowflake,
  Sparkles,
  Ticket,
  User,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import BrandLogo from '@/assets/icons/BrandLogo.jsx';
import { FestiveSnowfall } from '@/components/animations/BackgroundEffects.jsx';
import PageAmbientBackground from '@/components/animations/PageAmbientBackground.jsx';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar.jsx';
import Badge from '@/components/ui/Badge.jsx';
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

function SidebarShell({ items, sectionTitle }) {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebarCollapsed = useUiStore((s) => s.toggleSidebarCollapsed);
  const snowfallEnabled = useUiStore((s) => s.snowfallEnabled);
  const setSnowfallEnabled = useUiStore((s) => s.setSnowfallEnabled);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t } = useTranslation(['dashboard', 'common', 'auth']);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success(t('auth:messages.logoutSuccess'));
    navigate('/');
  };

  const breadcrumbs = location.pathname
    .split('/')
    .filter(Boolean)
    .map((part) => part.replace(/-/g, ' '));

  const renderLinks = (onClickItem, compact = false) => (
    <TooltipProvider delayDuration={150}>
      <nav className="flex-1 space-y-1.5 px-3 py-3" aria-label={sectionTitle}>
        {!compact ? (
          <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-ink-muted">
            {sectionTitle}
          </p>
        ) : null}
        {items.map(({ to, icon: Icon, label, end }) => {
          const link = (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClickItem}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'text-brand-indigo dark:text-indigo-200'
                    : 'text-ink-secondary hover:bg-surface-muted/70 hover:text-ink-primary'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId={compact ? 'sidebar-active-pill-collapsed' : 'sidebar-active-pill'}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-brand-indigo/30 bg-gradient-to-r from-brand-indigo/15 via-brand-violet/10 to-brand-cyan/10 shadow-sm"
                    />
                  ) : null}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-brand-indigo to-brand-cyan"
                    />
                  ) : null}
                  <span
                    className={cn(
                      'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                      isActive
                        ? 'bg-brand-indigo/20 text-brand-indigo dark:text-indigo-200'
                        : 'bg-surface-muted/60 text-ink-secondary group-hover:bg-brand-indigo/10 group-hover:text-brand-indigo'
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {!compact ? <span className="relative z-10 truncate">{label}</span> : null}
                </>
              )}
            </NavLink>
          );

          if (!compact) return link;

          return (
            <Tooltip key={to}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>
    </TooltipProvider>
  );

  const renderUserIdentityCard = (compact = false) => {
    if (!user) return null;
    if (compact) {
      return (
        <div className="flex justify-center border-b border-surface-border/70 py-3">
          <Avatar className="h-9 w-9 ring-2 ring-brand-indigo/40">
            <AvatarFallback>{user.name?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
        </div>
      );
    }

    return (
      <div className="mx-3 mt-3 rounded-2xl border border-brand-indigo/25 bg-gradient-to-br from-brand-indigo/10 via-surface-card to-brand-cyan/10 p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <Avatar className="h-10 w-10 ring-2 ring-brand-indigo/50">
              <AvatarFallback>{user.name?.charAt(0)?.toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface-card bg-emerald-500"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-primary">{user.name}</p>
            <p className="truncate text-[11px] text-ink-secondary">{user.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-surface-border/60 pt-2">
          <Badge variant="indigo" className="text-[10px]">
            {t(`common:roles.${user.role}`)}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Verified Session
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex min-h-screen overflow-x-clip bg-surface-bg text-ink-primary">
      <PageAmbientBackground variant="dashboard" />
      <FestiveSnowfall fixed />

      {/* Desktop collapsible vertical sidebar */}
      <aside
        className={cn(
          'relative z-20 hidden border-r border-surface-border/80 bg-surface-secondary/85 backdrop-blur-xl transition-all duration-300 lg:flex lg:flex-col',
          collapsed ? 'w-[78px]' : 'w-68'
        )}
      >
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet"
        />
        <div className="flex h-16 items-center justify-between border-b border-surface-border/80 px-4">
          <Link to="/" className="group flex items-center gap-2.5 font-bold text-ink-primary">
            <BrandLogo className="h-8 w-8 shrink-0 rounded-xl shadow-md shadow-indigo-500/20 transition-transform group-hover:scale-105" />
            {!collapsed ? <span className="truncate text-base font-extrabold">{t('common:brand')}</span> : null}
          </Link>
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Toggle Sidebar"
            className="rounded-xl border border-surface-border bg-surface-card p-1.5 text-ink-secondary transition-colors hover:border-brand-indigo/40 hover:text-brand-indigo"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderUserIdentityCard(collapsed)}
        {renderLinks(undefined, collapsed)}

        {/* HyperUI / Magic UI bottom spotlight CTA + Logout */}
        <div className="space-y-2 border-t border-surface-border/80 p-3">
          {!collapsed ? (
            <Link
              to="/events"
              className="group relative block overflow-hidden rounded-2xl border border-brand-indigo/25 bg-gradient-to-r from-brand-indigo/10 via-brand-violet/10 to-brand-cyan/10 p-3 transition-all hover:border-brand-indigo/50 hover:shadow-md"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-primary">
                <Sparkles className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                <span>{t('sidebar.explore')}</span>
              </div>
              <p className="mt-1 text-[11px] text-ink-secondary">
                Browse trending live concerts, summits &amp; passes
              </p>
            </Link>
          ) : null}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/15"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>{t('common:nav.logout')}</span> : null}
          </button>
        </div>
      </aside>

      {/* Mobile slide-over vertical drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm dark:bg-black/70"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 flex w-72 flex-col border-r border-surface-border bg-surface-secondary/95 backdrop-blur-xl shadow-2xl"
            >
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet"
              />
              <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
                <Link to="/" className="flex items-center gap-2 font-bold">
                  <BrandLogo className="h-8 w-8 rounded-xl" />
                  <span>{t('common:brand')}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close Sidebar"
                  className="rounded-xl border border-surface-border p-1.5 text-ink-secondary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderUserIdentityCard(false)}
              {renderLinks(() => setMobileOpen(false), false)}
              <div className="border-t border-surface-border p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/15"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('common:nav.logout')}</span>
                </button>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-surface-border/80 glass-panel px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-surface-border bg-surface-secondary p-2 lg:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs sm:flex">
              <Link
                to="/"
                className="rounded-lg px-2 py-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink-primary"
              >
                {t('common:nav.home')}
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb}-${idx}`} className="flex items-center gap-1.5 capitalize">
                  <span className="text-ink-muted">/</span>
                  <span className="rounded-lg bg-surface-secondary px-2 py-0.5 font-medium text-ink-primary border border-surface-border/60">
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSnowfallEnabled(!snowfallEnabled)}
              aria-label="Toggle Ambient Snowfall"
              aria-pressed={snowfallEnabled}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-all',
                snowfallEnabled
                  ? 'border-brand-cyan/60 bg-brand-cyan/15 text-brand-cyan shadow-[0_0_12px_rgba(34,211,238,0.35)]'
                  : 'border-surface-border bg-surface-secondary text-ink-secondary hover:bg-surface-muted'
              )}
            >
              <Snowflake className="h-4 w-4" aria-hidden="true" />
            </button>
            <ThemeSwitcher />
            <LanguageSwitcher />
            {user ? (
              <div className="hidden items-center gap-2 rounded-xl border border-brand-indigo/25 bg-surface-secondary/90 px-3 py-1.5 sm:flex">
                <span className="max-w-[140px] truncate text-xs font-medium">{user.name}</span>
                <Badge variant="indigo">{t(`common:roles.${user.role}`)}</Badge>
              </div>
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const isAdmin = user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role);

  const items = [
    ...(isAdmin ? [{ to: '/admin', icon: Shield, label: t('sidebar.adminOverview') }] : []),
    { to: '/dashboard', icon: LayoutDashboard, label: t('sidebar.overview'), end: true },
    { to: '/dashboard/bookings', icon: Ticket, label: t('sidebar.myBookings') },
    { to: '/dashboard/profile', icon: User, label: t('sidebar.profile') },
    { to: '/dashboard/settings', icon: Settings, label: t('sidebar.settings') },
    { to: '/events', icon: Compass, label: t('sidebar.explore') },
  ];

  return <SidebarShell items={items} sectionTitle="User Dashboard" />;
}

export function AdminLayout() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN;

  const items = [
    { to: '/admin', icon: LayoutDashboard, label: t('sidebar.adminOverview'), end: true },
    { to: '/admin/events', icon: Calendar, label: t('sidebar.manageEvents') },
    { to: '/admin/bookings', icon: Ticket, label: t('sidebar.allBookings') },
    { to: '/admin/revenue', icon: BarChart3, label: t('sidebar.revenue') },
    ...(isSuperAdmin
      ? [
          { to: '/admin/users', icon: Users, label: t('sidebar.userManagement') },
          { to: '/admin/audit-logs', icon: ClipboardList, label: t('sidebar.auditLogs') },
        ]
      : []),
    { to: '/dashboard/bookings', icon: Ticket, label: t('sidebar.myBookings') },
    { to: '/dashboard/profile', icon: User, label: t('sidebar.profile') },
    { to: '/dashboard/settings', icon: Settings, label: t('sidebar.settings') },
  ];

  return <SidebarShell items={items} sectionTitle="Admin Navigation" />;
}
