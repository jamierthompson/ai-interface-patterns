import type { Pattern } from "@/lib/patterns";

export const dataUseNotice: Pattern = {
  id: "data-use-notice",
  name: "Data-use notice",
  section: "trust",
  summary:
    "Says what the AI reads, what is kept and for how long, and whether it is used for training, with a switch that turns training off in one step.",
  anatomy: [
    {
      part: "First-run notice",
      description:
        "A short inline block shown before first use: what is read, what is kept, whether it trains. Two choices of equal weight.",
    },
    {
      part: "Setting",
      description:
        "A switch with a label that names the effect and a description that states the current consequence.",
    },
    {
      part: "Details",
      description:
        "A disclosure listing what is read, what is kept and what is never used.",
    },
    {
      part: "Lock reason",
      description:
        "When an administrator controls the setting: who set it, in text beside the disabled switch.",
    },
    {
      part: "Reset",
      description:
        "Removes what the product has learned about the person, and says how much that is.",
    },
  ],
  states: [
    {
      name: "Not asked",
      description:
        "The first-run notice is shown. Training is off until the person chooses.",
    },
    {
      name: "Opted in",
      description:
        "The switch is on. The description says what is now shared and for how long.",
    },
    {
      name: "Opted out",
      description:
        "The switch is off. The description says the feature still works and nothing is used for training.",
    },
    {
      name: "Locked by organization",
      description:
        "The switch is disabled at the administrator's value. A line of text says who controls it.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the notice's two choices, the switch, the details trigger and Reset.",
    },
    { keys: "Space", action: "Toggles the switch when it has focus." },
    {
      keys: "Enter / Space",
      action: "Opens or closes the details when its trigger has focus.",
    },
  ],
  behaviors: [
    "The default before any choice is off. Not answering is not consent.",
    "The notice is inline and does not block the page. Both choices dismiss it and both leave the feature usable.",
    "The switch saves on change. There is no separate Save button to miss.",
    "Opting out takes one step from the setting, not a form or a support request.",
    "Reset states the number of learned items before it runs and confirms the count afterward.",
  ],
  accessibility: [
    {
      topic: "Switch",
      detail:
        'role="switch" named by its visible label, with the consequence text attached through aria-describedby so it is read with the control.',
    },
    {
      topic: "Notice",
      detail:
        "A labeled section with a heading, not a modal. No focus trap; it is reached in reading order.",
    },
    {
      topic: "Focus after choosing",
      detail:
        "The notice is removed when answered, so focus moves to the switch, which now shows the choice just made.",
    },
    {
      topic: "Announcements",
      detail:
        'Each saved change is announced once through a polite role="status" line that is also visible.',
    },
    {
      topic: "Locked setting",
      detail:
        "The reason is plain text next to the switch, not a tooltip on a disabled control that keyboard users cannot reach.",
    },
  ],
  dos: [
    "State retention as a number of days.",
    "Give both first-run choices the same visual weight.",
    "Say what is never used, as well as what is.",
    "Keep the setting where people look for it later, not only in the first-run notice.",
  ],
  donts: [
    "Don't pre-check the training switch.",
    "Don't make declining cost the feature unless it truly cannot work without the data.",
    "Don't put the opt-out behind a link to a policy page.",
    "Don't save memories or preferences without a visible way to see and reset them.",
  ],
  related: ["ai-label", "memory-indicator", "first-run-education"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "Google PAIR: Feedback + Control",
      href: "https://pair.withgoogle.com/chapter/feedback-controls/",
    },
    {
      label: "WAI-ARIA APG: Switch",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/switch/",
    },
  ],
};
