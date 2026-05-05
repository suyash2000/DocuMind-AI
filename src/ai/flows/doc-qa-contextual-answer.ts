'use server';
/**
 * @fileOverview A Genkit flow for answering natural language questions based on document content.
 *
 * - docQAContextualAnswer - A function that provides context-aware answers from a given document.
 * - DocQAContextualAnswerInput - The input type for the docQAContextualAnswer function.
 * - DocQAContextualAnswerOutput - The return type for the docQAContextualAnswer function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DocQAContextualAnswerInputSchema = z.object({
  documentContent: z.string().describe('The full text content of the document to answer questions from.'),
  question: z.string().describe('The natural language question about the document.'),
});
export type DocQAContextualAnswerInput = z.infer<typeof DocQAContextualAnswerInputSchema>;

const DocQAContextualAnswerOutputSchema = z.object({
  answer: z.string().describe('The context-aware answer derived directly from the document content.'),
});
export type DocQAContextualAnswerOutput = z.infer<typeof DocQAContextualAnswerOutputSchema>;

export async function docQAContextualAnswer(input: DocQAContextualAnswerInput): Promise<DocQAContextualAnswerOutput> {
  return docQAContextualAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'docQAContextualAnswerPrompt',
  input: { schema: DocQAContextualAnswerInputSchema },
  output: { schema: DocQAContextualAnswerOutputSchema },
  prompt: `You are an expert at extracting information from documents and answering questions based solely on the provided text.

Answer the following question using ONLY the information found in the document content below. Do not use any outside knowledge.
If the answer is not present in the document, state that you cannot find the answer in the provided document.

Document Content:
"""
{{{documentContent}}}
"""

Question: {{{question}}}

Answer:`,
});

const docQAContextualAnswerFlow = ai.defineFlow(
  {
    name: 'docQAContextualAnswerFlow',
    inputSchema: DocQAContextualAnswerInputSchema,
    outputSchema: DocQAContextualAnswerOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    const maxAttempts = 5;
    let lastError: any;

    while (attempts < maxAttempts) {
      try {
        const { output } = await prompt(input);
        if (!output) throw new Error('Model produced no output');
        return output;
      } catch (error: any) {
        lastError = error;
        attempts++;
        
        // Identify transient errors that should be retried
        const errorMsg = String(error?.message || error?.details || error || '').toUpperCase();
        const isTransient = 
          errorMsg.includes('503') || 
          errorMsg.includes('UNAVAILABLE') || 
          errorMsg.includes('HIGH DEMAND') ||
          errorMsg.includes('RATE LIMIT') ||
          errorMsg.includes('429') ||
          errorMsg.includes('DEADLINE_EXCEEDED') ||
          errorMsg.includes('TIMEOUT');

        if (isTransient && attempts < maxAttempts) {
          // Exponential backoff: 2s, 4s, 8s, 16s...
          const delay = Math.pow(2, attempts) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        // If not transient or no more attempts, rethrow the error
        throw error;
      }
    }
    throw lastError || new Error('Failed to get answer after multiple attempts');
  }
);
