import { useState, useEffect } from 'react';

export const useSpeechSynthesis = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported] = useState('speechSynthesis' in window);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupported) {
      setError('Text-to-speech is not supported in this browser');
      return;
    }

    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    // Load voices immediately
    loadVoices();

    // Some browsers load voices asynchronously
    speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      speechSynthesis.onvoiceschanged = null;
    };
  }, [isSupported]);

  const findBestVoice = (language: string): SpeechSynthesisVoice | null => {
    if (voices.length === 0) return null;

    // Try to find exact language match
    let voice = voices.find(v => v.lang === language);
    
    // If no exact match, try language code only (e.g., 'en' from 'en-US')
    if (!voice) {
      const langCode = language.split('-')[0];
      voice = voices.find(v => v.lang.startsWith(langCode));
    }

    // Fallback to default voice
    if (!voice) {
      voice = voices.find(v => v.default) || voices[0];
    }

    return voice || null;
  };

  const speak = (text: string, language: string = 'en-US', options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
  }) => {
    if (!isSupported || !text.trim()) {
      if (!text.trim()) {
        setError('No text provided for speech synthesis');
      }
      return;
    }

    try {
      // Stop any ongoing speech
      speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Find the best voice for the language
      const voice = findBestVoice(language);
      if (voice) {
        utterance.voice = voice;
      }
      
      utterance.lang = language;
      utterance.rate = options?.rate || 0.9;
      utterance.pitch = options?.pitch || 1;
      utterance.volume = options?.volume || 1;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setError(null);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        setIsSpeaking(false);
        
        switch (event.error) {
          case 'network':
            setError('Network error during speech synthesis');
            break;
          case 'synthesis-failed':
            setError('Speech synthesis failed');
            break;
          case 'synthesis-unavailable':
            setError('Speech synthesis unavailable');
            break;
          default:
            setError(`Speech synthesis error: ${event.error}`);
        }
      };

      utterance.onpause = () => {
        setIsSpeaking(false);
      };

      utterance.onresume = () => {
        setIsSpeaking(true);
      };

      speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Failed to start speech synthesis:', error);
      setError('Failed to start text-to-speech');
      setIsSpeaking(false);
    }
  };

  const stop = () => {
    try {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      setError(null);
    } catch (error) {
      console.error('Failed to stop speech synthesis:', error);
      setError('Failed to stop text-to-speech');
    }
  };

  const pause = () => {
    try {
      speechSynthesis.pause();
    } catch (error) {
      console.error('Failed to pause speech synthesis:', error);
      setError('Failed to pause text-to-speech');
    }
  };

  const resume = () => {
    try {
      speechSynthesis.resume();
    } catch (error) {
      console.error('Failed to resume speech synthesis:', error);
      setError('Failed to resume text-to-speech');
    }
  };

  return {
    speak,
    stop,
    pause,
    resume,
    isSpeaking,
    isSupported,
    voices,
    error
  };
};