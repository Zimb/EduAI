'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuestionnaireStore } from '@/lib/stores/questionnaire-store'
import { SUBJECTS } from '@/lib/constants/subjects'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Brain, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Child {
  id: string
  name: string
  age: number
  grade: string
}

interface QuestionnaireFormProps {
  children: Child[]
  preselectedChildId?: string
}

export function QuestionnaireForm({ children, preselectedChildId }: QuestionnaireFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    childId,
    subject,
    difficulties,
    step,
    setChildId,
    setSubject,
    setDifficulties,
    nextStep,
    previousStep,
    reset,
  } = useQuestionnaireStore()

  // Initialiser avec l'enfant présélectionné
  useEffect(() => {
    if (preselectedChildId && !childId) {
      setChildId(preselectedChildId)
    }
  }, [preselectedChildId, childId, setChildId])

  const selectedChild = children.find((c) => c.id === childId)

  const handleSubmit = async () => {
    if (!childId || !subject || !difficulties) {
      setError('Veuillez remplir tous les champs')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId,
          subject,
          difficulties,
        }),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la génération du plan')
      }

      const { sessionId } = await response.json()
      reset()
      router.push(`/plan/${sessionId}`)
    } catch (error: any) {
      setError(error.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const canGoNext = () => {
    if (step === 1) return childId !== null
    if (step === 2) return subject !== ''
    if (step === 3) return difficulties.trim() !== ''
    return false
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">EduAI</h1>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors',
                    step >= s
                      ? 'bg-primary text-white'
                      : 'bg-gray-200 text-gray-500'
                  )}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={cn(
                      'w-16 h-1 mx-2 transition-colors',
                      step > s ? 'bg-primary' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Étape {step} sur 3
            </p>
          </div>
        </div>

        {/* Step 1: Select Child */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Pour quel enfant souhaitez-vous créer un plan ?</CardTitle>
              <CardDescription>
                Sélectionnez l&apos;enfant concerné par ce plan d&apos;apprentissage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {children.map((child) => (
                  <button
                    key={child.id}
                    onClick={() => setChildId(child.id)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-left transition-all hover:shadow-md',
                      childId === child.id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <h3 className="font-semibold text-lg">{child.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {child.age} ans • {child.grade}
                    </p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Select Subject */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Quelle matière voulez-vous aborder ?</CardTitle>
              <CardDescription>
                Sélectionnez la matière pour laquelle {selectedChild?.name} a besoin d&apos;aide
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {SUBJECTS.map((subj) => (
                  <button
                    key={subj.id}
                    onClick={() => setSubject(subj.id)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-center transition-all hover:shadow-md',
                      subject === subj.id
                        ? 'border-primary bg-primary/5 scale-105'
                        : 'border-gray-200 hover:border-gray-300',
                      subj.color
                    )}
                  >
                    <div className="text-3xl mb-2">{subj.icon}</div>
                    <p className="font-semibold text-sm">{subj.name}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Describe Difficulties */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Décrivez les difficultés rencontrées</CardTitle>
              <CardDescription>
                Expliquez en détail les difficultés de {selectedChild?.name} en{' '}
                {SUBJECTS.find((s) => s.id === subject)?.name}. Plus vous êtes précis, meilleur sera le plan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Exemple: Mon enfant a du mal à comprendre les fractions, il ne sait pas comment les additionner ou les multiplier. Il confond souvent le numérateur et le dénominateur..."
                value={difficulties}
                onChange={(e) => setDifficulties(e.target.value)}
                className="min-h-[200px]"
              />
              <p className="text-sm text-muted-foreground mt-2">
                {difficulties.length} caractères
              </p>
            </CardContent>
          </Card>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 bg-destructive/10 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={previousStep}
            disabled={step === 1 || loading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Précédent
          </Button>

          {step < 3 ? (
            <Button onClick={nextStep} disabled={!canGoNext() || loading}>
              Suivant
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!canGoNext() || loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  Générer le plan
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </main>
    </div>
  )
}
