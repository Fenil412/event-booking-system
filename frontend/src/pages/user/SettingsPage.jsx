import { ShieldCheck, Sparkles } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import Switch from '@/components/ui/Switch.jsx';
import useUiStore from '@/store/uiStore.js';

export default function SettingsPage() {
  const { t } = useTranslation(['dashboard', 'common']);
  const snowfallEnabled = useUiStore((s) => s.snowfallEnabled);
  const setSnowfallEnabled = useUiStore((s) => s.setSnowfallEnabled);
  const cursorEnabled = useUiStore((s) => s.cursorEnabled);
  const setCursorEnabled = useUiStore((s) => s.setCursorEnabled);
  const hideNativeCursor = useUiStore((s) => s.hideNativeCursor);
  const setHideNativeCursor = useUiStore((s) => s.setHideNativeCursor);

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
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-indigo" aria-hidden="true" />
              <span>Visual Experience &amp; Motion</span>
            </CardTitle>
            <CardDescription>
              Toggle optional interactive effects. Respects OS reduced-motion preferences automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface-secondary px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink-primary">Interactive Desktop Cursor</p>
                <p className="text-xs text-ink-secondary">
                  Smooth trailing focus halo on buttons, links, cards, and media (desktop only).
                </p>
              </div>
              <Switch
                checked={cursorEnabled}
                onCheckedChange={setCursorEnabled}
                aria-label="Toggle custom desktop cursor"
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface-secondary px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink-primary">Hide Native Pointer</p>
                <p className="text-xs text-ink-secondary">
                  Show only the custom desktop cursor on interactive elements while preserving native text I-beams in inputs.
                </p>
              </div>
              <Switch
                checked={hideNativeCursor && cursorEnabled}
                disabled={!cursorEnabled}
                onCheckedChange={setHideNativeCursor}
                aria-label="Toggle hide native pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-surface-border bg-surface-secondary px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink-primary">Ambient Homepage Snowfall</p>
                <p className="text-xs text-ink-secondary">
                  Subtle decorative snow particles behind the homepage hero section.
                </p>
              </div>
              <Switch
                checked={snowfallEnabled}
                onCheckedChange={setSnowfallEnabled}
                aria-label="Toggle ambient snowfall"
              />
            </div>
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
