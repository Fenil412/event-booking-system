import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { FloatingGeometricShapes } from '@/components/animations/BackgroundEffects.jsx';
import { RevealBlock, SpotlightBackground } from '@/components/animations/MagicEffects.jsx';
import FormField from '@/components/forms/FormField.jsx';
import PasswordInput from '@/components/forms/PasswordInput.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@/utils/constants.js';
import { buildAuthSchemas } from '@/utils/validators.js';

const REMEMBER_EMAIL_KEY = 'velora_remember_email';

export default function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const { user, isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from?.pathname;
  const safeFrom =
    rawFrom && rawFrom !== '/login' && rawFrom !== '/register' ? rawFrom : null;
  const defaultDestination = [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user?.role)
    ? '/admin'
    : '/dashboard';

  const schema = useMemo(() => buildAuthSchemas(t).loginSchema, [t]);

  const savedEmail = (() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  })();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      email: savedEmail,
      password: '',
      rememberMe: Boolean(savedEmail),
    },
  });

  const onSubmit = async (values) => {
    try {
      const loggedInUser = await login({ email: values.email, password: values.password });
      try {
        if (values.rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, values.email);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // ignore storage errors
      }

      toast.success(t('auth:messages.loginSuccess', { name: loggedInUser.name }));
      if (safeFrom) {
        navigate(safeFrom, { replace: true });
      } else if ([ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(loggedInUser.role)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common:errors.generic')));
    }
  };

  if (!isLoading && isAuthenticated && user) {
    return <Navigate to={safeFrom || defaultDestination} replace />;
  }

  return (
    <>
      <Helmet>
        <title>{`${t('auth:loginTitle')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="bg-mesh-aurora relative flex min-h-[82vh] items-center justify-center px-4 py-12">
        <SpotlightBackground />
        <FloatingGeometricShapes />
        <RevealBlock className="relative z-10 w-full max-w-md">
          <Card variant="elevated" className="border-brand-indigo/20">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-indigo to-brand-violet text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl">{t('auth:loginTitle')}</CardTitle>
            <CardDescription>{t('auth:loginSubtitle')}</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormField
                id="login-email"
                label={t('auth:fields.email')}
                error={errors.email?.message}
              >
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder={t('auth:fields.emailPlaceholder')}
                    className="pl-10"
                    error={errors.email}
                    {...register('email')}
                  />
                </div>
              </FormField>

              <FormField
                id="login-password"
                label={t('auth:fields.password')}
                error={errors.password?.message}
              >
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  error={errors.password}
                  {...register('password')}
                />
              </FormField>

              <label className="flex items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded accent-brand-indigo"
                  {...register('rememberMe')}
                />
                <span>{t('auth:fields.rememberMe')}</span>
              </label>

              <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
                {isSubmitting ? t('auth:actions.signingIn') : t('auth:actions.signIn')}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-secondary">
              {t('auth:actions.noAccount')}{' '}
              <Link to="/register" className="font-semibold text-brand-indigo hover:underline">
                {t('auth:actions.createAccount')}
              </Link>
            </p>
          </CardContent>
          </Card>
        </RevealBlock>
      </div>
    </>
  );
}
