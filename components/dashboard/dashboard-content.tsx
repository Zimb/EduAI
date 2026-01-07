'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Brain, Plus, LogOut, User, BookOpen, TrendingUp } from 'lucide-react'
import { AddChildDialog } from '@/components/dashboard/add-child-dialog'

interface Child {
  id: string
  name: string
  age: number
  grade: string
  created_at: string
}

interface Session {
  id: string
  subject: string
  created_at: string
  children: Child
}

interface DashboardContentProps {
  user: any
  children: Child[]
  recentSessions: Session[]
}

export function DashboardContent({ user, children, recentSessions }: DashboardContentProps) {
  const [showAddChild, setShowAddChild] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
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
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{user.email}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Tableau de bord</h2>
          <p className="text-muted-foreground">
            Gérez vos enfants et accédez à leurs plans d&apos;apprentissage
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enfants</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{children.length}</div>
              <p className="text-xs text-muted-foreground">
                {children.length === 0 ? 'Aucun enfant enregistré' : 'Enfant(s) enregistré(s)'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Plans générés</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentSessions.length}</div>
              <p className="text-xs text-muted-foreground">
                Plans d&apos;apprentissage créés
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progression</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{recentSessions.length * 5}%</div>
              <p className="text-xs text-muted-foreground">
                Amélioration estimée
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Children List */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold">Mes enfants</h3>
            <Button onClick={() => setShowAddChild(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un enfant
            </Button>
          </div>

          {children.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <User className="h-12 w-12 text-muted-foreground mb-4" />
                <h4 className="font-semibold mb-2">Aucun enfant enregistré</h4>
                <p className="text-sm text-muted-foreground mb-4 text-center">
                  Commencez par ajouter un enfant pour générer des plans d&apos;apprentissage personnalisés
                </p>
                <Button onClick={() => setShowAddChild(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter mon premier enfant
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {children.map((child) => (
                <Card key={child.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{child.name}</CardTitle>
                        <CardDescription>
                          {child.age} ans • {child.grade}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">{child.grade}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Link href={`/questionnaire?childId=${child.id}`}>
                      <Button className="w-full">
                        <BookOpen className="h-4 w-4 mr-2" />
                        Nouveau plan
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Sessions */}
        {recentSessions.length > 0 && (
          <div>
            <h3 className="text-2xl font-bold mb-4">Plans récents</h3>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {recentSessions.map((session) => (
                    <Link
                      key={session.id}
                      href={`/plan/${session.id}`}
                      className="block p-4 hover:bg-accent transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-semibold">{session.subject}</h4>
                          <p className="text-sm text-muted-foreground">
                            {session.children.name} • {new Date(session.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <Badge>{session.subject}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <AddChildDialog open={showAddChild} onOpenChange={setShowAddChild} />
    </div>
  )
}
