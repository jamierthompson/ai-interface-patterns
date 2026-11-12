import type { Pattern } from "@/lib/patterns";

export const memoryIndicator: Pattern = {
  id: "memory-indicator",
  name: "Memory indicator",
  section: "conversation",
  summary:
    "A chip on the reply that says when something was saved to memory or when saved memories shaped the answer, with the exact text, a Forget action, and a way to chat without memory.",
  anatomy: [
    {
      part: "Chip",
      description:
        'A button under the reply with an icon and words: "Memory updated" or "2 memories used". It opens the popover.',
    },
    {
      part: "Popover",
      description:
        "Lists the memories for this turn verbatim, each with the date it was saved.",
    },
    {
      part: "Forget",
      description:
        "One button per memory. It becomes Undo in place after it is pressed.",
    },
    {
      part: "Temporary chat switch",
      description:
        "Above the thread. While on, the chat neither reads nor writes memory, and a line under each reply says so.",
    },
    {
      part: "Management view",
      description:
        "Every saved memory in one list, with its date, Forget, and the switch that turns memory off altogether.",
    },
  ],
  states: [
    {
      name: "Updated",
      description:
        'This turn saved something. The chip reads "Memory updated" and the popover shows the saved text.',
    },
    {
      name: "Used",
      description:
        "Saved memories shaped this reply. The chip gives the count and the popover lists which ones.",
    },
    {
      name: "Forgotten",
      description:
        "A memory was forgotten from the chip. The row is struck through and labeled Forgotten, the button reads Undo, and the chip's label changes to match.",
    },
    {
      name: "Temporary",
      description:
        "Temporary chat is on. There is no chip. A line under the reply says nothing is saved and nothing saved was used.",
    },
    {
      name: "Off",
      description:
        "Memory is turned off in settings. A line under the reply says so and offers Turn on.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Reaches the chip after the reply. Inside the open popover, moves through the Forget buttons.",
    },
    {
      keys: "Enter / Space",
      action:
        "Opens the popover from the chip, presses Forget or Undo, or toggles a switch.",
    },
    {
      keys: "Esc",
      action: "Closes the popover or the management dialog.",
    },
  ],
  behaviors: [
    "The chip appears on the turn that caused the save, not in a toast that disappears.",
    "The popover shows the stored text itself, not a paraphrase of it.",
    "Forget takes effect at once and can be undone from the same button. No confirmation dialog for one item.",
    "A reply written without a memory it would normally use asks for the missing fact instead of guessing.",
    "Turning on temporary chat applies from the next turn and does not delete what is already saved.",
  ],
  accessibility: [
    {
      topic: "Chip",
      detail:
        "A real button with a text label. aria-expanded says whether the popover is open, and the label carries the memory state, so the icon is decorative.",
    },
    {
      topic: "Popover focus",
      detail:
        "Opening moves focus into the popover. Esc or an outside click closes it and returns focus to the chip.",
    },
    {
      topic: "Forget and Undo",
      detail:
        'The same button element changes its label, so focus stays put. aria-describedby points at the memory\'s text, so it is read as "Forget, Riverside status notes are due on Fridays". The result is announced once through a polite status region.',
    },
    {
      topic: "Not color alone",
      detail:
        'A forgotten row is struck through and also carries the word "Forgotten". Temporary and Off are stated in a sentence.',
    },
    {
      topic: "Switches",
      detail:
        "Each switch has a visible label tied to it with htmlFor. The state is exposed as checked, not as a change of label.",
    },
  ],
  dos: [
    "Mark the turn every time something is saved.",
    "Show the exact text that was stored and when.",
    "Let a single memory be forgotten from where it is shown.",
    "Offer a temporary chat that is one switch away.",
  ],
  donts: [
    "Don't save memories silently. Personalization that cannot be seen is hidden data use.",
    "Don't make the settings page the only place to see or delete a memory.",
    "Don't show the chip as an icon with no words.",
    "Don't keep using a forgotten memory until the next session.",
  ],
  related: [
    "data-use-notice",
    "explainability-popover",
    "conversation-history",
  ],
  sources: [
    {
      label: "OpenAI: Memory FAQ",
      href: "https://help.openai.com/en/articles/8590148-memory-faq",
    },
    {
      label: "WAI-ARIA APG: Dialog (Modal)",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/",
    },
  ],
};
