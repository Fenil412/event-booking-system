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
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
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

  const renderLinks = (onClickItem) => (
    <TooltipProvider delayDuration={150}>
      <nav className="flex-1 space-y-1 px-2.5 py-4" aria-label={sectionTitle}>
        {items.map(({ to, icon: Icon, label, end }) => {
          const link = (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClickItem}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-indigo/15 text-brand-indigo dark:text-indigo-300'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink-primary'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed ? <span className="truncate">{label}</span> : null}
            </NavLink>
          );

          if (!collapsed) return link;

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

  return (
    <div className="flex min-h-screen bg-surface-bg text-ink-primary">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden border-r border-surface-border bg-surface-secondary transition-all duration-200 lg:flex lg:flex-col',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-ink-primary">
            <BrandLogo className="h-8 w-8 shrink-0 rounded-lg" />
            {!collapsed ? <span className="truncate">{t('common:brand')}</span> : null}
          </Link>
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Toggle Sidebar"
            className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink-primary"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderLinks()}

        <div className="border-t border-surface-border p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>{t('common:nav.logout')}</span> : null}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-surface-border bg-surface-secondary">
            <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
              <Link to="/" className="flex items-center gap-2 font-bold">
                <BrandLogo className="h-7 w-7 rounded-lg" />
                <span>{t('common:brand')}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-ink-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(() => setMobileOpen(false))}
            <div className="border-t border-surface-border p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('common:nav.logout')}</span>
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-surface-border glass-panel px-4 sm:px-6">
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
              <Link to="/" className="text-ink-muted hover:text-ink-primary">
                {t('common:nav.home')}
              </Link>
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb}-${idx}`} className="flex items-center gap-1.5 capitalize">
                  <span className="text-ink-muted">/</span>
                  <span className="font-medium text-ink-primary">{crumb}</span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            <LanguageSwitcher />
            {user ? (
              <div className="hidden items-center gap-2 rounded-xl border border-surface-border bg-surface-secondary px-3 py-1.5 sm:flex">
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
