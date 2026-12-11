import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, Outlet } from 'react-router-dom';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { PageLoader } from '@/components/ui/Skeleton.jsx';
import { useAuth } from '@/hooks/useAuth.js';

export function RoleBasedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { t } = useTranslation('common');

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
        <Card className="max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-ink-primary">
            {t('errors.unauthorizedTitle')}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">{t('errors.unauthorizedDesc')}</p>
          <Button className="mt-6" asChild>
            <Link to="/">{t('actions.back')}</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return <Outlet />;
}

export default RoleBasedRoute;
