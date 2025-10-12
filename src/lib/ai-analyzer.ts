import { z } from 'zod';

// Declare the global spark object
declare global {
  interface Window {
    spark: {
      llmPrompt: (strings: TemplateStringsArray, ...values: any[]) => string;
      llm: (prompt: string, modelName?: string, jsonMode?: boolean) => Promise<string>;
    };
  }
}

// Define a rigorous schema for the expected AI output.
// This ensures the data structure is always correct.
const AnalysisResultSchema = z.object({
  title: z.string().describe("The full title of the academic paper."),
  authors: z.array(z.string()).describe("A list of all authors of the paper."),
  abstract: z.string().describe("The complete abstract of the paper."),
  summary: z.object({
    oneLiner: z.string().describe("A single, concise sentence summarizing the paper's main finding."),
    significance: z.string().describe("A paragraph explaining the importance and implications of the research."),
    contributions: z.string().describe("A list or paragraph of the key contributions the paper makes to its field."),
    limitations: z.string().describe("A list or paragraph of the limitations or weaknesses of the study as identified by the authors."),
  }),
});

export type PaperAnalysis = z.infer<typeof AnalysisResultSchema>;

export async function analyzeAcademicPaper(text: string): Promise<PaperAnalysis> {
  try {
    const prompt = window.spark.llmPrompt`You are an expert academic research assistant. Your task is to analyze the provided text from a scientific paper and extract key information.
Please analyze the following text and respond ONLY with a valid JSON object that adheres to the specified schema. Do not include any other text, greetings, or explanations in your response.

**JSON Schema:**
{
  "title": "The full title of the academic paper.",
  "authors": ["A list of all authors of the paper."],
  "abstract": "The complete abstract of the paper.",
  "summary": {
    "oneLiner": "A single, concise sentence summarizing the paper's main finding.",
    "significance": "A paragraph explaining the importance and implications of the research.",
    "contributions": "A list or paragraph of the key contributions the paper makes to its field.",
    "limitations": "A list or paragraph of the limitations or weaknesses of the study as identified by the authors."
  }
}

**Paper Text to Analyze:**
---
${text.substring(0, 30000)}
---`;

    const jsonResponse = await window.spark.llm(prompt, "gpt-4o", true);
    const parsedJson = JSON.parse(jsonResponse);
    
    // Validate the response against our schema
    const validationResult = AnalysisResultSchema.safeParse(parsedJson);

    if (!validationResult.success) {
        console.error("Validation failed", validationResult.error);
        throw new Error("AI response did not match the required format.");
    }

    return validationResult.data;

  } catch (error) {
    console.error("Error during paper analysis:", error);
    throw new Error("Failed to analyze the paper. Please try again.");
  }
}
