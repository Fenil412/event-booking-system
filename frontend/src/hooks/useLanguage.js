import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_STORAGE_KEY, SUPPORTED_LANGUAGES } from '@/utils/constants.js';

export function useLanguage() {
  const { i18n } = useTranslation();

  const currentLanguage =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === i18n.language)?.code || 'en';

  const changeLanguage = useCallback(
    async (langCode) => {
      if (!['en', 'hi', 'gu'].includes(langCode)) return;
      await i18n.changeLanguage(langCode);
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, langCode);
      } catch {
        // ignore
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = langCode;
      }
    },
    [i18n]
  );

  return {
    language: currentLanguage,
    languages: SUPPORTED_LANGUAGES,
    changeLanguage,
  };
}
