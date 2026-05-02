import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const ai = new GoogleGenAI({ apiKey: apiKey! });

export const MODELS = {
  TEXT: "gemini-1.5-flash",
  CODE: "gemini-1.5-pro",
  IMAGE: "gemini-1.5-flash",
};

export async function generateText(prompt: string, systemInstruction?: string) {
  const finalSystemInstruction = systemInstruction 
    ? `${systemInstruction}\n\nAnda adalah WHITEBOX AI yang sangat mahir dalam Bahasa Indonesia. Berikan jawaban yang cerdas, teknis, dan berbudaya.`
    : "Anda adalah WHITEBOX AI, sistem kecerdasan buatan elit yang mahir dalam berbagai bidang, terutama pemrograman dan analisis data. Anda sangat ahli dalam berkomunikasi menggunakan Bahasa Indonesia yang baik dan benar.";

  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: prompt,
    config: {
      systemInstruction: finalSystemInstruction,
    },
  });
  return response.text;
}

export async function generateCode(prompt: string, language: string) {
  const response = await ai.models.generateContent({
    model: MODELS.CODE,
    contents: `Bahasa Pemrograman: ${language}\n\nTugas: ${prompt}`,
    config: {
      systemInstruction: "Anda adalah insinyur perangkat lunak senior dari WHITEBOX. Berikan solusi kode berkualitas tinggi, terdokumentasi, dan efisien. Jika menjelaskan kode, gunakan Bahasa Indonesia yang teknis namun mudah dimengerti.",
    },
  });
  return response.text;
}

export async function generateImageAI(prompt: string) {
  const response = await ai.models.generateContent({
    model: MODELS.IMAGE,
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to generate image");
}
