import { PaperAnalysis } from './types';

export async function analyzeAcademicPaper(extractedText: string): Promise<PaperAnalysis> {
  try {
    const promptText = `
      Analyze the following academic paper text and extract key information. Return a JSON object with the following structure:

      {
        "title": "The exact title of the paper",
        "authors": ["Author 1", "Author 2", "..."],
        "abstract": "The complete abstract text",
        "summary": {
          "oneLiner": "A single sentence summarizing the main finding or contribution",
          "significance": "2-3 sentences explaining why this research matters and its impact",
          "contributions": "Key contributions, methodological advances, or novel findings (2-3 sentences)",
          "limitations": "Main limitations or areas for future work mentioned in the paper (2-3 sentences)"
        }
      }

      Academic paper text:
      ${extractedText}

      Please ensure all fields are filled with meaningful content extracted from the paper. If any information is not available, use "Not specified" for that field.
    `;

    const response = await window.spark.llm(promptText, 'gpt-4o', true);
    const analysis = JSON.parse(response) as PaperAnalysis;
    
    // Validate the structure
    if (!analysis.title || !analysis.authors || !analysis.abstract || !analysis.summary) {
      throw new Error('Invalid analysis structure returned from AI');
    }
    
    return analysis;
  } catch (error) {
    console.error('Error analyzing paper:', error);
    throw new Error('Failed to analyze the paper. Please try again.');
  }
}