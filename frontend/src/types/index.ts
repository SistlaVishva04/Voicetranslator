export interface User {
  id: string;
  email: string;
  name: string;
  preferredLanguage: string;
}

export interface Translation {
  id: string;
  originalText: string;
  translatedText: string;
  fromLanguage: string;
  toLanguage: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  currentPage: 'auth' | 'language-select' | 'home' | 'translator';
  selectedUILanguage: string;
  translations: Translation[];
  isListening: boolean;
  isTranslating: boolean;
  isSpeaking: boolean;
}