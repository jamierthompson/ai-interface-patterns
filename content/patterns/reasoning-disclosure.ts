import type { Pattern } from "@/lib/patterns";

export const reasoningDisclosure: Pattern = {
  id: "reasoning-disclosure",
  name: "Reasoning disclosure",
  section: "conversation",
  summary:
    "A collapsible row above the answer that holds the model's reasoning. It opens while the model is thinking and closes when the answer starts.",
  anatomy: [
    {
      part: "Trigger",
      description:
        'A button with an icon, a status word and the elapsed time: "Thinking", then "Thought for 6 seconds".',
    },
    {
      part: "Chevron",
      description:
        "Points right when closed and down when open. Decorative; the state is on the button.",
    },
    {
      part: "Reasoning text",
      description:
        "The reasoning in muted type, indented under a rule so it reads as secondary to the answer.",
    },
    {
      part: "Caveat",
      description:
        "One line saying the text is a summary of the model's working and may not match how the answer was produced.",
    },
  ],
  states: [
    {
      name: "Thinking",
      description:
        "The row is open, the title shimmers and reasoning text streams in. A seconds counter runs beside the title.",
    },
    {
      name: "Collapsed",
      description:
        'The answer has started. The row closes itself and its title becomes "Thought for N seconds". This is the resting state.',
    },
    {
      name: "Expanded",
      description:
        "The reader opened the row. It stays open through the rest of the turn and later turns.",
    },
    {
      name: "No reasoning",
      description:
        "The model did not reason, or reasoning is not shared. No row is rendered: no empty disclosure, no placeholder.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Focuses the trigger. The reasoning text is not a tab stop.",
    },
    {
      keys: "Enter / Space",
      action:
        "Opens or closes the reasoning. From then on the row no longer opens or closes by itself.",
    },
  ],
  behaviors: [
    "Opening and closing by itself happens once per turn: open on the first reasoning token, closed on the first answer token.",
    "A toggle by the reader always wins. If they closed it while thinking it stays closed; if they opened it, it stays open.",
    "The duration is measured from the first reasoning token to the last and does not keep counting during the answer.",
    "The answer is rendered below the row and never inside it, so collapsing the reasoning cannot hide the answer.",
    "With reduced motion the title does not shimmer.",
  ],
  accessibility: [
    {
      topic: "Disclosure",
      detail:
        "The trigger is a button with aria-expanded and aria-controls pointing at the panel. The chevron is aria-hidden.",
    },
    {
      topic: "Announcements",
      detail:
        'A role="status" region says "Thinking" once at the start and "Thought for 6 seconds" at the end. The reasoning text is not in a live region and the running counter is not announced.',
    },
    {
      topic: "Focus",
      detail:
        "Closing by itself never moves focus. If the trigger had focus it keeps it.",
    },
    {
      topic: "Contrast",
      detail:
        "Muted text still meets 4.5:1. The row is not dimmed with opacity.",
    },
    {
      topic: "Reading order",
      detail:
        "The row comes before the answer in the DOM, which matches the order in which they were produced.",
    },
  ],
  dos: [
    "Collapse the reasoning when the answer begins.",
    "Say how long the model thought.",
    "Let the reader's own toggle override the automatic one.",
    "Style reasoning as secondary to the answer.",
  ],
  donts: [
    "Don't present reasoning as proof that the answer is correct.",
    "Don't leave long reasoning expanded above a finished answer.",
    "Don't announce reasoning text as it streams.",
    "Don't render an empty row when there is no reasoning.",
  ],
  related: ["thinking-indicator", "tool-call-card", "message"],
  sources: [
    {
      label: "AI Elements: Reasoning",
      href: "https://elements.ai-sdk.dev/components/reasoning",
    },
    {
      label: "Anthropic: Claude's extended thinking",
      href: "https://www.anthropic.com/news/visible-extended-thinking",
    },
    {
      label: "WAI-ARIA APG: Disclosure",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
    },
  ],
};
