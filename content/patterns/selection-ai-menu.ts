import type { Pattern } from "@/lib/patterns";

export const selectionAiMenu: Pattern = {
  id: "selection-ai-menu",
  name: "Selection AI menu",
  section: "in-product",
  summary:
    "AI actions offered on the text someone has just selected: pick a verb, see the result next to the original, then replace, insert or discard.",
  anatomy: [
    {
      part: "Menu",
      description:
        "Appears when text is selected, as a floating toolbar or a panel attached to the field. It quotes the selection it will act on.",
    },
    {
      part: "Preset verbs",
      description:
        "A short list of named edits: Fix spelling and grammar, Shorten, Make formal.",
    },
    {
      part: "Prompt field",
      description: "A one-line field for an edit the presets do not cover.",
    },
    {
      part: "Preview",
      description:
        "The original and the suggestion, both visible and both labeled.",
    },
    {
      part: "Actions",
      description: "Replace, Insert after, Try again, Discard.",
    },
    {
      part: "Undo",
      description:
        "Stays beside the field after a change is applied and restores the original text.",
    },
  ],
  states: [
    {
      name: "No selection",
      description: "Nothing is selected. The menu is not rendered.",
    },
    {
      name: "Menu open",
      description:
        "Text is selected. The verbs and the prompt field are available. The text is untouched.",
    },
    {
      name: "Generating",
      description:
        "The preview region is open and busy. The original is shown; the suggestion slot says it is being written. The field is read-only so the selection cannot shift.",
    },
    {
      name: "Preview",
      description:
        "Original and suggestion side by side or stacked. The field still holds the original.",
    },
    {
      name: "Applied",
      description:
        "The field holds the new text. A line says an AI edit changed it and offers Undo.",
    },
  ],
  keyboard: [
    {
      keys: "Ctrl / Cmd + J",
      action:
        "With text selected, moves focus from the field to the first verb. The selection is kept.",
    },
    {
      keys: "Tab",
      action:
        "Moves through the verbs, the prompt field, then the preview actions.",
    },
    {
      keys: "Enter",
      action:
        "Runs the focused verb, submits the prompt field, or activates the focused preview action.",
    },
    {
      keys: "Esc",
      action:
        "Closes the menu or discards the preview. Focus returns to the field with the caret at the end of the old selection.",
    },
  ],
  behaviors: [
    "Opening the menu by selecting with a pointer does not move focus. The person is still selecting.",
    "The original text is never replaced until Replace or Insert after is pressed.",
    "Try again runs the same verb on the same selection and keeps the original in view.",
    "When the model has nothing to change, the preview says so and offers no Replace.",
    "Editing the field by hand after an applied change clears the Undo offer, because the snapshot no longer matches.",
  ],
  accessibility: [
    {
      topic: "Reaching the menu",
      detail:
        "A documented shortcut moves focus to it, and it follows the field in the tab order. A menu that only appears on pointer selection is unreachable by keyboard.",
    },
    {
      topic: "Names",
      detail:
        'The menu is a named group or form ("AI actions for the selected text"). The preview is a region named by its heading, which is the verb that ran.',
    },
    {
      topic: "Announcements",
      detail:
        'A polite status says when actions become available, when the suggestion is ready, and what Replace, Discard or Undo did. "Ready" also says the text has not been changed yet.',
    },
    {
      topic: "Focus",
      detail:
        "Running a verb moves focus to the preview region, because the verb buttons are removed. Applying moves it to Undo. Discarding returns it to the field.",
    },
    {
      topic: "Original and suggestion",
      detail:
        'Each is labeled in text ("Original", "Suggestion"). Color or strike-through alone does not carry the difference.',
    },
  ],
  dos: [
    "Show the original next to the suggestion.",
    "Give the menu a keyboard shortcut and say what it is near the field.",
    "Offer Undo after Replace, in the same place every time.",
    "Keep the verb list short and name each verb by its outcome.",
  ],
  donts: [
    "Don't replace the selection as soon as the result arrives.",
    "Don't cover the selected text with the menu or the preview.",
    "Don't steal focus when the menu appears on pointer selection.",
    "Don't drop the selection if the request fails. Leave the text as it was.",
  ],
  related: ["generate-button", "diff-review", "undo-rollback"],
  sources: [
    {
      label: "Notion: Notion AI for docs",
      href: "https://www.notion.com/help/guides/notion-ai-for-docs",
    },
    {
      label: "Raycast manual: AI",
      href: "https://manual.raycast.com/ai",
    },
  ],
};
