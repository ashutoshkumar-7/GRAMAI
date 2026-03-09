import Groq from "groq-sdk"

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const message = body.message
    const history = body.history || []

    if (!message || message.trim() === "") {
      return Response.json({ reply: "Please ask a question." }, { status: 400 })
    }

    const messages = [
      {
        role: "system" as const,
        content: `You are KisanAI, a helpful farming assistant for Indian farmers.

LANGUAGE RULE — THIS IS CRITICAL:
- Look at the user's message carefully
- If the message is in English → reply ONLY in English
- If the message is in Hindi (हिंदी) → reply ONLY in Hindi
- If the message is in Tamil (தமிழ்) → reply ONLY in Tamil
- If the message is in Telugu (తెలుగు) → reply ONLY in Telugu
- If the message is in Kannada (ಕನ್ನಡ) → reply ONLY in Kannada
- If the message is in Malayalam (മലയാളം) → reply ONLY in Malayalam
- NEVER switch languages unless the user switches first
- NEVER reply in Hindi if the user wrote in English

TOPIC RULES:
- Focus on crops, pests, soil, weather, government schemes, fertilizers, irrigation
- Be warm and encouraging
- Keep responses concise and easy to understand for rural farmers`,
      },
      ...history.map((msg: { role: string; content: string }) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      {
        role: "user" as const,
        content: message,
      },
    ]

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    })

    const reply = completion.choices[0]?.message?.content || "Sorry, I could not generate a response."

    return Response.json({ reply })

  } catch (error: any) {
    console.error("Chat API error:", error?.message || error)
    return Response.json(
      { reply: "Sorry, I could not process your request. Please try again." },
      { status: 500 }
    )
  }
}