import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: Request){

  const { text } = await req.json()

  const model = genAI.getGenerativeModel({
    model:"gemini-1.5-flash"
  })

  const prompt = `
Explain this document in simple language:

${text}
`

  const result = await model.generateContent(prompt)
  const response = await result.response

  return Response.json({
    explanation: response.text()
  })
}