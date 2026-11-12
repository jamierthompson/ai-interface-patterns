import type { Pattern } from "@/lib/patterns";

export const aiLabel: Pattern = {
  id: "ai-label",
  name: "AI label",
  section: "trust",
  summary:
    "A small marker on AI-generated content that opens an explanation of what produced it and from what.",
  anatomy: [
    {
      part: "Label",
      description:
        'A button reading "AI" with a glyph, attached to the content it describes.',
    },
    {
      part: "Explanation",
      description:
        "A popover: what was generated, what data it used, which model, and how to change or undo it.",
    },
    {
      part: "Revert",
      description:
        "Replaces the label once a person edits the content, offering the AI version back.",
    },
  ],
  states: [
    {
      name: "Present",
      description: "The content is AI-generated and unedited.",
    },
    { name: "Explained", description: "The popover is open." },
    {
      name: "Edited by a person",
      description:
        "The label is replaced by Revert. The content is no longer purely AI-written and should not claim to be.",
    },
    {
      name: "Absent",
      description:
        "No AI was involved, so there is no label. It is not decoration.",
    },
  ],
  keyboard: [
    { keys: "Enter / Space", action: "Opens the explanation." },
    { keys: "Esc", action: "Closes it and returns focus to the label." },
    {
      keys: "Tab",
      action: "Moves through links and actions inside the popover.",
    },
  ],
  behaviors: [
    "The label explains. It never starts a generation.",
    "It marks the specific content that is AI-generated, not a whole page.",
    "In a chatbot, the disclosure is made in the first turn.",
  ],
  accessibility: [
    {
      topic: "Name",
      detail:
        'The button is named "AI generated, show details", not just "AI".',
    },
    {
      topic: "Popover",
      detail:
        "A dialog-style popover: focus moves in on open and returns to the label on close.",
    },
    {
      topic: "Association",
      detail:
        "The labeled content references the label with aria-describedby, so the disclosure is heard with the content.",
    },
    {
      topic: "Not color alone",
      detail:
        'The word "AI" is always present. A sparkle icon or a purple tint alone is not a label.',
    },
  ],
  dos: [
    "Put the label on the content, close to it.",
    "Say what data was used.",
    "Remove or change the label once a person has rewritten the content.",
  ],
  donts: [
    "Don't use the label as the button that triggers AI.",
    'Don\'t rely on a sparkle icon to mean "AI".',
    "Don't label content that involved no AI to make a product look smarter.",
  ],
  related: ["ai-summary-card", "smart-autofill"],
  sources: [
    {
      label: "IBM Carbon: AI label",
      href: "https://carbondesignsystem.com/components/ai-label/usage/",
    },
    {
      label: "Shape of AI: Disclosure",
      href: "https://www.shapeof.ai/patterns/disclosure",
    },
    {
      label: "EU AI Act, Article 50 transparency FAQ",
      href: "https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act",
    },
  ],
};
