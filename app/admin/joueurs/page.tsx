'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client' // Le bon client pour la session
import { ArrowLeft, Search, Edit2, Trash2, UserPlus, X, Users, Filter, Tag, Layers, Loader2 } from 'lucide-react'
import { Teko, Inter } from 'next/font/google'
import { useRouter } from 'next/navigation'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminJoueursPage() {
  const router = useRouter()
  const supabase = createClient()

  const [joueurs, setJoueurs] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // --- ÉTATS DE FILTRES ---
  const [searchTerm, setSearchTerm] = useState('')
  const [filterTeam, setFilterTeam] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [filterSubCat, setFilterSubCat] = useState('')

  // Listes dynamiques
  const [categories, setCategories] = useState<string[]>([])
  const [subCategories, setSubCategories] = useState<string[]>([])

  // --- ÉTATS MODALE ---
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPlayer, setEditingPlayer] = useState<any>(null) 

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    
    // 0. Check Session
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        router.push('/login')
        return
    }
    
    // 1. Équipes
    const { data: teamsData } = await supabase
        .from('equipes')
        .select('id, nom, short_name')
        .order('nom')
    
    if (teamsData) setTeams(teamsData)

    // 2. Joueurs (Avec la relation explicite corrigée)
    const { data: playersData, error } = await supabase
      .from('joueurs')
      // IMPORTANT : On utilise le nom de contrainte explicite pour éviter l'erreur "more than one relationship"
      .select('*, equipes!fk_joueurs_equipes(nom, short_name)') 
      .order('nom', { ascending: true })
    
    if (error) {
        console.error("Erreur chargement:", error)
    } else if (playersData) {
        setJoueurs(playersData)
        
        // Reconstruction des listes de filtres
        const uniqueCats = Array.from(new Set(playersData.map(j => j.categorie).filter(Boolean))) as string[]
        const uniqueSubCats = Array.from(new Set(playersData.map(j => j.sous_categorie).filter(Boolean))) as string[]
        
        setCategories(uniqueCats.sort())
        setSubCategories(uniqueSubCats.sort())
    }
    
    setLoading(false)
  }

  // --- FILTRES ---
  const filteredJoueurs = joueurs.filter(j => {
    const matchSearch = 
        j.nom.toLowerCase().includes(searchTerm.toLowerCase()) || 
        j.prenom.toLowerCase().includes(searchTerm.toLowerCase())
    const matchTeam = filterTeam ? String(j.equipe_id) === String(filterTeam) : true
    const matchCat = filterCat ? j.categorie === filterCat : true
    const matchSubCat = filterSubCat ? j.sous_categorie === filterSubCat : true

    return matchSearch && matchTeam && matchCat && matchSubCat
  })

  // --- GESTION MODALE ---
  function openModal(player: any = null) {
    setEditingPlayer(player ? { ...player } : {
      nom: '', prenom: '', poste: 'MIL', numero: '', 
      equipe_id: teams[0]?.id || null, 
      categorie: '', sous_categorie: ''
    })
    setIsModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    
    const payload = {
      nom: editingPlayer.nom.toUpperCase(),
      prenom: editingPlayer.prenom,
      poste: editingPlayer.poste,
      numero: editingPlayer.numero,
      equipe_id: editingPlayer.equipe_id,
      categorie: editingPlayer.categorie,
      sous_categorie: editingPlayer.sous_categorie
    }

    let error
    if (editingPlayer.id) {
      const { error: err } = await supabase.from('joueurs').update(payload).eq('id', editingPlayer.id)
      error = err
    } else {
      const { error: err } = await supabase.from('joueurs').insert(payload)
      error = err
    }

    if (error) alert("Erreur : " + error.message)
    else {
      setIsModalOpen(false)
      fetchData()
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Supprimer ce joueur ?")) return
    await supabase.from('joueurs').delete().eq('id', id)
    fetchData() // On recharge la liste
  }

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center text-[#0065BD]">
      <Loader2 className="animate-spin" size={40} />
    </div>
  )

  return (
    <main className={`min-h-screen bg-[#050505] text-white ${inter.className} p-6 md:p-12`}>
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
               <ArrowLeft size={20} />
            </Link>
            <div>
               <div className="text-[#0065BD] text-xs font-bold uppercase tracking-[0.3em] mb-1">Mercato</div>
               <h1 className={`${teko.className} text-5xl uppercase`}>Gestion Effectifs</h1>
            </div>
          </div>
          <button 
            onClick={() => openModal(null)}
            className="flex items-center gap-2 bg-[#0065BD] hover:bg-white hover:text-[#0065BD] text-white px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(0,101,189,0.3)] hover:shadow-none"
          >
            <UserPlus size={16} /> Créer un joueur
          </button>
        </div>

        {/* --- ZONE DE FILTRES --- */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl mb-8">
            <div className="flex items-center gap-2 mb-3 text-slate-500 text-xs uppercase tracking-widest">
                <Filter size={14} /> Filtres Rapides
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Recherche */}
                <div className="relative">
                    <Search className="absolute left-3 top-3 text-slate-500" size={16} />
                    <input 
                        type="text" 
                        placeholder="Nom ou prénom..." 
                        className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:border-[#0065BD] outline-none"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Filtre Équipe */}
                <select 
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-white focus:border-[#0065BD] outline-none appearance-none cursor-pointer"
                    value={filterTeam}
                    onChange={e => setFilterTeam(e.target.value)}
                >
                    <option value="">Toutes les Équipes</option>
                    {teams.map(t => <option key={t.id} value={t.id}>{t.nom} ({t.short_name})</option>)}
                </select>

                {/* Filtre Catégorie */}
                <select 
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-white focus:border-[#0065BD] outline-none appearance-none cursor-pointer"
                    value={filterCat}
                    onChange={e => setFilterCat(e.target.value)}
                >
                    <option value="">Toutes les Catégories</option>
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>

                {/* Filtre Sous-Catégorie */}
                <select 
                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-sm text-white focus:border-[#0065BD] outline-none appearance-none cursor-pointer"
                    value={filterSubCat}
                    onChange={e => setFilterSubCat(e.target.value)}
                >
                    <option value="">Toutes les sous-catégories</option>
                    {subCategories.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                </select>
            </div>
            
            <div className="mt-3 text-xs text-slate-500 text-right">
                {filteredJoueurs.length} joueur(s) trouvé(s)
            </div>
        </div>

        {/* Liste des joueurs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredJoueurs.map(joueur => (
                <div key={joueur.id} className="group bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between hover:border-[#0065BD]/50 transition-all">
                    <div className="flex items-center gap-4 w-full">
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center font-bold text-slate-400 border border-white/10 shrink-0">
                            {(joueur.nom || '?').charAt(0)}
                        </div>
                        
                        {/* Infos */}
                        <div className="flex-1 min-w-0">
                            <div className={`${teko.className} text-xl uppercase leading-none text-white truncate`}>
                                {joueur.nom} <span className="text-slate-400 text-base">{joueur.prenom}</span>
                            </div>
                            
                            {/* --- FICHE TECHNIQUE --- */}
                            <div className="mt-2 space-y-0.5">
                                {/* Ligne 1 : Équipe */}
                                <div className="flex items-center gap-3 text-[9px] uppercase tracking-widest">
                                    <span className="text-slate-600 w-16 flex items-center gap-1 shrink-0"><Users size={8}/> Équipe</span>
                                    <span className="text-[#0065BD] font-bold truncate">
                                        {joueur.equipes?.short_name || 'SANS CLUB'}
                                    </span>
                                </div>
                                
                                {/* Ligne 2 : Catégorie */}
                                <div className="flex items-center gap-3 text-[9px] uppercase tracking-widest">
                                    <span className="text-slate-600 w-16 flex items-center gap-1 shrink-0"><Tag size={8}/> Cat.</span>
                                    <span className="text-slate-300 truncate">
                                        {joueur.categorie || '—'}
                                    </span>
                                </div>

                                {/* Ligne 3 : Sous-Catégorie */}
                                <div className="flex items-center gap-3 text-[9px] uppercase tracking-widest">
                                    <span className="text-slate-600 w-16 flex items-center gap-1 shrink-0"><Layers size={8}/> S-Cat.</span>
                                    <span className="text-emerald-500 font-bold truncate">
                                        {joueur.sous_categorie || '—'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Boutons d'action */}
                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity pl-2 border-l border-white/5 ml-2">
                        <button onClick={() => openModal(joueur)} className="p-2 bg-white/10 hover:bg-white hover:text-black rounded-lg transition-colors">
                            <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(joueur.id)} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors">
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>
            ))}
            {filteredJoueurs.length === 0 && (
                <div className="col-span-full text-center py-10 text-slate-600 italic">
                    Aucun joueur ne correspond à ces critères.
                </div>
            )}
        </div>

        {/* MODALE D'ÉDITION */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                <div className="bg-[#111] border border-white/10 w-full max-w-lg rounded-2xl p-6 shadow-2xl relative">
                    <button 
                        onClick={() => setIsModalOpen(false)}
                        className="absolute top-4 right-4 text-slate-500 hover:text-white"
                    >
                        <X size={24} />
                    </button>

                    <h2 className={`${teko.className} text-3xl uppercase mb-6 flex items-center gap-3`}>
                        {editingPlayer.id ? <Edit2 size={24} className="text-[#0065BD]"/> : <UserPlus size={24} className="text-[#0065BD]"/>}
                        {editingPlayer.id ? 'Modifier Joueur' : 'Nouveau Joueur'}
                    </h2>

                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Nom</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#0065BD]"
                                    value={editingPlayer.nom}
                                    onChange={e => setEditingPlayer({...editingPlayer, nom: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Prénom</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#0065BD]"
                                    value={editingPlayer.prenom}
                                    onChange={e => setEditingPlayer({...editingPlayer, prenom: e.target.value})}
                                />
                            </div>
                        </div>

                        {/* ÉQUIPE */}
                        <div>
                            <label className="text-[10px] uppercase tracking-widest text-[#0065BD] font-bold mb-1 block flex items-center gap-2">
                                <Users size={12}/> Affectation Équipe
                            </label>
                            <select 
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#0065BD] text-white"
                                value={editingPlayer.equipe_id || ''}
                                onChange={e => setEditingPlayer({...editingPlayer, equipe_id: e.target.value})}
                            >
                                <option value="" disabled>Choisir une équipe</option>
                                {teams.map(t => (
                                    <option key={t.id} value={t.id} className="bg-black text-white">
                                        {t.nom} ({t.short_name})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* CATÉGORIE & SOUS-CAT */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block flex items-center gap-2">
                                    <Tag size={12}/> Catégorie
                                </label>
                                <input 
                                    type="text"
                                    placeholder="ex: U18"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#0065BD]"
                                    value={editingPlayer.categorie || ''}
                                    onChange={e => setEditingPlayer({...editingPlayer, categorie: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block flex items-center gap-2">
                                    <Layers size={12}/> Sous-Catégorie
                                </label>
                                <input 
                                    type="text"
                                    placeholder="ex: D1"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#0065BD]"
                                    value={editingPlayer.sous_categorie || ''}
                                    onChange={e => setEditingPlayer({...editingPlayer, sous_categorie: e.target.value})}
                                />
                            </div>
                        </div>

                        <button 
                            type="submit"
                            className="w-full bg-[#0065BD] hover:bg-white hover:text-[#0065BD] text-white font-bold py-4 rounded-xl uppercase tracking-widest text-xs transition-all mt-4"
                        >
                            Enregistrer
                        </button>
                    </form>
                </div>
            </div>
        )}

      </div>
    </main>
  )
}