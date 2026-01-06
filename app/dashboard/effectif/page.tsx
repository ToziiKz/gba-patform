'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/utils/supabase'
import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  Calendar,
  CheckCircle2,
  Flame,
  HeartPulse,
  Shield,
  Sparkles,
  TrendingUp,
  User,
  Users,
} from 'lucide-react'
import { Teko, Inter, Cinzel } from 'next/font/google'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'

const teko = Teko({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })
const inter = Inter({ subsets: ['latin'] })
const cinzel = Cinzel({ subsets: ['latin'], weight: ['400', '600', '700'] })

function PlayerCard({ joueur }: { joueur: any }) {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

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
            <span className="text-[10px] font-bold text-[#0065BD] uppercase tracking-[0.3em] mb-2">
              {joueur.poste || 'Recrue'}
            </span>
            <h3 className={`${teko.className} text-3xl font-medium text-slate-900 leading-none uppercase tracking-wide`}>
              {joueur.nom}
            </h3>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">
              {joueur.prenom}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center bg-white/80">
            <span className={`${teko.className} text-lg pt-1 text-slate-700`}>88</span>
          </div>
        </div>

        <div className="relative mt-6 h-28 flex items-center justify-center">
          <div
            className={`${teko.className} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9rem] font-bold text-transparent opacity-15 select-none pointer-events-none`}
            style={{ WebkitTextStroke: '2px rgba(15,23,42,0.12)' }}
          >
            {joueur.numero || '--'}
          </div>
          <div className="relative z-10 w-20 h-20 bg-gradient-to-b from-white to-slate-100 rounded-full flex items-center justify-center border border-slate-200 shadow-xl group-hover:scale-110 transition-transform duration-500">
            <User size={36} className="text-slate-500" />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full border border-slate-200 p-1">
              <Image src="/brand/logo.png" alt="logo" width={32} height={32} className="object-contain" />
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-3 gap-2 text-center">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Vitesse</span>
            <span className="text-slate-900 font-bold text-sm">84</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Tir</span>
            <span className="text-slate-900 font-bold text-sm">79</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-widest">Phys</span>
            <span className="text-slate-900 font-bold text-sm">81</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function EffectifPage() {
  const [joueurs, setJoueurs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getJoueurs() {
      const { data } = await supabase.from('joueurs').select('*')
      if (data) setJoueurs(data)
      setLoading(false)
    }
    getJoueurs()
  }, [])

  const modules = [
    {
      title: 'Effectif',
      description: 'Fiches, postes, numeros et disponibilites.',
      icon: Users,
      accent: 'text-[#0065BD]',
      href: '/dashboard/effectif',
      status: 'Actif',
    },
    {
      title: 'Presence',
      description: 'Presence aux seances, absences et retards.',
      icon: CheckCircle2,
      accent: 'text-emerald-600',
      href: '#',
      status: 'Bientot',
    },
    {
      title: 'Blessures',
      description: 'Suivi medical, reprises, adaptations.',
      icon: HeartPulse,
      accent: 'text-rose-600',
      href: '#',
      status: 'Bientot',
    },
    {
      title: 'Cotisation',
      description: 'Reglements, relances et suivi club.',
      icon: Banknote,
      accent: 'text-amber-600',
      href: '#',
      status: 'Bientot',
    },
  ]

  return (
    <main className={`min-h-screen relative overflow-hidden bg-[#f7f5ef] text-slate-900 ${inter.className} selection:bg-[#0065BD] selection:text-white`}>
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#f7f5ef] via-[#eef3ff] to-[#f7f2ea]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,101,189,0.16),_transparent_55%)]"></div>
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(15,23,42,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.08) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        ></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.08]"></div>
        <div className="absolute -top-[20%] right-[-10%] w-[45vw] h-[45vw] bg-[#0065BD]/20 blur-[180px] rounded-full"></div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12">
        <header className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="group flex items-center justify-center w-12 h-12 rounded-full border border-slate-200 bg-white/80 hover:bg-[#0065BD] hover:border-[#0065BD] transition-all"
            >
              <ArrowLeft size={18} className="text-slate-600 group-hover:text-white transition-colors" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <Image src="/brand/logo.png" alt="GBA" width={44} height={44} className="h-11 w-11" />
                <div className="text-[10px] uppercase tracking-[0.4em] text-slate-500">Plateforme club</div>
              </div>
              <h1 className={`${teko.className} text-6xl md:text-7xl uppercase leading-[0.8] mt-4`}>
                Command Center
              </h1>
              <p className={`${cinzel.className} text-slate-600 mt-3 max-w-xl`}>
                Le terrain se pilote ici. Effectif, presence, blessures, cotisations et impact quotidien.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full border border-slate-200 text-xs uppercase tracking-[0.3em] text-slate-500">
              <Shield size={14} className="text-[#0065BD]" />
              GBA official
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full border border-slate-200 text-xs uppercase tracking-[0.3em] text-slate-500">
              <TrendingUp size={14} className="text-emerald-600" />
              Saison 2025-2026
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded-full border border-slate-200 text-xs uppercase tracking-[0.3em] text-slate-500">
              <Sparkles size={14} className="text-[#0065BD]" />
              Acces coach
            </div>
          </div>
        </header>

        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Effectif</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>
              {joueurs.length}
            </div>
            <div className="text-sm text-slate-500">Joueurs actifs</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Presence</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>92%</div>
            <div className="text-sm text-slate-500">Moyenne hebdo</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Blessures</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>2</div>
            <div className="text-sm text-slate-500">Suivi en cours</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-[0_8px_20px_rgba(15,23,42,0.06)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Cotisation</div>
            <div className={`${teko.className} text-4xl mt-3 text-slate-900`}>87%</div>
            <div className="text-sm text-slate-500">Regle a date</div>
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-[0_20px_40px_rgba(15,23,42,0.08)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Modules coach</div>
                <h2 className={`${teko.className} text-4xl uppercase mt-3`}>Pilotage rapide</h2>
              </div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-500">
                <Flame size={14} className="text-[#0065BD]" />
                Priorite
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {modules.map((module) => {
                const Icon = module.icon
                return (
                  <div
                    key={module.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between min-h-[180px] hover:shadow-[0_15px_30px_rgba(15,23,42,0.12)] transition-shadow"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className={`w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center ${module.accent}`}>
                          <Icon size={18} />
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.3em] text-slate-400">{module.status}</span>
                      </div>
                      <h3 className={`${teko.className} text-2xl uppercase mt-4`}>{module.title}</h3>
                      <p className="text-sm text-slate-500 mt-2">{module.description}</p>
                    </div>
                    {module.href === '/dashboard/effectif' ? (
                      <Link
                        href={module.href}
                        className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#0065BD] hover:text-slate-900 transition-colors"
                      >
                        Ouvrir <ArrowUpRight size={14} />
                      </Link>
                    ) : (
                      <span className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400">
                        Disponible bientot
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-[0_20px_40px_rgba(15,23,42,0.08)]">
            <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Pulse club</div>
            <h2 className={`${teko.className} text-3xl uppercase mt-3`}>Focus du jour</h2>
            <p className={`${cinzel.className} text-sm text-slate-600 mt-3`}>
              Priorites staff et actions a suivre pour garder l'avantage.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-[#0065BD]">
                  <Calendar size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Seance de ce soir</div>
                  <div className="text-xs text-slate-500">19:30 - terrain principal</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Presence a confirmer</div>
                  <div className="text-xs text-slate-500">3 joueurs en attente</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-rose-600">
                  <HeartPulse size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Suivi blessures</div>
                  <div className="text-xs text-slate-500">2 retours progressifs</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-amber-600">
                  <Banknote size={18} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Cotisations</div>
                  <div className="text-xs text-slate-500">4 relances a lancer</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Effectif</span>
              <h2 className={`${teko.className} text-5xl uppercase leading-[0.9]`}>Equipe</h2>
            </div>
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-slate-500">
              <Users size={14} className="text-[#0065BD]" />
              Mise a jour en temps reel
            </div>
          </div>

          {loading ? (
            <div className="text-center mt-14 text-slate-400 uppercase tracking-[0.3em]">Chargement des donnees...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {joueurs.map((joueur) => (
                <PlayerCard key={joueur.id} joueur={joueur} />
              ))}
              <div className="border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-10 hover:bg-white/70 hover:border-slate-400 transition-all cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="text-2xl text-slate-400 font-light">+</span>
                </div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 group-hover:text-slate-700">Ajouter un joueur</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
