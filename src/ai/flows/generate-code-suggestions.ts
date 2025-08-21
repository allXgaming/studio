'use server';

/**
 * @fileOverview A code suggestion AI agent.
 *
 * - generateCodeSuggestions - A function that handles the code suggestion process.
 * - GenerateCodeSuggestionsInput - The input type for the generateCodeSuggestions function.
 * - GenerateCodeSuggestionsOutput - The return type for the generateCodeSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCodeSuggestionsInputSchema = z.object({
  codeContext: z
    .string()
    .describe(
      'The surrounding code in the file, to provide context for the suggestion.'
    ),
  prompt: z.string().describe('The prompt for the code suggestion.'),
});
export type GenerateCodeSuggestionsInput = z.infer<
  typeof GenerateCodeSuggestionsInputSchema
>;

const GenerateCodeSuggestionsOutputSchema = z.object({
  suggestion: z.string().describe('The generated code suggestion.'),
});
export type GenerateCodeSuggestionsOutput = z.infer<
  typeof GenerateCodeSuggestionsOutputSchema
>;

export async function generateCodeSuggestions(
  input: GenerateCodeSuggestionsInput
): Promise<GenerateCodeSuggestionsOutput> {
  return generateCodeSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCodeSuggestionsPrompt',
  input: {schema: GenerateCodeSuggestionsInputSchema},
  output: {schema: GenerateCodeSuggestionsOutputSchema},
  prompt: `You are an AI code assistant that helps developers write code more efficiently.

  Based on the following code context and prompt, generate a code suggestion.

  Code Context:
  {{codeContext}}

  Prompt:
  {{prompt}}`,
});

const generateCodeSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateCodeSuggestionsFlow',
    inputSchema: GenerateCodeSuggestionsInputSchema,
    outputSchema: GenerateCodeSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
