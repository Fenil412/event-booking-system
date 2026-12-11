import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { userApi } from '@/api/userApi.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatDate } from '@/utils/formatters.js';
import { buildProfileSchema } from '@/utils/validators.js';

export default function ProfilePage() {
  const { t } = useTranslation(['dashboard', 'auth', 'common']);
  const { user, setUser } = useAuth();
  const { language } = useLanguage();

  const schema = useMemo(() => buildProfileSchema(t), [t]);

  const profileQuery = useQuery({
    queryKey: ['users', 'me'],
    queryFn: () => userApi.getProfile(),
    staleTime: 30_000,
  });

  const activeUser = profileQuery.data?.user || user;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: activeUser?.name || '',
      email: activeUser?.email || '',
    },
  });

  useEffect(() => {
    if (profileQuery.data?.user) {
      setUser(profileQuery.data.user);
    }
  }, [profileQuery.data, setUser]);

  useEffect(() => {
    if (activeUser) {
      reset({ name: activeUser.name, email: activeUser.email });
    }
  }, [activeUser, reset]);

  const onSubmit = async (values) => {
    try {
      const data = await userApi.updateProfile(values);
      setUser(data.user);
      toast.success(t('dashboard:profile.updateSuccess'));
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common:errors.generic')));
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('dashboard:profile.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('dashboard:profile.title')}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{t('dashboard:profile.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{user?.name}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-2 pt-1">
              <Badge variant="indigo">
                {t('dashboard:profile.roleLabel')}: {t(`common:roles.${user?.role}`)}
              </Badge>
              <Badge variant={user?.isActive ? 'success' : 'error'}>
                {t('dashboard:profile.statusLabel')}:{' '}
                {user?.isActive ? t('common:status.active') : t('common:status.inactive')}
              </Badge>
              <span className="text-xs text-ink-muted">
                {t('dashboard:profile.memberSince')}: {formatDate(user?.createdAt, language)}
              </span>
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <Label htmlFor="prof-name">{t('auth:fields.name')}</Label>
                <Input id="prof-name" className="mt-1.5" error={errors.name} {...register('name')} />
                {errors.name ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
                ) : null}
              </div>

              <div>
                <Label htmlFor="prof-email">{t('auth:fields.email')}</Label>
                <Input
                  id="prof-email"
                  type="email"
                  className="mt-1.5"
                  error={errors.email}
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
                ) : null}
              </div>

              <Button type="submit" loading={isSubmitting}>
                {t('common:actions.save')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
