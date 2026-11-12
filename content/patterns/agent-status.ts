import type { Pattern } from "@/lib/patterns";

export const agentStatus: Pattern = {
  id: "agent-status",
  name: "Agent status",
  section: "agents",
  summary:
    "A persistent bar that says in plain words what the agent is doing, which mode it is in, how long it has run, and whether it is waiting on a person.",
  anatomy: [
    {
      part: "Status",
      description:
        "A glyph and one word: Working, Needs input, Paused, Done, Failed or Stopped.",
    },
    {
      part: "Detail",
      description:
        'What that means right now: "Step 3 of 6: Matching invoices to CL-20418".',
    },
    {
      part: "Mode label",
      description:
        'The permission mode the run is using, in words: "Asks before edits".',
    },
    {
      part: "Elapsed time",
      description: "Minutes and seconds. It stops when the run is not working.",
    },
    {
      part: "Controls",
      description:
        "Pause or Resume, and Stop. A finished run offers Run again or Retry.",
    },
    {
      part: "Jump link",
      description:
        "In Needs input, a link to the question that is blocking the run.",
    },
  ],
  states: [
    {
      name: "Working",
      description:
        "Spinner, the current step and its position, and a running clock. Pause and Stop are available.",
    },
    {
      name: "Needs input",
      description:
        "The run is blocked on a person. The bar says on what and links to the question. The clock stops.",
    },
    {
      name: "Paused",
      description:
        "Stopped by the user at a step boundary. Resume continues from the same step.",
    },
    {
      name: "Done",
      description: "All steps finished. Shows the total time and Run again.",
    },
    {
      name: "Failed",
      description:
        "Names the step that failed and why. Retry starts again from that step.",
    },
    {
      name: "Stopped",
      description:
        "Ended by the user. Says how many steps finished and that the rest did not run.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the jump link when present, then Pause or Resume, then Stop.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused control.",
    },
    {
      keys: "Enter (on the jump link)",
      action: "Scrolls to the blocking question and moves focus to it.",
    },
  ],
  behaviors: [
    "The bar stays in one place for the whole run. It does not scroll away with the transcript.",
    "Needs input is raised in the bar, not only inside the thread where it can be scrolled past.",
    "Pause and Resume are one button that changes its label, so focus stays on it across the change.",
    "Stop takes effect at once and never asks for confirmation. Whatever finished stays finished.",
    "The clock counts working time only. It holds while paused or waiting on a person.",
  ],
  accessibility: [
    {
      topic: "Announcements",
      detail:
        'One role="status" region announces each transition once: the new status and its detail. Step changes while working are announced through the same region.',
    },
    {
      topic: "Blocking states",
      detail:
        'Needs input and Failed are announced through role="alert", because the run will not continue without the person.',
    },
    {
      topic: "Elapsed time",
      detail:
        "Outside every live region. A clock inside a live region is read out every second.",
    },
    {
      topic: "Not color alone",
      detail:
        "Every status has its own glyph and word. The mode label is text. Nothing depends on a colored dot.",
    },
    {
      topic: "Focus",
      detail:
        "When Stop removes itself, focus moves to the status text (tabindex -1). The jump link moves focus to the question, not only the scroll position.",
    },
  ],
  dos: [
    "Name the current step, not only that the agent is busy.",
    "Show the permission mode next to the status.",
    "Keep Stop reachable in every state that is still running.",
    "Link straight to whatever the run is waiting on.",
  ],
  donts: [
    "Don't use a spinner without words.",
    "Don't put the clock in a live region.",
    "Don't show Working while the run is waiting for an answer.",
    "Don't collapse Failed and Stopped into one state. One needs a fix, the other was a choice.",
  ],
  related: ["plan-view", "hitl-gate", "autonomy-dial"],
  sources: [
    {
      label: "Claude Code permission modes",
      href: "https://code.claude.com/docs/en/permission-modes",
    },
    {
      label: "Cursor 2.4 changelog",
      href: "https://cursor.com/changelog/2-4",
    },
    {
      label: "WAI-ARIA 1.2: status role",
      href: "https://www.w3.org/TR/wai-aria-1.2/#status",
    },
  ],
};
