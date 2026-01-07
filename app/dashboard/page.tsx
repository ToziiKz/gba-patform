import { redirect } from 'next/navigation'

export default function DashboardHome() {
  // Redirection automatique et instantanée vers l'onglet principal
  redirect('/dashboard/effectif')
}