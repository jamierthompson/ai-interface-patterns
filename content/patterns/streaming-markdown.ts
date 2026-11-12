import type { Pattern } from "@/lib/patterns";

export const streamingMarkdown: Pattern = {
  id: "streaming-markdown",
  name: "Streaming markdown",
  section: "conversation",
  summary:
    "Renders a reply as formatted markdown while it is still arriving, so a half-written list, table or code fence looks deliberate instead of broken.",
  anatomy: [
    {
      part: "Renderer",
      description:
        "Parses the text block by block. Finished blocks are memoized; only the last block is parsed again when new characters arrive.",
    },
    {
      part: "Open-block repair",
      description:
        "Closes unterminated bold, links, fences and table rows before rendering, so raw asterisks, pipes and backticks never show.",
    },
    {
      part: "Caret",
      description:
        "A block character after the last rendered character while the stream is live.",
    },
    {
      part: "Code block",
      description:
        "A pre and code pair with the language in a header and a labeled Copy button. Copy is disabled until the stream ends.",
    },
    {
      part: "Table wrapper",
      description:
        "A focusable, labeled region that scrolls sideways, so a wide table never widens the page.",
    },
    {
      part: "Status region",
      description:
        "A visually hidden polite region next to the rendered text. The rendered text itself is not live.",
    },
  ],
  states: [
    {
      name: "Streaming",
      description:
        "Blocks appear in order and stay where they are. The last block may be open: a table with only its header, a fence with no closing line. The caret is shown and Stop is available.",
    },
    {
      name: "Complete",
      description:
        "The caret is gone, the last block is closed and copy controls are enabled.",
    },
    {
      name: "Stopped",
      description:
        'The text is kept exactly as rendered, with open blocks closed, followed by a "Stopped" note.',
    },
    {
      name: "Error",
      description:
        "The text that arrived is kept. An inline error follows it with Retry.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves to the table region, then the code block's Copy button, then Stop or Regenerate under the message.",
    },
    {
      keys: "Enter / Space",
      action: "Activates Stop, Copy, Retry or Regenerate.",
    },
    {
      keys: "Arrow Left / Arrow Right (on the table region)",
      action: "Scrolls a table that is wider than the message.",
    },
  ],
  behaviors: [
    "Rendered blocks never move or change element type once they are on screen. A paragraph does not turn into a list three tokens later.",
    "Model output is treated as untrusted. Raw HTML is sanitized and links and images to unexpected origins are blocked.",
    "Syntax highlighting, diagrams and math run when their fence closes, not on every token.",
    "Long code lines wrap or scroll inside the block. The message never scrolls the page sideways.",
    "With reduced motion, text appears without a fade and the caret does not blink.",
  ],
  accessibility: [
    {
      topic: "Announcements",
      detail:
        'The rendered markdown is not a live region. A separate role="status" region says "Writing reply" once, then "Reply complete" or "Stopped". Reading the reply is left to the user, or to the thread\'s own announcement.',
    },
    {
      topic: "Semantics",
      detail:
        "Markdown maps to real elements: ul and ol, table with th, pre and code, strong and em. Headings start at the level below the page's own.",
    },
    {
      topic: "Tables",
      detail:
        'The scrolling wrapper has tabindex="0", role="region" and a label, so it can be scrolled without a pointer.',
    },
    {
      topic: "Code",
      detail:
        "The Copy button has an accessible name. Line numbers, if shown, are not part of the copied text and are hidden from assistive technology.",
    },
    {
      topic: "Errors",
      detail:
        'The inline error is role="alert". It does not replace or re-announce the partial text.',
    },
    {
      topic: "Caret",
      detail:
        "Decorative. It is not part of the message text and is removed when the stream ends.",
    },
  ],
  dos: [
    "Close open markdown before rendering each frame.",
    "Keep partial output when the stream stops or fails.",
    "Give wide tables their own scrolling region.",
    "Sanitize HTML and restrict link and image origins.",
  ],
  donts: [
    "Don't parse the whole message again on every token.",
    "Don't show raw markdown syntax while a block is still open.",
    "Don't put the streaming text in an aria-live region.",
    "Don't render HTML from the model with dangerouslySetInnerHTML.",
  ],
  related: ["message", "thinking-indicator", "stream-skeleton"],
  sources: [
    { label: "Streamdown", href: "https://streamdown.ai/" },
    {
      label: "AI Elements: Message",
      href: "https://elements.ai-sdk.dev/components/message",
    },
    {
      label: "WCAG 4.1.3 Status Messages",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
    },
  ],
};
