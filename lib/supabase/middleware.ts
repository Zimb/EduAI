import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protéger les routes qui nécessitent une authentification
  const protectedRoutes = ['/dashboard', '/questionnaire', '/plan']
  const isProtectedRoute = protectedRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  )

  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  // Rediriger les utilisateurs connectés depuis /auth vers /dashboard
  if (request.nextUrl.pathname.startsWith('/auth') && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  // Détecter la langue du navigateur
  const acceptLanguage = request.headers.get('accept-language')
  let detectedLanguage = 'fr' // langue par défaut

  if (acceptLanguage) {
    const languages = acceptLanguage.split(',').map((lang) => {
      const [code] = lang.trim().split(';')
      return code.split('-')[0]
    })

    // Langues supportées
    const supportedLanguages = [
      'fr', 'en', 'es', 'de', 'it', 'pt', 
      'zh', 'ja', 'ko', 'ar', 'ru', 'nl', 'pl'
    ]

    detectedLanguage = languages.find((lang) => supportedLanguages.includes(lang)) || 'fr'
  }

  // Stocker la langue détectée dans un cookie si elle n'existe pas
  if (!request.cookies.get('preferred-language')) {
    response.cookies.set('preferred-language', detectedLanguage, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 an
    })
  }

  return response
}
