'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
// MODIFICATION ICI : On utilise le client navigateur
import { createClient } from '@/utils/supabase/client'
import {
  ShieldAlert,
  CheckCircle2,
  Search,
  Shield,
  Loader2,
  ArrowLeft
} from 'lucide-react'
import { Teko, Inter } from 'next/font/google'
import { useRouter } from 'next/navigation'

const teko = Teko({ subsets: ['latin'], weight: ['400', '600'] })
const inter = Inter({ subsets: ['latin'] })

export default function AdminPage() {
  const router = useRouter()
  // MODIFICATION ICI : On initialise le client
  const supabase = createClient()

  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    checkAdminAndFetch()
  }, [])

  async function checkAdminAndFetch() {
    // 1. Vérification Sécurité : Es-tu Admin ?
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) { 
        router.push('/login')
        return 
    }

    // Vérification du profil
    const { data: currentUser } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    // Si le rôle n'est pas 'admin' (ou si tu veux autoriser ton email spécifique ici aussi)
    // Tu peux ajouter : || user.email === 'ton-mail@gmail.com'
    if (currentUser?.role !== 'admin' && user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
      router.push('/dashboard')
      return
    }

    setIsAdmin(true)
    fetchUsers()
  }

  async function fetchUsers() {
    // 2. Récupération de TOUS les profils + Nom de l'équipe
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        equipes ( nom, short_name )
      `)
      .order('created_at', { ascending: false })

    if (error) console.error('Erreur fetch users:', error)
    else setUsers(data || [])
    
    setLoading(false)
  }

  // Action : Basculer le statut Valide/Bloqué
  async function toggleValidation(userId: string, currentStatus: boolean) {
    // Optimistic UI update
    setUsers(users.map(u => u.id === userId ? { ...u, est_valide: !currentStatus } : u))

    const { error } = await supabase
      .from('profiles')
      .update({ est_valide: !currentStatus })
      .eq('id', userId)

    if (error) {
      console.error("Erreur update:", error)
      fetchUsers() // On revient en arrière en cas d'erreur
    }
  }

  // Filtrage
  const filteredUsers = users.filter(user => 
    (user.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.prenom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-[#0065BD]">
      <Loader2 className="animate-spin" size={40} />
    </div>
  )

  if (!isAdmin) return null

  return (
    <main className={`min-h-screen bg-[#050505] text-white ${inter.className} p-6 md:p-12`}>
      
      {/* Header Admin */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href="/admin" className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
               <ArrowLeft size={16} />
            </Link>
            <span className="text-xs font-bold text-[#0065BD] uppercase tracking-[0.3em]">Systeme Central</span>
          </div>
          <h1 className={`${teko.className} text-5xl md:text-6xl uppercase`}>God Mode</h1>
          <p className="text-slate-500 max-w-lg">
            Gestion des accès staff et affectations. Vous avez le contrôle total sur la plateforme.
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 pr-6 rounded-full border border-white/10">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0065BD] to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
             <Shield size={20} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className={`${teko.className} text-xl leading-none uppercase`}>Admin</span>
            <span className="text-[10px] text-green-400 uppercase tracking-wider font-bold">Connecté</span>
          </div>
        </div>
      </div>

      {/* Barre d'outils */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative w-full max-w-md">
           <Search className="absolute left-4 top-3.5 text-white/30" size={18} />
           <input 
             type="text" 
             placeholder="Rechercher un coach (nom, email)..." 
             className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-[#0065BD] transition-colors"
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
           <span>Total: <strong className="text-white">{users.length}</strong></span>
           <span>Validés: <strong className="text-emerald-400">{users.filter(u => u.est_valide).length}</strong></span>
           <span>En attente: <strong className="text-amber-400">{users.filter(u => !u.est_valide).length}</strong></span>
        </div>
      </div>

      {/* TABLEAU GOD MODE */}
      <div className="max-w-7xl mx-auto bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-[10px] uppercase tracking-[0.2em] text-slate-400">
                <th className="p-6 font-medium">Utilisateur</th>
                <th className="p-6 font-medium">Équipe</th>
                <th className="p-6 font-medium">Rôle</th>
                <th className="p-6 font-medium">Statut</th>
                <th className="p-6 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${user.est_valide ? 'bg-[#0065BD]/20 text-[#0065BD]' : 'bg-amber-500/20 text-amber-500'}`}>
                        {user.prenom?.charAt(0) || user.email?.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-white text-lg font-teko uppercase leading-none mb-1">
                          {user.prenom} {user.nom}
                        </div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    {user.equipes ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-slate-300">
                          {user.equipes.nom}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-600 italic">Non assigné</span>
                    )}
                  </td>
                  <td className="p-6">
                    <span className="text-xs uppercase tracking-wider font-bold text-slate-400">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-6">
                    {user.est_valide ? (
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                        <CheckCircle2 size={14} /> Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider animate-pulse">
                        <ShieldAlert size={14} /> En attente
                      </span>
                    )}
                  </td>
                  <td className="p-6 text-right">
                    <button
                      onClick={() => toggleValidation(user.id, user.est_valide)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                        user.est_valide 
                          ? 'bg-white/5 text-slate-400 hover:bg-red-500/20 hover:text-red-400 border border-transparent hover:border-red-500/50' 
                          : 'bg-[#0065BD] text-white hover:bg-white hover:text-[#0065BD] shadow-[0_0_15px_rgba(0,101,189,0.4)]'
                      }`}
                    >
                      {user.est_valide ? 'Bloquer' : 'Valider'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredUsers.length === 0 && (
             <div className="p-12 text-center text-slate-500">
               Aucun utilisateur trouvé.
             </div>
          )}
        </div>
      </div>
    </main>
  )
}