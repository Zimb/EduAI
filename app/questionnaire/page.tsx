import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { QuestionnaireForm } from '@/components/questionnaire/questionnaire-form'

export default async function QuestionnairePage({
  searchParams,
}: {
  searchParams: { childId?: string }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Récupérer tous les enfants de l'utilisateur
  const { data: children } = await supabase
    .from('children')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (!children || children.length === 0) {
    redirect('/dashboard')
  }

  // Si un childId est fourni, le vérifier
  let selectedChild = null
  if (searchParams.childId) {
    selectedChild = children.find((c) => c.id === searchParams.childId)
  }

  return <QuestionnaireForm children={children} preselectedChildId={selectedChild?.id} />
}
