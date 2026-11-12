import type { Pattern } from "@/lib/patterns";

export const streamSkeleton: Pattern = {
  id: "stream-skeleton",
  name: "Stream skeleton",
  section: "generation",
  summary:
    "Placeholders in the exact shape of structured output that is still being generated, such as a table or a set of tiles, replaced piece by piece as the real values arrive.",
  anatomy: [
    {
      part: "Known frame",
      description:
        "Everything that is certain before generation starts, drawn for real: the heading, the column headers, the tile labels.",
    },
    {
      part: "Placeholder",
      description:
        "A gray block where a value will go, with the same height as the value so nothing moves when it is replaced.",
    },
    {
      part: "Arrived content",
      description:
        "Real values, which take the place of placeholders in reading order.",
    },
    {
      part: "Status line",
      description:
        "A short text that says what is being generated and, at the end, how much arrived.",
    },
    {
      part: "Action",
      description: "Stop while generating; Regenerate or Retry afterward.",
    },
  ],
  states: [
    {
      name: "Skeleton",
      description:
        "The frame is drawn and every value is a placeholder. The container is marked busy.",
    },
    {
      name: "Partly filled",
      description:
        "Some rows are real and can be read and selected. The rest are still placeholders.",
    },
    {
      name: "Filled",
      description:
        "No placeholders remain. Totals that depend on every row appear last.",
    },
    {
      name: "Incomplete",
      description:
        "Generation stopped or failed part-way. The remaining placeholders are removed, the rows that arrived stay, and a line says how many are missing with Retry.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves to the Stop, Regenerate or Retry button. Placeholders are never focusable.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused button.",
    },
  ],
  behaviors: [
    "Used only when the shape is known in advance. For prose of unknown length, use a thinking indicator and let the text stream.",
    "The number of placeholder rows matches the number expected. If that is unknown, show a few and say so in the status line.",
    "A placeholder and the value that replaces it have the same height, so the layout does not shift.",
    "Rows fill in order from the top. A row that has arrived is not replaced or reordered.",
    "A placeholder never outlives the request. When generation ends for any reason, every remaining placeholder goes.",
  ],
  accessibility: [
    {
      topic: "Busy state",
      detail:
        "aria-busy on the container while any placeholder is showing, removed when the last one goes.",
    },
    {
      topic: "Placeholders",
      detail:
        "Hidden from assistive technology with aria-hidden. They carry no text and are not announced.",
    },
    {
      topic: "Announcements",
      detail:
        'One polite role="status" message when generation ends: "5 claims loaded". Individual rows are not announced as they arrive.',
    },
    {
      topic: "Table semantics",
      detail:
        "The real table element is used from the start, with a caption and column headers, so arriving rows land in a structure that is already described.",
    },
    {
      topic: "Motion",
      detail:
        "The pulse stops under prefers-reduced-motion. The placeholder remains as a static block.",
    },
    {
      topic: "Failure",
      detail:
        'A failure is role="alert" and gives the count that arrived and the count missing.',
    },
  ],
  dos: [
    "Draw the headers and labels that are already known.",
    "Match each placeholder to the size of what replaces it.",
    "Fill in place, in reading order.",
    "Remove every placeholder when generation ends.",
  ],
  donts: [
    "Don't use gray bars to stand in for paragraphs of prose.",
    "Don't leave a skeleton pulsing after an error.",
    "Don't announce each row to screen readers as it arrives.",
    "Don't show more placeholder rows than will be filled.",
  ],
  related: ["thinking-indicator", "variation-grid", "generation-progress"],
  sources: [
    {
      label: "NN/g: Skeleton screens 101",
      href: "https://www.nngroup.com/articles/skeleton-screens/",
    },
    {
      label: "AI Elements: Plan",
      href: "https://elements.ai-sdk.dev/components/plan",
    },
  ],
};
