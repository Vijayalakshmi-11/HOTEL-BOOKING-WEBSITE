"use server";

import {
  suggestRatePlan,
  type SuggestRatePlanInput,
  type SuggestRatePlanOutput,
} from "@/ai/flows/rate-plan-suggestion";

type SuggestionResult =
  | { success: true; data: SuggestRatePlanOutput }
  | { success: false; error: string };

export async function getRatePlanSuggestion(
  input: SuggestRatePlanInput
): Promise<SuggestionResult> {
  try {
    const suggestion = await suggestRatePlan(input);
    return { success: true, data: suggestion };
  } catch (error) {
    console.error("AI suggestion failed:", error);
    // In a real app, you might want to log this error to a monitoring service
    return { success: false, error: "Failed to get an AI suggestion at this time." };
  }
}
