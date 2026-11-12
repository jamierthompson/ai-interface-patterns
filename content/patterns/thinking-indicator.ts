import type { Pattern } from "@/lib/patterns";

export const thinkingIndicator: Pattern = {
  id: "thinking-indicator",
  name: "Thinking indicator",
  section: "conversation",
  summary:
    "Shimmering status text in the assistant's slot between submit and the first token. Says what is happening in words, then disappears.",
  anatomy: [
    { part: "Dot", description: "A pulsing dot before the text. Decorative." },
    {
      part: "Status text",
      description:
        'What the assistant is doing: "Thinking", or something specific such as "Reading 4 files". The shimmer runs across this text only.',
    },
    {
      part: "Elapsed time",
      description:
        "Seconds since submit, shown once the wait passes five seconds.",
    },
  ],
  states: [
    {
      name: "Generic",
      description: '"Thinking", when nothing more specific is known.',
    },
    {
      name: "Specific",
      description:
        "The activity the backend reported. The text can change while the turn is still waiting.",
    },
    {
      name: "Long wait",
      description: "After five seconds, elapsed time appears beside the text.",
    },
    {
      name: "Hidden",
      description:
        "Removed at the first token, tool call or reasoning event. No fade and no reserved space.",
    },
  ],
  keyboard: [
    {
      keys: "None",
      action: "Not focusable and not interactive. Stop lives in the composer.",
    },
  ],
  behaviors: [
    "Appears within 400 ms of submit.",
    "Under prefers-reduced-motion the shimmer and pulse stop; the text still says what is happening.",
    "Never shown beside streamed content or inside a tool call, which has its own pending state.",
  ],
  accessibility: [
    {
      topic: "Role",
      detail:
        "None of its own. The text is ordinary content and the dot is aria-hidden.",
    },
    {
      topic: "Announcements",
      detail:
        "The message's status region announces the same text once per change. The indicator is not a second live region.",
    },
    {
      topic: "Elapsed time",
      detail:
        "Kept outside every live region so a screen reader never hears a counter tick.",
    },
    {
      topic: "Focus",
      detail: "Replacing it with the first token must not move or drop focus.",
    },
  ],
  dos: [
    "Say the specific activity when the backend knows it.",
    "Remove it the instant content arrives.",
    "Keep the words when motion is reduced.",
  ],
  donts: [
    "Don't use three anonymous dots or a bare spinner as the whole indicator.",
    "Don't add a fake delay to look busy.",
    "Don't announce elapsed seconds to assistive technology.",
  ],
  related: ["message", "composer", "tool-call-card"],
  sources: [
    {
      label: "shadcn/ui shimmer",
      href: "https://ui.shadcn.com/docs/utils/shimmer",
    },
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
  ],
};
