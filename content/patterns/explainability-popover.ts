import type { Pattern } from "@/lib/patterns";

export const explainabilityPopover: Pattern = {
  id: "explainability-popover",
  name: "Explainability popover",
  section: "trust",
  summary:
    'A "Why this?" control on an AI suggestion that opens the few reasons that mattered most, the data behind them, and a way to change what is used.',
  anatomy: [
    {
      part: "Trigger",
      description:
        'A text button, "Why this?", next to the suggestion it explains.',
    },
    {
      part: "Reasons",
      description:
        "Two to four factors in plain language, most important first. Not the whole calculation.",
    },
    {
      part: "Data used",
      description:
        "Which records, files or history were read, and what was deliberately left out.",
    },
    {
      part: "Model",
      description: "Which model produced the suggestion and its release.",
    },
    {
      part: "Controls",
      description:
        "Stop using a source, and report that the reason is wrong. Both act on this suggestion.",
    },
  ],
  states: [
    {
      name: "Closed",
      description: "The suggestion with its trigger. Nothing is explained yet.",
    },
    {
      name: "Open",
      description:
        "The popover lists the reasons, the data used and the controls.",
    },
    {
      name: "Partial",
      description:
        "Only part of the reasoning can be shown. The popover says so and still lists the data used.",
    },
    {
      name: "Adjusted",
      description:
        "A source was excluded. The suggestion is recalculated, says what it no longer uses, and offers the source back.",
    },
  ],
  keyboard: [
    { keys: "Enter / Space", action: "Opens the popover from the trigger." },
    { keys: "Esc", action: "Closes it and returns focus to the trigger." },
    {
      keys: "Tab",
      action:
        "Moves through the controls inside the popover. Tabbing past the last one closes it.",
    },
  ],
  behaviors: [
    "The explanation is about this suggestion on this record, not a general description of the model.",
    "Opening the popover never accepts, applies or regenerates the suggestion.",
    "Excluding a source recalculates the suggestion and leaves a visible note with an undo.",
    "When a full explanation is not available, the popover says what is missing instead of inventing reasons.",
  ],
  accessibility: [
    {
      topic: "Trigger",
      detail:
        'A button with visible text. Its accessible name adds the subject, for example "Why this? Suggested queue for CL-20418", so several on one page can be told apart. aria-expanded reflects the open state.',
    },
    {
      topic: "Popover",
      detail:
        "A non-modal dialog named by its title. Focus moves into it on open and returns to the trigger on close.",
    },
    {
      topic: "Reasons",
      detail:
        "A real list, so the number of reasons is announced. Each reason is a full sentence, not a feature name and a weight.",
    },
    {
      topic: "After a change",
      detail:
        'The recalculated suggestion is announced through a polite role="status" line once the popover has closed.',
    },
  ],
  dos: [
    "Show the reasons a person could check or dispute.",
    "Name the specific records that were read.",
    "Say what was not used, such as name, age or postcode.",
    "Give a control that changes the outcome, not only a description of it.",
  ],
  donts: [
    "Don't list every input. A partial explanation is easier to act on than a complete one.",
    "Don't show feature weights or percentages to people who cannot interpret them.",
    "Don't write an explanation the system cannot back up. Say it is partial.",
    "Don't open it on hover only. It must work by click, tap and keyboard.",
  ],
  related: ["ai-label", "uncertainty-display", "memory-indicator"],
  sources: [
    {
      label: "IBM Carbon: AI label",
      href: "https://carbondesignsystem.com/components/ai-label/usage/",
    },
    {
      label: "Google PAIR: Explainability + Trust",
      href: "https://pair.withgoogle.com/chapter/explainability-trust/",
    },
  ],
};
