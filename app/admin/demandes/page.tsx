'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { ArrowLeft, CheckCircle2, XCircle, Clock, User, Trash2 } from 'lucide-react'
import { Teko, Inter } from 'next/font/google'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminDemandesPage() {
  const supabase = createClient()
  const [demandes, setDemandes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDemandesRobust()
  }, [])

  // --- LA FONCTION "INCREVABLE" (MANUAL FETCH) ---
  async function fetchDemandesRobust() {
    setLoading(true)
    console.log("🔄 Démarrage du chargement manuel...")

    try {
        // 1. Récupérer les demandes
        const { data: demandesData, error: errDemandes } = await supabase
            .from('demandes_joueurs')
            .select('*')
            // CORRECTION MAJUSCULE : On filtre sur le statut exact en base
            .eq('statut', 'EN_ATTENTE')
            .order('created_at', { ascending: true })

        if (errDemandes) throw errDemandes
        if (!demandesData || demandesData.length === 0) {
            setDemandes([])
            setLoading(false)
            return
        }

        console.log(`✅ ${demandesData.length} demandes trouvées. Récupération des détails...`)

        // 2. Lister les IDs dont on a besoin
        const coachIds = demandesData.map(d => d.coach_id).filter(id => id)
        const equipeIds = demandesData.map(d => d.equipe_id).filter(id => id)

        // 3. Récupérer les Coachs (Profiles)
        let profilesData: any[] = []
        if (coachIds.length > 0) {
            const { data: pData } = await supabase
                .from('profiles')
                .select('id, nom, prenom, email')
                .in('id', coachIds)
            profilesData = pData || []
        }

        // 4. Récupérer les Équipes
        let equipesData: any[] = []
        if (equipeIds.length > 0) {
            const { data: eData } = await supabase
                .from('equipes')
                .select('id, nom, short_name')
                .in('id', equipeIds)
            equipesData = eData || []
        }

        // 5. Assemblage manuel (Le Puzzle)
        const demandesCompletes = demandesData.map(demande => {
            const coach = profilesData.find(p => p.id === demande.coach_id)
            const equipe = equipesData.find(e => e.id === demande.equipe_id)
            
            return {
                ...demande,
                profiles: coach || { nom: 'Inconnu', prenom: '', email: '' },
                equipes: equipe || { nom: 'Non défini', short_name: '?' }
            }
        })

        setDemandes(demandesCompletes)

    } catch (err: any) {
        console.error("🚨 ERREUR CRITIQUE:", err)
        alert("Erreur de chargement : " + (err.message || "Voir console"))
    } finally {
        setLoading(false)
    }
  }

  // --- LOGIQUE DE VALIDATION ---
  const handleApprove = async (demande: any) => {
    if (!confirm("Confirmer l'ajout officiel de ce joueur ?")) return

    try {
        let errorDb = null

        // A. Création/Modif dans la table JOUEURS
        // Note : On garde les checks en MAJUSCULES car ton formulaire envoie 'CREATION', etc.
        if (demande.type === 'CREATION') {
            const payload = { ...demande.donnees, equipe_id: demande.equipe_id }
            const { error } = await supabase.from('joueurs').insert(payload)
            errorDb = error
        } 
        else if (demande.type === 'MODIFICATION') {
            const { error } = await supabase.from('joueurs').update(demande.donnees).eq('id', demande.joueur_id)
            errorDb = error
        } 
        else if (demande.type === 'SUPPRESSION') {
            const { error } = await supabase.from('joueurs').delete().eq('id', demande.joueur_id)
            errorDb = error
        }

        if (errorDb) throw errorDb

        // B. Mise à jour du statut de la demande
        await supabase
            .from('demandes_joueurs')
            .update({ statut: 'VALIDE' }) // CORRECTION MAJUSCULE
            .eq('id', demande.id)

        // C. Rafraîchir
        fetchDemandesRobust()

    } catch (err: any) {
        console.error("Erreur Validation:", err)
        alert("Erreur technique : " + err.message)
    }
  }

  // --- LOGIQUE DE REFUS ---
  const handleReject = async (id: number) => {
    if (!confirm("Refuser cette demande ?")) return
    // CORRECTION MAJUSCULE
    await supabase.from('demandes_joueurs').update({ statut: 'REFUSE' }).eq('id', id)
    fetchDemandesRobust()
  }

  return (
    <main className={`min-h-screen bg-[#050505] text-white ${inter.className} p-6 md:p-12`}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
            <Link href="/admin" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
               <ArrowLeft size={20} />
            </Link>
            <div>
               <div className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-1">Workflow</div>
               <h1 className={`${teko.className} text-5xl uppercase`}>Demandes en attente</h1>
            </div>
        </div>

        {loading ? (
            <div className="text-center py-20 text-slate-500">Chargement des données...</div>
        ) : demandes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-2xl border border-white/10">
                <CheckCircle2 size={48} className="text-emerald-500 mb-4" />
                <h3 className={`${teko.className} text-2xl uppercase`}>Tout est à jour</h3>
                <p className="text-slate-500 text-sm">Aucune demande en attente.</p>
            </div>
        ) : (
            <div className="space-y-4">
                {demandes.map((demande) => (
                    <div key={demande.id} className="bg-[#111] border border-white/10 rounded-xl overflow-hidden shadow-lg">
                        <div className="bg-white/5 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-4">
                                <div className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                    demande.type === 'CREATION' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                    demande.type === 'SUPPRESSION' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                    'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                }`}>{demande.type}</div>
                                <div className="flex items-center gap-2 text-slate-400 text-xs">
                                    <Clock size={14} /><span>{new Date(demande.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] uppercase text-slate-500 tracking-wider">Demandé par</div>
                                <div className="text-sm font-bold text-white">
                                    {demande.profiles.prenom} {demande.profiles.nom}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 grid md:grid-cols-[1fr_200px] gap-6 items-center">
                            <div>
                                <div className="text-[10px] uppercase text-slate-500 tracking-widest mb-2">
                                    Équipe : <span className="text-[#0065BD] font-bold">{demande.equipes.nom}</span>
                                </div>
                                <div className="bg-black/50 p-4 rounded-lg border border-white/5 font-mono text-sm text-slate-300">
                                    {demande.type === 'SUPPRESSION' ? (
                                        <div className="text-red-400"><Trash2 size={16} className="inline mr-2"/>Suppression demandée</div>
                                    ) : (
                                        <ul className="space-y-1">
    <li>Nom: <span className="text-white font-bold">{demande.donnees?.nom}</span></li>
    <li>Prénom: <span className="text-white font-bold">{demande.donnees?.prenom}</span></li>
    {demande.donnees?.categorie && (
        <li className="text-emerald-400">Cat: {demande.donnees.categorie} {demande.donnees.sous_categorie ? `(${demande.donnees.sous_categorie})` : ''}</li>
    )}
    <li className="text-slate-500 text-[10px] mt-1">Poste: {demande.donnees?.poste || 'N/A'}</li>
</ul>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col gap-3">
                                <button onClick={() => handleApprove(demande)} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold uppercase text-xs flex items-center justify-center gap-2"><CheckCircle2 size={16} /> Accepter</button>
                                <button onClick={() => handleReject(demande.id)} className="w-full py-3 bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-500 border border-white/10 rounded-lg font-bold uppercase text-xs flex items-center justify-center gap-2"><XCircle size={16} /> Refuser</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </main>
  )
}