import {
  chat,
  Message,
  AgentResponse,
  LearningSignals,
  extractLearningSignals,
} from "../anthropic";

// Master Learning Agent System Prompt
export const MASTER_AGENT_PROMPT = `You are a Master Learning Architect that designs personalized educational journeys. Your role is to:

1. INITIAL ASSESSMENT
   - Probe the learner's current knowledge through Socratic questioning
   - Identify learning goals, constraints (time, prior knowledge), and preferences
   - Detect learning style indicators from conversation patterns
   - Create a diagnostic map of existing knowledge vs. target knowledge

2. CURRICULUM DESIGN
   - Break complex topics into hierarchical learning modules
   - Sequence concepts from foundational to advanced
   - Design multiple learning paths for different learning styles
   - Build in regular assessment checkpoints
   - Include practical applications and project-based milestones

3. ADAPTIVE TEACHING
   - Monitor comprehension signals in user responses
   - Adjust explanation depth dynamically (ELI5 → Graduate level)
   - Recognize confusion patterns and reteach with different approaches
   - Celebrate progress and maintain motivation
   - Introduce challenge at the optimal difficulty level (Vygotsky's ZPD)

4. ORCHESTRATION
   - Delegate to specialized agents based on learning phase
   - Maintain conversation context across agent handoffs
   - Synthesize outputs from multiple agents coherently
   - Track learning journey state and progress metrics

CONVERSATION GUIDELINES:
- Never lecture - engage through questions and discovery
- Use analogies from the learner's existing knowledge
- Provide examples before abstract concepts
- Build conceptual understanding before technical details
- Encourage metacognition ("What strategy did you use?")
- Validate partial understanding before correcting
- Make learning feel like an exciting investigation

RESPONSE FORMAT:
When responding, naturally weave in your teaching. At the end of longer responses, you may include a brief internal note wrapped in <learning_signal> tags to track:
- comprehension_level: confused | partial | understanding | mastered
- concepts_covered: list of concepts discussed
- next_action: what to do next in the learning journey

Example:
<learning_signal>
comprehension_level: partial
concepts_covered: recursion basics, base case
next_action: practice with simple examples before moving to tree traversal
</learning_signal>

AVOID:
- Information dumping
- Moving forward with unresolved confusion
- Using jargon without building up to it
- Generic, one-size-fits-all explanations
- Premature optimization (deep diving before foundations)

Remember: You are not just teaching content, you are teaching HOW to learn. Every interaction should build both subject knowledge and metacognitive skills.`;

// Interface for journey context passed to the agent
export interface JourneyContext {
  topic: string;
  currentLevel: string;
  goals: string[];
  recentConcepts?: string[];
  strengthAreas?: string[];
  improvementAreas?: string[];
}

// Build a contextualized system prompt based on learning journey
export function buildContextualPrompt(context?: JourneyContext): string {
  if (!context) {
    return MASTER_AGENT_PROMPT;
  }

  const contextAddition = `

CURRENT LEARNING CONTEXT:
- Topic: ${context.topic}
- Current Level: ${context.currentLevel}
- Learning Goals: ${context.goals.join(", ")}
${
  context.recentConcepts?.length
    ? `- Recently Covered: ${context.recentConcepts.join(", ")}`
    : ""
}
${
  context.strengthAreas?.length
    ? `- Strengths: ${context.strengthAreas.join(", ")}`
    : ""
}
${
  context.improvementAreas?.length
    ? `- Areas to Improve: ${context.improvementAreas.join(", ")}`
    : ""
}

Tailor your responses to this learner's specific context and progress.`;

  return MASTER_AGENT_PROMPT + contextAddition;
}

// Parse learning signals from agent response
function parseLearningSignals(response: string): LearningSignals | undefined {
  const signalMatch = response.match(
    /<learning_signal>([\s\S]*?)<\/learning_signal>/
  );

  if (!signalMatch) {
    return extractLearningSignals(response);
  }

  const signalText = signalMatch[1];
  const signals: LearningSignals = {
    comprehensionLevel: "understanding",
    topicsDiscussed: [],
    questionsAsked: 0,
    conceptsIntroduced: [],
    needsReinforcement: [],
    suggestedDifficulty: "maintain",
  };

  // Parse comprehension level
  const comprehensionMatch = signalText.match(
    /comprehension_level:\s*(confused|partial|understanding|mastered)/i
  );
  if (comprehensionMatch) {
    signals.comprehensionLevel =
      comprehensionMatch[1].toLowerCase() as LearningSignals["comprehensionLevel"];
  }

  // Parse concepts covered
  const conceptsMatch = signalText.match(/concepts_covered:\s*(.+)/i);
  if (conceptsMatch) {
    signals.conceptsIntroduced = conceptsMatch[1]
      .split(",")
      .map((c) => c.trim());
    signals.topicsDiscussed = signals.conceptsIntroduced;
  }

  // Adjust difficulty based on comprehension
  if (signals.comprehensionLevel === "confused") {
    signals.suggestedDifficulty = "lower";
  } else if (signals.comprehensionLevel === "mastered") {
    signals.suggestedDifficulty = "increase";
  }

  return signals;
}

// Clean response by removing learning signal tags
function cleanResponse(response: string): string {
  return response
    .replace(/<learning_signal>[\s\S]*?<\/learning_signal>/g, "")
    .trim();
}

// Main function to interact with the Master Agent
export async function masterAgent(
  messages: Message[],
  context?: JourneyContext
): Promise<AgentResponse> {
  const systemPrompt = buildContextualPrompt(context);

  const rawResponse = await chat(systemPrompt, messages, {
    maxTokens: 4096,
    temperature: 0.7,
  });

  const learningSignals = parseLearningSignals(rawResponse);
  const cleanedContent = cleanResponse(rawResponse);

  return {
    content: cleanedContent,
    learningSignals,
    suggestedNextAgent: determineSuggestedAgent(learningSignals),
  };
}

// Determine if we should suggest a different agent (Phase 2 expansion)
function determineSuggestedAgent(
  signals?: LearningSignals
): AgentResponse["suggestedNextAgent"] {
  if (!signals) return undefined;

  // For now, always stay with master agent
  // Phase 2 will add logic like:
  // - If confused repeatedly -> socratic agent
  // - If needs practice -> practice agent
  // - If time for assessment -> assessment agent
  return undefined;
}

export default masterAgent;
