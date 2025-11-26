import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, ResumeData, JdData } from "../types";

const parseJsonSafe = (text: string) => {
  try {
    // Remove markdown code blocks if present
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Failed to parse JSON", e);
    return null;
  }
};

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found in environment variables");
  return new GoogleGenAI({ apiKey });
};

// Schema for structured resume analysis
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    candidateInfo: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        age: { type: Type.NUMBER, description: "Infer age from grad year or work start if not explicitly stated" },
        gender: { type: Type.STRING },
        education: { type: Type.STRING },
        school: { type: Type.STRING },
        major: { type: Type.STRING },
        yearsOfExperience: { type: Type.NUMBER },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
      },
    },
    overallScore: { type: Type.NUMBER, description: "Score from 0 to 100 based on JD match" },
    summary: { type: Type.STRING, description: "Brief professional summary in Chinese" },
    pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of strengths matching JD" },
    cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of weaknesses or gaps" },
    skills: {
      type: Type.OBJECT,
      properties: {
        technical: { type: Type.NUMBER },
        communication: { type: Type.NUMBER },
        experience: { type: Type.NUMBER },
        educationMatch: { type: Type.NUMBER },
        potential: { type: Type.NUMBER },
      },
    },
    missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Keywords from JD missing in resume" },
    interviewQuestions: {
      type: Type.ARRAY,
      description: "5-7 specific interview questions with model answers based on resume gaps or technical needs",
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING, description: "Key points or ideal answer the candidate should provide" }
        }
      }
    }
  },
  required: ["candidateInfo", "overallScore", "summary", "pros", "cons", "skills", "missingKeywords", "interviewQuestions"],
};

export const analyzeResume = async (resume: ResumeData, jd: JdData): Promise<AnalysisResult> => {
  const client = getClient();
  
  const prompt = `
    请扮演一位资深HR专家。请根据以下职位描述（JD）分析候选人的简历。
    
    职位名称: ${jd.title}
    职位描述:
    ${jd.content}
    
    候选人简历内容:
    ${resume.content}
    
    要求:
    1. 严格对比简历与JD的匹配度。
    2. 如果简历中未提及年龄，请根据毕业年份（本科通常22岁毕业）或工作起始时间进行合理推算。
    3. 识别关键技能和缺失项。
    4. 生成 5-7 个针对该候选人的面试问题。问题应包含技术深挖（针对简历提到的项目或技能）和行为面试题（针对JD要求的软技能）。为每个问题提供一个"参考回答"或"考察要点"。
    5. 所有输出必须为简体中文。
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2, // Low temperature for consistent extraction
      },
    });

    const data = parseJsonSafe(response.text);
    if (!data) throw new Error("Invalid response format");
    
    return {
      id: resume.id,
      ...data
    };
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const checkBackground = async (school: string, major: string): Promise<{ ranking: string; majorReputation: string; sources: any[] }> => {
  const client = getClient();
  
  const prompt = `
    请调查以下学校和专业的背景信息：
    学校: ${school}
    专业: ${major}
    
    请回答：
    1. 该学校的总体排名或声誉（国内/国际）。
    2. 该专业在该学校的强势程度。
    
    请简明扼要地用中文回答。
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Use Search for grounding
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((c: any) => c.web)
      .map((c: any) => ({ uri: c.web.uri, title: c.web.title }));

    // Extract text roughly (since we can't use Schema with Search, we rely on text output)
    const text = response.text;
    
    return {
      ranking: text, // The model gives a summarized text
      majorReputation: "", // Included in the main text usually
      sources,
    };
  } catch (error) {
    console.error("Background check failed:", error);
    return { ranking: "查询失败", majorReputation: "", sources: [] };
  }
};