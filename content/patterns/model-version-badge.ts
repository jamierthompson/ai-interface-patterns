import type { Pattern } from "@/lib/patterns";

export const modelVersionBadge: Pattern = {
  id: "model-version-badge",
  name: "Model version badge",
  section: "trust",
  summary:
    "A label on each answer naming the model that wrote it, with a marker in the thread when the model changes and a notice when one is being retired.",
  anatomy: [
    {
      part: "Model label",
      description:
        "The model's name and version under an answer. It records what wrote that answer and does not change later.",
    },
    {
      part: "Details",
      description:
        "Opened from the label: release date, what the version is good at, and a way to the selector.",
    },
    {
      part: "Change marker",
      description:
        "A line in the thread at the point the model changed, naming the old and new versions.",
    },
    {
      part: "Retirement notice",
      description:
        "States the date the model stops being available and what the thread moves to.",
    },
  ],
  states: [
    {
      name: "Default",
      description: "Every answer carries the same label. No marker.",
    },
    {
      name: "Details open",
      description: "The popover for one answer's label is open.",
    },
    {
      name: "Changed mid-thread",
      description:
        "A marker separates answers written by the old model from those written by the new one.",
    },
    {
      name: "Deprecated",
      description:
        "The model in use has a retirement date. A notice gives the date and offers the switch now.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space",
      action:
        "Opens the details for the focused label, or opens the model selector.",
    },
    {
      keys: "Esc",
      action: "Closes the details and returns focus to the label.",
    },
    {
      keys: "Arrow keys",
      action: "Move between models in the open selector.",
    },
    {
      keys: "Tab",
      action:
        "Moves from the selector through each answer's label in thread order.",
    },
  ],
  behaviors: [
    "A label belongs to its answer. Changing the model later does not relabel earlier answers.",
    "The change marker is written into the thread, so it is still there when the thread is reopened.",
    "A change the product makes, such as a new default, gets the same marker as a change the person makes.",
    "A retiring model keeps working until its date. The notice never switches the model by itself.",
    "A product with one fixed model does not need the label.",
  ],
  accessibility: [
    {
      topic: "Label",
      detail:
        'Text, not a logo or a color. The button is named "Written by Claims model 4.1, show details".',
    },
    {
      topic: "Change announcement",
      detail:
        'Announced once through a polite role="status" region. The marker in the thread is the lasting record and is not a live region.',
    },
    {
      topic: "Selector",
      detail:
        "A select named by its visible label. The current model is its value.",
    },
    {
      topic: "Focus",
      detail:
        "Change model in the details closes the popover and moves focus to the selector. Switch now on the notice does the same, because the notice is removed.",
    },
    {
      topic: "Retirement notice",
      detail:
        'role="note" with the date written out in the heading. It is not an alert; nothing has failed.',
    },
  ],
  dos: [
    "Use the version people can look up in release notes.",
    "Mark the exact point in the thread where the model changed.",
    "Give the retirement date and what replaces the model.",
  ],
  donts: [
    "Don't change the model without saying so.",
    "Don't relabel old answers with the current model.",
    "Don't show internal build names or hashes.",
    "Don't use a toast alone for a model change. It is gone before the next answer arrives.",
  ],
  related: ["model-mode-selector", "ai-label", "message"],
  sources: [
    {
      label: "Microsoft HAX Toolkit: design library",
      href: "https://www.microsoft.com/en-us/haxtoolkit/library/",
    },
  ],
};
