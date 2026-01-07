'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'

export default function TestSessionPage() {
  const supabase = createClient()
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (msg: string, data?: any) => {
    const time = new Date().toLocaleTimeString()
    const json = data ? JSON.stringify(data, null, 2) : ''
    setLogs(prev => [...prev, `[${time}] ${msg} ${json}`])
  }

  useEffect(() => {
    async function runTest() {
      addLog("--- DÉBUT DU TEST ---")

      // 1. Qui suis-je ? (Auth)
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError) {
        addLog("ERREUR AUTH:", authError)
        return
      }

      if (!user) {
        addLog("RÉSULTAT AUTH : Aucun utilisateur connecté.")
      } else {
        addLog(`RÉSULTAT AUTH : Connecté en tant que ${user.email} (ID: ${user.id})`)
        
        // 2. Test accès Profil (RLS Check)
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
          
        if (profileError) addLog("ERREUR PROFIL (RLS bloquant ?):", profileError)
        else addLog("RÉSULTAT PROFIL :", profile)

        // 3. Test accès Joueurs (RLS Check global)
        const { count, error: countError } = await supabase
          .from('joueurs')
          .select('*', { count: 'exact', head: true })
          
        if (countError) addLog("ERREUR TABLE JOUEURS:", countError)
        else addLog(`RÉSULTAT JOUEURS : Accès autorisé. Il y a ${count} joueurs dans la base.`)
      }
    }

    runTest()
  }, [])

  return (
    <div className="p-10 bg-black text-green-400 font-mono text-sm min-h-screen whitespace-pre-wrap">
      <h1 className="text-xl font-bold text-white mb-4">DIAGNOSTIC SESSION</h1>
      {logs.map((log, i) => <div key={i} className="mb-2 border-b border-green-900/30 pb-1">{log}</div>)}
    </div>
  )
}