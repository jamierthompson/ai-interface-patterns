import type { Pattern } from "@/lib/patterns";

export const message: Pattern = {
  id: "message",
  name: "Message",
  section: "conversation",
  summary:
    "The container for one turn: a right-aligned bubble for the person, a full-width article for the assistant that holds its parts in order and reflects the turn's status.",
  anatomy: [
    {
      part: "Root",
      description:
        "An article per turn, labeled with who is speaking. The assistant's carries the turn status as a data attribute.",
    },
    {
      part: "Status region",
      description:
        "One visually hidden live region per assistant message. Its text follows the status: Thinking, Response complete, Stopped.",
    },
    {
      part: "Content",
      description:
        "The parts in arrival order: thinking indicator, reasoning, tool calls, streamed text, sources.",
    },
    {
      part: "Stopped note",
      description:
        "One line appended when the user stops the turn, so partial output is marked rather than removed.",
    },
    {
      part: "Actions",
      description:
        "Copy, regenerate and feedback, shown once the turn is over.",
    },
  ],
  states: [
    {
      name: "Submitted",
      description:
        "The article is already on screen holding only the thinking indicator, so nothing jumps when the first token lands.",
    },
    {
      name: "Streaming",
      description:
        "Content grows in place. Parts already rendered never move. No actions yet.",
    },
    {
      name: "Complete",
      description:
        "The caret is gone and the actions appear after the content.",
    },
    {
      name: "Stopped",
      description:
        'Everything already rendered stays exactly as it was, followed by a "Stopped" note. Actions appear so Regenerate is reachable.',
    },
    {
      name: "Error",
      description:
        "An inline error with Retry is appended after whatever had arrived. Nothing is cleared.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Reaches the action buttons once the turn is over. The message itself is not focusable.",
    },
    {
      keys: "Screen reader article navigation",
      action:
        'Moves turn by turn and hears "You said" or "Assistant said" before the content.',
    },
  ],
  behaviors: [
    "The assistant's message has no bubble and uses the full reading width; only the person's message is a bubble.",
    "Actions are hidden while streaming and visible, not hover-only, on touch and for keyboard users.",
    'Three or more consecutive calls to the same tool collapse into one row ("Searched 4 sources").',
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        'Each turn is an article with aria-label "You said" or "Assistant said".',
    },
    {
      topic: "Announcements",
      detail:
        'One polite role="status" region per assistant message, updated at most once every two seconds. Streamed text is not announced token by token.',
    },
    {
      topic: "Errors",
      detail:
        'role="alert" sits on the inline error, not on the whole message.',
    },
    {
      topic: "Focus",
      detail: "A message never takes focus and never moves it.",
    },
  ],
  dos: [
    "Render the assistant's container before the first token arrives.",
    "Keep partial output when the turn is stopped or fails.",
    "Give every icon-only action an accessible name.",
  ],
  donts: [
    "Don't put the whole streaming message in an aria-live region; it reads every token.",
    "Don't use symmetric bubbles that squeeze assistant prose into a narrow column.",
    "Don't work out the message's state from its text. Read the turn status.",
  ],
  related: ["composer", "thinking-indicator", "tool-call-card"],
  sources: [
    {
      label: "shadcn/ui Message",
      href: "https://ui.shadcn.com/docs/components/base/message",
    },
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "WCAG 4.1.3 Status Messages",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
    },
  ],
};
