import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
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

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL

  // --- 1. PROTECTION DU GOD MODE (/admin) ---
  if (path.startsWith('/admin')) {
    // Si pas connecté
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    // Si connecté mais PAS l'admin (Nathan essaie d'aller sur /admin)
    if (user.email !== adminEmail) {
       // On le renvoie vers son espace à lui
       return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // --- 2. PROTECTION DU DASHBOARD COACH (/dashboard) ---
  if (path.startsWith('/dashboard')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    // Ici, on laisse passer tout le monde connecté (Toi ET Nathan)
  }

  // --- 3. REDIRECTION INTELLIGENTE (Si déjà connecté) ---
  // Si on essaie d'aller sur Login alors qu'on est déjà connecté
  if (user && (path === '/login' || path === '/inscription')) {
      
      // Si c'est TOI -> Admin
      if (user.email === adminEmail) {
          return NextResponse.redirect(new URL('/admin', request.url))
      } 
      // Si c'est NATHAN (ou autre) -> Dashboard classique
      else {
          return NextResponse.redirect(new URL('/dashboard', request.url))
      }
  }

  return response
}

export const config = {
  // On surveille Admin, Dashboard, Login et Inscription
  matcher: ['/admin/:path*', '/dashboard/:path*', '/login', '/inscription'],
}