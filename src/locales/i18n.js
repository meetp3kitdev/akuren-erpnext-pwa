import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import gu from './gu.json';
import hi from './hi.json';

const savedLang =
  (typeof window !== 'undefined' && localStorage.getItem('akuren_pwa_lang')) ||
  import.meta.env.VITE_DEFAULT_LANG ||
  'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    gu: { translation: gu },
    hi: { translation: hi },
  },
  lng: ['en', 'gu', 'hi'].includes(savedLang) ? savedLang : 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng || 'en';
  }
});

export default i18n;
