import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import CustomCursor from '@/components/common/CustomCursor.jsx';
import useUiStore from '@/store/uiStore.js';
import LanguageSwitcher from '@/components/common/LanguageSwitcher.jsx';
import ThemeSwitcher from '@/components/common/ThemeSwitcher.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import i18n from '@/i18n.js';
import enCommon from '@/locales/en/common.json';
import hiCommon from '@/locales/hi/common.json';
import guCommon from '@/locales/gu/common.json';
import enAuth from '@/locales/en/auth.json';
import hiAuth from '@/locales/hi/auth.json';
import guAuth from '@/locales/gu/auth.json';
import enEvents from '@/locales/en/events.json';
import hiEvents from '@/locales/hi/events.json';
import guEvents from '@/locales/gu/events.json';
import enBookings from '@/locales/en/bookings.json';
import hiBookings from '@/locales/hi/bookings.json';
import guBookings from '@/locales/gu/bookings.json';
import enDashboard from '@/locales/en/dashboard.json';
import hiDashboard from '@/locales/hi/dashboard.json';
import guDashboard from '@/locales/gu/dashboard.json';
import enAdmin from '@/locales/en/admin.json';
import hiAdmin from '@/locales/hi/admin.json';
import guAdmin from '@/locales/gu/admin.json';
import SettingsPage from '@/pages/user/SettingsPage.jsx';
import { LANGUAGE_STORAGE_KEY, THEME_STORAGE_KEY } from '@/utils/constants.js';
import { calculatePreviewTotal, formatCurrency, formatDate } from '@/utils/formatters.js';

function TranslationProbe() {
  const { t } = useTranslation('common');
  return (
    <div>
      <p data-testid="nav-explore">{t('nav.explore')}</p>
      <p data-testid="inr-sample">{formatCurrency('1499.50', i18n.language)}</p>
      <p data-testid="date-sample">{formatDate('2027-05-10T14:00:00.000Z', i18n.language)}</p>
    </div>
  );
}

describe('Theme & Localization System', () => {
  it('switches between Light, Dark, and System themes and persists preference', async () => {
    const user = userEvent.setup();

    render(
      <I18nextProvider i18n={i18n}>
        <ThemeProvider>
          <ThemeSwitcher variant="segmented" />
        </ThemeProvider>
      </I18nextProvider>
    );

    const lightRadio = screen.getByRole('radio', { name: /light/i });
    const darkRadio = screen.getByRole('radio', { name: /dark/i });
    const systemRadio = screen.getByRole('radio', { name: /system/i });

    await user.click(lightRadio);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    await user.click(darkRadio);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(systemRadio);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('switches cleanly between English, Hindi, and Gujarati and formats INR currency', async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage('en');

    render(
      <I18nextProvider i18n={i18n}>
        <ThemeProvider>
          <LanguageSwitcher variant="segmented" />
          <TranslationProbe />
        </ThemeProvider>
      </I18nextProvider>
    );

    expect(screen.getByTestId('nav-explore')).toHaveTextContent('Explore');
    expect(screen.getByTestId('inr-sample').textContent).toContain('₹');

    await user.click(screen.getByRole('radio', { name: 'हिन्दी' }));
    await waitFor(() => {
      expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi');
      expect(document.documentElement.lang).toBe('hi');
      expect(screen.getByTestId('nav-explore').textContent).not.toBe('Explore');
    });

    await user.click(screen.getByRole('radio', { name: 'ગુજરાતી' }));
    await waitFor(() => {
      expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('gu');
      expect(document.documentElement.lang).toBe('gu');
      expect(screen.getByTestId('nav-explore').textContent).not.toBe('Explore');
    });

    await user.click(screen.getByRole('radio', { name: 'English' }));
    await waitFor(() => {
      expect(screen.getByTestId('nav-explore')).toHaveTextContent('Explore');
    });
  });

  it('uses exact decimal arithmetic for ticket preview totals without floating-point drift', () => {
    expect(calculatePreviewTotal('499.99', 3)).toBe('1499.97');
    expect(calculatePreviewTotal('19.99', 3)).toBe('59.97');
    expect(calculatePreviewTotal('0', 2)).toBe('0.00');
  });

  it('toggles visual experience switches for cursor and ambient snowfall in SettingsPage', async () => {
    const user = userEvent.setup();

    render(
      <HelmetProvider>
        <I18nextProvider i18n={i18n}>
          <ThemeProvider>
            <SettingsPage />
          </ThemeProvider>
        </I18nextProvider>
      </HelmetProvider>
    );

    const snowfallSwitch = screen.getByRole('switch', { name: /toggle ambient snowfall/i });
    const cursorSwitch = screen.getByRole('switch', { name: /toggle custom desktop cursor/i });
    const hidePointerSwitch = screen.getByRole('switch', { name: /toggle hide native pointer/i });

    expect(snowfallSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(snowfallSwitch);
    expect(snowfallSwitch).toHaveAttribute('aria-checked', 'false');
    expect(localStorage.getItem('velora_snowfall')).toBe('false');

    expect(hidePointerSwitch).toHaveAttribute('aria-checked', 'false');
    await user.click(hidePointerSwitch);
    expect(hidePointerSwitch).toHaveAttribute('aria-checked', 'true');
    expect(localStorage.getItem('velora_hide_native_cursor')).toBe('true');

    expect(cursorSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(cursorSwitch);
    expect(cursorSwitch).toHaveAttribute('aria-checked', 'false');
    expect(localStorage.getItem('velora_custom_cursor')).toBe('false');
  });

  it('activates CustomCursor across all screen sizes and renders contextual label pills', () => {
    useUiStore.getState().setCursorEnabled(true);
    useUiStore.getState().setHideNativeCursor(false);
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes('reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <>
          <CustomCursor />
          <button type="button" data-cursor-label="Explore">
            Explore CTA
          </button>
        </>
      );

      expect(screen.getByTestId('custom-cursor-layer')).toBeInTheDocument();
      expect(screen.getByTestId('custom-cursor-layer')).toHaveAttribute(
        'data-cursor-shape',
        'cosmic-reticle'
      );
      const cta = screen.getByRole('button', { name: /explore cta/i });
      fireEvent.mouseMove(cta, { clientX: 120, clientY: 160 });
      expect(screen.getByTestId('custom-cursor-pill')).toBeInTheDocument();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('maintains 100% key parity across English, Hindi, and Gujarati locale namespaces', () => {
    const collectKeys = (obj, prefix = '') =>
      Object.entries(obj).flatMap(([key, value]) => {
        const nextKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          return collectKeys(value, nextKey);
        }
        return [nextKey];
      });

    const bundles = [
      ['common', enCommon, hiCommon, guCommon],
      ['auth', enAuth, hiAuth, guAuth],
      ['events', enEvents, hiEvents, guEvents],
      ['bookings', enBookings, hiBookings, guBookings],
      ['dashboard', enDashboard, hiDashboard, guDashboard],
      ['admin', enAdmin, hiAdmin, guAdmin],
    ];

    for (const [ns, en, hi, gu] of bundles) {
      const enKeys = collectKeys(en).sort();
      const hiKeys = collectKeys(hi).sort();
      const guKeys = collectKeys(gu).sort();
      expect(hiKeys, `Hindi missing/extra keys in ${ns}`).toEqual(enKeys);
      expect(guKeys, `Gujarati missing/extra keys in ${ns}`).toEqual(enKeys);
    }
  });
});
