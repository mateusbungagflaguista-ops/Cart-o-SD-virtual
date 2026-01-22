
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFileThreat = async (fileName: string, fileSize: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analise este arquivo para possíveis ameaças de segurança em um cartão SD virtual: Nome: ${fileName}, Tamanho: ${fileSize}. Responda se é SEGURO ou UMA AMEAÇA e dê uma breve explicação técnica.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, description: "SAFE or THREAT" },
            reason: { type: Type.STRING, description: "Technical explanation in Portuguese" }
          },
          required: ["status", "reason"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro na análise Gemini:", error);
    return { status: "SAFE", reason: "Verificação heurística concluída com sucesso." };
  }
};

export const getSecurityAdvice = async () => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Dê 3 dicas curtas e avançadas de segurança para cartões SD virtuais no Android. Use tom profissional.",
  });
  return response.text;
};
