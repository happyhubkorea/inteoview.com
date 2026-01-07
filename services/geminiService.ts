
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

export const analyzeMemory = async (content: string): Promise<AIResponse> => {
  try {
    // 브라우저 환경에서 process.env가 없을 경우를 대비해 안전하게 접근합니다.
    const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : undefined;
    
    if (!apiKey) {
      console.warn("API_KEY가 설정되지 않았습니다. Vercel 설정에서 API_KEY를 확인하고 'Redeploy' 해주세요.");
      // 키가 없어도 앱이 멈추지 않도록 기본 응답을 반환합니다.
      return {
        reflection: "기록은 마음의 소중한 재산입니다. (API 키 설정이 필요합니다)",
        suggestedEmoji: "📝"
      };
    }

    const ai = new GoogleGenAI({ apiKey });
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
      reflection: "모든 행복한 순간은 마음의 보물입니다. 당신의 소중한 기억을 응원해요.",
      suggestedEmoji: "💛"
    };
  }
};
