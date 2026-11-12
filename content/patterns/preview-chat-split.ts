import type { Pattern } from "@/lib/patterns";

export const previewChatSplit: Pattern = {
  id: "preview-chat-split",
  name: "Preview and chat split",
  section: "generation",
  summary:
    "The app-builder layout: the conversation in one pane and a live preview of what it built in the other, with a toolbar for switching to code, changing width and reloading.",
  anatomy: [
    {
      part: "Chat pane",
      description:
        "The message list and a field for the next request. About a third of the width, never narrower than the field needs.",
    },
    {
      part: "Splitter",
      description:
        "The bar between the panes. It can be dragged, and moved with the keyboard.",
    },
    {
      part: "Preview toolbar",
      description:
        "Preview and Code tabs, the build number, a width toggle and Reload.",
    },
    {
      part: "Preview frame",
      description:
        "An iframe running the generated page, sandboxed and given a title.",
    },
    {
      part: "Build status",
      description:
        "A line above the frame while building or after a failure. It says which build the frame is showing.",
    },
    {
      part: "Pane switcher",
      description:
        "Replaces the splitter when the container is too narrow for two panes.",
    },
  ],
  states: [
    {
      name: "Building",
      description:
        "A request is being built. The previous build stays in the frame and a status line says so.",
    },
    {
      name: "Preview ready",
      description: "The frame shows the latest build and can be used.",
    },
    {
      name: "Code view",
      description:
        "The Code tab is selected and shows the source of the same build.",
    },
    {
      name: "Build error",
      description:
        "The build failed. The error is quoted with its file and line, the last working build stays in the frame, and there is one action to send the error back to the assistant.",
    },
  ],
  keyboard: [
    {
      keys: "Enter (in the request field)",
      action: "Sends the request and starts a build. Focus stays in the field.",
    },
    {
      keys: "Tab",
      action:
        "Moves from the chat pane to the splitter, the toolbar, and then into the preview frame's own controls.",
    },
    {
      keys: "Left / Right arrow (on the splitter)",
      action: "Resizes the panes. Home and End jump to the limits.",
    },
    {
      keys: "Left / Right arrow (in the tab list)",
      action: "Moves between Preview and Code.",
    },
  ],
  behaviors: [
    "The frame is never blanked during a build. It keeps the last working build until the next one is ready.",
    "Each successful build has a number, shown in the toolbar and repeated in the conversation, so a message can be matched to what is on screen.",
    "Below a width that fits both panes, the layout becomes one pane with a Chat / Preview switcher. Neither pane is dropped.",
    "The width toggle changes the frame's width only. It does not reload the page.",
    "Generated code runs in a sandboxed iframe on a separate origin and cannot reach the host page.",
  ],
  accessibility: [
    {
      topic: "Frame title",
      detail:
        'The iframe has a title that names what is inside: "Preview: claim intake form".',
    },
    {
      topic: "Panes",
      detail:
        "Each pane is a section with its own heading, so the two halves can be reached from the headings list.",
    },
    {
      topic: "Splitter",
      detail:
        "A focusable separator with an accessible name, aria-valuenow and arrow-key resizing, following the WAI-ARIA window splitter pattern.",
    },
    {
      topic: "Build status",
      detail:
        'Start and finish of a build go to a polite role="status" region, once each. A failed build is role="alert".',
    },
    {
      topic: "Toolbar buttons",
      detail:
        "Icon-only buttons have aria-label. The width toggle exposes its pressed state.",
    },
    {
      topic: "Generated content",
      detail:
        "The page inside the frame is the product's output and is held to the same standard: labeled fields, a language, sufficient contrast.",
    },
  ],
  dos: [
    "Keep the last working build on screen while the next one builds.",
    "Quote the build error and where it happened.",
    "Collapse to one pane with a switcher on narrow screens.",
    "Sandbox the preview frame.",
  ],
  donts: [
    "Don't replace the preview with a spinner on every request.",
    "Don't make the splitter mouse-only.",
    "Don't leave the iframe without a title.",
    "Don't use this layout for a document; that is the artifact panel.",
  ],
  related: ["artifact-panel", "version-history", "context-chips"],
  sources: [
    {
      label: "AI Elements: Web Preview",
      href: "https://elements.ai-sdk.dev/components/web-preview",
    },
    {
      label: "WAI-ARIA APG: Window Splitter",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/",
    },
  ],
};
