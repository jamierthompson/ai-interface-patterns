import type { Pattern } from "@/lib/patterns";

export const toolCallCard: Pattern = {
  id: "tool-call-card",
  name: "Tool call",
  section: "agents",
  summary:
    "A collapsed row for one tool invocation that shows what the agent is doing, with its input and output a click away and its state driven by the tool lifecycle.",
  anatomy: [
    {
      part: "Trigger",
      description: "A native button for the whole row, carrying aria-expanded.",
    },
    {
      part: "Name",
      description:
        "A humanized name and its target: \"Searching policies for 'water damage'\". Never the raw function name.",
    },
    {
      part: "Status",
      description: "One word per state, with a glyph. Color comes second.",
    },
    {
      part: "Input",
      description: "The arguments, as formatted JSON in a code block.",
    },
    {
      part: "Output",
      description:
        "The result as text, JSON, or a component the product registered for that tool.",
    },
  ],
  states: [
    {
      name: "Preparing",
      description: "Input is still streaming. The name shimmers.",
    },
    {
      name: "Running",
      description:
        "Input is complete and the tool is executing. Elapsed time appears after ten seconds.",
    },
    {
      name: "Needs approval",
      description:
        "The row opens by itself and the approval prompt is shown under the input.",
    },
    {
      name: "Completed",
      description: "Collapses to a one-line summary.",
    },
    {
      name: "Error",
      description: "Opens by itself to show the message and a Retry.",
    },
    {
      name: "Denied",
      description:
        "The user refused. No output; the decision is recorded on the row.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space",
      action: "Toggles the panel when the trigger has focus.",
    },
    {
      keys: "Tab",
      action:
        "Moves to the trigger, then to visible actions. A closed panel's contents are out of the tab order.",
    },
  ],
  behaviors: [
    'State comes from the tool part\'s lifecycle, never from parsing the output text for words like "error".',
    "Error and approval open automatically; every other state stays collapsed.",
    "A call running longer than two seconds shows its name and target, not just a spinner.",
    "Writes and destructive calls look different from reads without expanding the row.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        "The card is a group named by the tool name. The panel is a group labeled by its trigger, not a landmark, since a transcript holds many.",
    },
    {
      topic: "Announcements",
      detail:
        'One polite announcement per state change ("Running search", "Search complete"), batched when several calls change together.',
    },
    {
      topic: "Errors",
      detail: 'role="alert" on the error message, not the whole card.',
    },
    {
      topic: "Busy",
      detail: 'aria-busy="true" on the card while the tool runs.',
    },
  ],
  dos: [
    "Collapse completed calls to a single line.",
    "Name the tool and what it is acting on.",
    "Pair every status color with a word.",
  ],
  donts: [
    "Don't expand every call by default; the thread becomes a wall of JSON.",
    "Don't render a string from the model as HTML.",
    "Don't show a raw function name such as search_policies_v2.",
  ],
  related: ["approval-prompt", "message", "thinking-indicator"],
  sources: [
    {
      label: "shadcn/ui Tool",
      href: "https://ui.shadcn.com/docs/ai-elements/base/tool",
    },
    {
      label: "shadcn/ui Trace",
      href: "https://ui.shadcn.com/docs/components/base/trace",
    },
    {
      label: "WAI-ARIA Disclosure pattern",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
    },
  ],
};
