import type { Pattern } from "@/lib/patterns";

export const generateButton: Pattern = {
  id: "generate-button",
  name: "Generate button",
  section: "generation",
  summary:
    "The entry point for an AI feature in an existing product: a button named by its verb that starts a draft, turns into Stop while it runs, and puts the result somewhere it can be reviewed first.",
  anatomy: [
    {
      part: "Button",
      description:
        'A verb and an object: "Draft letter", "Summarize thread". An icon may sit beside the words but never replaces them.',
    },
    {
      part: "Options menu",
      description:
        "An optional second button that opens presets: shorter, plain language, another tone.",
    },
    {
      part: "Result slot",
      description:
        "Where the output streams in. It is marked as an AI draft and sits apart from the user's own content.",
    },
    {
      part: "Review actions",
      description:
        "Insert and Discard. Nothing reaches the record until Insert is pressed.",
    },
  ],
  states: [
    {
      name: "Idle",
      description: "The button shows its verb. The result slot is absent.",
    },
    {
      name: "Generating",
      description:
        "The same button reads Stop. Text streams into the result slot, which is marked busy.",
    },
    {
      name: "Done",
      description:
        "The draft is complete, or was stopped part way. Insert and Discard appear and the button offers another attempt.",
    },
    {
      name: "Error",
      description:
        "Says the draft could not be written and that nothing was changed. The button reads Try again.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space",
      action:
        "Starts generating. On the same button while it runs, stops. On the options button, opens the menu.",
    },
    {
      keys: "Esc",
      action:
        "Closes the options menu and returns focus to the options button.",
    },
    {
      keys: "↑ / ↓",
      action: "Moves through presets in the open menu.",
    },
    {
      keys: "Tab",
      action:
        "Moves from the button to the options button, then to Insert and Discard once a draft exists.",
    },
  ],
  behaviors: [
    "One button element changes its label from the verb to Stop and back, so keyboard focus is never lost when generation starts or ends.",
    "Stopping keeps the partial draft. It can still be inserted or discarded.",
    "The draft never overwrites existing content by itself. Insert is a separate, explicit step.",
    "Choosing a preset starts a run straight away. Running again replaces the previous draft, not the inserted text.",
  ],
  accessibility: [
    {
      topic: "Name",
      detail:
        "The accessible name is the visible verb. The icon is hidden from assistive technology. The options button is icon-only and has its own aria-label.",
    },
    {
      topic: "Busy state",
      detail:
        'The result slot has aria-busy while streaming. "Drafting" and "Draft ready" are announced once each through a polite status region, not token by token.',
    },
    {
      topic: "Focus",
      detail:
        "Stays on the button through start and stop. After Insert it moves to the field that received the text. After Discard it returns to the button.",
    },
    {
      topic: "Error",
      detail:
        'role="alert" with text that says what failed and that the record is unchanged.',
    },
    {
      topic: "Menu",
      detail:
        "The options button is a menu button: aria-haspopup, aria-expanded, and arrow-key movement inside the menu.",
    },
  ],
  dos: [
    "Name the button with a verb and what it produces.",
    "Turn the same button into Stop while it runs.",
    "Put the output in a labeled draft area with Insert and Discard.",
    "Keep one icon for AI entry points across the product.",
  ],
  donts: [
    "Don't ship a sparkle-only icon button. In NN/g's testing people did not read the sparkle as AI.",
    "Don't reuse the AI icon for favourites, new features or suggestions.",
    "Don't write the output straight into the user's field.",
    "Don't disable the button while generating. That leaves no way to stop.",
  ],
  related: ["selection-ai-menu", "ai-label", "generation-progress"],
  sources: [
    {
      label: "NN/g: The sparkles icon problem",
      href: "https://www.nngroup.com/articles/ai-sparkles-icon-problem/",
    },
    {
      label: "Shape of AI: Iconography",
      href: "https://www.shapeof.ai/patterns/iconography",
    },
    {
      label: "WAI-ARIA APG: Menu button",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
    },
  ],
};
