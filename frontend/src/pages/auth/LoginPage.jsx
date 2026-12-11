import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { SpotlightBackground } from '@/components/animations/MagicEffects.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@/utils/constants.js';
import { buildAuthSchemas } from '@/utils/validators.js';

const REMEMBER_EMAIL_KEY = 'velora_remember_email';

export default function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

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
      const user = await login({ email: values.email, password: values.password });
      try {
        if (values.rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, values.email);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // ignore storage errors
      }

      toast.success(t('auth:messages.loginSuccess', { name: user.name }));
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else if ([ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common:errors.generic')));
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('auth:loginTitle')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="relative flex min-h-[82vh] items-center justify-center px-4 py-12">
        <SpotlightBackground />
        <Card className="relative z-10 w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-indigo to-brand-violet text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl">{t('auth:loginTitle')}</CardTitle>
            <CardDescription>{t('auth:loginSubtitle')}</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="login-email">{t('auth:fields.email')}</Label>
                <div className="relative mt-1.5">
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
                {errors.email ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="login-password">{t('auth:fields.password')}</Label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    error={errors.password}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
                ) : null}
              </div>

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
      </div>
    </>
  );
}
