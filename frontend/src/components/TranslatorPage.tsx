import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, RotateCcw, History, Home, Play, Square, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import GlassCard from './GlassCard';
import { useTranslation } from '../hooks/useTranslation';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { translationLanguages } from '../data/languages';
import { translateText, saveTranslationHistory, TranslationError } from '../services/translationService';
import { Translation } from '../types';

interface TranslatorPageProps {
  onBack: () => void;
  translations: Translation[];
  onAddTranslation: (translation: Translation) => void;
  onClearHistory: () => void;
  userId?: string;
}

interface NotificationState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

const TranslatorPage: React.FC<TranslatorPageProps> = ({
  onBack,
  translations,
  onAddTranslation,
  onClearHistory,
  userId
}) => {
  const { t } = useTranslation();
  const { isListening, transcript, startListening, stopListening, isSupported: speechSupported } = useSpeechRecognition();
  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis();
  
  const [fromLanguage, setFromLanguage] = useState('en');
  const [toLanguage, setToLanguage] = useState('es');
  const [originalText, setOriginalText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    message: '',
    type: 'info'
  });

  useEffect(() => {
    if (transcript && transcript !== originalText) {
      setOriginalText(transcript);
    }
  }, [transcript]);

  const showNotification = (message: string, type: NotificationState['type'] = 'info') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const handleTranslate = async (text: string) => {
    if (!text.trim()) {
      showNotification('Please enter some text to translate', 'error');
      return;
    }
    
    setIsTranslating(true);
    setTranslatedText('');
    
    try {
      const result = await translateText(text, fromLanguage, toLanguage, userId);
      setTranslatedText(result);
      
      // Create translation object
      const newTranslation: Translation = {
        id: Date.now().toString(),
        originalText: text,
        translatedText: result,
        fromLanguage,
        toLanguage,
        timestamp: new Date()
      };
      
      // Add to local state
      onAddTranslation(newTranslation);
      
      // Save to backend (non-blocking)
      if (userId) {
        saveTranslationHistory({
          originalText: text,
          translatedText: result,
          fromLanguage,
          toLanguage
        }, userId).catch(error => {
          console.warn('Failed to save to backend:', error);
        });
      }
      
      showNotification('Translation completed successfully!', 'success');
    } catch (error) {
      console.error('Translation error:', error);
      
      if (error instanceof TranslationError) {
        showNotification(`Translation failed: ${error.message}`, 'error');
      } else {
        showNotification('Translation service is temporarily unavailable. Please try again.', 'error');
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const handleStartListening = () => {
    if (!speechSupported) {
      showNotification('Speech recognition is not supported in your browser', 'error');
      return;
    }
    
    try {
      startListening(getLanguageCode(fromLanguage));
      showNotification('Listening... Speak now', 'info');
    } catch (error) {
      showNotification('Failed to start voice recognition', 'error');
    }
  };

  const handleStopListening = () => {
    try {
      stopListening();
      showNotification('Voice recording stopped', 'info');
    } catch (error) {
      showNotification('Failed to stop voice recognition', 'error');
    }
  };

  const handleSwapLanguages = () => {
    const tempLang = fromLanguage;
    const tempText = originalText;
    
    setFromLanguage(toLanguage);
    setToLanguage(tempLang);
    setOriginalText(translatedText);
    setTranslatedText(tempText);
    
    showNotification('Languages swapped successfully', 'success');
  };

  const handlePlayAudio = (text: string, language: string) => {
    if (!text.trim()) {
      showNotification('No text to speak', 'error');
      return;
    }
    
    try {
      speak(text, getLanguageCode(language));
    } catch (error) {
      showNotification('Text-to-speech failed', 'error');
    }
  };

  const handleStopAudio = () => {
    try {
      stopSpeaking();
    } catch (error) {
      showNotification('Failed to stop audio', 'error');
    }
  };

  const handleClearHistoryClick = () => {
    try {
      onClearHistory();
      showNotification('Translation history cleared successfully', 'success');
    } catch (error) {
      showNotification('Failed to clear history', 'error');
    }
  };

  const getLanguageCode = (langCode: string) => {
    const mapping: Record<string, string> = {
      'en': 'en-US',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'it': 'it-IT',
      'pt': 'pt-PT',
      'ru': 'ru-RU',
      'ja': 'ja-JP',
      'ko': 'ko-KR',
      'zh': 'zh-CN',
      'ar': 'ar-SA',
      'hi': 'hi-IN',
      'te': 'te-IN',
      'ta': 'ta-IN',
      'bn': 'bn-IN'
    };
    return mapping[langCode] || langCode;
  };

  return (
    <div className="min-h-screen p-4">
      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg backdrop-blur-lg border transition-all duration-300 ${
          notification.type === 'success' 
            ? 'bg-green-500/20 border-green-500/30 text-green-100' 
            : notification.type === 'error'
            ? 'bg-red-500/20 border-red-500/30 text-red-100'
            : 'bg-blue-500/20 border-blue-500/30 text-blue-100'
        }`}>
          <div className="flex items-center gap-2">
            {notification.type === 'success' && <CheckCircle className="w-5 h-5" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5" />}
            {notification.type === 'info' && <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors duration-200 group"
        >
          <Home className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          Back to Home
        </button>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors duration-200 group"
        >
          <History className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          {t('history')} ({translations.length})
        </button>
      </header>

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Translator */}
          <div className="lg:col-span-2 space-y-6">
            {/* Language Selector */}
            <GlassCard className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('from')}
                  </label>
                  <select
                    value={fromLanguage}
                    onChange={(e) => setFromLanguage(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
                  >
                    {translationLanguages.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-gray-800">
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <button
                  onClick={handleSwapLanguages}
                  className="mx-4 p-3 text-white hover:text-gray-300 transition-all duration-200 hover:scale-110 hover:rotate-180"
                  title="Swap languages"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
                
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('to')}
                  </label>
                  <select
                    value={toLanguage}
                    onChange={(e) => setToLanguage(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
                  >
                    {translationLanguages.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-gray-800">
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </GlassCard>

            {/* Translation Interface */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Input */}
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">
                    {t('originalText')}
                  </h3>
                  <div className="flex gap-2">
                    {!isListening ? (
                      <button
                        onClick={handleStartListening}
                        className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-full transition-all duration-300 hover:scale-110 shadow-lg"
                        title="Start voice recording"
                        disabled={!speechSupported}
                      >
                        <Mic className="w-5 h-5 text-white" />
                      </button>
                    ) : (
                      <button
                        onClick={handleStopListening}
                        className="p-3 bg-red-500 hover:bg-red-600 rounded-full transition-all duration-300 hover:scale-110 animate-pulse shadow-lg"
                        title="Stop voice recording"
                      >
                        <Square className="w-5 h-5 text-white" />
                      </button>
                    )}
                  </div>
                </div>
                
                <textarea
                  value={originalText}
                  onChange={(e) => setOriginalText(e.target.value)}
                  placeholder={isListening ? t('listening') : 'Type or speak your text here...'}
                  className="w-full h-32 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
                />
                
                <div className="flex items-center justify-between mt-3">
                  {originalText && (
                    <button
                      onClick={() => handlePlayAudio(originalText, fromLanguage)}
                      className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors duration-200 group"
                      disabled={isSpeaking}
                    >
                      <Play className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                      Play Original
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleTranslate(originalText)}
                    disabled={!originalText.trim() || isTranslating}
                    className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
                  >
                    {isTranslating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Converting...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Convert
                      </>
                    )}
                  </button>
                </div>
              </GlassCard>

              {/* Output */}
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">
                    {t('translatedText')}
                  </h3>
                  <div className="flex gap-2">
                    {translatedText && !isSpeaking && (
                      <button
                        onClick={() => handlePlayAudio(translatedText, toLanguage)}
                        className="p-3 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 rounded-full transition-all duration-300 hover:scale-110 shadow-lg"
                        title="Play translated audio"
                      >
                        <Volume2 className="w-5 h-5 text-white" />
                      </button>
                    )}
                    {isSpeaking && (
                      <button
                        onClick={handleStopAudio}
                        className="p-3 bg-red-500 hover:bg-red-600 rounded-full transition-all duration-300 hover:scale-110 animate-pulse shadow-lg"
                        title="Stop audio"
                      >
                        <Square className="w-5 h-5 text-white" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="w-full h-32 bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white overflow-y-auto">
                  {isTranslating ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span className="ml-2">{t('translating')}</span>
                    </div>
                  ) : (
                    translatedText || (
                      <span className="text-gray-400">
                        Translation will appear here...
                      </span>
                    )
                  )}
                </div>
                
                {translatedText && (
                  <div className="mt-3 text-right">
                    <button
                      onClick={() => navigator.clipboard.writeText(translatedText)}
                      className="text-gray-300 hover:text-white text-sm transition-colors duration-200"
                    >
                      Copy to clipboard
                    </button>
                  </div>
                )}
              </GlassCard>
            </div>
          </div>

          {/* History Sidebar */}
          <div className={`space-y-4 ${showHistory ? 'block' : 'hidden lg:block'}`}>
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">
                  {t('history')}
                </h3>
                {translations.length > 0 && (
                  <button
                    onClick={handleClearHistoryClick}
                    className="text-red-400 hover:text-red-300 text-sm transition-colors duration-200 hover:scale-105"
                  >
                    {t('clearHistory')}
                  </button>
                )}
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {translations.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">
                    {t('noHistory')}
                  </p>
                ) : (
                  translations.slice().reverse().map((translation) => (
                    <div
                      key={translation.id}
                      className="p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02] group"
                      onClick={() => {
                        setOriginalText(translation.originalText);
                        setTranslatedText(translation.translatedText);
                        setFromLanguage(translation.fromLanguage);
                        setToLanguage(translation.toLanguage);
                      }}
                    >
                      <div className="text-sm text-gray-300 mb-1 flex items-center justify-between">
                        <span>
                          {translationLanguages.find(l => l.code === translation.fromLanguage)?.flag} → {translationLanguages.find(l => l.code === translation.toLanguage)?.flag}
                        </span>
                        <span className="text-xs opacity-70">
                          {new Date(translation.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-white text-sm mb-1 group-hover:text-purple-200 transition-colors duration-200">
                        {translation.originalText.length > 50 
                          ? translation.originalText.substring(0, 50) + '...'
                          : translation.originalText
                        }
                      </div>
                      <div className="text-gray-300 text-sm group-hover:text-blue-200 transition-colors duration-200">
                        {translation.translatedText.length > 50 
                          ? translation.translatedText.substring(0, 50) + '...'
                          : translation.translatedText
                        }
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranslatorPage;