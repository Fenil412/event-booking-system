import { ShieldCheck } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';

export default function SettingsPage() {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <>
      <Helmet>
        <title>{`${t('dashboard:settings.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('dashboard:settings.title')}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{t('dashboard:settings.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard:settings.appearanceTitle')}</CardTitle>
            <CardDescription>{t('dashboard:settings.appearanceDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSwitcher variant="segmented" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard:settings.languageTitle')}</CardTitle>
            <CardDescription>{t('dashboard:settings.languageDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LanguageSwitcher variant="segmented" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <div>
              <CardTitle>{t('dashboard:settings.securityTitle')}</CardTitle>
              <CardDescription>{t('dashboard:settings.securityDesc')}</CardDescription>
            </div>
          </CardHeader>
        </Card>
      </div>
    </>
  );
}
