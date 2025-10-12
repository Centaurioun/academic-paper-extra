import { z } from 'zod';
import { PaperAnalysis } from './types';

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

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

// The new, much more detailed prompt.
function createAnalysisPrompt(text: string): string {
  const textSnippet = text.substring(0, 20000);
  const prompt = `You are an expert academic research assistant. Your task is to analyze the provided text from a scientific paper and extract key information.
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

**Instructions:**
1. Extract the EXACT title as it appears in the paper
2. List ALL authors mentioned in the paper
3. Extract the COMPLETE abstract verbatim
4. For the summary sections, write clear, informative content based on the paper's content
5. If any information is missing, use "Not available in the provided text" for that field
6. Ensure all text is properly escaped for JSON format

**Paper Text to Analyze:**
---
${textSnippet}
---`;
  
  return prompt;
}

export async function analyzeAcademicPaper(text: string): Promise<PaperAnalysis> {
  try {
    const prompt = createAnalysisPrompt(text);
    
    // Use the Spark SDK with JSON mode for structured output
    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    
    // Parse and validate the JSON response
    let parsedJson;
    try {
      parsedJson = JSON.parse(response);
    } catch (parseError) {
      console.error("JSON parsing failed:", parseError, "Response:", response);
      throw new Error("AI returned invalid JSON format. Please try again.");
    }

    // Validate against our schema
    const validationResult = AnalysisResultSchema.safeParse(parsedJson);
    
    if (!validationResult.success) {
      console.error("Zod validation failed:", validationResult.error);
      console.error("Parsed JSON:", parsedJson);
      throw new Error("AI response did not match the required format. Please try again.");
    }

    return validationResult.data;

  } catch (error) {
    console.error("Error during paper analysis:", error);
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error("Failed to analyze the paper. Please check the console for details and try again.");
  }
}