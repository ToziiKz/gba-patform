'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Crown, Flame, Lock, Mail, Shield, Sparkles, User } from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { supabase } from '@/utils/supabase'

const teko = Teko({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

type Team = {
  id: string
  nom: string
  categorie?: string | null
}

export default function InscriptionPage() {
  const router = useRouter()
  
  // États du formulaire
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  // États de sélection d'équipe
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [teams, setTeams] = useState<Team[]>([])
  const [teamsLoading, setTeamsLoading] = useState(true)
  const [teamsError, setTeamsError] = useState<string | null>(null)
  
  // États de soumission
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Chargement des équipes au démarrage
  useEffect(() => {
    let active = true

    async function loadTeams() {
      setTeamsLoading(true)
      setTeamsError(null)

      const { data, error } = await supabase
        .from('equipes')
        .select('id, nom, short_name')
        .order('nom', { ascending: true })

      if (!active) return

      if (error) {
        console.error('Erreur équipes:', error)
        setTeamsError('Impossible de charger les équipes pour le moment.')
        setTeams([])
      } else {
        setTeams(data || [])
      }

      setTeamsLoading(false)
    }

    loadTeams()

    return () => {
      active = false
    }
  }, [])

  // Gestion de l'inscription
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    // 1. Validation basique
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      setLoading(false)
      return
    }

    const cleanPrenom = prenom.trim()
    const cleanNom = nom.trim()
    
    // 2. Préparation des métadonnées pour le Trigger SQL
    // Le trigger va lire 'equipe_id' ici et l'insérer dans la table profiles automatiquement
    const metadata: Record<string, any> = {
      role: 'coach',
      prenom: cleanPrenom,
      nom: cleanNom,
    }

    if (cleanPrenom && cleanNom) {
      metadata.full_name = `${cleanPrenom} ${cleanNom}`
    }

    if (selectedTeam) {
      metadata.equipe_id = selectedTeam // C'est cette ligne qui fait le lien !
    }

    try {
      // 3. Appel à Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata, // Envoi du paquet au serveur
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (error) throw error

      // 4. Gestion de la réussite
      if (data.session) {
        // Si l'auto-confirm est activé ou si la session est ouverte
        router.push('/dashboard')
        router.refresh()
      } else {
        // Si l'email confirmation est requis
        setSuccess('Inscription réussie ! Vérifiez vos emails pour activer le compte.')
      }

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'inscription.")
    } finally {
      setLoading(false)
    }
  }

  const selectedTeamLabel = selectedTeam
    ? teams.find((team) => team.id === selectedTeam)?.nom || 'Équipe sélectionnée'
    : 'Affectation club'

  return (
    <main className={`min-h-screen relative overflow-hidden bg-[#020202] text-white ${inter.className}`}>
      {/* --- BACKGROUND --- */}
      <div className="absolute inset-0">
        <Image src="/brand/hero.jpg" alt="GBA" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-[#020202]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,101,189,0.4),_transparent_60%)]"></div>
        <div className="absolute inset-0 bg-grid opacity-[0.08] mix-blend-overlay"></div>
        <div className="absolute -top-[10%] right-[-10%] w-[50vw] h-[50vw] bg-white/10 blur-[200px] rounded-full opacity-60 animate-[pulse-glow_14s_ease-in-out_infinite]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-16">
        
        {/* --- NAVBAR SIMPLE --- */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className={`${teko.className} text-lg md:text-xl font-medium tracking-widest uppercase hover:text-[#0065BD] transition-colors`}>
            Groupement Bruche Ackerland
          </Link>
          <div className="flex items-center gap-6 text-xs uppercase tracking-[0.3em]">
            <Link href="/login" className="text-white/70 hover:text-white transition-colors">
              Connexion
            </Link>
            <Link href="/" className="text-white/60 hover:text-white transition-colors">
              Retour au site
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-[1.1fr_0.9fr] items-center">
          
          {/* --- COLONNE GAUCHE (INFO) --- */}
          <div>
            <div className="flex items-center gap-4">
              <Image src="/brand/logo.png" alt="GBA" width={70} height={70} className="h-14 w-auto drop-shadow-2xl" />
              <div>
                <div className={`${teko.className} text-3xl uppercase`}>GBA</div>
                <div className="text-[10px] uppercase tracking-[0.4em] text-white/50">Accès coach</div>
              </div>
            </div>

            <h1 className={`${teko.className} text-5xl md:text-7xl uppercase leading-[0.9] mt-8`}>
              Inscription coach
            </h1>
            <p className={`${cinzel.className} text-lg text-white/70 mt-5 max-w-xl`}>
              Créez votre accès et prenez la main sur votre effectif. L'équipe peut être attribuée par le club ou choisie ici.
            </p>

            <div className="inline-flex items-center gap-2 mt-6 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/60">
              <Sparkles size={14} className="text-[#0065BD]" />
              Demande d'accès
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Shield size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Encadrement</div>
                <p className="text-xs text-white/60 mt-2">Planifie les séances et anime le groupe.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Flame size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Transmission</div>
                <p className="text-xs text-white/60 mt-2">Des valeurs claires et une progression continue.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                <Crown size={18} className="text-[#0065BD]" />
                <div className={`${teko.className} text-xl uppercase mt-3`}>Impact</div>
                <p className="text-xs text-white/60 mt-2">Objectifs, performance et esprit collectif.</p>
              </div>
            </div>
          </div>

          {/* --- COLONNE DROITE (FORMULAIRE) --- */}
          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-b from-white/20 via-white/10 to-transparent opacity-70 blur-2xl"></div>
            <div className="relative rounded-3xl border border-white/10 bg-black/70 backdrop-blur-xl p-8 md:p-10 shadow-2xl">
              <div className="mb-6">
                <span className="text-[10px] uppercase tracking-[0.4em] text-white/50">GBA access</span>
                <h2 className={`${teko.className} text-4xl uppercase mt-2`}>Inscription</h2>
                <p className="text-sm text-white/60 mt-2">Création d'un compte coach.</p>
              </div>

              <form onSubmit={handleSignUp} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-white/40" size={18} />
                    <input
                      type="text"
                      autoComplete="given-name"
                      placeholder="Prénom"
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                      required
                    />
                  </div>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-white/40" size={18} />
                    <input
                      type="text"
                      autoComplete="family-name"
                      placeholder="Nom"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                      required
                    />
                  </div>
                </div>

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
                    autoComplete="new-password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                    minLength={6}
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-white/40" size={18} />
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirmer le mot de passe"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-white placeholder:text-white/40 focus:outline-none focus:border-[#0065BD] focus:ring-2 focus:ring-[#0065BD]/30 transition"
                    minLength={6}
                    required
                  />
                </div>

                {/* --- SÉLECTION ÉQUIPE --- */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.4em] text-white/50">Équipe (optionnel)</span>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">{selectedTeamLabel}</span>
                  </div>
                  <p className="text-xs text-white/60">
                    Laissez le club attribuer l'équipe ou choisissez-la visuellement.
                  </p>
                  
                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Bouton "Affectation Club" (Null) */}
                    <button
                      type="button"
                      onClick={() => setSelectedTeam(null)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        selectedTeam === null
                          ? 'border-[#0065BD] bg-[#0065BD]/15 shadow-[0_0_0_1px_rgba(0,101,189,0.4)]'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">Option</div>
                      <div className={`${teko.className} text-2xl uppercase mt-2`}>Affectation club</div>
                      <p className="text-xs text-white/60 mt-2">Le club valide votre équipe.</p>
                    </button>

                    {/* Loading State */}
                    {teamsLoading && (
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs uppercase tracking-[0.3em] text-white/50 flex items-center justify-center">
                        Chargement...
                      </div>
                    )}

                    {/* Liste des équipes */}
                    {!teamsLoading && !teamsError && teams.map((team) => (
                        <button
                          key={team.id}
                          type="button"
                          onClick={() => setSelectedTeam(team.id)}
                          className={`rounded-2xl border p-4 text-left transition-all ${
                            selectedTeam === team.id
                              ? 'border-[#0065BD] bg-[#0065BD]/15 shadow-[0_0_0_1px_rgba(0,101,189,0.4)]'
                              : 'border-white/10 bg-white/5 hover:border-white/30'
                          }`}
                        >
                          <div className="text-[10px] uppercase tracking-[0.3em] text-white/50">{team.short_name || 'Équipe'}</div>
                          <div className={`${teko.className} text-2xl uppercase mt-2`}>{team.nom}</div>
                          <p className="text-xs text-white/60 mt-2">Choisir cette équipe</p>
                        </button>
                      ))}
                  </div>
                </div>

                {/* --- FEEDBACK MESSAGES --- */}
                {error && (
                  <div role="alert" className="text-red-300 text-sm text-center bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
                    {error}
                  </div>
                )}

                {success && (
                  <div role="status" className="text-emerald-200 text-sm text-center bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl">
                    {success}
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
                  {loading ? 'Inscription...' : 'Créer le compte'}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              <div className="text-xs text-white/50 text-center mt-6">
                Déjà un accès ?{' '}
                <Link href="/login" className="text-white hover:text-[#0065BD] transition-colors">
                  Connexion
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}