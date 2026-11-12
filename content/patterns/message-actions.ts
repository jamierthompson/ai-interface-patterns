import type { Pattern } from "@/lib/patterns";

export const messageActions: Pattern = {
  id: "message-actions",
  name: "Message actions",
  section: "conversation",
  summary:
    "The row of controls under an assistant message: copy, regenerate and a good or bad rating that asks for a reason.",
  anatomy: [
    {
      part: "Group",
      description:
        'A labeled group after the message content, in the message footer. Named "Message actions".',
    },
    {
      part: "Copy",
      description:
        "Copies the message as plain text or markdown. Confirms with a toast and a brief change of icon.",
    },
    {
      part: "Regenerate",
      description:
        "Asks for a new reply to the same prompt. The previous reply is kept as a branch, not overwritten.",
    },
    {
      part: "Rating",
      description:
        "Two toggle buttons, Good response and Bad response. At most one is pressed.",
    },
    {
      part: "Reasons",
      description:
        "A short list of reasons shown inline after Bad response. Optional, and dismissable.",
    },
    {
      part: "Confirmation line",
      description:
        "One line of text under the row that says what was recorded.",
    },
  ],
  states: [
    {
      name: "Default",
      description:
        "All actions available, nothing pressed. Shown once the turn is over.",
    },
    {
      name: "Copied",
      description:
        'The copy icon becomes a check for two seconds and a toast says "Copied to clipboard". The button keeps its name.',
    },
    {
      name: "Rated good",
      description:
        "Good response is pressed: filled icon, muted background and aria-pressed. Pressing it again clears the rating.",
    },
    {
      name: "Asking why",
      description:
        "Bad response is pressed and the reasons are listed under the row. The rating is already saved; a reason is extra.",
    },
    {
      name: "Regenerating",
      description:
        "A new reply streams in. The row stays where it is with its buttons disabled, and comes back when the reply ends.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through Copy, Regenerate, Good response, Bad response, then the reasons when they are shown.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused action or toggles the focused rating.",
    },
    {
      keys: "Esc (in the reasons)",
      action:
        "Closes the reasons without choosing one and returns focus to Bad response. The rating is kept.",
    },
  ],
  behaviors: [
    "The row is always visible on the latest message. On older messages it may appear on hover, but it also appears on keyboard focus and is always visible on touch screens.",
    "Copy writes to the clipboard on the first press. It never opens a menu first.",
    "A rating is saved the moment it is pressed. The reason is asked for afterward and can be skipped.",
    "Choosing the other rating replaces the first and closes the reasons.",
    "The row is hidden while the first reply is streaming, because there is nothing to copy or rate yet.",
  ],
  accessibility: [
    {
      topic: "Names",
      detail:
        'Every icon button has an aria-label and a tooltip with the same words. The label does not change to "Copied".',
    },
    {
      topic: "Rating state",
      detail:
        "The ratings are toggle buttons with aria-pressed. Pressed is also shown by a filled icon, not by color alone.",
    },
    {
      topic: "Announcements",
      detail:
        'Copy is announced by the toast, which is a polite live region. Ratings and reasons are announced by the confirmation line, which is role="status". Each event is announced once.',
    },
    {
      topic: "Focus",
      detail:
        "Focus stays on the button that was pressed. When a reason is chosen and the list is removed, focus moves to Bad response. During regeneration the buttons are aria-disabled rather than removed, so focus is not dropped to the page.",
    },
    {
      topic: "Reasons",
      detail:
        "A group labeled by its question. Each reason is a real button; nothing is submitted by hover or focus.",
    },
    {
      topic: "Target size",
      detail:
        "Each icon button is at least 24 by 24 CSS pixels with space between.",
    },
  ],
  dos: [
    "Give every icon button a name and a tooltip.",
    "Ask why after a bad rating, and make the answer optional.",
    "Confirm a copy in text as well as with the icon.",
    "Keep the previous reply when regenerating.",
  ],
  donts: [
    "Don't show the actions only on hover.",
    "Don't treat a thumbs-up as proof the answer was right. People rate agreeable answers highly.",
    "Don't open a modal to collect a reason.",
    "Don't remove the focused button from the page while its action runs.",
  ],
  related: ["message", "feedback-control", "branch-picker"],
  sources: [
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "OpenAI: Expanding on what we missed with sycophancy",
      href: "https://openai.com/index/expanding-on-sycophancy/",
    },
    {
      label: "WAI-ARIA APG: Button (toggle)",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/button/",
    },
  ],
};
