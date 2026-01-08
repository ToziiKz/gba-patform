'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import {
  ArrowLeft, Users, Lock, Eye, LogOut, AlertTriangle, 
  X, CheckCircle2, AlertCircle, Save, User, Tag, Layers, Shield
} from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'

const teko = Teko({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

// --- TYPE MISE À JOUR ---
type PlayerForm = {
    id?: number
    nom: string
    prenom: string
    categorie: string
    sous_categorie: string
    equipe_id?: string | number | null
    numero?: string 
    poste?: string
}

function PlayerCard({ joueur, onClick }: { joueur: any, onClick: () => void }) {
    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)
  
    const teamLabel = joueur.equipes?.nom || joueur.equipes?.short_name || ''
    const categoryLabel = joueur.sous_categorie || joueur.categorie || ''
  
    function handleMouseMove({ currentTarget, clientX, clientY }: any) {
      const { left, top } = currentTarget.getBoundingClientRect()
      mouseX.set(clientX - left)
      mouseY.set(clientY - top)
    }
  
    return (
      <div
        onClick={onClick}
        className="group relative rounded-2xl border border-slate-200 bg-white/80 shadow-[0_10px_30px_rgba(15,23,42,0.08)] overflow-hidden cursor-pointer hover:border-[#0065BD]/50 transition-colors"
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
            <div className={`${teko.className} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9rem] font-bold text-transparent opacity-15 select-none pointer-events-none`}
              style={{ WebkitTextStroke: '2px rgba(15,23,42,0.12)' }}>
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
        </div>
      </div>
    )
  }


export default function EffectifPage() {
  const router = useRouter()
  const supabase = createClient()

  // STATES
  const [joueurs, setJoueurs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [teamInfo, setTeamInfo] = useState<any>(null)
  const [allTeams, setAllTeams] = useState<any[]>([]) // Pour l'Admin

  // Listes dynamiques pour les dropdowns
  const [categoriesList, setCategoriesList] = useState<string[]>([])
  const [subCategoriesList, setSubCategoriesList] = useState<string[]>([])

  const [isLocked, setIsLocked] = useState(false)
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [userEmail, setUserEmail] = useState<string>('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  
  // STATES MODALE
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState<PlayerForm>({ nom: '', prenom: '', categorie: '', sous_categorie: '', equipe_id: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null)
  
  const [timeoutError, setTimeoutError] = useState(false)

  useEffect(() => {
    let isMounted = true;
    const safetyTimer = setTimeout(() => {
        if (isMounted) {
            setLoading(false);
            setTimeoutError(true);
        }
    }, 5000);

    async function getMySquad() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !user) {
            if (isMounted) setLoading(false);
            return
        }
        
        if (isMounted) {
            setUserEmail(user.email || '')
            setCurrentUserId(user.id)
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('equipe_id, est_valide, role') 
          .eq('id', user.id)
          .single()

        if (profileError) console.error("Erreur Profil:", profileError);

        if (profile && profile.est_valide === false) {
          if (isMounted) { setIsLocked(true); setLoading(false); }
          return
        }

        let playersData: any[] = []

        // --- CAS ADMIN ---
        if (profile && profile.role === 'admin') {
            if (isMounted) setIsAdminMode(true)
            
            // 1. Charger TOUS les joueurs
            const { data: allPlayers } = await supabase
                .from('joueurs')
                .select('*, equipes(nom, short_name)')
                .order('equipe_id', { ascending: true })
                .order('nom', { ascending: true })
            
            playersData = allPlayers || []

            // 2. Charger TOUTES les équipes pour le select
            const { data: teamsList } = await supabase
                .from('equipes')
                .select('id, nom, short_name')
                .order('nom')

            if (isMounted) {
                setTeamInfo({ id: null, nom: 'Vue Globale Club', short_name: 'ADMIN' })
                setAllTeams(teamsList || [])
            }

        } 
        // --- CAS COACH ---
        else if (profile) {
            const myTeamId = profile.equipe_id
            
            if (myTeamId) {
                const { data: myPlayers } = await supabase
                    .from('joueurs')
                    .select('*, equipes(nom, short_name)')
                    .eq('equipe_id', myTeamId)
                    .order('nom', { ascending: true })

                playersData = myPlayers || []

                const { data: teamData } = await supabase
                    .from('equipes') 
                    .select('*')
                    .eq('id', myTeamId)
                    .single()
                
                if (isMounted && teamData) setTeamInfo(teamData)
            }
        }

        // --- TRAITEMENT COMMUN : Extraction des catégories existantes ---
        if (isMounted) {
            setJoueurs(playersData)

            // Extraction des valeurs uniques (Set) + Tri
            const uniqueCats = Array.from(new Set(playersData.map((p: any) => p.categorie).filter(Boolean))).sort() as string[]
            const uniqueSubCats = Array.from(new Set(playersData.map((p: any) => p.sous_categorie).filter(Boolean))).sort() as string[]
            
            setCategoriesList(uniqueCats)
            setSubCategoriesList(uniqueSubCats)
        }

      } catch (error) {
        console.error("Crash complet:", error)
      } finally {
        if (isMounted) {
            setLoading(false)
            clearTimeout(safetyTimer)
        }
      }
    }
    getMySquad()
    return () => { isMounted = false; clearTimeout(safetyTimer); }
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
    router.push('/')
  }

  // --- LOGIQUE MODALE ---
  const openNewPlayer = () => {
    setFormData({ nom: '', prenom: '', categorie: '', sous_categorie: '', equipe_id: '' }) 
    setIsModalOpen(true)
    setNotification(null)
  }

  const openEditPlayer = (joueur: any) => {
    setFormData({ 
        id: joueur.id,
        nom: joueur.nom, 
        prenom: joueur.prenom,
        categorie: joueur.categorie || '',
        sous_categorie: joueur.sous_categorie || '',
        equipe_id: joueur.equipe_id || ''
    })
    setIsModalOpen(true)
    setNotification(null)
  }

  // --- LOGIQUE SAUVEGARDE ---
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
        const targetTeamId = isAdminMode ? formData.equipe_id : teamInfo?.id

        if (!targetTeamId) {
            throw new Error("Veuillez assigner une équipe à ce joueur.")
        }

        const payload = {
            nom: formData.nom.toUpperCase(),
            prenom: formData.prenom,
            categorie: formData.categorie,
            sous_categorie: formData.sous_categorie,
            numero: null, 
            poste: null,  
            equipe_id: targetTeamId 
        }

        if (isAdminMode) {
             let error;
             if (formData.id) {
                 const { error: err } = await supabase.from('joueurs').update(payload).eq('id', formData.id)
                 error = err
             } else {
                 const { error: err } = await supabase.from('joueurs').insert(payload)
                 error = err
             }
             if (error) throw error
             setNotification({ msg: "Mise à jour effectuée (Mode Admin).", type: 'success' })
             setTimeout(() => { window.location.reload() }, 1000)
             return
        }

        // Cas Coach
        if (!currentUserId) throw new Error("Session invalide. Rechargez la page.")
        
        const typeAction = formData.id ? 'MODIFICATION' : 'CREATION'
        const requestPayload = {
            type: typeAction,
            statut: 'EN_ATTENTE',
            coach_id: currentUserId,
            equipe_id: targetTeamId, 
            joueur_id: formData.id || null,
            donnees: payload
        }

        const { error } = await supabase.from('demandes_joueurs').insert(requestPayload)
        if (error) throw error

        setNotification({ 
            msg: "Demande envoyée à l'admin pour validation.", 
            type: 'success' 
        })
        setTimeout(() => { setIsModalOpen(false); setNotification(null) }, 2000)

    } catch (error: any) {
        setNotification({ msg: "Erreur : " + error.message, type: 'error' })
    } finally {
        setIsSubmitting(false)
    }
  }

  // ... (Rendus de secours)
  if (timeoutError && loading === false && joueurs.length === 0 && !teamInfo) {
      return (
        <main className={`min-h-screen flex items-center justify-center bg-[#f7f5ef] text-slate-900 ${inter.className}`}>
            <div className="text-center p-8">
                <AlertTriangle className="text-amber-500 w-12 h-12 mx-auto mb-4" />
                <h2 className={`${teko.className} text-3xl uppercase`}>Connexion lente</h2>
                <button onClick={() => window.location.reload()} className="bg-[#0065BD] text-white px-6 py-2 rounded-lg font-bold uppercase text-xs">Réessayer</button>
            </div>
        </main>
      )
  }

  if (isLocked) {
    return (
      <main className={`min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white ${inter.className}`}>
        <div className="max-w-md text-center p-8 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md">
            <Lock className="text-amber-500 mx-auto mb-6" size={36} />
            <h1 className={`${teko.className} text-5xl uppercase mb-2`}>Accès en attente</h1>
            <p className="text-slate-400 mb-8 text-sm">Compte créé. En attente de validation admin.</p>
            <button onClick={handleSignOut} className="text-xs text-red-400 underline">Se déconnecter</button>
        </div>
      </main>
    )
  }

  return (
    <>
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
                {isAdminMode ? 'Vue Super-Admin : Accès complet.' : `Gestion de l'effectif`}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3 px-5 py-3 bg-white/80 rounded-2xl border border-slate-200 shadow-sm backdrop-blur-sm">
                <div className="flex flex-col text-right">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mb-0.5">Connecté en tant que</span>
                    <span className="text-xs font-bold text-[#0065BD]">{userEmail || 'Chargement...'}</span>
                    {teamInfo && (
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5 border-t border-slate-200 pt-0.5">
                             {isAdminMode ? 'Super Admin' : `Staff : ${teamInfo.nom}`}
                        </span>
                    )}
                </div>
                <div className="w-px h-8 bg-slate-200 mx-1"></div>
                <button onClick={handleSignOut} className="group flex flex-col items-center justify-center text-red-500 hover:text-red-600 transition-colors" title="Se déconnecter">
                    <LogOut size={18} className="group-hover:scale-110 transition-transform"/>
                    <span className="text-[8px] uppercase font-bold tracking-widest mt-1 opacity-60 group-hover:opacity-100">Sortir</span>
                </button>
            </div>
          </div>
        </header>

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
              
              <button 
                 type="button"
                 onClick={openNewPlayer} 
                 className="border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-10 hover:bg-white/70 hover:border-slate-400 transition-all cursor-pointer group min-h-[400px] w-full"
              >
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-inner">
                  <span className="text-4xl text-slate-400 font-light pb-2">+</span>
                </div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 group-hover:text-slate-700 font-bold">Ajouter un joueur</p>
              </button>

              {joueurs.length > 0 ? (
                  joueurs.map((joueur) => (
                    <PlayerCard key={joueur.id} joueur={joueur} onClick={() => openEditPlayer(joueur)} />
                  ))
              ) : (
                  <div className="col-span-full py-10 text-center text-slate-400 italic">
                      Aucun joueur trouvé.
                  </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>

    {/* --- MODALE --- */}
    {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
            >
                <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex justify-between items-center">
                    <div>
                        <h3 className={`${teko.className} text-3xl uppercase text-slate-900`}>
                            {formData.id ? 'Modifier Joueur' : 'Nouveau Joueur'}
                        </h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">
                            {isAdminMode ? 'Modification Directe' : 'Demande de validation'}
                        </p>
                    </div>
                    <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
                </div>

                <form onSubmit={handleSave} className="p-8 space-y-5">
                    
                    {/* SI ADMIN : SELECTEUR D'ÉQUIPE */}
                    {isAdminMode && (
                        <div className="mb-2">
                             <label className="text-[10px] uppercase tracking-widest text-[#0065BD] font-bold mb-1 block flex items-center gap-1"><Shield size={10}/> Affectation Équipe (Admin)</label>
                             <select 
                                required
                                value={formData.equipe_id || ''}
                                onChange={e => setFormData({...formData, equipe_id: e.target.value})}
                                className="w-full bg-blue-50/50 border border-blue-200 rounded-lg p-3 outline-none focus:border-[#0065BD] text-slate-900 uppercase font-bold text-sm appearance-none"
                             >
                                <option value="" disabled>-- Choisir une équipe --</option>
                                {allTeams.map(t => (
                                    <option key={t.id} value={t.id}>{t.nom}</option>
                                ))}
                             </select>
                        </div>
                    )}

                    {/* NOM / PRENOM */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 block">Nom</label>
                            <input 
                                type="text" required 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:border-[#0065BD] focus:ring-1 focus:ring-[#0065BD] transition-all font-bold text-slate-900 uppercase"
                                value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 block">Prénom</label>
                            <input 
                                type="text" required 
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:border-[#0065BD] focus:ring-1 focus:ring-[#0065BD] transition-all font-medium text-slate-900 capitalize"
                                value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})}
                            />
                        </div>
                    </div>

                    {/* LISTES DÉROULANTES DYNAMIQUES */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 block flex items-center gap-1"><Tag size={10}/> Catégorie</label>
                            <div className="relative">
                                <select 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:border-[#0065BD] focus:ring-1 focus:ring-[#0065BD] transition-all text-slate-900 uppercase appearance-none cursor-pointer"
                                    value={formData.categorie} 
                                    onChange={e => setFormData({...formData, categorie: e.target.value})}
                                >
                                    <option value="">-- CHOIX --</option>
                                    {categoriesList.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 block flex items-center gap-1"><Layers size={10}/> Sous-Cat</label>
                            <div className="relative">
                                <select 
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:border-[#0065BD] focus:ring-1 focus:ring-[#0065BD] transition-all text-slate-900 uppercase appearance-none cursor-pointer"
                                    value={formData.sous_categorie} 
                                    onChange={e => setFormData({...formData, sous_categorie: e.target.value})}
                                >
                                    <option value="">-- CHOIX --</option>
                                    {subCategoriesList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    {notification && (
                        <div className={`p-3 rounded-lg text-xs font-bold text-center flex items-center justify-center gap-2 ${notification.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                            {notification.type === 'success' ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}
                            {notification.msg}
                        </div>
                    )}

                    <div className="pt-4 flex items-center gap-3">
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="flex-1 bg-[#0065BD] hover:bg-[#00549e] text-white py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10"
                        >
                            {isSubmitting ? 'Traitement...' : (isAdminMode ? 'Enregistrer' : 'Envoyer la demande')}
                            {!isSubmitting && <Save size={16} />}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    )}
    </>
  )
}