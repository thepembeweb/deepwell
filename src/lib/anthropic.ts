import Anthropic from "@anthropic-ai/sdk";

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Default model for the learning agent
export const DEFAULT_MODEL = "claude-sonnet-4-20250514";

// Message types for type safety
export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface AgentResponse {
  content: string;
  learningSignals?: LearningSignals;
  suggestedNextAgent?: AgentType;
}

export interface LearningSignals {
  comprehensionLevel: "confused" | "partial" | "understanding" | "mastered";
  topicsDiscussed: string[];
  questionsAsked: number;
  conceptsIntroduced: string[];
  needsReinforcement: string[];
  suggestedDifficulty: "lower" | "maintain" | "increase";
}

export type AgentType =
  | "master"
  | "socratic"
  | "explainer"
  | "assessment"
  | "resource"
  | "practice";

export type ConversationMode =
  | "exploration"
  | "structured"
  | "practice"
  | "assessment"
  | "review";

// Core function to interact with Claude
export async function chat(
  systemPrompt: string,
  messages: Message[],
  options?: {
    maxTokens?: number;
    temperature?: number;
  }
): Promise<string> {
  const response = await anthropic.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: options?.maxTokens ?? 4096,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  // Extract text content from response
  const textContent = response.content.find((block) => block.type === "text");
  return textContent?.type === "text" ? textContent.text : "";
}

// Parse learning signals from agent response (Phase 2 enhancement)
export function extractLearningSignals(
  response: string
): LearningSignals | undefined {
  // Basic signal extraction - will be enhanced in Phase 2
  const signals: LearningSignals = {
    comprehensionLevel: "understanding",
    topicsDiscussed: [],
    questionsAsked: 0,
    conceptsIntroduced: [],
    needsReinforcement: [],
    suggestedDifficulty: "maintain",
  };

  // Count questions in response
  signals.questionsAsked = (response.match(/\?/g) || []).length;

  // Detect confusion indicators
  const confusionIndicators = [
    "i don't understand",
    "confused",
    "what do you mean",
    "can you explain",
  ];
  const hasConfusion = confusionIndicators.some((indicator) =>
    response.toLowerCase().includes(indicator)
  );
  if (hasConfusion) {
    signals.comprehensionLevel = "confused";
    signals.suggestedDifficulty = "lower";
  }

  return signals;
}

export default anthropic;
