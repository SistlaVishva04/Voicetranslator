import React, { useState, useEffect } from 'react';
import AnimatedBackground from './components/AnimatedBackground';
import AuthPage from './components/AuthPage';
import LanguageSelector from './components/LanguageSelector';
import HomePage from './components/HomePage';
import TranslatorPage from './components/TranslatorPage';
import { AppState, User, Translation } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>({
    user: null,
    isAuthenticated: false,
    currentPage: 'auth',
    selectedUILanguage: 'en',
    translations: [],
    isListening: false,
    isTranslating: false,
    isSpeaking: false
  });

  // Load saved data from localStorage with error handling
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('voicelink-user');
      const savedLanguage = localStorage.getItem('voicelink-language');
      const savedTranslations = localStorage.getItem('voicelink-translations');

      if (savedUser) {
        const user = JSON.parse(savedUser);
        setAppState(prev => ({
          ...prev,
          user,
          isAuthenticated: true,
          currentPage: savedLanguage ? 'home' : 'language-select',
          selectedUILanguage: savedLanguage || 'en',
          translations: savedTranslations ? JSON.parse(savedTranslations) : []
        }));
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
      // Clear corrupted data
      localStorage.removeItem('voicelink-user');
      localStorage.removeItem('voicelink-language');
      localStorage.removeItem('voicelink-translations');
    }
  }, []);

  // Save data to localStorage with error handling
  useEffect(() => {
    try {
      if (appState.user) {
        localStorage.setItem('voicelink-user', JSON.stringify(appState.user));
      }
      if (appState.selectedUILanguage) {
        localStorage.setItem('voicelink-language', appState.selectedUILanguage);
      }
      localStorage.setItem('voicelink-translations', JSON.stringify(appState.translations));
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  }, [appState.user, appState.selectedUILanguage, appState.translations]);

  const handleAuth = (userData: { email: string; name: string }) => {
    try {
      const user: User = {
        id: Date.now().toString(),
        email: userData.email,
        name: userData.name,
        preferredLanguage: 'en'
      };

      setAppState(prev => ({
        ...prev,
        user,
        isAuthenticated: true,
        currentPage: 'language-select'
      }));
    } catch (error) {
      console.error('Authentication error:', error);
    }
  };

  const handleLanguageSelect = (language: string) => {
    try {
      setAppState(prev => ({
        ...prev,
        selectedUILanguage: language,
        currentPage: 'home'
      }));
    } catch (error) {
      console.error('Language selection error:', error);
    }
  };

  const handleStartTranslating = () => {
    try {
      setAppState(prev => ({
        ...prev,
        currentPage: 'translator'
      }));
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const handleBackToHome = () => {
    try {
      setAppState(prev => ({
        ...prev,
        currentPage: 'home'
      }));
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('voicelink-user');
      localStorage.removeItem('voicelink-language');
      localStorage.removeItem('voicelink-translations');
      
      setAppState({
        user: null,
        isAuthenticated: false,
        currentPage: 'auth',
        selectedUILanguage: 'en',
        translations: [],
        isListening: false,
        isTranslating: false,
        isSpeaking: false
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleAddTranslation = (translation: Translation) => {
    try {
      setAppState(prev => ({
        ...prev,
        translations: [...prev.translations, translation]
      }));
    } catch (error) {
      console.error('Error adding translation:', error);
    }
  };

  const handleClearHistory = () => {
    try {
      setAppState(prev => ({
        ...prev,
        translations: []
      }));
      localStorage.setItem('voicelink-translations', JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const renderCurrentPage = () => {
    try {
      switch (appState.currentPage) {
        case 'auth':
          return <AuthPage onAuth={handleAuth} />;
        
        case 'language-select':
          return <LanguageSelector onLanguageSelect={handleLanguageSelect} />;
        
        case 'home':
          return (
            <HomePage
              onStartTranslating={handleStartTranslating}
              onLogout={handleLogout}
              userName={appState.user?.name || 'User'}
            />
          );
        
        case 'translator':
          return (
            <TranslatorPage
              onBack={handleBackToHome}
              translations={appState.translations}
              onAddTranslation={handleAddTranslation}
              onClearHistory={handleClearHistory}
              userId={appState.user?.id}
            />
          );
        
        default:
          return <AuthPage onAuth={handleAuth} />;
      }
    } catch (error) {
      console.error('Rendering error:', error);
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-white text-center">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="mb-4">Please refresh the page to continue</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-purple-500 hover:bg-purple-600 px-6 py-2 rounded-lg transition-colors duration-200"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatedBackground />
      {renderCurrentPage()}
    </div>
  );
}

export default App;