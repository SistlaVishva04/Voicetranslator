import { useState, useEffect } from 'react';
import { uiTranslations } from '../data/translations';

type TranslationType = typeof uiTranslations.en;

export const useTranslation = (language: string = 'en') => {
  const [translations, setTranslations] = useState<TranslationType>(uiTranslations.en);

  useEffect(() => {
    const langTranslations = uiTranslations[language as keyof typeof uiTranslations] as TranslationType | undefined;
    setTranslations(langTranslations ?? uiTranslations.en);
  }, [language]);

  const t = (key: string): string => {
    return translations[key as keyof typeof translations] || key;
  };

  return { t };
};