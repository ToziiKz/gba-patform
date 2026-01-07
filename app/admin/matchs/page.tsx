'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/utils/supabase'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, Trash2, Calendar, Trophy, MapPin, Loader2, Clock, Users } from 'lucide-react'
import { Teko, Inter } from 'next/font/google'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminMatchsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [matchs, setMatchs] = useState<any[]>([])
  
  // NOUVEAU : Liste des équipes du club pour le menu déroulant
  const [teams, setTeams] = useState<any[]>([])
  
  const [formData, setFormData] = useState({
    date_match: '',
    time_match: '15:00',
    equipe_dom: '', // Sera rempli par le select
    equipe_ext: '',
    competition: 'Championnat',
    lieu: 'Stade Municipal'
  })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    // 1. Charger les matchs
    const { data: matchsData } = await supabase
      .from('matchs')
      .select('*')
      .order('date_match', { ascending: false })
    
    if (matchsData) setMatchs(matchsData)

    // 2. Charger les équipes du club (NOUVEAU)
    const { data: teamsData } = await supabase
      .from('equipes')
      .select('id, nom, short_name')
      .order('nom', { ascending: true })
    
    if (teamsData) {
        setTeams(teamsData)
        // Pré-sélectionner la première équipe si dispo
        if(teamsData.length > 0) {
            setFormData(prev => ({...prev, equipe_dom: teamsData[0].nom}))
        }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const fullDate = new Date(`${formData.date_match}T${formData.time_match}:00`).toISOString()

      const { error } = await supabase.from('matchs').insert({
        date_match: fullDate,
        equipe_dom: formData.equipe_dom, // On envoie le NOM de l'équipe sélectionnée
        equipe_ext: formData.equipe_ext,
        competition: formData.competition,
        lieu: formData.lieu,
        equipe_gba: true
      })

      if (error) throw error

      setFormData(prev => ({ ...prev, equipe_ext: '' })) 
      fetchData() // On recharge tout
      alert("Match publié !")

    } catch (error: any) {
      alert("Erreur : " + error.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteMatch(id: number) {
    if (!confirm('Supprimer ce match ?')) return
    await supabase.from('matchs').delete().eq('id', id)
    fetchData()
  }

  return (
    <main className={`min-h-screen bg-[#050505] text-white ${inter.className} p-6 md:p-12`}>
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
             <ArrowLeft size={20} />
          </Link>
          <div>
             <div className="text-[#0065BD] text-xs font-bold uppercase tracking-[0.3em] mb-1">GBA Admin</div>
             <h1 className={`${teko.className} text-4xl uppercase`}>Gestion du Calendrier</h1>
          </div>
        </div>

        {/* Formulaire */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-10 shadow-2xl">
          <h2 className={`${teko.className} text-2xl uppercase mb-6 flex items-center gap-2 text-white/80`}>
            <Calendar className="text-[#0065BD]" size={20} /> Nouveau Match
          </h2>
          
          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            
            {/* Ligne 1 : Quand ? */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Date</label>
              <input 
                type="date" 
                required
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#0065BD] outline-none"
                value={formData.date_match}
                onChange={e => setFormData({...formData, date_match: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Heure</label>
              <div className="relative">
                <Clock size={16} className="absolute left-4 top-3.5 text-slate-500" />
                <input 
                    type="time" 
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-lg pl-11 pr-4 py-3 text-white focus:border-[#0065BD] outline-none"
                    value={formData.time_match}
                    onChange={e => setFormData({...formData, time_match: e.target.value})}
                />
              </div>
            </div>

            {/* Ligne 2 : Qui ? (C'est ici que ça change) */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Notre Équipe</label>
              <div className="relative">
                <Users size={16} className="absolute left-4 top-3.5 text-slate-500" />
                {/* SELECTEUR D'ÉQUIPE DYNAMIQUE */}
                <select 
                    className="w-full bg-black/40 border border-white/10 rounded-lg pl-11 pr-4 py-3 text-white font-bold focus:border-[#0065BD] outline-none appearance-none"
                    value={formData.equipe_dom}
                    onChange={e => setFormData({...formData, equipe_dom: e.target.value})}
                >
                    {teams.map(team => (
                        <option key={team.id} value={team.nom} className="bg-slate-900">
                            {team.nom} ({team.short_name || '?'})
                        </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Adversaire</label>
              <input 
                type="text" 
                required
                placeholder="ex: SC Schiltigheim"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white font-bold focus:border-[#0065BD] outline-none"
                value={formData.equipe_ext}
                onChange={e => setFormData({...formData, equipe_ext: e.target.value})}
              />
            </div>

            {/* Ligne 3 : Détails */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Compétition</label>
              <div className="relative">
                <Trophy size={16} className="absolute left-4 top-3.5 text-slate-500" />
                <input 
                  type="text" 
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-11 pr-4 py-3 text-white focus:border-[#0065BD] outline-none"
                  value={formData.competition}
                  onChange={e => setFormData({...formData, competition: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 block">Lieu</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-3.5 text-slate-500" />
                <input 
                  type="text" 
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-11 pr-4 py-3 text-white focus:border-[#0065BD] outline-none"
                  value={formData.lieu}
                  onChange={e => setFormData({...formData, lieu: e.target.value})}
                />
              </div>
            </div>

            <div className="md:col-span-2 mt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#0065BD] hover:bg-white hover:text-[#0065BD] text-white font-bold py-4 rounded-xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Publier le match</>}
              </button>
            </div>

          </form>
        </div>

        {/* Liste */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
             <h3 className={`${teko.className} text-xl uppercase text-slate-500`}>Historique</h3>
             <span className="text-xs text-slate-600">{matchs.length} matchs</span>
          </div>

          {matchs.map(match => (
            <div key={match.id} className="bg-white/5 border border-white/10 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between group hover:border-[#0065BD]/50 transition-all">
              <div className="flex items-center gap-6">
                <div className="text-center min-w-[60px]">
                  <div className="text-[10px] text-[#0065BD] font-bold uppercase tracking-widest mb-1">
                    {new Date(match.date_match).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </div>
                  <div className={`${teko.className} text-2xl text-white`}>
                    {new Date(match.date_match).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                
                <div className="w-px h-10 bg-white/10 mx-2 hidden md:block"></div>

                <div>
                  <div className={`${teko.className} text-3xl uppercase leading-none`}>
                    <span className="text-white">{match.equipe_dom}</span>
                    <span className="mx-3 text-[#0065BD] text-xl align-middle">VS</span>
                    <span className="text-slate-400">{match.equipe_ext}</span>
                  </div>
                  <div className="text-xs text-slate-500 flex gap-3 mt-1 uppercase tracking-wider">
                    <span>{match.competition}</span> • <span>{match.lieu}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 md:mt-0">
                <button onClick={() => deleteMatch(match.id)} className="p-3 text-slate-600 hover:text-red-500 rounded-lg">
                    <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  )
}