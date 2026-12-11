import { Compass } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';

export function NotFoundPage() {
  const { t } = useTranslation('common');

  return (
    <>
      <Helmet>
        <title>{t('errors.notFoundTitle')} | Velora Events</title>
      </Helmet>

      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-16">
        <Card className="w-full p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-brand-indigo">
            <Compass className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-indigo">404</p>
          <h1 className="mt-2 text-2xl font-bold text-ink-primary">
            {t('errors.notFoundTitle')}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{t('errors.notFoundDesc')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/">
              <Button>{t('actions.back')}</Button>
            </Link>
            <Link to="/events">
              <Button variant="outline">{t('nav.explore')}</Button>
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}

export default NotFoundPage;
