import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { LANGUAGE_STORAGE_KEY } from './utils/constants.js';

import enAdmin from './locales/en/admin.json';
import enAuth from './locales/en/auth.json';
import enBookings from './locales/en/bookings.json';
import enCommon from './locales/en/common.json';
import enDashboard from './locales/en/dashboard.json';
import enEvents from './locales/en/events.json';

import hiAdmin from './locales/hi/admin.json';
import hiAuth from './locales/hi/auth.json';
import hiBookings from './locales/hi/bookings.json';
import hiCommon from './locales/hi/common.json';
import hiDashboard from './locales/hi/dashboard.json';
import hiEvents from './locales/hi/events.json';

import guAdmin from './locales/gu/admin.json';
import guAuth from './locales/gu/auth.json';
import guBookings from './locales/gu/bookings.json';
import guCommon from './locales/gu/common.json';
import guDashboard from './locales/gu/dashboard.json';
import guEvents from './locales/gu/events.json';

function detectInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && ['en', 'hi', 'gu'].includes(saved)) {
      return saved;
    }
    const browserLang = navigator.language?.slice(0, 2);
    if (['en', 'hi', 'gu'].includes(browserLang)) {
      return browserLang;
    }
  } catch {
    // fallback to en
  }
  return 'en';
}

const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    events: enEvents,
    bookings: enBookings,
    dashboard: enDashboard,
    admin: enAdmin,
  },
  hi: {
    common: hiCommon,
    auth: hiAuth,
    events: hiEvents,
    bookings: hiBookings,
    dashboard: hiDashboard,
    admin: hiAdmin,
  },
  gu: {
    common: guCommon,
    auth: guAuth,
    events: guEvents,
    bookings: guBookings,
    dashboard: guDashboard,
    admin: guAdmin,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: detectInitialLanguage(),
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common', 'auth', 'events', 'bookings', 'dashboard', 'admin'],
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
