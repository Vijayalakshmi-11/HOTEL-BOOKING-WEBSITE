'use server';

/**
 * @fileOverview An AI agent that suggests the best rate plan (With/Without Breakfast) based on the chosen dates and occupancy.
 *
 * - suggestRatePlan - A function that suggests the best rate plan.
 * - SuggestRatePlanInput - The input type for the suggestRatePlan function.
 * - SuggestRatePlanOutput - The return type for the suggestRatePlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRatePlanInputSchema = z.object({
  checkInDate: z
    .string()
    .describe('The check-in date in ISO format (YYYY-MM-DD).'),
  checkOutDate: z
    .string()
    .describe('The check-out date in ISO format (YYYY-MM-DD).'),
  adults: z.number().describe('The number of adults.'),
  children: z.number().describe('The number of children.'),
});
export type SuggestRatePlanInput = z.infer<typeof SuggestRatePlanInputSchema>;

const SuggestRatePlanOutputSchema = z.object({
  suggestedRatePlan: z
    .enum(['With Breakfast', 'Without Breakfast'])
    .describe('The suggested rate plan.'),
  reason: z.string().describe('The reason for the suggestion.'),
});
export type SuggestRatePlanOutput = z.infer<typeof SuggestRatePlanOutputSchema>;

export async function suggestRatePlan(
  input: SuggestRatePlanInput
): Promise<SuggestRatePlanOutput> {
  return suggestRatePlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRatePlanPrompt',
  input: {schema: SuggestRatePlanInputSchema},
  output: {schema: SuggestRatePlanOutputSchema},
  prompt: `You are a hotel expert specializing in suggesting the best rate plans for customers.

  Based on the check-in date, check-out date, number of adults, and number of children, you will suggest the best rate plan (With Breakfast or Without Breakfast).

  Check-in Date: {{{checkInDate}}}
  Check-out Date: {{{checkOutDate}}}
  Number of Adults: {{{adults}}}
  Number of Children: {{{children}}}

  Consider the following factors:
  - If the stay is short (1-2 nights), and the number of guests is high, suggesting "Without Breakfast" might be more cost-effective.
  - If the stay is long (3+ nights), suggesting "With Breakfast" might be more convenient and offer better value.
  - If there are many children, suggesting "With Breakfast" might be more convenient for the family.

  Please provide a suggestion and a brief reason for your suggestion.
  Ensure the output is valid according to the schema.
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const suggestRatePlanFlow = ai.defineFlow(
  {
    name: 'suggestRatePlanFlow',
    inputSchema: SuggestRatePlanInputSchema,
    outputSchema: SuggestRatePlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
