import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

// Arabic (RTL) is the designed default. English (LTR) is supported by the shell only;
// there is no English copy deck yet.
export const LOCALES = {
  ar: { lang: 'ar', dir: 'rtl', label: 'العربية' },
  en: { lang: 'en', dir: 'ltr', label: 'English' },
};

const STORAGE_KEY = 'servilink.locale';

export const LocaleContext = createContext(null);

function getInitialLocale() {
  const saved = typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY);
  return LOCALES[saved] ? saved : 'ar';
}

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(getInitialLocale);
  const { lang, dir } = LOCALES[locale];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale, lang, dir]);

  const toggleLocale = useCallback(() => setLocale((l) => (l === 'ar' ? 'en' : 'ar')), []);

  const value = useMemo(
    () => ({ locale, lang, dir, isRTL: dir === 'rtl', setLocale, toggleLocale }),
    [locale, lang, dir, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
