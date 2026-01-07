import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // 1. On crée une réponse vide au départ
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // 2. Configuration du client Supabase
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          // Astuce : On met à jour la requête ET la réponse
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // 3. Rafraîchir la session si nécessaire (C'est ce qui manquait peut-être)
  const { data: { user } } = await supabase.auth.getUser()

  // --- LOGIQUE DE PROTECTION ---
  if (request.nextUrl.pathname.startsWith('/admin')) {
    
    // Si pas connecté
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url)) // Ou ta page d'accueil '/'
    }

    // Si pas le bon email (Sécurité Admin)
    if (user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
       return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // 4. IMPORTANT : Retourner la réponse modifiée (qui contient les cookies rafraîchis)
  return response
}

export const config = {
  matcher: ['/admin/:path*'],
}