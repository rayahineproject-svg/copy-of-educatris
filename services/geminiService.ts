
import { GoogleGenAI, Type } from "@google/genai";
import { Analysis } from "../types";

const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("The API_KEY environment variable is not set. Please set it in your deployment environment.");
}

const ai = new GoogleGenAI({ apiKey });

export const generatePerformanceAnalysis = async (
  caregiverName: string,
  scores: { [key: string]: number }
): Promise<Analysis> => {
  const prompt = `
    أنت خبير في الموارد البشرية متخصص في تقييم أداء مربيات الأطفال ذوي الاحتياجات الخاصة.
    الاسم: ${caregiverName}
    
    فيما يلي درجات التقييم (من 0 إلى 5، حيث 5 هي الأعلى) في مختلف جوانب الأداء:
    ${Object.entries(scores)
      .map(([criterion, score]) => `- ${criterion}: ${score}`)
      .join('\n')}
      
    بناءً على هذه الدرجات، قم بإنشاء تحليل أداء مفصل.
    - حدد 3-4 نقاط قوة رئيسية بناءً على أعلى الدرجات.
    - حدد 2-3 نقاط ضعف أو مجالات للتحسين بناءً على أدنى الدرجات.
    - اكتب ملخصًا شاملاً للأداء يقدم نظرة متوازنة.
    
    يجب أن تكون الاستجابة حصريًا بتنسيق JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: {
              type: Type.ARRAY,
              description: 'قائمة بنقاط القوة بناءً على أعلى الدرجات.',
              items: { type: Type.STRING },
            },
            weaknesses: {
              type: Type.ARRAY,
              description: 'قائمة بنقاط الضعف أو مجالات التحسين بناءً على أدنى الدرجات.',
              items: { type: Type.STRING },
            },
            summary: {
              type: Type.STRING,
              description: 'ملخص شامل ومتوازن للأداء العام.',
            },
          },
          required: ["strengths", "weaknesses", "summary"],
        },
      },
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);
    
    return parsedResponse as Analysis;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate performance analysis.");
  }
};
