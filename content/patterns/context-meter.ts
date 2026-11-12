import type { Pattern } from "@/lib/patterns";

export const contextMeter: Pattern = {
  id: "context-meter",
  name: "Context meter",
  section: "conversation",
  summary:
    "Shows how much of the model's context window a thread has used, what is using it, and an action that frees space before the thread stops working.",
  anatomy: [
    {
      part: "Meter",
      description:
        "A progress bar or ring from zero to the window size. Its length is the share used.",
    },
    {
      part: "Value",
      description:
        'The same fact in text beside the meter: "84,000 of 200,000 · 42%". The bar is never the only carrier.',
    },
    {
      part: "Breakdown",
      description:
        "A popover listing what fills the window: instructions and tools, attached files, the conversation, and what is free.",
    },
    {
      part: "Threshold message",
      description:
        "One sentence that appears near the limit and says what will happen, with an icon.",
    },
    {
      part: "Action",
      description:
        "Summarize earlier messages, or start a new thread. The meter is only useful if something can be done about it.",
    },
  ],
  states: [
    {
      name: "Normal",
      description:
        "Meter and value, no message. The action is available but quiet.",
    },
    {
      name: "Warning",
      description:
        "Past a set share of the window, 80% here. A sentence explains the consequence and the action becomes the primary button.",
    },
    {
      name: "Full",
      description:
        "Nothing more fits. Sending is blocked, the reason is stated as an error, and the action is the way out.",
    },
    {
      name: "Unknown",
      description:
        "The model or provider reports no usage. The meter is replaced by a sentence saying so; an empty or guessed bar is not shown.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Moves to the Breakdown button, then to the action.",
    },
    {
      keys: "Enter / Space",
      action:
        "Opens the breakdown and moves focus into it, or runs the focused action.",
    },
    {
      keys: "Esc",
      action: "Closes the breakdown and returns focus to its button.",
    },
  ],
  behaviors: [
    "The breakdown opens on hover for mouse users and on click, tap, Enter or Space for everyone. Hover is a shortcut, never the only route.",
    "The count updates when a turn ends, not on every streamed token.",
    "The warning appears once when the threshold is crossed and stays until usage drops below it.",
    "Summarizing replaces earlier messages with a shorter summary and says how much space that freed. The visible transcript is kept.",
    "While summarizing runs, its button keeps focus, shows progress in its label, and ignores further presses.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        'A progressbar named "Context used" by its visible label, with aria-valuenow as a percentage and aria-valuetext giving the full sentence: "84,000 of 200,000 tokens, 42 percent".',
    },
    {
      topic: "Breakdown",
      detail:
        "Opened by a real button, so it works with keyboard, touch and switch access. The content is a description list of label and number pairs, in a popover with a heading.",
    },
    {
      topic: "Announcements",
      detail:
        'Crossing the warning threshold is announced once through role="status". Reaching the limit uses role="alert" because it blocks sending. Routine changes in the number are not announced.',
    },
    {
      topic: "Not color alone",
      detail:
        "Warning and full each have a sentence and an icon. The bar's color change at the limit repeats what the text already says.",
    },
    {
      topic: "Action result",
      detail:
        'When summarizing finishes, a status message gives the new figure: "Earlier messages summarized. 38% of context used."',
    },
  ],
  dos: [
    "Pair the meter with an action that frees space.",
    "Give the number in text next to the bar.",
    "Explain the consequence of a full window in plain words.",
    "Say so when usage is not known.",
  ],
  donts: [
    "Don't put the breakdown behind hover only.",
    "Don't show a meter in consumer chat where the user can do nothing about the number.",
    "Don't announce every change in the count to a screen reader.",
    "Don't let the thread fail at the limit without a warning beforehand.",
  ],
  related: ["quota-notice", "composer", "version-history"],
  sources: [
    {
      label: "AI Elements Context",
      href: "https://elements.ai-sdk.dev/components/context",
    },
    {
      label: "WAI-ARIA APG: Meter",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/meter/",
    },
  ],
};
