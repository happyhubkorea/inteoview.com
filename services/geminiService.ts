
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMemory = async (content: string): Promise<AIResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this happy memory and provide a short, uplifting reflection (max 2 sentences) and a single matching emoji. Output in JSON format. Memory: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reflection: {
              type: Type.STRING,
              description: "A short positive reflection on the memory.",
            },
            suggestedEmoji: {
              type: Type.STRING,
              description: "A single emoji that represents the mood of the memory.",
            },
          },
          required: ["reflection", "suggestedEmoji"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      reflection: result.reflection || "A beautiful moment captured forever.",
      suggestedEmoji: result.suggestedEmoji || "✨"
    };
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      reflection: "Every happy moment is a treasure for the heart.",
      suggestedEmoji: "💛"
    };
  }
};
