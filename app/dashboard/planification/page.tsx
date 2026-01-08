'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { ArrowLeft, Calendar, Crosshair, ChevronRight, Loader2, Users, User, FileText, Target } from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { motion, AnimatePresence } from 'framer-motion'

const teko = Teko({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '700'] })

const POLES = ['Formation', 'Pré-Formation', 'École de Foot']

export default function PlanificationPage() {
  const supabase = createClient()
  const [selectedPole, setSelectedPole] = useState('Formation')
  const [programme, setProgramme] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCycle, setActiveCycle] = useState<any>(null)
  
  // Ref pour le défilement automatique de la timeline
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchPlanning()
  }, [selectedPole])

  async function fetchPlanning() {
    setLoading(true)
    const { data, error } = await supabase
        .from('planification')
        .select('*')
        .eq('pole', selectedPole)
        .order('date_debut', { ascending: true })

    if (error) {
        console.error("Erreur planning:", error)
    } else {
        const sortedData = data || []
        setProgramme(sortedData)
        
        // --- LOGIQUE DE REDIRECTION AUTOMATIQUE ---
        const today = new Date()
        // On cherche le cycle où aujourd'hui est compris entre début et fin
        const current = sortedData.find((p: any) => {
            const start = new Date(p.date_debut)
            const end = new Date(p.date_fin)
            // On met l'heure à minuit pour une comparaison juste
            start.setHours(0,0,0,0)
            end.setHours(23,59,59,999)
            return today >= start && today <= end
        })

        const targetCycle = current || sortedData[0]
        setActiveCycle(targetCycle)

        // Petit délai pour laisser le DOM se charger puis scroller vers l'élément actif
        setTimeout(() => {
            const activeElement = document.getElementById(`cycle-${targetCycle?.id}`)
            if (activeElement && scrollContainerRef.current) {
                activeElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
            }
        }, 500)
    }
    setLoading(false)
  }

  const formatFullDateRange = (start: string, end: string) => {
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
      const d1 = new Date(start).toLocaleDateString('fr-FR', options);
      const d2 = new Date(end).toLocaleDateString('fr-FR', options);
      return `du ${d1} au ${d2}`;
  }

  const parseList = (text: string | null) => {
      if (!text) return []
      return text.replace(/\\n/g, '\n').split('\n').filter(line => line.trim().length > 0)
  }

  const getCycleColor = (colorClass: string) => {
      if (colorClass?.includes('emerald')) return 'text-emerald-600'
      if (colorClass?.includes('blue')) return 'text-blue-600'
      if (colorClass?.includes('red')) return 'text-red-600'
      if (colorClass?.includes('amber')) return 'text-amber-500'
      return 'text-slate-600'
  }

  return (
    <main className={`min-h-screen bg-[#f7f5ef] text-slate-900 ${inter.className} selection:bg-[#0065BD] selection:text-white pb-20`}>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/graphy.png')" }}></div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12">
        <header className="flex flex-col gap-6 mb-12">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="group flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 bg-white hover:bg-slate-900 hover:border-slate-900 transition-all">
              <ArrowLeft size={16} className="text-slate-500 group-hover:text-white transition-colors" />
            </Link>
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-bold mb-1">Direction Technique</div>
              <h1 className={`${teko.className} text-5xl uppercase leading-none`}>
                Planification <span className="text-[#0065BD]">Tactique Annuelle</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {POLES.map((pole) => (
              <button key={pole} onClick={() => setSelectedPole(pole)} className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all border ${selectedPole === pole ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-400 border-slate-200 hover:border-slate-400 hover:text-slate-600'}`}>
                {pole}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#0065BD]" size={40} /></div>
        ) : (
            <>
            <AnimatePresence mode="wait">
            {activeCycle ? (
              <motion.section key={activeCycle.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mb-16">
                {/* En-tête Cycle Actuel */}
                <div className="flex items-center gap-3 mb-4">
                   <span className="relative flex h-3 w-3">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${activeCycle.color_code?.replace('bg-', 'bg-')}`}></span>
                      <span className={`relative inline-flex rounded-full h-3 w-3 ${activeCycle.color_code}`}></span>
                    </span>
                   <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                       {new Date() >= new Date(activeCycle.date_debut) && new Date() <= new Date(activeCycle.date_fin) ? "Semaine en cours" : "Cycle sélectionné"} • {activeCycle.semaine}
                   </h3>
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/50">
                    <div className={`absolute left-0 top-0 bottom-0 w-3 ${activeCycle.color_code}`}></div>
                    
                    <div className="p-8 md:p-12 grid md:grid-cols-[1fr_1px_1fr] gap-10 items-start">
                        <div className="self-center flex flex-col items-start gap-6">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-100 rounded-full text-[10px] font-bold uppercase tracking-widest text-slate-600">
                                <Calendar size={12} className="text-[#0065BD]"/> {formatFullDateRange(activeCycle.date_debut, activeCycle.date_fin)}
                            </div>
                            
                            <h2 className={`${teko.className} text-4xl md:text-5xl uppercase leading-[0.9] text-slate-900`}>{activeCycle.cycle}</h2>
                            
                            <div className="flex items-start gap-4 w-full">
                                <div className={`w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center ${getCycleColor(activeCycle.color_code)} shrink-0`}><Crosshair size={20}/></div>
                                <div className="flex-1">
                                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Thème de séance</span>
                                    <p className={`${cinzel.className} text-xl md:text-2xl text-slate-700 leading-tight`}>{activeCycle.theme}</p>
                                </div>
                            </div>
                            <div className="mt-2 pl-14">
                                <button className={`flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all text-xs font-bold uppercase tracking-widest ${getCycleColor(activeCycle.color_code)}`}>
                                    <FileText size={16} /> Voir la séance type
                                </button>
                            </div>
                        </div>

                        <div className="hidden md:block h-full w-px bg-slate-100"></div>

                        <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 h-full flex flex-col gap-8">
                            <div className="border-b border-slate-200 pb-4">
                                <h4 className="text-[11px] uppercase tracking-[0.4em] text-slate-900 font-black flex items-center gap-2">
                                    <Target size={16} className={getCycleColor(activeCycle.color_code)}/> Comportements attendus
                                </h4>
                            </div>
                            
                            <div className="space-y-4">
                                <h5 className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold flex items-center gap-2 italic">
                                    <User size={12}/> Comportements Individuels
                                </h5>
                                <ul className="space-y-3">
                                    {parseList(activeCycle.principes).map((line: string, i: number) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${activeCycle.color_code}`}></div>
                                            <span className="text-sm font-medium text-slate-700 leading-relaxed">{line}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {activeCycle.comportements_collectifs && (
                                <div className="space-y-4">
                                    <h5 className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold flex items-center gap-2 italic">
                                        <Users size={12}/> Comportements Collectifs
                                    </h5>
                                    <ul className="space-y-3">
                                        {parseList(activeCycle.comportements_collectifs).map((line: string, i: number) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <div className={`mt-1.5 w-1.5 h-1.5 rounded-sm shrink-0 ${activeCycle.color_code}`}></div>
                                                <span className="text-sm font-normal text-slate-800 leading-relaxed">{line}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
              </motion.section>
            ) : null}
            </AnimatePresence>

            {/* TIMELINE AVEC REF POUR SCROLL */}
            <section>
                <h3 className={`${teko.className} text-3xl uppercase text-slate-400 mb-6`}>Calendrier Saison</h3>
                <div 
                    ref={scrollContainerRef}
                    className="overflow-x-auto pb-6 scrollbar-hide snap-x"
                >
                    <div className="flex gap-4 w-max px-1">
                        {programme.map((item) => {
                            const isCurrent = activeCycle?.id === item.id
                            const isRealToday = new Date() >= new Date(item.date_debut) && new Date() <= new Date(item.date_fin)

                            return (
                                <div 
                                    key={item.id} 
                                    id={`cycle-${item.id}`} // ID pour le scroll ciblé
                                    onClick={() => setActiveCycle(item)} 
                                    className={`relative min-w-[280px] p-6 rounded-xl border transition-all cursor-pointer group snap-center ${
                                        isCurrent 
                                        ? `bg-white border-2 shadow-lg scale-105 z-10 border-${item.color_code.replace('bg-', '')}` 
                                        : 'bg-slate-50 border-slate-200 hover:border-slate-300 opacity-60 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <span className={`text-[10px] font-bold uppercase tracking-widest ${isCurrent ? getCycleColor(item.color_code) : 'text-slate-400'}`}>
                                            {item.semaine}
                                        </span>
                                        {isRealToday && (
                                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase rounded-full">En cours</span>
                                        )}
                                    </div>
                                    <div className={`h-1 w-12 ${item.color_code} mb-3 rounded-full`}></div>
                                    <h4 className={`${teko.className} text-2xl uppercase leading-none mb-2 text-slate-800 line-clamp-1`}>{item.cycle}</h4>
                                    <p className="text-xs text-slate-500 font-medium line-clamp-2 min-h-[2.5em]">{item.theme}</p>
                                    <div className="mt-4 flex items-center justify-between text-xs text-slate-400 font-mono border-t border-slate-100 pt-3">
                                        <span>{new Date(item.date_debut).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})} - {new Date(item.date_fin).toLocaleDateString('fr-FR', {day:'2-digit', month:'2-digit'})}</span>
                                        <ChevronRight size={14} className={`group-hover:translate-x-1 transition-transform ${getCycleColor(item.color_code)}`}/>
                                    </div>
                                </div>
                            )
                        })}
                        <div className="min-w-[100px] flex items-center justify-center text-slate-300 border-l border-slate-200 ml-4 pl-4"><span className={`${teko.className} text-xl uppercase`}>Fin Saison</span></div>
                    </div>
                </div>
            </section>
            </>
        )}
      </div>
    </main>
  )
}