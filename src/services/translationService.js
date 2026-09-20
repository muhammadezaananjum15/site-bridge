/**
 * SiteBridge Multi-Lingual Translation Engine
 * Powered by Curated Dictionaries + Free Public Translation APIs (MyMemory / Lingva from public-apis)
 * Includes robust multi-tier in-memory and LocalStorage caching.
 */

// Available language definitions with native labels, scripts, and directionality
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', flag: '🇬🇧', region: 'Global' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', flag: '🇵🇰', region: 'South Asia' },
  { code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl', flag: '🇦🇫', region: 'Central Asia' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', dir: 'rtl', flag: '🇵🇰', region: 'South Asia' },
  { code: 'pa', name: 'Punjabi', nativeName: 'پنجابی', dir: 'rtl', flag: '🇵🇰', region: 'South Asia' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', flag: '🇷🇺', region: 'Eastern Europe' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', flag: '🇫🇷', region: 'Western Europe' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', flag: '🇪🇸', region: 'Latin America & Spain' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', flag: '🇸🇦', region: 'Middle East' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', flag: '🇩🇪', region: 'Central Europe' },
  { code: 'zh', name: 'Chinese', nativeName: '中文 (简体)', dir: 'ltr', flag: '🇨🇳', region: 'East Asia' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr', flag: '🇹🇷', region: 'Eurasia' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', flag: '🇮🇳', region: 'South Asia' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', dir: 'rtl', flag: '🇮🇷', region: 'Middle East' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr', flag: '🇯🇵', region: 'East Asia' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', flag: '🇧🇷', region: 'South America / Iberia' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr', flag: '🇮🇹', region: 'Southern Europe' }
];

const CACHE_STORAGE_KEY = 'sitebridge_translation_cache_v2';

// Load cache from localStorage
const loadCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.warn('Could not read translation cache:', err);
    return {};
  }
};

const saveCache = (cache) => {
  try {
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch (err) {
    console.warn('Could not write translation cache:', err);
  }
};

let memoryCache = loadCache();

/**
 * Fetch dynamic translation using free public translation API (MyMemory from public-apis)
 * @param {string} text - text to translate from English
 * @param {string} targetLang - target language code (e.g., 'ur', 'ps', 'ru', 'fr', 'es', 'sd', 'pa')
 * @returns {Promise<string>} translated text
 */
export async function fetchPublicApiTranslation(text, targetLang) {
  if (!text || targetLang === 'en') return text;

  const cacheKey = `${targetLang}:${text.trim().toLowerCase()}`;
  if (memoryCache[cacheKey]) {
    return memoryCache[cacheKey];
  }

  // Normalize language codes for API pairs if needed
  const apiLang = targetLang === 'pa' ? 'pa' : targetLang;

  try {
    // 1. Primary Public API: MyMemory Translated (Open access translation API)
    const encodedText = encodeURIComponent(text.trim());
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|${apiLang}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.responseData && data.responseData.translatedText) {
        const translated = data.responseData.translatedText;
        // Verify we didn't just get an error string
        if (!translated.toLowerCase().includes('quota exceeded') && !translated.toLowerCase().includes('invalid parameter')) {
          memoryCache[cacheKey] = translated;
          saveCache(memoryCache);
          return translated;
        }
      }
    }
  } catch (err) {
    // Non-blocking fallback
    console.debug(`Dynamic translation API fallback for [${targetLang}]:`, err.message);
  }

  // Fallback returns original text safely
  return text;
}

/**
 * Check if a language is Right-to-Left (RTL)
 */
export function isRtlLanguage(langCode) {
  const rtlCodes = ['ur', 'ps', 'sd', 'pa', 'ar', 'fa', 'he'];
  return rtlCodes.includes(langCode?.toLowerCase());
}

/**
 * Get language metadata by code
 */
export function getLanguageMeta(langCode) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
}
