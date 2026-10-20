import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { EVENT_CATEGORIES, EventCategory } from '../data/categories';

export type Language = 'pt-BR' | 'en';
export type ThemeMode = 'light' | 'dark';
export type AccentColor = 'green' | 'blue' | 'orange';

const STORAGE_KEY = '@ecoacao/settings';

const translations = {
  'pt-BR': {
    settings: 'Configurações',
    appearance: 'Aparência',
    darkMode: 'Modo escuro',
    language: 'Idioma',
    portuguese: 'Português',
    english: 'Inglês',
    textSize: 'Tamanho do texto',
    colors: 'Cor de destaque',
    accessibility: 'Acessibilidade',
    account: 'Conta',
    editAccount: 'Editar informações da conta',
    save: 'Salvar alterações',
    cancel: 'Cancelar',
    logout: 'Sair da conta',
    small: 'Pequeno',
    medium: 'Médio',
    large: 'Grande',
  },
  en: {
    settings: 'Settings',
    appearance: 'Appearance',
    darkMode: 'Dark mode',
    language: 'Language',
    portuguese: 'Portuguese',
    english: 'English',
    textSize: 'Text size',
    colors: 'Accent color',
    accessibility: 'Accessibility',
    account: 'Account',
    editAccount: 'Edit account information',
    save: 'Save changes',
    cancel: 'Cancel',
    logout: 'Log out',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
  },
} as const;

type TranslationKey = keyof typeof translations['pt-BR'];

export type AppColors = {
  background: string;
  surface: string;
  input: string;
  primary: string;
  primarySoft: string;
  text: string;
  muted: string;
  border: string;
  danger: string;
};

const accentColors: Record<AccentColor, string> = { green: '#1B653E', blue: '#2364AA', orange: '#C56A35' };

function getColors(mode: ThemeMode, accent: AccentColor): AppColors {
  const primary = accentColors[accent];
  return mode === 'dark'
    ? { background: '#101713', surface: '#1B261F', input: '#243229', primary, primarySoft: '#294C37', text: '#F1F5EF', muted: '#B3C0B6', border: '#35443A', danger: '#F08378' }
    : { background: '#F5F6F1', surface: '#FFFFFF', input: '#EEF1ED', primary, primarySoft: '#E3EFE0', text: '#173A2A', muted: '#6F7D72', border: '#E3E8E2', danger: '#B33A32' };
}

interface SettingsContextValue {
  themeMode: ThemeMode;
  language: Language;
  fontScale: number;
  accentColor: AccentColor;
  colors: AppColors;
  t: (key: TranslationKey) => string;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: Language) => void;
  setFontScale: (scale: number) => void;
  setAccentColor: (color: AccentColor) => void;
  interests: EventCategory[];
  toggleInterest: (category: EventCategory) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [language, setLanguage] = useState<Language>('pt-BR');
  const [fontScale, setFontScale] = useState(1);
  const [accentColor, setAccentColor] = useState<AccentColor>('green');
  const [interests, setInterests] = useState<EventCategory[]>([...EVENT_CATEGORIES]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const value = await AsyncStorage.getItem(STORAGE_KEY);
        if (!value) return;
        try {
          const saved = JSON.parse(value) as Partial<{ themeMode: ThemeMode; language: Language; fontScale: number; accentColor: AccentColor; interests: EventCategory[] }>;
          if (saved.themeMode === 'light' || saved.themeMode === 'dark') setThemeMode(saved.themeMode);
          if (saved.language === 'pt-BR' || saved.language === 'en') setLanguage(saved.language);
          if (saved.fontScale === 0.9 || saved.fontScale === 1 || saved.fontScale === 1.2) setFontScale(saved.fontScale);
          if (saved.accentColor === 'green' || saved.accentColor === 'blue' || saved.accentColor === 'orange') setAccentColor(saved.accentColor);
          if (Array.isArray(saved.interests)) {
            const valid = saved.interests.filter((item): item is EventCategory => (EVENT_CATEGORIES as readonly string[]).includes(item));
            if (valid.length) setInterests(valid);
          }
        } catch {
          await AsyncStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        return;
      } finally {
        if (active) setSettingsLoaded(true);
      }
    };
    void loadSettings();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ themeMode, language, fontScale, accentColor, interests }));
  }, [themeMode, language, fontScale, accentColor, interests, settingsLoaded]);

  const toggleInterest = (category: EventCategory) => {
    setInterests((current) => (current.includes(category) ? current.filter((item) => item !== category) : [...current, category]));
  };

  const value = useMemo(() => ({ themeMode, language, fontScale, accentColor, colors: getColors(themeMode, accentColor), t: (key: TranslationKey) => translations[language][key], setThemeMode, setLanguage, setFontScale, setAccentColor, interests, toggleInterest }), [themeMode, language, fontScale, accentColor, interests]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useAppSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useAppSettings must be used inside AppSettingsProvider');
  return context;
}
