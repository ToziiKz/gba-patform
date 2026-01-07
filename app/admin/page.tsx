'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation' // Nécessaire pour la redirection
import { Teko, Inter } from 'next/font/google'
import { Users, Shield, Calendar, Trophy, Settings, Activity, ArrowRight, LogOut } from 'lucide-react'
import { createClient } from '@/utils/supabase/client' // Le client qui gère les cookies

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()

  // Fonction de déconnexion propre
  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh() // Rafraîchit pour que le middleware intercepte la perte de cookie
    router.push('/') // Retour à l'accueil (ou /login)
  }
  
  const modules = [
    {
      title: "Joueurs & Effectifs",
      desc: "Gestion du mercato, catégories et fiches joueurs.",
      href: "/admin/joueurs",
      icon: Users,
      color: "text-[#0065BD]", // Bleu club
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
        
        {/* Header */}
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
           
           {/* Bouton de Déconnexion */}
           <button 
             onClick={handleSignOut}
             className="group flex items-center gap-3 px-6 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300"
           >
             <span className="text-xs font-bold uppercase tracking-widest">Déconnexion</span>
             <LogOut size={16} />
           </button>
        </div>

        {/* Grid des Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((mod, index) => (
                <Link key={index} href={mod.href} className={`group relative bg-white/5 border border-white/10 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 ${mod.border}`}>
                    
                    {/* Icone avec fond lumineux au survol */}
                    <div className={`w-14 h-14 rounded-xl bg-black/50 flex items-center justify-center mb-6 transition-colors ${mod.bg}`}>
                        <mod.icon size={28} className={mod.color} />
                    </div>

                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className={`${teko.className} text-3xl uppercase text-white mb-2`}>{mod.title}</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">{mod.desc}</p>
                        </div>
                    </div>

                    {/* Petite flèche en bas à droite */}
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                        <ArrowRight size={20} className={mod.color} />
                    </div>
                </Link>
            ))}
        </div>

        {/* Footer Stats Rapid */}
        <div className="mt-12 border-t border-white/10 pt-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
                <div className="text-slate-500 text-[10px] uppercase tracking-widest mb-1">Status Système</div>
                <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Opérationnel
                </div>
            </div>
            <div>
                <div className="text-slate-500 text-[10px] uppercase tracking-widest mb-1">Dernière connexion</div>
                <div className="text-white font-bold text-sm">Session Sécurisée</div>
            </div>
        </div>

      </div>
    </main>
  )
}