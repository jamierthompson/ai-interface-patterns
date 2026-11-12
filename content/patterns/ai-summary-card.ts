import type { Pattern } from "@/lib/patterns";

export const aiSummaryCard: Pattern = {
  id: "ai-summary-card",
  name: "AI summary",
  section: "in-product",
  summary:
    "A labeled summary of a long record, thread or document that keeps a path back to the source and marks itself out of date when the source changes.",
  anatomy: [
    {
      part: "Label",
      description: "Says the block was written by AI, in words.",
    },
    { part: "Summary", description: "A few sentences or bullets." },
    {
      part: "Sources",
      description:
        "Links from the summary back to the notes, messages or pages it was drawn from.",
    },
    {
      part: "Timestamp",
      description: "When it was generated, and from how much material.",
    },
    {
      part: "Actions",
      description: "Regenerate and feedback.",
    },
  ],
  states: [
    {
      name: "Generating",
      description:
        "A skeleton in the shape of the summary, with a status line. The card's height is reserved.",
    },
    { name: "Ready", description: "Summary, sources and timestamp." },
    {
      name: "Stale",
      description:
        "The source changed after the summary was written. The old summary stays readable with a notice and an Update action.",
    },
    {
      name: "Error",
      description:
        "Says the summary could not be written and offers Retry. The underlying record is unaffected.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Moves through source links, then Regenerate and feedback.",
    },
    {
      keys: "Enter",
      action: "Opens a source link or activates the focused action.",
    },
    {
      keys: "Enter / Space",
      action: "Toggles the source list when its trigger has focus.",
    },
  ],
  behaviors: [
    "The summary sits beside the source content and never replaces it.",
    "Regenerating keeps the previous summary on screen until the new one is ready.",
    "Staleness is detected from the source's last-modified time, not guessed.",
  ],
  accessibility: [
    {
      topic: "Structure",
      detail:
        "A region with a heading that names it as an AI summary, so it appears in the headings and landmarks lists.",
    },
    {
      topic: "Loading",
      detail:
        "aria-busy on the region while generating. Completion is announced once through a polite status.",
    },
    {
      topic: "Links",
      detail:
        'Sources are real links with text that names the destination, not "[1]" alone.',
    },
    {
      topic: "Stale notice",
      detail: "Text and an icon, not color alone.",
    },
  ],
  dos: [
    "Label it as AI-written.",
    "Link each claim back to where it came from.",
    "Say when it was generated.",
  ],
  donts: [
    "Don't show a summary without access to the source.",
    "Don't silently rewrite it while someone is reading.",
    "Don't present it as a record of fact in a regulated workflow without a human check.",
  ],
  related: ["ai-label", "smart-autofill"],
  sources: [
    {
      label: "NN/g: AI summaries of reviews",
      href: "https://www.nngroup.com/articles/designing-ai-study-guide/",
    },
    { label: "Shape of AI: Summary", href: "https://www.shapeof.ai/" },
  ],
};
