import type { Pattern } from "@/lib/patterns";

export const planView: Pattern = {
  id: "plan-view",
  name: "Plan view",
  section: "agents",
  summary:
    "The agent lists the steps it intends to take before taking any of them. The plan can be edited, approval is an explicit choice of mode, and the same list then shows progress.",
  anatomy: [
    {
      part: "Title",
      description:
        'The goal in one line: "Close out water-damage claims on Riverside".',
    },
    {
      part: "Status line",
      description:
        'Where the plan stands in words: "Plan ready. 5 steps. Nothing has run yet." or "Step 2 of 5".',
    },
    {
      part: "Steps",
      description:
        "An ordered list. Each step has a status glyph, a status word and a one-line description.",
    },
    {
      part: "Targets",
      description:
        "The records or files a step will touch, shown as chips under the step.",
    },
    {
      part: "Editor",
      description:
        "The same steps as plain text, one per line, so they can be reordered, reworded or deleted.",
    },
    {
      part: "Footer",
      description:
        "Two approve buttons that each name a mode, then Edit plan and Keep planning.",
    },
  ],
  states: [
    {
      name: "Drafting",
      description:
        "Steps arrive one at a time. The footer is absent, so a half-written plan cannot be approved.",
    },
    {
      name: "Awaiting approval",
      description:
        "The full plan with its footer. Nothing has run and the status line says so.",
    },
    {
      name: "Executing",
      description:
        "The footer is replaced by Stop. One step is active, earlier steps are done, and the status line counts progress.",
    },
    {
      name: "Complete",
      description: "Every step is marked done. The list stays as the record.",
    },
    {
      name: "Abandoned",
      description:
        "Stopped part-way. Finished steps stay marked done, the rest are marked skipped, and the status line says how far it got.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the footer in order: the safer approve button first, then the other approve button, Edit plan, Keep planning.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused button.",
    },
    {
      keys: "Esc (in the editor)",
      action:
        "Discards the edit and returns focus to Edit plan. The plan is unchanged.",
    },
    {
      keys: "Ctrl / ⌘ + Enter (in the editor)",
      action: "Saves the edited steps.",
    },
  ],
  behaviors: [
    "Nothing runs before approval. Reading claims to write the plan is allowed; changing them is not.",
    "Approval names the mode it starts. There is no bare Approve button whose mode is implied.",
    "The mode chosen at approval is shown next to the title for the whole run.",
    "Saving an edit replaces the plan and returns to awaiting approval. An edited plan is never approved by the save itself.",
    "Stopping keeps the record: what finished stays done, what did not run is marked skipped, not removed.",
  ],
  accessibility: [
    {
      topic: "Structure",
      detail:
        "A region named by its heading, with the steps in an ordered list so position is announced as 2 of 5.",
    },
    {
      topic: "Step status",
      detail:
        "Each step carries its status as text (Pending, Running, Done, Skipped) next to the glyph. The glyph is hidden from assistive technology.",
    },
    {
      topic: "Announcements",
      detail:
        'The status line is role="status". It announces the plan being ready, each step as it starts, and the outcome. The list itself is not a live region.',
    },
    {
      topic: "Focus",
      detail:
        "Approving or stopping removes the button that had focus, so focus moves to the status line (tabindex -1). Opening the editor moves focus into it; closing it returns focus to Edit plan.",
    },
    {
      topic: "Motion",
      detail:
        "The running spinner stops under reduced motion. The word Running remains.",
    },
  ],
  dos: [
    "Write each step as an action on a named thing.",
    "Say in the plan that nothing has run yet.",
    "Let the plan be edited as text before approval.",
    "Keep the plan on screen as the progress view once it is running.",
  ],
  donts: [
    "Don't start the first step while the plan is still on screen for review.",
    "Don't offer a single Approve button that hides which mode it starts.",
    "Don't remove skipped steps after a stop. They are what did not happen.",
    "Don't show a plan for a single-step answer.",
  ],
  related: ["approval-prompt", "agent-status", "autonomy-dial"],
  sources: [
    {
      label: "Claude Code permission modes",
      href: "https://code.claude.com/docs/en/permission-modes",
    },
    {
      label: "AI Elements: Plan",
      href: "https://elements.ai-sdk.dev/components/plan",
    },
    {
      label: "Lovable: Plan mode",
      href: "https://docs.lovable.dev/features/plan-mode",
    },
  ],
};
