import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Mail, Shield, Sparkles, User } from 'lucide-react';
import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { SpotlightBackground } from '@/components/animations/MagicEffects.jsx';
import FormField from '@/components/forms/FormField.jsx';
import PasswordInput from '@/components/forms/PasswordInput.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { ROLES } from '@/utils/constants.js';
import { cn } from '@/utils/cn.js';
import { buildAuthSchemas } from '@/utils/validators.js';

const SIGNUP_ROLES = [
  { id: ROLES.USER, icon: User },
  { id: ROLES.ADMIN, icon: Shield },
  { id: ROLES.SUPER_ADMIN, icon: KeyRound },
];

export default function RegisterPage() {
  const { t } = useTranslation(['auth', 'common']);
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();

  const schema = useMemo(() => buildAuthSchemas(t).registerSchema, [t]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: ROLES.USER,
      registrationKey: '',
    },
  });

  const selectedRole = watch('role');
  const isElevatedRole = selectedRole === ROLES.ADMIN || selectedRole === ROLES.SUPER_ADMIN;

  const handleRoleChange = (nextRole) => {
    setValue('role', nextRole, { shouldValidate: true });
    if (nextRole === ROLES.USER) {
      setValue('registrationKey', '', { shouldValidate: false });
    }
  };

  const onSubmit = async (values) => {
    try {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        ...(values.role !== ROLES.USER
          ? {
              role: values.role,
              registrationKey: values.registrationKey?.trim() || '',
            }
          : {}),
      };
      const createdUser = await registerAccount(payload);
      toast.success(t('auth:messages.registerSuccess'));
      if ([ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(createdUser?.role)) {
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
              <FormField
                id="reg-name"
                label={t('auth:fields.name')}
                error={errors.name?.message}
              >
                <div className="relative">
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
              </FormField>

              <FormField
                id="reg-email"
                label={t('auth:fields.email')}
                error={errors.email?.message}
              >
                <div className="relative">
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
              </FormField>

              <FormField
                id="reg-password"
                label={t('auth:fields.password')}
                error={errors.password?.message}
              >
                <PasswordInput
                  id="reg-password"
                  autoComplete="new-password"
                  placeholder={t('auth:fields.passwordPlaceholder')}
                  error={errors.password}
                  {...register('password')}
                />
              </FormField>

              <FormField
                id="reg-confirm"
                label={t('auth:fields.confirmPassword')}
                error={errors.confirmPassword?.message}
              >
                <PasswordInput
                  id="reg-confirm"
                  autoComplete="new-password"
                  placeholder={t('auth:fields.confirmPlaceholder')}
                  error={errors.confirmPassword}
                  {...register('confirmPassword')}
                />
              </FormField>

              <FormField label={t('auth:fields.role')}>
                <div
                  role="radiogroup"
                  aria-label={t('auth:fields.role')}
                  className="grid grid-cols-3 gap-2"
                >
                  {SIGNUP_ROLES.map(({ id, icon: Icon }) => {
                    const active = selectedRole === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleRoleChange(id)}
                        className={cn(
                          'flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all',
                          active
                            ? 'border-brand-indigo bg-brand-indigo/10 text-brand-indigo dark:text-indigo-300'
                            : 'border-surface-border bg-surface-secondary text-ink-secondary hover:text-ink-primary'
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{t(`auth:roles.${id}`)}</span>
                      </button>
                    );
                  })}
                </div>
              </FormField>

              {isElevatedRole ? (
                <FormField
                  id="reg-auth-key"
                  label={t('auth:fields.registrationKey')}
                  error={errors.registrationKey?.message}
                  hint={t('auth:fields.roleKeyHint')}
                  required
                >
                  <PasswordInput
                    id="reg-auth-key"
                    autoComplete="off"
                    placeholder={
                      selectedRole === ROLES.SUPER_ADMIN
                        ? t('auth:fields.superAdminKeyPlaceholder')
                        : t('auth:fields.adminKeyPlaceholder')
                    }
                    error={errors.registrationKey}
                    {...register('registrationKey')}
                  />
                </FormField>
              ) : null}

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
