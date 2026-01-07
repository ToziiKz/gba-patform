'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
// MODIFICATION 1 : On utilise le bon client navigateur
import { createClient } from '@/utils/supabase/client'
import {
  ArrowLeft,
  Shield,
  TrendingUp,
  User,
  Users,
  Lock,
  Eye,
  LogOut
} from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'

const teko = Teko({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

// --- COMPOSANT CARTE JOUEUR (Inchangé) ---
function PlayerCard({ joueur }: { joueur: any }) {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const teamLabel = joueur.equipes?.nom || joueur.equipes?.short_name || ''
  const categoryLabel = joueur['sous-categorie'] || ''

  function handleMouseMove({ currentTarget, clientX, clientY }: any) {
    const { left, top } = currentTarget.getBoundingClientRect()
    mouseX.set(clientX - left)
    mouseY.set(clientY - top)
  }

  return (
    <div
      className="group relative rounded-2xl border border-slate-200 bg-white/80 shadow-[0_10px_30px_rgba(15,23,42,0.08)] overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              520px circle at ${mouseX}px ${mouseY}px,
              rgba(0, 101, 189, 0.18),
              transparent 70%
            )
          `,
        }}
      />

      <div className="relative h-full p-6 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            {(teamLabel || categoryLabel) && (
                <div className="flex items-center gap-2 mb-1">
                    {teamLabel && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                            {teamLabel}
                        </span>
                    )}
                    {categoryLabel && (
                        <span className="text-[9px] font-bold text-[#0065BD] uppercase tracking-wider">
                            {categoryLabel}
                        </span>
                    )}
                </div>
            )}
            <span className="text-[10px] font-bold text-[#0065BD] uppercase tracking-[0.3em] mb-2">
              {joueur.poste || 'Joueur'}
            </span>
            <h3 className={`${teko.className} text-3xl font-medium text-slate-900 leading-none uppercase tracking-wide`}>
              {joueur.nom}
            </h3>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">
              {joueur.prenom}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center bg-white/80">
            <span className={`${teko.className} text-lg pt-1 text-slate-700`}>{joueur.note_globale || '-'}</span>
          </div>
        </div>

        <div className="relative mt-6 h-28 flex items-center justify-center">
          <div
            className={`${teko.className} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9rem] font-bold text-transparent opacity-15 select-none pointer-events-none`}
            style={{ WebkitTextStroke: '2px rgba(15,23,42,0.12)' }}
          >
            {joueur.numero || '--'}
          </div>
          <div className="relative z-10 w-20 h-20 bg-gradient-to-b from-white to-slate-100 rounded-full flex items-center justify-center border border-slate-200 shadow-xl group-hover:scale-110 transition-transform duration-500 overflow-hidden">
              {joueur.photo_url ? (
                  <Image src={joueur.photo_url} alt={joueur.nom} fill className="object-cover" />
              ) : (
                  <User size={36} className="text-slate-500" />
              )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-3 gap-2 text-center">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Vitesse</span>
            <span className="text-slate-900 font-bold text-sm">-</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Tir</span>
            <span className="text-slate-900 font-bold text-sm">-</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Phys</span>
            <span className="text-slate-900 font-bold text-sm">-</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- PAGE PRINCIPALE ---
export default function EffectifPage() {
  const router = useRouter()
  // MODIFICATION 2 : Initialisation du client local
  const supabase = createClient()

  const [joueurs, setJoueurs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [teamInfo, setTeamInfo] = useState<any>(null)
  const [isLocked, setIsLocked] = useState(false)
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [userEmail, setUserEmail] = useState<string>('')

  useEffect(() => {
    async function getMySquad() {
      try {
        setLoading(true)
        
        // Ce client local (supabase) sait lire les cookies, donc il trouvera l'user
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
            // Pas de redirect violent pour éviter la boucle infinie
            setLoading(false)
            return
        }
        
        setUserEmail(user.email || '')

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('equipe_id, est_valide, role') 
          .eq('id', user.id)
          .single()

        if (profileError || !profile) {
          console.error("Problème profil:", profileError)
          return
        }

        if (profile.est_valide === false) {
          setIsLocked(true)
          setLoading(false)
          return
        }

        if (profile.role === 'admin') {
            setIsAdminMode(true)
            const { data: allPlayers, error: adminError } = await supabase
                .from('joueurs')
                .select('*, equipes(nom, short_name)')
                .order('equipe_id', { ascending: true })
                .order('nom', { ascending: true })

            if (adminError) console.error("Erreur Admin:", adminError)
            else setJoueurs(allPlayers || [])

            setTeamInfo({ nom: 'Vue Globale Club', short_name: 'ADMIN' })

        } else {
            const myTeamId = profile.equipe_id
            
            if (myTeamId) {
                const { data: myPlayers, error: playersError } = await supabase
                    .from('joueurs')
                    .select('*, equipes(nom, short_name)')
                    .eq('equipe_id', myTeamId)
                    .order('nom', { ascending: true })

                if (playersError) console.error("Erreur joueurs:", playersError)
                else setJoueurs(myPlayers || [])

                const { data: teamData } = await supabase
                    .from('equipes') 
                    .select('*')
                    .eq('id', myTeamId)
                    .single()
                
                if (teamData) setTeamInfo(teamData)
            } else {
                console.warn("Ce coach n'a pas d'équipe.")
            }
        }

      } catch (error) {
        console.error("Crash complet:", error)
      } finally {
        setLoading(false)
      }
    }
    
    getMySquad()
  }, [])

  // MODIFICATION 3 : La déconnexion fonctionne maintenant car elle utilise le bon client
  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh() // Rafraîchit le routeur pour que le Middleware voie que le cookie est parti
    router.push('/')
  }

  // --- RENDU BLOCAGE (Si compte non validé) ---
  if (isLocked) {
    return (
      <main className={`min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white ${inter.className}`}>
        <div className="max-w-md text-center p-8 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-50"></div>
            <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                <Lock className="text-amber-500" size={36} />
            </div>
            <h1 className={`${teko.className} text-5xl uppercase mb-2 tracking-wide`}>Accès en attente</h1>
            <p className="text-slate-400 mb-8 leading-relaxed text-sm">
                Compte créé. En attente de validation admin.
            </p>
            <div className="flex flex-col gap-3">
                <div className="text-[10px] uppercase tracking-[0.3em] text-amber-500/60 font-bold border-t border-white/5 pt-6">
                    Groupement Bruche Ackerland
                </div>
                <button onClick={handleSignOut} className="text-xs text-red-400 hover:text-red-300 transition-colors mt-2">
                    Se déconnecter
                </button>
            </div>
        </div>
      </main>
    )
  }

  // --- RENDU PRINCIPAL ---
  return (
    <main className={`min-h-screen relative overflow-hidden bg-[#f7f5ef] text-slate-900 ${inter.className} selection:bg-[#0065BD] selection:text-white`}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#f7f5ef] via-[#eef3ff] to-[#f7f2ea]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,101,189,0.16),_transparent_55%)]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.08]"></div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12">
        <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="group flex items-center justify-center w-12 h-12 rounded-full border border-slate-200 bg-white/80 hover:bg-[#0065BD] hover:border-[#0065BD] transition-all">
              <ArrowLeft size={18} className="text-slate-600 group-hover:text-white transition-colors" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <Image src="/brand/logo.png" alt="GBA" width={44} height={44} className="h-11 w-11" />
                <div className="text-[10px] uppercase tracking-[0.4em] text-slate-500">Plateforme club</div>
              </div>
              <h1 className={`${teko.className} text-6xl md:text-7xl uppercase leading-[0.8] mt-4`}>
                {teamInfo ? teamInfo.nom : 'Command Center'}
              </h1>
              <p className={`${cinzel.className} text-slate-600 mt-3 max-w-xl flex items-center gap-2`}>
                {isAdminMode && <Eye size={16} className="text-[#0065BD]" />}
                {isAdminMode 
                  ? 'Vue Super-Admin : Accès complet à tous les effectifs du club.' 
                  : `Gestion de l'effectif ${teamInfo ? `- Catégorie ${teamInfo.categorie || teamInfo.short_name || ''}` : ''}`
                }
              </p>
            </div>
          </div>

          {/* --- BLOC INFO USER & DÉCONNEXION --- */}
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3 px-5 py-3 bg-white/80 rounded-2xl border border-slate-200 shadow-sm backdrop-blur-sm">
                <div className="flex flex-col text-right">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-0.5">
                        Connecté en tant que
                    </span>
                    <span className="text-xs font-bold text-[#0065BD]">
                        {userEmail || 'Chargement...'}
                    </span>
                    {teamInfo && (
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5 border-t border-slate-200 pt-0.5">
                             {isAdminMode ? 'Super Admin' : `Staff : ${teamInfo.nom}`}
                        </span>
                    )}
                </div>
                <div className="w-px h-8 bg-slate-200 mx-1"></div>
                <button 
                    onClick={handleSignOut}
                    className="group flex flex-col items-center justify-center text-red-500 hover:text-red-600 transition-colors"
                    title="Se déconnecter"
                >
                    <LogOut size={18} className="group-hover:scale-110 transition-transform"/>
                    <span className="text-[8px] uppercase font-bold tracking-widest mt-1 opacity-60 group-hover:opacity-100">Sortir</span>
                </button>
            </div>
          </div>

        </header>

        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">
                {isAdminMode ? 'Total Club' : 'Effectif'}
            </div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>{joueurs.length}</div>
            <div className="text-sm text-slate-500">Joueurs actifs</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Presence</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>--%</div>
            <div className="text-sm text-slate-500">En attente</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Blessures</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>0</div>
            <div className="text-sm text-slate-500">Suivi actif</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Prochain Match</div>
            <div className={`${teko.className} text-2xl mt-3 text-slate-900 uppercase`}>Dimanche</div>
            <div className="text-sm text-slate-500">15:00</div>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Effectif</span>
              <h2 className={`${teko.className} text-5xl uppercase leading-[0.9]`}>
                  {isAdminMode ? 'Base Joueurs Complète' : 'Votre Équipe'}
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-slate-500">
              <Users size={14} className="text-[#0065BD]" />
              {joueurs.length} Joueurs chargés
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
                <div className="animate-spin w-8 h-8 border-2 border-[#0065BD] border-t-transparent rounded-full mx-auto mb-4"></div>
                <div className="text-slate-400 uppercase tracking-[0.3em] text-xs">Synchronisation...</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div className="border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-10 hover:bg-white/70 hover:border-slate-400 transition-all cursor-pointer group min-h-[400px]">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-inner">
                  <span className="text-4xl text-slate-400 font-light pb-2">+</span>
                </div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 group-hover:text-slate-700 font-bold">Ajouter un joueur</p>
              </div>

              {joueurs.length > 0 ? (
                  joueurs.map((joueur) => (
                    <PlayerCard key={joueur.id} joueur={joueur} />
                  ))
              ) : (
                  <div className="col-span-full py-10 text-center text-slate-400 italic">
                      Aucun joueur trouvé pour cette sélection.
                      {!isAdminMode && <><br/>Vérifiez que les joueurs ont bien été importés avec le bon ID d'équipe.</>}
                  </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}