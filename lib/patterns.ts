export const SECTIONS = [
  {
    id: "in-product",
    name: "In-product AI",
    description:
      "AI added to a product people already use: summaries, autofill, inline edits.",
  },
  {
    id: "generation",
    name: "Generation",
    description:
      "Asking for output, waiting for it, and reviewing it before it lands.",
  },
  {
    id: "agents",
    name: "Agents",
    description:
      "Software that acts on the user's behalf: what it did, what it wants to do, and who decides.",
  },
  {
    id: "trust",
    name: "Trust & safety",
    description: "Telling people what is AI, what it used, and how sure it is.",
  },
  {
    id: "conversation",
    name: "Conversation",
    description: "The parts of a chat thread, one turn at a time.",
  },
  {
    id: "onboarding",
    name: "Onboarding",
    description: "The first minute: what it can do and how to start.",
  },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export interface Pattern {
  /** URL slug, unique. */
  id: string;
  name: string;
  section: SectionId;
  /** One sentence. */
  summary: string;
  anatomy: { part: string; description: string }[];
  states: { name: string; description: string }[];
  keyboard: { keys: string; action: string }[];
  /** Behavior that is not a key press. */
  behaviors: string[];
  accessibility: { topic: string; detail: string }[];
  dos: string[];
  donts: string[];
  /** Ids of other patterns. Unfinished ones are not linked. */
  related: string[];
  sources: { label: string; href: string }[];
}

/** The least a pattern needs before it is listed on the site. */
export const CONTENT_FLOOR = {
  anatomy: 2,
  states: 3,
  keyboard: 1,
  accessibility: 3,
  dos: 3,
  donts: 3,
} as const;
