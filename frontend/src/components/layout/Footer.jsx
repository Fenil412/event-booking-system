import { ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-surface-border bg-surface-secondary">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 font-bold text-ink-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-indigo to-brand-violet text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{t('brand')}</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-ink-secondary">{t('footer.tagline')}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface-card px-3 py-1.5 text-xs text-ink-secondary">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <span>{t('footer.securityNote')}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">
              {t('footer.platform')}
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link to="/" className="hover:text-ink-primary">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-ink-primary">
                  {t('nav.explore')}
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-ink-primary">
                  {t('actions.search')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">
              {t('footer.account')}
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
              <li>
                <Link to="/login" className="hover:text-ink-primary">
                  {t('nav.login')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-ink-primary">
                  {t('nav.register')}
                </Link>
              </li>
              <li>
                <Link to="/dashboard/bookings" className="hover:text-ink-primary">
                  {t('nav.myBookings')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-surface-border pt-6 text-xs text-ink-muted">
          {t('footer.copyright', { year })}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
