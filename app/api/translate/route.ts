import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { text, targetLanguage } = await request.json()

    if (!text || !targetLanguage) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      )
    }

    // Ne pas traduire si c'est déjà en français
    if (targetLanguage === 'fr') {
      return NextResponse.json({ translation: text })
    }

    // Construire le prompt de traduction
    const prompt = `Translate the following text to ${targetLanguage}. Only return the translated text, nothing else.

Text to translate:
${text}`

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
          temperature: 0.3,
          max_tokens: 1000,
        }),
      }
    )

    if (!openrouterResponse.ok) {
      throw new Error('Erreur lors de la traduction')
    }

    const openrouterData = await openrouterResponse.json()
    const translation = openrouterData.choices[0].message.content

    return NextResponse.json({ translation })
  } catch (error: any) {
    console.error('Translation error:', error)
    return NextResponse.json(
      { error: error.message || 'Erreur serveur' },
      { status: 500 }
    )
  }
}
