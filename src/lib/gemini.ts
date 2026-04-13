import { GoogleGenAI, ThinkingLevel } from "@google/genai";

// Initialize the Gemini API client
// Note: API key is injected via Vite's define plugin
export const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY as string) || "" });

export interface ImageEditParams {
  mainImage?: { data: string; mimeType: string } | null;
  referenceImages?: { data: string; mimeType: string }[];
  prompt: string;
  aspectRatio: string;
  imageSize: string;
  model: string;
}

export async function editImage({
  mainImage,
  referenceImages,
  prompt,
  aspectRatio,
  imageSize,
  model
}: ImageEditParams) {
  const parts: any[] = [];

  if (mainImage) {
    parts.push({ text: "Main image to edit/outpaint:" });
    parts.push({
      inlineData: {
        data: mainImage.data.split(',')[1], // Remove data URL prefix
        mimeType: mainImage.mimeType,
      },
    });
  }

  if (referenceImages && referenceImages.length > 0) {
    parts.push({ text: "Subject reference images for character consistency:" });
    for (const refImg of referenceImages) {
      parts.push({
        inlineData: {
          data: refImg.data.split(',')[1],
          mimeType: refImg.mimeType,
        },
      });
    }
  }

  parts.push({ text: `Prompt: ${prompt}` });

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio,
        imageSize,
      },
    },
  });

  // Extract image from response
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated in the response.");
}

export async function enhancePrompt(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: `Enhance the following image generation prompt to be highly detailed, descriptive, and visually evocative. Focus on lighting, composition, mood, and specific visual details. Return ONLY the enhanced prompt text without any conversational filler or quotes.\n\nOriginal prompt: ${prompt}`,
  });
  return response.text?.trim() || prompt;
}

export async function analyzeMedia(
  mediaData: { data: string; mimeType: string },
  prompt: string
) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: mediaData.data.split(',')[1],
            mimeType: mediaData.mimeType,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
    },
  });

  return response.text;
}

export async function smartSearch(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  return {
    text: response.text,
    sources: chunks.map((chunk: any) => chunk.web?.uri).filter(Boolean)
  };
}
