'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, Mail, ArrowRight, Sparkles, Shield, Flame, Crown } from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
// MODIFICATION ICI : On importe le createClient du navigateur
import { createClient } from '@/utils/supabase/client'

const teko = Teko({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

export default function LoginPage() {
  const router = useRouter()
  
  // MODIFICATION ICI : On initialise le client qui gère les cookies
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ensureProfile = async (user: { id: string; user_metadata?: Record<string, any> }) => {
    // Cette fonction utilise maintenant le bon client 'supabase' défini plus haut
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, equipe_id')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      console.warn('Erreur chargement profil:', profileError.message)
      return
    }

    const equipeId = user.user_metadata?.equipe_id ?? null

    if (!profile) {
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({ id: user.id, equipe_id: equipeId })

      if (insertError) {
        console.warn('Erreur creation profil:', insertError.message)
      }
      return
    }

    if (profile.equipe_id == null && equipeId) {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ equipe_id: equipeId })
        .eq('id', user.id)

      if (updateError) {
        console.warn('Erreur mise a jour equipe:', updateError.message)
      }
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Connexion avec le client navigateur -> Dépose le cookie
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      if (data.user) {
        await ensureProfile(data.user)
      }
      // Vital : Rafraîchir pour que le Middleware voie le cookie
      router.refresh()
      router.push('/dashboard') // Ou '/admin' selon ta préférence
    }
  }

  return (
    <main className={`min-h-screen relative overflow-hidden bg-[#020202] text-white ${inter.className}`}>
      <div className="absolute inset-0">
        <Image src="/brand/hero.jpg" alt="GBA" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-[#020202]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,101,189,0.4),_transparent_60%)]"></div>
        <div className="absolute inset-0 bg-grid opacity-[0.08] mix-blend-overlay"></div>
        <div className="absolute -top-[10%] right-[-10%] w-[50vw] h-[50vw] bg-white/10 blur-[200px] rounded-full opacity-60 animate-[pulse-glow_14s_ease-in-out_infinite]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-16">
        <div className="flex items-center justify-between">
          <Link href="/" className={`${teko.className} text-lg md:text-xl font-medium tracking-widest uppercase hover:text-[#0065BD] transition-colors`}>
            Groupement Bruche Ackerland
          </Link>
          <Link href="/" className="text-xs uppercase tracking-[0.3em] text-white/60 hover:text-white transition-colors">
            Retour au site
          </Link>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-[1.1fr_0.9fr] items-center">
          <div>
            <div className="flex items-center gap-4">
              <Image src="/brand/logo.png" alt="GBA" width={70} height={70} className="h-14 w-auto drop-shadow-2xl" />
              <div>
                <div className={`${teko.className} text-3xl uppercase`}>GBA</div>
                <div className="text-[10px] uppercase tracking-[0.4em] text-white/50">Acces club</div>
              </div>
            </div>

            <h1 className={`${teko.className} text-5xl md:text-7xl uppercase leading-[0.9] mt-8`}>
              La porte du club
            </h1>
            <p className={`${cinzel.className} text-lg text-white/70 mt-5 max-w-xl`}>
              L'intranet est reserve aux equipes, staff et benevoles. Entrez avec discipline, serment et impact.
            </p>

            <div className="inline-flex items-center gap-2 mt-6 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/60">
              <Sparkles size={14} className="text-[#0065BD]" />
              Acces securise
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Shield size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Identite</div>
                <p className="text-xs text-white/60 mt-2">Un blason, un territoire, une voix.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Flame size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Ferveur</div>
                <p className="text-xs text-white/60 mt-2">L'energie d'un groupe qui ne lache rien.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Crown size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Excellence</div>
                <p className="text-xs text-white/60 mt-2">Le standard monte, match apres match.</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-b from-white/20 via-white/10 to-transparent opacity-70 blur-2xl"></div>
            <div className="relative rounded-3xl border border-white/10 bg-black/70 backdrop-blur-xl p-8 md:p-10 shadow-2xl">
              <div className="mb-6">
                <span className="text-[10px] uppercase tracking-[0.4em] text-white/50">GBA access</span>
                <h2 className={`${teko.className} text-4xl uppercase mt-2`}>Connexion</h2>
                <p className="text-sm text-white/60 mt-2">Identifiants valides requis pour entrer.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-white/40" size={18} />
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-white/40" size={18} />
                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                    required
                  />
                </div>

                {error && (
                  <div role="alert" className="text-red-300 text-sm text-center bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full font-bold py-3 rounded-xl flex items-center justify-center gap-2 uppercase tracking-[0.2em] text-xs transition-all ${
                    loading
                      ? 'bg-white/10 text-white/60 cursor-not-allowed'
                      : 'bg-[#0065BD] text-white hover:bg-white hover:text-[#0065BD]'
                  }`}
                >
                  {loading ? 'Verification...' : 'Entrer'}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              <div className="text-xs text-white/50 text-center mt-6 space-y-2">
                <div>Besoin d'un acces ? Contact club.</div>
                <div>
                  Pas encore de compte ?{' '}
                  <Link href="/inscription" className="text-white hover:text-[#0065BD] transition-colors">
                    Inscription coach
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}