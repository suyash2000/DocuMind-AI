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
    const { output } = await prompt(input);
    return output!;
  }
);
