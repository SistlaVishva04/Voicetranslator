import React from 'react';
import { Mic, Zap, Volume2, Clock, ArrowRight } from 'lucide-react';
import GlassCard from './GlassCard';
import { useTranslation } from '../hooks/useTranslation';

interface HomePageProps {
  onStartTranslating: () => void;
  onLogout: () => void;
  userName: string;
}

const HomePage: React.FC<HomePageProps> = ({ onStartTranslating, onLogout, userName }) => {
  const { t } = useTranslation();

  const features = [
    {
      icon: Mic,
      title: t('feature1Title'),
      description: t('feature1Desc'),
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Zap,
      title: t('feature2Title'),
      description: t('feature2Desc'),
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Volume2,
      title: t('feature3Title'),
      description: t('feature3Desc'),
      gradient: 'from-green-500 to-teal-500'
    },
    {
      icon: Clock,
      title: t('feature4Title'),
      description: t('feature4Desc'),
      gradient: 'from-orange-500 to-red-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
            <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full" />
            </div>
          </div>
          <span className="text-white font-bold text-xl">VoiceLink</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Welcome, {userName}</span>
          <button
            onClick={onLogout}
            className="text-gray-300 hover:text-white transition-colors duration-200"
          >
            {t('logout')}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="mb-8">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            {t('heroTitle')}
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl">
            {t('heroSubtitle')}
          </p>
        </div>

        {/* Floating Animation Elements */}
        <div className="relative mb-12">
          <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-2xl animate-float">
            <Mic className="w-16 h-16 text-white" />
          </div>
          <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full animate-pulse" />
          <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full animate-bounce" />
        </div>

        {/* CTA Button */}
        <button
          onClick={onStartTranslating}
          className="bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xl font-semibold px-12 py-4 rounded-2xl hover:from-purple-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-300 flex items-center gap-3 shadow-2xl"
        >
          {t('startTranslating')}
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>

      {/* Features Section */}
      <div className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-12">
            {t('features')}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <GlassCard key={index} className="p-6 text-center group">
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300">
                  {feature.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;