// Agent System Exports
// Phase 1: Master Agent only
// Phase 2: Will add Socratic, Explainer, Assessment, Resource, Practice agents

export {
  masterAgent,
  MASTER_AGENT_PROMPT,
  buildContextualPrompt,
} from "./master-agent";
export type { JourneyContext } from "./master-agent";

// Agent type definitions
export type AgentType =
  | "master"
  | "socratic"
  | "explainer"
  | "assessment"
  | "resource"
  | "practice";

// Placeholder exports for Phase 2 agents
export const AGENT_DESCRIPTIONS: Record<AgentType, string> = {
  master: "Master Learning Architect - Orchestrates the learning journey",
  socratic: "Socratic Tutor - Guides through questioning (Phase 2)",
  explainer: "Explainer Agent - Clear explanations with analogies (Phase 2)",
  assessment: "Assessment Agent - Evaluates understanding (Phase 2)",
  resource: "Resource Curator - Recommends materials (Phase 2)",
  practice: "Practice Builder - Creates exercises (Phase 2)",
};
