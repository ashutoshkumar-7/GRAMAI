import Groq from "groq-sdk"

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
})

export async function POST(req: Request) {
  try {
    const { image } = await req.json()

    if (!image) {
      return Response.json({ analysis: "No image provided." }, { status: 400 })
    }

    // Extract base64 data
    const base64Data = image.split(",")[1]
    const mimeType = image.split(";")[0].split(":")[1]

    const completion = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Data}`,
              },
            },
            {
              type: "text",
              text: `You are KisanAI, an expert farming assistant for Indian farmers.
Analyze this image and provide:
1. What crop, plant or pest is visible
2. Any diseases, deficiencies or problems you can see
3. Simple practical advice to fix any issues
4. Best next steps for the farmer

Keep your response simple, warm and practical. Use easy language a rural farmer can understand.
If the image is not a plant/crop/pest, politely say so and ask them to share a farming-related image.`,
            },
          ],
        },
      ],
      max_tokens: 1024,
    })

    const analysis = completion.choices[0]?.message?.content || "Sorry, I could not analyze this image."
    return Response.json({ analysis })

  } catch (error: any) {
    console.error("Scan API error:", error?.message || error)
    return Response.json(
      { analysis: "Sorry, I could not analyze this image. Please try again." },
      { status: 500 }
    )
  }
}