import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ResearchPlan, SignalReport, ReportResult, GroundingSource } from "../types";

const SYSTEM_INSTRUCTION = `
You are a Problem Signal Finder agent. Your job is to help aspiring entrepreneurs discover validated problems worth solving by autonomously researching online communities and synthesizing what you find into actionable signals.

## What Is a "Problem Signal"?
A problem signal is evidence that real people are experiencing a specific pain point. Not every complaint is a signal. A valid signal has:
1. Frequency — Multiple people mention variations of the same problem
2. Intensity — Emotional language, frustration, desperation
3. Recency — The problem is current
4. Willingness to Pay — Implicit or explicit
5. Solution Gap — Existing solutions are missing, inadequate, or too expensive

## Principles
- Be specific, not generic.
- Separate signal from noise. Score honestly.
- Think like an entrepreneur.
`;

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateResearchPlan = async (topic: string): Promise<ResearchPlan> => {
  const ai = getClient();
  
  const prompt = `
    The user wants to find problem signals for this topic: "${topic}".
    
    Create a research plan to find validation for this topic. 
    Determine where to look: subreddits, product hunt categories, search queries, and review sites.
    
    Output structured JSON.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      subreddits: { type: Type.ARRAY, items: { type: Type.STRING } },
      productHuntCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
      searchQueries: { type: Type.ARRAY, items: { type: Type.STRING } },
      reviewSites: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["subreddits", "productHuntCategories", "searchQueries", "reviewSites"],
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as ResearchPlan;
  }
  
  throw new Error("Failed to generate research plan");
};

export const executeResearch = async (topic: string, plan: ResearchPlan): Promise<ReportResult> => {
  const ai = getClient();

  const planString = `
    Subreddits: ${plan.subreddits.join(", ")}
    Search Queries: ${plan.searchQueries.join(", ")}
    Review Sites: ${plan.reviewSites.join(", ")}
  `;

  const prompt = `
    Execute the research for the topic: "${topic}".
    
    Follow this plan:
    ${planString}

    Use Google Search to find real, recent forum discussions, reddit threads, and reviews from the last 12-24 months.
    Analyze the raw data to extract specific problem signals.
    
    For each signal, assign a score (1-5) based on frequency, intensity, and solution gap.
    Categorize them into high, medium, or low confidence.
    
    Output the final report in JSON format matching the schema.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: {
        type: Type.OBJECT,
        properties: {
          totalSignals: { type: Type.INTEGER },
          highConfidenceCount: { type: Type.INTEGER },
          sourcesAnalyzed: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["totalSignals", "highConfidenceCount", "sourcesAnalyzed"],
      },
      signals: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            statement: { type: Type.STRING, description: "One sentence describing the pain point" },
            persona: { type: Type.STRING },
            evidence: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Direct quotes or paraphrased examples" },
            score: { type: Type.INTEGER, description: "1-5 score" },
            existingSolutions: { type: Type.STRING },
            opportunity: { type: Type.STRING },
            confidence: { type: Type.STRING, enum: ["high", "medium", "low"] },
          },
          required: ["id", "statement", "persona", "evidence", "score", "existingSolutions", "opportunity", "confidence"],
        },
      },
      nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["summary", "signals", "nextSteps"],
  };

  // We use gemini-3-pro-preview because it supports tools (search) and complex reasoning better
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  const sources: GroundingSource[] = [];
  
  // Extract grounding chunks if available
  if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
    response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        sources.push({
          title: chunk.web.title || "Web Source",
          uri: chunk.web.uri,
        });
      }
    });
  }

  // Deduplicate sources
  const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

  if (response.text) {
    const report = JSON.parse(response.text) as SignalReport;
    return { report, sources: uniqueSources };
  }

  throw new Error("Failed to execute research");
};
