import type { Pattern } from "@/lib/patterns";

export const approvalPrompt: Pattern = {
  id: "approval-prompt",
  name: "Approval prompt",
  section: "agents",
  summary:
    "The gate before an agent does something with a side effect: the exact action, what it touches, and Allow once, Always allow, or Deny with a correction.",
  anatomy: [
    {
      part: "Title",
      description:
        'The action in plain language with a verb, an object and a scope: "Cancel 14 duplicate claims".',
    },
    {
      part: "Payload",
      description:
        "What will run, verbatim: the command, the recipients, the request body. Not a summary.",
    },
    {
      part: "Risk rows",
      description:
        "Three short facts: what it touches, whether it can be undone, how far it reaches.",
    },
    {
      part: "Actions",
      description: "Allow once, Always allow (only with a named scope), Deny.",
    },
    {
      part: "Correction",
      description: "A field for what to do instead, sent along with Deny.",
    },
    {
      part: "Decision line",
      description:
        'The single line that replaces everything once answered: "Allowed once", "Denied: only the ones older than 30 days".',
    },
  ],
  states: [
    {
      name: "Requested",
      description:
        "Open, inline in the turn. The stream is paused; nothing around it is dimmed or covered.",
    },
    {
      name: "Allowed once",
      description: "Collapses to the decision line.",
    },
    {
      name: "Always allowed",
      description:
        "The decision line names the saved rule, so what was granted stays visible.",
    },
    {
      name: "Denied",
      description:
        "The decision line includes the correction if one was typed, so the instruction is on the record.",
    },
    {
      name: "Timed out",
      description: "Resolves to a denial. A timeout is never an approval.",
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      action:
        "Activates the focused option. The default focus means Enter alone allows a read or write, and denies a destructive action.",
    },
    { keys: "Esc", action: "Denies, from anywhere in the prompt." },
    {
      keys: "Enter (in the correction field)",
      action: "Denies and sends the correction.",
    },
    {
      keys: "Tab",
      action:
        "Moves through Allow once, Always allow, Deny, then the correction field. Nothing is trapped.",
    },
  ],
  behaviors: [
    "Inline, not a modal: no scrim, no focus trap. Stop and the rest of the page stay reachable.",
    "Default focus depends on the effect: Allow once for reads and writes, Deny for anything destructive. Never Always allow.",
    "Always allow appears only when its scope can be stated, and the scope never exceeds what the payload shows.",
    "Only the user's own click, Enter or Esc answers it. No timer or default selects allow.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        'A form named by its title, so the name reads "Approval needed: Cancel 14 duplicate claims".',
    },
    {
      topic: "Announcements",
      detail:
        'The title is role="alert": the one assertive announcement in a thread. The decision line is role="status" and announced politely.',
    },
    {
      topic: "Focus on open",
      detail: "Moves to the default option when the prompt appears.",
    },
    {
      topic: "Focus on answer",
      detail:
        "Moves to the decision line (tabindex -1) so it is not dropped to the body when the buttons disappear.",
    },
  ],
  dos: [
    "Show exactly what will run.",
    "Make Deny the default for destructive actions.",
    "Record the decision in the thread.",
    "Offer a way to say what to do instead.",
  ],
  donts: [
    "Don't use a modal dialog; the turn is paused, the page is not.",
    "Don't prompt for harmless reads. It trains people to press Allow without reading.",
    'Don\'t offer "Always allow" without saying what it covers.',
    "Don't auto-approve on a countdown.",
  ],
  related: ["tool-call-card", "composer"],
  sources: [
    {
      label: "shadcn/ui Confirmation",
      href: "https://ui.shadcn.com/docs/ai-elements/base/confirmation",
    },
    {
      label: "Claude Code permissions",
      href: "https://code.claude.com/docs/en/permissions",
    },
    {
      label: "Smashing: Designing for agentic AI",
      href: "https://www.smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/",
    },
  ],
};
