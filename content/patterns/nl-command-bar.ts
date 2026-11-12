import type { Pattern } from "@/lib/patterns";

export const nlCommandBar: Pattern = {
  id: "nl-command-bar",
  name: "Natural-language command bar",
  section: "in-product",
  summary:
    "A command palette that still matches commands exactly, with one extra row that sends whatever was typed to AI and shows the answer in place.",
  anatomy: [
    {
      part: "Input",
      description:
        "One field for both jobs. The placeholder says both: search commands or ask a question.",
    },
    {
      part: "Command matches",
      description:
        "Real commands, matched on their names, listed first under their own heading.",
    },
    {
      part: "AI row",
      description:
        'The last row, under an "AI" heading, quoting the query: Ask AI: "…". It appears as soon as there is text.',
    },
    {
      part: "Answer",
      description:
        "A labeled block under the list with the streamed answer and what it was drawn from.",
    },
    {
      part: "Continue in chat",
      description:
        "Moves the question and answer into the full chat when one reply is not enough.",
    },
  ],
  states: [
    {
      name: "Matching commands",
      description:
        "The query matches at least one command. The first command is highlighted, so Enter runs a command, not AI.",
    },
    {
      name: "AI fallback",
      description:
        "Nothing matches. The AI row is the only row and is highlighted, so Enter asks.",
    },
    {
      name: "Answering",
      description:
        "The commands are replaced by the question and a streaming answer. Stop is available.",
    },
    {
      name: "Answered",
      description:
        "The full answer with its source line, Continue in chat and Back to commands.",
    },
  ],
  keyboard: [
    {
      keys: "↑ / ↓",
      action:
        "Moves the highlight through commands and the AI row. Focus stays in the input.",
    },
    {
      keys: "Enter",
      action: "Runs the highlighted row: a command, or Ask AI.",
    },
    {
      keys: "Ctrl / Cmd + Enter",
      action: "Asks AI with the current text, whichever row is highlighted.",
    },
    {
      keys: "Esc",
      action:
        "From an answer, returns to the commands. From the commands, closes the palette.",
    },
    {
      keys: "Tab",
      action:
        "Moves from the input to the answer's buttons. It is not used to accept the AI row.",
    },
  ],
  behaviors: [
    "Matching is deterministic and runs on every key press. The AI row is never ranked above a command that matches.",
    "Nothing is sent to the model until the AI row is chosen. Typing alone costs nothing and shares nothing.",
    "Typing while an answer is showing cancels it and goes back to matching.",
    "A stopped answer keeps the text received so far.",
    "The answer says what it was drawn from, in words.",
  ],
  accessibility: [
    {
      topic: "Semantics",
      detail:
        "The input is a combobox that controls a listbox. Rows are options inside named groups, and the highlighted row is exposed with aria-selected while DOM focus stays in the input.",
    },
    {
      topic: "AI row",
      detail:
        'Named in words ("Ask AI: …") and placed in a group labeled AI. An icon alone does not mark it.',
    },
    {
      topic: "Answer",
      detail:
        'A region labeled "AI answer" with aria-busy while streaming. The visible text is not a live region; the complete answer is announced once through a polite status.',
    },
    {
      topic: "Buttons",
      detail:
        "Stop, Continue in chat and Back to commands sit outside the combobox widget, so Enter on them activates the button and not the highlighted row.",
    },
    {
      topic: "Focus",
      detail:
        "Stays in the input when an answer starts. Back to commands returns it there.",
    },
  ],
  dos: [
    "List matching commands before the AI row, every time.",
    "Quote the query in the AI row so it is clear what will be sent.",
    "Give a direct key for Ask AI that does not depend on the highlight.",
    "Offer a way into the full chat from the answer.",
  ],
  donts: [
    "Don't make the AI row the default when a command matches.",
    "Don't send the query to the model on every key press.",
    "Don't let the model run a destructive command from a typed sentence without a confirmation step.",
    "Don't replace the palette's existing shortcuts to make room for AI.",
  ],
  related: ["ask-about-this-page", "context-chips", "composer"],
  sources: [
    { label: "Raycast manual: AI", href: "https://manual.raycast.com/ai" },
    {
      label: "WAI-ARIA APG: Combobox",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/",
    },
  ],
};
