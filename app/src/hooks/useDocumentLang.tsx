import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

/**
 * Hook that updates document lang attribute when language changes
 * AAA compliance requirement
 */
export const useDocumentLang = () => {
  const { currentLanguage } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);
};

