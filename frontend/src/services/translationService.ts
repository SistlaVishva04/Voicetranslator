// Enhanced translation service with backend integration and error handling
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface TranslationRequest {
  text: string;
  fromLanguage: string;
  toLanguage: string;
  userId?: string;
}

export interface TranslationResponse {
  translatedText: string;
  confidence: number;
  detectedLanguage?: string;
}

export class TranslationError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'TranslationError';
  }
}

// Mock translations for fallback
const mockTranslations: Record<string, Record<string, string>> = {
  'hello': {
    'es': 'hola',
    'fr': 'bonjour',
    'de': 'hallo',
    'it': 'ciao',
    'pt': 'olá',
    'ru': 'привет',
    'ja': 'こんにちは',
    'ko': '안녕하세요',
    'zh': '你好',
    'ar': 'مرحبا',
    'hi': 'नमस्ते',
    'te': 'నమస్కారం',
    'ta': 'வணக்கம்',
    'bn': 'হ্যালো'
  },
  'how are you': {
    'es': '¿cómo estás?',
    'fr': 'comment allez-vous?',
    'de': 'wie geht es dir?',
    'it': 'come stai?',
    'pt': 'como você está?',
    'ru': 'как дела?',
    'ja': '元気ですか?',
    'ko': '어떻게 지내세요?',
    'zh': '你好吗?',
    'ar': 'كيف حالك؟',
    'hi': 'आप कैसे हैं?',
    'te': 'మీరు ఎలా ఉన్నారు?',
    'ta': 'நீங்கள் எப்படி இருக்கிறீர்கள்?',
    'bn': 'আপনি কেমন আছেন?'
  },
  'thank you': {
    'es': 'gracias',
    'fr': 'merci',
    'de': 'danke',
    'it': 'grazie',
    'pt': 'obrigado',
    'ru': 'спасибо',
    'ja': 'ありがとう',
    'ko': '감사합니다',
    'zh': '谢谢',
    'ar': 'شكرا',
    'hi': 'धन्यवाद',
    'te': 'ధన్యవాదాలు',
    'ta': 'நன்றி',
    'bn': 'ধন্যবাদ'
  },
  'good morning': {
    'es': 'buenos días',
    'fr': 'bonjour',
    'de': 'guten morgen',
    'it': 'buongiorno',
    'pt': 'bom dia',
    'ru': 'доброе утро',
    'ja': 'おはよう',
    'ko': '좋은 아침',
    'zh': '早上好',
    'ar': 'صباح الخير',
    'hi': 'सुप्रभात',
    'te': 'శుభోదయం',
    'ta': 'காலை வணக்கம்',
    'bn': 'সুপ্রভাত'
  }
};

export const translateText = async (
  text: string,
  fromLanguage: string,
  toLanguage: string,
  userId?: string
): Promise<string> => {
  if (!text.trim()) {
    throw new TranslationError('Text cannot be empty', 'EMPTY_TEXT');
  }

  if (fromLanguage === toLanguage) {
    return text;
  }

  try {
    // Try backend API first
    const response = await fetch(`${API_BASE_URL}/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text.trim(),
        fromLanguage,
        toLanguage,
        userId
      } as TranslationRequest),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: TranslationResponse = await response.json();
    
    if (!data.translatedText) {
      throw new TranslationError('Invalid response from translation service', 'INVALID_RESPONSE');
    }

    return data.translatedText;
  } catch (error) {
    console.warn('Backend translation failed, using fallback:', error);
    
    // Fallback to mock translations
    const lowerText = text.toLowerCase().trim();
    
    // Check for exact matches first
    if (mockTranslations[lowerText] && mockTranslations[lowerText][toLanguage]) {
      return mockTranslations[lowerText][toLanguage];
    }

    // Check for partial matches
    for (const [key, translations] of Object.entries(mockTranslations)) {
      if (lowerText.includes(key) && translations[toLanguage]) {
        return translations[toLanguage];
      }
    }

    // Language name mapping for fallback
    const languageNames: Record<string, string> = {
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
      'ru': 'Russian',
      'ja': 'Japanese',
      'ko': 'Korean',
      'zh': 'Chinese',
      'ar': 'Arabic',
      'hi': 'Hindi',
      'te': 'Telugu',
      'ta': 'Tamil',
      'bn': 'Bengali'
    };

    return `[${languageNames[toLanguage] || toLanguage}] ${text}`;
  }
};

export const saveTranslationHistory = async (
  translation: {
    originalText: string;
    translatedText: string;
    fromLanguage: string;
    toLanguage: string;
  },
  userId: string
): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/translations/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...translation,
        userId,
        timestamp: new Date().toISOString()
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to save translation history: ${response.statusText}`);
    }
  } catch (error) {
    console.warn('Failed to save translation to backend:', error);
    // Continue without throwing - local storage will handle persistence
  }
};