'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Teko, Inter } from 'next/font/google'
import { Users, Shield, Calendar, Trophy, Settings, Activity, ArrowRight, LogOut, UserCheck, Inbox } from 'lucide-react'
// MODIFICATION : Import du client
import { createClient } from '@/utils/supabase/client'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()
  
  // État pour stocker l'email de l'utilisateur connecté
  const [userEmail, setUserEmail] = useState<string>('Chargement...')

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email || 'Utilisateur')
      }
    }
    getUser()
  }, [])

  // Fonction de Déconnexion
  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
    router.push('/') // Retour accueil
  }
  
  const modules = [
    {
      title: "Demandes & Validations",
      desc: "Valider les créations et modifications de joueurs faites par les coachs.",
      href: "/admin/demandes",
      icon: Inbox, // Pense à importer Inbox depuis 'lucide-react' en haut
      color: "text-amber-500",
      bg: "group-hover:bg-amber-500/10",
      border: "group-hover:border-amber-500/50"
    },
    {
      title: "Joueurs & Effectifs",
      desc: "Gestion du mercato, catégories et fiches joueurs.",
      href: "/admin/joueurs",
      icon: Users,
      color: "text-[#0065BD]",
      bg: "group-hover:bg-[#0065BD]/10",
      border: "group-hover:border-[#0065BD]/50"
    },
    {
      title: "Staff & Accès",
      desc: "Gestion des comptes coachs, rôles et permissions.",
      href: "/admin/coachs",
      icon: Shield,
      color: "text-purple-500",
      bg: "group-hover:bg-purple-500/10",
      border: "group-hover:border-purple-500/50"
    },
    {
      title: "Matchs & Calendrier",
      desc: "Planification des rencontres, scores et convocations.",
      href: "/admin/matchs",
      icon: Calendar,
      color: "text-emerald-500",
      bg: "group-hover:bg-emerald-500/10",
      border: "group-hover:border-emerald-500/50"
    },
    {
      title: "Exercices & Ateliers",
      desc: "Base de données technique et séances d'entraînement.",
      href: "/admin/exercices",
      icon: Activity,
      color: "text-orange-500",
      bg: "group-hover:bg-orange-500/10",
      border: "group-hover:border-orange-500/50"
    },
    {
      title: "Championnats",
      desc: "Classements, résultats et statistiques des équipes.",
      href: "/admin/championnats",
      icon: Trophy,
      color: "text-yellow-500",
      bg: "group-hover:bg-yellow-500/10",
      border: "group-hover:border-yellow-500/50"
    },
    {
      title: "Configuration",
      desc: "Paramètres globaux du site et du club.",
      href: "/admin/settings",
      icon: Settings,
      color: "text-slate-400",
      bg: "group-hover:bg-white/5",
      border: "group-hover:border-white/30"
    }
  ]

  return (
    <main className={`min-h-screen bg-[#050505] text-white ${inter.className} p-6 md:p-12`}>
      <div className="max-w-7xl mx-auto">
        
        {/* Header avec Bouton Déconnexion */}
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
           <div>
               <div className="text-[#0065BD] text-xs font-bold uppercase tracking-[0.3em] mb-2">Back-Office</div>
               <h1 className={`${teko.className} text-6xl uppercase leading-none`}>
                 God Mode <span className="text-[#0065BD]">.</span>
               </h1>
               <p className="text-slate-400 mt-4 max-w-xl">
                 Bienvenue dans le centre de commandement. Sélectionnez un module pour gérer les données du club en temps réel.
               </p>
           </div>
           
           {/* Bouton LOGOUT */}
           <button 
             onClick={handleSignOut}
             className="flex items-center gap-3 px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300"
           >
             <span className="text-xs font-bold uppercase tracking-widest">Déconnexion</span>
             <LogOut size={16} />
           </button>
        </div>

        {/* Grid des Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((mod, index) => (
                <Link key={index} href={mod.href} className={`group relative bg-white/5 border border-white/10 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 ${mod.border}`}>
                    <div className={`w-14 h-14 rounded-xl bg-black/50 flex items-center justify-center mb-6 transition-colors ${mod.bg}`}>
                        <mod.icon size={28} className={mod.color} />
                    </div>
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className={`${teko.className} text-3xl uppercase text-white mb-2`}>{mod.title}</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">{mod.desc}</p>
                        </div>
                    </div>
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                        <ArrowRight size={20} className={mod.color} />
                    </div>
                </Link>
            ))}
        </div>

        {/* Footer Stats avec EMAIL CONNECTÉ */}
        <div className="mt-12 border-t border-white/10 pt-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
                <div className="text-slate-500 text-[10px] uppercase tracking-widest mb-1">Status Système</div>
                <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Opérationnel
                </div>
            </div>
            <div>
                <div className="text-slate-500 text-[10px] uppercase tracking-widest mb-1">Session Active</div>
                <div className="text-white font-bold text-sm flex items-center gap-2">
                    <UserCheck size={14} className="text-[#0065BD]"/>
                    {userEmail}
                </div>
            </div>
        </div>

      </div>
    </main>
  )
}