import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { SUBJECTS } from '@/lib/constants/subjects'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Vérifier l'authentification
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { childId, subject, difficulties } = await request.json()

    if (!childId || !subject || !difficulties) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      )
    }

    // Récupérer les informations de l'enfant
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('*')
      .eq('id', childId)
      .eq('user_id', user.id)
      .single()

    if (childError || !child) {
      return NextResponse.json(
        { error: 'Enfant non trouvé' },
        { status: 404 }
      )
    }

    const subjectInfo = SUBJECTS.find((s) => s.id === subject)

    // Construire le prompt pour Claude
    const prompt = `Tu es un assistant pédagogique expert qui aide les parents à accompagner leurs enfants dans leurs devoirs. 

Contexte de l'enfant:
- Nom: ${child.name}
- Âge: ${child.age} ans
- Classe: ${child.grade}
- Matière concernée: ${subjectInfo?.name || subject}

Difficultés rencontrées:
${difficulties}

Ta mission est de créer un plan d'apprentissage complet et structuré pour que le parent puisse aider efficacement son enfant. Le plan doit inclure:

1. **Diagnostic**: Une analyse claire des difficultés de l'enfant
2. **Bases essentielles**: Les connaissances fondamentales que l'enfant doit maîtriser pour cette notion
3. **Plan d'action étape par étape**: Des étapes concrètes et progressives pour aborder la difficulté
4. **Exercices pratiques**: 3-5 exercices adaptés au niveau de l'enfant avec leurs corrections
5. **Conseils pour le parent**: Des techniques pédagogiques, comment expliquer, comment encourager
6. **Pièges à éviter**: Les erreurs courantes et comment les prévenir
7. **Signes de progrès**: Comment savoir que l'enfant progresse
8. **Ressources complémentaires**: Suggestions de supports (livres, vidéos, jeux éducatifs)

Réponds en format Markdown structuré avec des sections claires. Sois bienveillant, encourageant et pratique. Adapte ton niveau de langage pour que le parent puisse facilement transmettre à l'enfant.`

    // Appeler OpenRouter avec Claude 3.5 Sonnet
    const openrouterResponse = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
          'X-Title': 'EduAI',
        },
        body: JSON.stringify({
          model: 'anthropic/claude-3.5-sonnet',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 4000,
        }),
      }
    )

    if (!openrouterResponse.ok) {
      const errorData = await openrouterResponse.text()
      console.error('OpenRouter error:', errorData)
      throw new Error('Erreur lors de la génération du plan')
    }

    const openrouterData = await openrouterResponse.json()
    const generatedPlan = openrouterData.choices[0].message.content

    // Sauvegarder la session dans Supabase
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .insert([
        {
          user_id: user.id,
          child_id: childId,
          subject: subject,
          difficulties: difficulties,
          generated_plan: {
            content: generatedPlan,
            subject: subjectInfo?.name || subject,
            childName: child.name,
            childAge: child.age,
            childGrade: child.grade,
          },
        },
      ])
      .select()
      .single()

    if (sessionError) {
      console.error('Session error:', sessionError)
      throw new Error('Erreur lors de la sauvegarde du plan')
    }

    return NextResponse.json({ sessionId: session.id })
  } catch (error: any) {
    console.error('Generate plan error:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur serveur' },
      { status: 500 }
    )
  }
}
