import React from 'react';
import { ChevronRight } from 'lucide-react';
import GlassCard from './GlassCard';
import { useTranslation } from '../hooks/useTranslation';
import { supportedLanguages } from '../data/languages';

interface LanguageSelectorProps {
  onLanguageSelect: (language: string) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ onLanguageSelect }) => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            {t('selectLanguage')}
          </h1>
          <p className="text-gray-300 text-lg">
            {t('languageSubtitle')}
          </p>
        </div>

        {/* Language Grid */}
        <GlassCard className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {supportedLanguages.slice(0, 8).map((language) => (
              <button
                key={language.code}
                onClick={() => onLanguageSelect(language.code)}
                className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 rounded-xl transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{language.flag}</span>
                  <div className="text-left">
                    <div className="font-semibold text-white">{language.name}</div>
                    <div className="text-sm text-gray-300">{language.nativeName}</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors duration-200" />
              </button>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default LanguageSelector;