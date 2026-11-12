import type { Pattern } from "@/lib/patterns";

export const ghostTextCompletion: Pattern = {
  id: "ghost-text-completion",
  name: "Ghost text completion",
  section: "generation",
  summary:
    "A predicted continuation shown as dimmed text after the caret. Tab accepts it, Esc or any other typing discards it, and it never moves text that is already there.",
  anatomy: [
    {
      part: "Field",
      description:
        "An ordinary text field or editor. Its value never includes the suggestion.",
    },
    {
      part: "Ghost text",
      description:
        "The suggestion, drawn after the caret in a muted, italic style so it differs from typed text by more than color.",
    },
    {
      part: "Key hint",
      description:
        "Says which key accepts and which dismisses, near the field, while a suggestion is showing.",
    },
    {
      part: "Accept and Dismiss buttons",
      description:
        "The same actions as the keys, for touch and for anyone who does not want Tab taken over.",
    },
  ],
  states: [
    {
      name: "No suggestion",
      description:
        "A plain field. Tab moves focus as usual. A suggestion is requested after a short pause in typing, with the caret at the end.",
    },
    {
      name: "Suggesting",
      description:
        "Ghost text follows the caret. Tab now accepts. The suggestion is announced once.",
    },
    {
      name: "Partially accepted",
      description:
        "One or more words have been taken and are now real text. The rest stays as ghost text.",
    },
    {
      name: "Dismissed",
      description:
        "The ghost text is gone and the field is unchanged. No new suggestion is offered until the text changes.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Accepts the whole suggestion. With no suggestion showing, moves focus to the next control.",
    },
    {
      keys: "Ctrl / Cmd + →",
      action: "Accepts the next word of the suggestion.",
    },
    {
      keys: "Esc",
      action: "Dismisses the suggestion. Tab moves focus again.",
    },
    {
      keys: "Any character",
      action:
        "If it matches the start of the suggestion, the rest stays. Otherwise the suggestion is discarded.",
    },
    {
      keys: "← / ↑ / click",
      action:
        "Moving the caret away from the end discards the suggestion without comment.",
    },
  ],
  behaviors: [
    "Ghost text only appears at the end of the content, so existing text is never pushed along or reflowed.",
    "The request waits for a pause in typing and is dropped if the person types again before it returns. A suggestion that arrives late is worse than none.",
    "Accepting places the caret at the end of the inserted text and may request the next suggestion.",
    "A dismissed suggestion is not offered again for the same text.",
    "Everything the suggestion offers can also be typed by hand. It is never the only way to enter content.",
  ],
  accessibility: [
    {
      topic: "Announcement",
      detail:
        'Ghost text is not in the field\'s value, so a screen reader does not read it. A polite status announces "Suggestion: …, press Tab to accept" once when it appears.',
    },
    {
      topic: "Tab key",
      detail:
        "Tab is intercepted only while a suggestion is showing, and Esc releases it. The field is described by a hint that names both keys.",
    },
    {
      topic: "Contrast",
      detail:
        "The suggestion uses the muted text color at full strength, which still meets 4.5:1, plus italics. Lowering opacity to make it look ghostly fails contrast.",
    },
    {
      topic: "Duplicate text",
      detail:
        "The visual layer that positions the ghost text is aria-hidden, so the note is not read twice.",
    },
    {
      topic: "Pointer and touch",
      detail:
        "Accept, Accept word and Dismiss are real buttons. They return focus to the field after acting.",
    },
  ],
  dos: [
    "Keep the suggestion short: the rest of a sentence or a line.",
    "Show the accept key next to the field while a suggestion is visible.",
    "Let typing through the suggestion keep the remainder.",
    "Provide a setting to turn suggestions off.",
  ],
  donts: [
    "Don't show ghost text in the middle of existing text.",
    "Don't take over Tab when there is nothing to accept.",
    "Don't use it where a wrong accept is costly, such as amounts, policy numbers or recipients.",
    "Don't show a suggestion that arrives after the person has moved on.",
  ],
  related: ["smart-autofill", "diff-review", "generate-button"],
  sources: [
    {
      label: "VS Code: Inline suggestions from GitHub Copilot",
      href: "https://code.visualstudio.com/docs/copilot/ai-powered-suggestions",
    },
    {
      label: "WCAG 2.2: No keyboard trap",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html",
    },
  ],
};
