import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SUPPORTED_LANGUAGES, isRtlLanguage, getLanguageMeta, fetchPublicApiTranslation } from '../services/translationService';
import { TRANSLATIONS } from '../locales/translations';

const LanguageContext = createContext(null);

const STORAGE_KEY = 'sitebridge_preferred_lang_v1';

export function LanguageProvider({ children }) {
  const [currentLanguage, setCurrentLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch (e) {
      console.warn('Storage read error:', e);
    }
    return 'en';
  });

  const [isTranslating, setIsTranslating] = useState(false);

  const isRTL = isRtlLanguage(currentLanguage);
  const direction = isRTL ? 'rtl' : 'ltr';
  const languageMeta = getLanguageMeta(currentLanguage);

  // Synchronize document dir, lang, and font classes
  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = direction;
    
    if (isRTL) {
      document.documentElement.classList.add('is-rtl');
      document.body.classList.add('is-rtl');
    } else {
      document.documentElement.classList.remove('is-rtl');
      document.body.classList.remove('is-rtl');
    }
  }, [currentLanguage, direction, isRTL]);

  const setLanguage = useCallback((langCode) => {
    if (!langCode || langCode === currentLanguage) return;
    const meta = getLanguageMeta(langCode);
    if (!meta) return;

    setCurrentLanguageState(langCode);
    try {
      localStorage.setItem(STORAGE_KEY, langCode);
    } catch (e) {
      console.warn('Storage write error:', e);
    }
  }, [currentLanguage]);

  /**
   * Fast sync dictionary lookup
   */
  const t = useCallback((key, fallback = '') => {
    const langDict = TRANSLATIONS[currentLanguage];
    if (langDict && langDict[key] !== undefined) {
      return langDict[key];
    }
    const enDict = TRANSLATIONS['en'];
    if (enDict && enDict[key] !== undefined) {
      return enDict[key];
    }
    return fallback || key;
  }, [currentLanguage]);

  /**
   * Dynamic translation using free public API + cache
   */
  const translateDynamic = useCallback(async (text, targetLang = currentLanguage) => {
    if (!text) return '';
    if (targetLang === 'en') return text;

    setIsTranslating(true);
    try {
      const res = await fetchPublicApiTranslation(text, targetLang);
      setIsTranslating(false);
      return res;
    } catch (err) {
      setIsTranslating(false);
      return text;
    }
  }, [currentLanguage]);

  const value = {
    currentLanguage,
    setLanguage,
    isRTL,
    direction,
    languageMeta,
    supportedLanguages: SUPPORTED_LANGUAGES,
    t,
    translateDynamic,
    isTranslating
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
