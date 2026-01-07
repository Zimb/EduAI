import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PlanDisplay } from '@/components/plan/plan-display'

export default async function PlanPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Récupérer la session
  const { data: session, error } = await supabase
    .from('sessions')
    .select('*, children(*)')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (error || !session) {
    redirect('/dashboard')
  }

  return <PlanDisplay session={session} />
}
