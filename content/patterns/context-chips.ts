import type { Pattern } from "@/lib/patterns";

export const contextChips: Pattern = {
  id: "context-chips",
  name: "Context chips",
  section: "in-product",
  summary:
    "A removable chip in the composer for every page, file, record or selection that will be sent with the message. If it is not a chip, the model does not get it.",
  anatomy: [
    {
      part: "Chip list",
      description:
        "A labeled list at the top of the composer. One chip per item of context, in the order it was added.",
    },
    {
      part: "Chip",
      description:
        "A type icon, the item's name, and one line of detail: its size, its page count, or why it cannot be sent.",
    },
    {
      part: "Remove button",
      description: "On every chip, including the one for the current page.",
    },
    {
      part: "Picker",
      description:
        "A menu of things that can be added, opened from an Add context button or by typing @ in the field.",
    },
    {
      part: "Send summary",
      description:
        "One line under the composer: how many of the chips will be sent.",
    },
  ],
  states: [
    {
      name: "Attached",
      description:
        "Every chip has been read and will be sent. The summary counts them.",
    },
    {
      name: "Loading",
      description:
        'A newly added chip shows a spinner and "Reading…". Send is unavailable until it finishes.',
    },
    {
      name: "Too large",
      description:
        "The chip stays, with a warning icon, a dashed border and the size against the limit. It is not sent. An alert says so.",
    },
    {
      name: "Unavailable",
      description:
        "The item could not be read, for example because access was removed. The chip says why and is not sent.",
    },
  ],
  keyboard: [
    {
      keys: "@",
      action:
        "In the message field, opens the picker. Choosing an item or pressing Esc returns focus to the field.",
    },
    {
      keys: "↑ / ↓",
      action: "Moves through the picker. Typing a letter jumps to a match.",
    },
    {
      keys: "Enter",
      action:
        "In the picker, adds the highlighted item. In the field, sends the message.",
    },
    {
      keys: "Backspace",
      action: "In an empty message field, removes the last chip.",
    },
    {
      keys: "Tab",
      action:
        "Moves through each chip's Remove button, then the field, Add context and Send.",
    },
    {
      keys: "Enter / Space",
      action: "On a Remove button, removes that chip.",
    },
  ],
  behaviors: [
    "Context that is attached automatically, such as the current page, appears as a chip like any other and can be removed.",
    "A chip that fails stays visible with its reason. It is never dropped without a word, and never sent in part.",
    "An item that is already attached is left out of the picker, so nothing is added twice.",
    "The summary line counts what will be sent, not what is listed.",
    "After sending, the message in the thread records which items went with it.",
  ],
  accessibility: [
    {
      topic: "List",
      detail:
        'A real list named by its visible label, "Context sent with this message", so a screen reader gives the count on entry.',
    },
    {
      topic: "Remove buttons",
      detail:
        'Each is named for its chip: "Remove Policy HO-4471-2291". A row of buttons all called "Remove" cannot be told apart.',
    },
    {
      topic: "Focus after removal",
      detail:
        "Moves to the next chip's Remove button, or the previous one, or Add context when the list is empty. It is never left on the document body.",
    },
    {
      topic: "Announcements",
      detail:
        'Additions, removals and "ready" go to a polite status region. A chip that turns out too large or unavailable is announced with role="alert".',
    },
    {
      topic: "Problem chips",
      detail:
        "Marked by a warning icon, a dashed border and words that give the reason. Color is not the signal.",
    },
    {
      topic: "Send while loading",
      detail:
        "Send uses aria-disabled, not disabled, so it stays focusable and the hint under the field explains the wait.",
    },
  ],
  dos: [
    "Show a chip for everything the model will receive, including what was attached automatically.",
    "Say why a chip cannot be sent, with the limit.",
    "Let every chip be removed.",
    "Give the picker a keyboard trigger from inside the field.",
  ],
  donts: [
    "Don't inject context that has no chip.",
    "Don't show a chip for something that will not be sent without marking it.",
    "Don't truncate a name so far that two chips look the same.",
    "Don't hide Remove until hover. It must be reachable by keyboard and touch.",
  ],
  related: ["composer", "ask-about-this-page", "attachment-preview"],
  sources: [
    {
      label: "Cursor: Agent best practices",
      href: "https://cursor.com/blog/agent-best-practices",
    },
    {
      label: "WAI-ARIA APG: Menu button",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
    },
  ],
};
