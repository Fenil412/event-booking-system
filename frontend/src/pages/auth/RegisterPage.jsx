import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { SpotlightBackground } from '@/components/animations/MagicEffects.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { buildAuthSchemas } from '@/utils/validators.js';

export default function RegisterPage() {
  const { t } = useTranslation(['auth', 'common']);
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const schema = useMemo(() => buildAuthSchemas(t).registerSchema, [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      toast.success(t('auth:messages.registerSuccess'));
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common:errors.generic')));
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('auth:registerTitle')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="relative flex min-h-[82vh] items-center justify-center px-4 py-12">
        <SpotlightBackground />
        <Card className="relative z-10 w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-indigo to-brand-violet text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl">{t('auth:registerTitle')}</CardTitle>
            <CardDescription>{t('auth:registerSubtitle')}</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="reg-name">{t('auth:fields.name')}</Label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="reg-name"
                    autoComplete="name"
                    placeholder={t('auth:fields.namePlaceholder')}
                    className="pl-10"
                    error={errors.name}
                    {...register('name')}
                  />
                </div>
                {errors.name ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="reg-email">{t('auth:fields.email')}</Label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="reg-email"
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
                <Label htmlFor="reg-password">{t('auth:fields.password')}</Label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('auth:fields.passwordPlaceholder')}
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

              <div>
                <Label htmlFor="reg-confirm">{t('auth:fields.confirmPassword')}</Label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <Input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('auth:fields.confirmPlaceholder')}
                    className="pl-10"
                    error={errors.confirmPassword}
                    {...register('confirmPassword')}
                  />
                </div>
                {errors.confirmPassword ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword.message}</p>
                ) : null}
              </div>

              <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
                {isSubmitting ? t('auth:actions.creatingAccount') : t('auth:actions.createAccount')}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-secondary">
              {t('auth:actions.hasAccount')}{' '}
              <Link to="/login" className="font-semibold text-brand-indigo hover:underline">
                {t('auth:actions.signIn')}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
