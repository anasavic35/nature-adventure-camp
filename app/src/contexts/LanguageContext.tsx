import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'sr' | 'en' | 'bs' | 'de';

export interface LanguageInfo {
  code: Language;
  name: string;
  country: string;
  flag?: string;
}

export const languages: LanguageInfo[] = [
  { code: 'sr', name: 'Srpski', country: 'Srbija' },
  { code: 'en', name: 'English', country: 'United States' },
  { code: 'bs', name: 'Bosanski', country: 'Bosna i Hercegovina' },
  { code: 'de', name: 'Deutsch', country: 'Deutschland' },
];

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  getCurrentLanguageInfo: () => LanguageInfo;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('sr');
  const [translations, setTranslations] = useState<Record<string, Record<string, string>>>({});

  // Load translations from JSON files
  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const loadedTranslations: Record<string, Record<string, string>> = {};
        
        for (const lang of languages) {
          const response = await fetch(
            `${process.env.PUBLIC_URL}/translations/${lang.code}.json`
          );
          if (response.ok) {
            loadedTranslations[lang.code] = await response.json();
          }
        }
        
        setTranslations(loadedTranslations);
      } catch (error) {
        console.error('Error loading translations:', error);
      }
    };

    loadTranslations();
  }, []);

  // Load saved language from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage') as Language;
    if (savedLanguage && languages.some(lang => lang.code === savedLanguage)) {
      setCurrentLanguage(savedLanguage);
    }
  }, []);

  const setLanguage = (language: Language) => {
    setCurrentLanguage(language);
    localStorage.setItem('selectedLanguage', language);
  };

  const t = (key: string): string => {
    const getNestedValue = (obj: any, path: string): string | undefined => {
      return path.split('.').reduce((current, prop) => {
        return current && current[prop] !== undefined ? current[prop] : undefined;
      }, obj);
    };

    const currentTranslations = translations[currentLanguage];
    if (currentTranslations) {
      const value = getNestedValue(currentTranslations, key);
      if (value) {
        return value;
      }
    }
    
    // Fallback to Serbian if translation not found
    const serbianTranslations = translations['sr'];
    if (serbianTranslations) {
      const value = getNestedValue(serbianTranslations, key);
      if (value) {
        return value;
      }
    }
    
    // Return key if no translation found
    return key;
  };

  const getCurrentLanguageInfo = (): LanguageInfo => {
    return languages.find(lang => lang.code === currentLanguage) || languages[0];
  };

  const value: LanguageContextType = {
    currentLanguage,
    setLanguage,
    t,
    getCurrentLanguageInfo,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
