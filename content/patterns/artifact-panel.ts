import type { Pattern } from "@/lib/patterns";

export const artifactPanel: Pattern = {
  id: "artifact-panel",
  name: "Artifact panel",
  section: "generation",
  summary:
    "A document, file or piece of code the assistant produced, opened in its own panel beside the conversation with a title, versions, a preview and a source view.",
  anatomy: [
    {
      part: "Artifact card",
      description:
        "A button in the conversation that stands for the output. It names the artifact and its version, and opens the panel.",
    },
    {
      part: "Header",
      description:
        'The title, and a line that says which version is showing and when it was written: "Version 2 of 2 · Updated 1 minute ago".',
    },
    {
      part: "Version control",
      description: "Previous and Next buttons with the position between them.",
    },
    {
      part: "Tabs",
      description: "Preview and Source views of the same content.",
    },
    {
      part: "Actions",
      description: "Copy and Close. Download, share or publish go here too.",
    },
    {
      part: "Content",
      description:
        "The artifact. Its area keeps a minimum height so the panel does not jump while text streams in.",
    },
  ],
  states: [
    {
      name: "Streaming",
      description:
        "The panel is open and the content is being written into it. The conversation says what is happening in one line; the text itself goes only to the panel.",
    },
    {
      name: "Complete",
      description:
        "The latest version is showing. Copy and the version buttons are available.",
    },
    {
      name: "Earlier version",
      description:
        "An older version is showing. A notice says so and offers a way back to the latest.",
    },
    {
      name: "Closed",
      description:
        "The panel is gone and the conversation has the full width. The artifact card stays in the thread and reopens the panel.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space (on the artifact card)",
      action: "Opens the panel and moves focus to its title.",
    },
    {
      keys: "Tab",
      action:
        "Moves through the version buttons, Copy, Close, the tab list, then the content.",
    },
    {
      keys: "Left / Right arrow (in the tab list)",
      action: "Moves between Preview and Source.",
    },
    {
      keys: "Esc",
      action:
        "Closes the panel while focus is inside it and returns focus to the artifact card.",
    },
  ],
  behaviors: [
    "Used for output the person will keep, edit or reuse: roughly anything longer than fifteen lines. Short answers stay inline.",
    "The panel sits beside the conversation and does not cover it. On a narrow screen it becomes a full-screen sheet with the same header.",
    "A new version is added when the assistant edits the artifact. Earlier versions are kept and can be viewed.",
    "Switching version changes the content only; the tab that was selected stays selected.",
    "Closing the panel does not discard anything.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        "A region named by the artifact's title. It is a complementary landmark only if it sits at the top level of the page, outside main.",
    },
    {
      topic: "Opening and closing",
      detail:
        "The artifact card has aria-expanded. Opening moves focus to the panel title; closing returns it to the card.",
    },
    {
      topic: "Tabs",
      detail:
        "A tab list with two tabs and a tab panel. Arrow keys move between tabs, as in the WAI-ARIA tabs pattern.",
    },
    {
      topic: "Streaming",
      detail:
        'aria-busy on the content while it is being written. The text is not in a live region. One polite status says "ready" when it finishes.',
    },
    {
      topic: "Version changes",
      detail:
        'Announced through a polite status: "Showing version 1 of 2". The Previous and Next buttons stay focusable when they are disabled so focus is not lost at either end.',
    },
  ],
  dos: [
    "Leave a card in the conversation for every artifact.",
    "Show which version is on screen at all times.",
    "Offer the source as well as the rendered preview.",
    "Return focus to the card when the panel closes.",
  ],
  donts: [
    "Don't open a panel for a two-line answer.",
    "Don't stream the full text into both the chat and the panel.",
    "Don't trap focus in the panel; it is not a modal.",
    "Don't drop earlier versions when a new one is written.",
  ],
  related: ["version-history", "preview-chat-split", "diff-review"],
  sources: [
    {
      label: "Claude: What are artifacts and how do I use them?",
      href: "https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them",
    },
    {
      label: "AI Elements: Artifact",
      href: "https://elements.ai-sdk.dev/components/artifact",
    },
    {
      label: "WAI-ARIA APG: Tabs",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/",
    },
  ],
};
