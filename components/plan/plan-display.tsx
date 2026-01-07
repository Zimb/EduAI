'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Brain, ArrowLeft, Download, Share2, Printer } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface PlanDisplayProps {
  session: {
    id: string
    subject: string
    difficulties: string
    generated_plan: {
      content: string
      subject: string
      childName: string
      childAge: number
      childGrade: string
    }
    created_at: string
    children: {
      id: string
      name: string
      age: number
      grade: string
    }
  }
}

export function PlanDisplay({ session }: PlanDisplayProps) {
  const [copying, setCopying] = useState(false)

  const handlePrint = () => {
    window.print()
  }

  const handleCopy = async () => {
    setCopying(true)
    try {
      await navigator.clipboard.writeText(session.generated_plan.content)
      setTimeout(() => setCopying(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
      setCopying(false)
    }
  }

  const handleDownload = () => {
    const blob = new Blob([session.generated_plan.content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `plan-${session.children.name}-${session.subject}-${new Date().toISOString().split('T')[0]}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50 print:hidden">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">EduAI</h1>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              <Share2 className="h-4 w-4 mr-2" />
              {copying ? 'Copié !' : 'Copier'}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Télécharger
            </Button>
            <Button variant="ghost" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <div className="mb-6 print:hidden">
          <Link href="/dashboard">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour au dashboard
            </Button>
          </Link>
        </div>

        {/* Plan Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">
                  Plan d&apos;apprentissage pour {session.children.name}
                </CardTitle>
                <CardDescription className="text-base">
                  {session.children.age} ans • {session.children.grade} •{' '}
                  {session.generated_plan.subject}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-sm">
                {new Date(session.created_at).toLocaleDateString('fr-FR')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2 text-sm text-muted-foreground">
                Difficultés décrites:
              </h4>
              <p className="text-sm">{session.difficulties}</p>
            </div>
          </CardContent>
        </Card>

        {/* Generated Plan Content */}
        <Card>
          <CardContent className="pt-6">
            <div className="prose prose-blue max-w-none">
              <ReactMarkdown
                components={{
                  h1: ({ node, ...props }) => (
                    <h1 className="text-3xl font-bold mt-8 mb-4 text-primary" {...props} />
                  ),
                  h2: ({ node, ...props }) => (
                    <h2 className="text-2xl font-bold mt-6 mb-3 text-primary" {...props} />
                  ),
                  h3: ({ node, ...props }) => (
                    <h3 className="text-xl font-semibold mt-4 mb-2" {...props} />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />
                  ),
                  p: ({ node, ...props }) => <p className="mb-4 leading-7" {...props} />,
                  strong: ({ node, ...props }) => (
                    <strong className="font-semibold text-primary" {...props} />
                  ),
                  blockquote: ({ node, ...props }) => (
                    <blockquote
                      className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground"
                      {...props}
                    />
                  ),
                  code: ({ node, inline, ...props }: any) =>
                    inline ? (
                      <code
                        className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono"
                        {...props}
                      />
                    ) : (
                      <code
                        className="block bg-gray-100 p-4 rounded-lg text-sm font-mono overflow-x-auto"
                        {...props}
                      />
                    ),
                }}
              >
                {session.generated_plan.content}
              </ReactMarkdown>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 print:hidden">
          <Link href={`/questionnaire?childId=${session.children.id}`} className="flex-1">
            <Button className="w-full" size="lg">
              Créer un nouveau plan pour {session.children.name}
            </Button>
          </Link>
          <Link href="/dashboard" className="flex-1">
            <Button variant="outline" className="w-full" size="lg">
              Voir tous mes plans
            </Button>
          </Link>
        </div>
      </main>
    </div>
  )
}
