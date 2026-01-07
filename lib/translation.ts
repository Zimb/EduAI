export const SUPPORTED_LANGUAGES = [
  { code: 'fr', name: 'Français', nativeName: 'Français' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
] as const

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]['code']

// Cache pour les traductions
const translationCache = new Map<string, string>()

/**
 * Traduit un texte via Claude (OpenRouter) avec mise en cache
 */
export async function translateText(
  text: string,
  targetLanguage: LanguageCode
): Promise<string> {
  if (targetLanguage === 'fr') return text // Pas de traduction pour le français (langue source)

  const cacheKey = `${targetLanguage}:${text}`
  
  // Vérifier le cache en mémoire
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!
  }

  // Vérifier le cache localStorage (côté client uniquement)
  if (typeof window !== 'undefined') {
    const cached = localStorage.getItem(cacheKey)
    if (cached) {
      translationCache.set(cacheKey, cached)
      return cached
    }
  }

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLanguage }),
    })

    if (!response.ok) {
      throw new Error('Translation failed')
    }

    const { translation } = await response.json()
    
    // Mettre en cache
    translationCache.set(cacheKey, translation)
    if (typeof window !== 'undefined') {
      localStorage.setItem(cacheKey, translation)
    }

    return translation
  } catch (error) {
    console.error('Translation error:', error)
    return text // Retourner le texte original en cas d'erreur
  }
}

/**
 * Obtient la langue préférée depuis les cookies ou le navigateur
 */
export function getPreferredLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'fr'

  // Vérifier le cookie
  const cookies = document.cookie.split(';')
  const langCookie = cookies.find((c) => c.trim().startsWith('preferred-language='))
  if (langCookie) {
    const lang = langCookie.split('=')[1].trim() as LanguageCode
    if (SUPPORTED_LANGUAGES.some((l) => l.code === lang)) {
      return lang
    }
  }

  // Détecter depuis le navigateur
  const browserLang = navigator.language.split('-')[0]
  if (SUPPORTED_LANGUAGES.some((l) => l.code === browserLang)) {
    return browserLang as LanguageCode
  }

  return 'fr'
}

/**
 * Change la langue préférée
 */
export function setPreferredLanguage(language: LanguageCode) {
  document.cookie = `preferred-language=${language}; path=/; max-age=${60 * 60 * 24 * 365}`
  // Vider le cache de traduction
  translationCache.clear()
  if (typeof window !== 'undefined') {
    localStorage.clear()
  }
}
