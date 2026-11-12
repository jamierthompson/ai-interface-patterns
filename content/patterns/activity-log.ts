import type { Pattern } from "@/lib/patterns";

export const activityLog: Pattern = {
  id: "activity-log",
  name: "Activity log",
  section: "agents",
  summary:
    "The audit surface for an agent run: every action with its time, target and result, filterable and exportable, with Undo on the entries that can be reversed.",
  anatomy: [
    {
      part: "Entry",
      description:
        'One action per row, oldest first: time to the second, what was done and to what, and the result as a word. "09:14:31 Updated reserve on CL-20418. Done."',
    },
    {
      part: "Detail",
      description:
        "Collapsed under each entry: the tool, the target, how long it took and the before and after values.",
    },
    {
      part: "Filter",
      description: "All, Changes, Reads or Errors. One is always selected.",
    },
    {
      part: "Count",
      description:
        'How many entries are showing and of how many: "Showing 3 of 8 entries".',
    },
    {
      part: "Undo",
      description:
        "A button on each reversible change, named with what it reverts.",
    },
    {
      part: "Export",
      description: "Copies or downloads the entries currently showing as CSV.",
    },
  ],
  states: [
    {
      name: "Live",
      description:
        "The run is in progress. New entries are appended at the bottom and announced.",
    },
    {
      name: "Complete",
      description:
        "The run has ended. The list is fixed and nothing is announced.",
    },
    {
      name: "Filtered",
      description:
        "A subset is showing. The count says so, and a filter with no matches says that and offers Show all.",
    },
    {
      name: "Empty",
      description:
        "No actions yet. Says entries appear when the agent reads or changes something.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the filter buttons, Copy as CSV, then each entry and its Undo button.",
    },
    {
      keys: "Enter / Space (on an entry)",
      action: "Expands or collapses its detail.",
    },
    {
      keys: "Enter / Space (on a filter)",
      action: "Applies that filter. Pressing the active filter leaves it on.",
    },
    {
      keys: "Enter / Space (on Undo)",
      action:
        "Reverts the change, appends the revert as a new entry and moves focus to the confirmation line.",
    },
  ],
  behaviors: [
    "Entries are append-only. An undo is a new entry that points at the one it reverted; the original stays and is marked Undone.",
    "Undo appears only where the change can be reversed. A sent email has no Undo.",
    "Export covers what the filter shows, and the confirmation says how many entries that was.",
    "Times are absolute to the second. Relative times such as 2 minutes ago are useless in an audit.",
    "New entries never move the entry being read. The list grows downward and does not auto-scroll while focus is inside it.",
  ],
  accessibility: [
    {
      topic: "Live entries",
      detail:
        'The list sits in a role="log" region. It is polite while the run is live and switched off once the run ends, so changing the filter does not re-announce old entries.',
    },
    {
      topic: "List semantics",
      detail:
        "An ordered list inside the log, so screen readers give the position and total. Each time is a time element.",
    },
    {
      topic: "Disclosure",
      detail:
        "Each entry is a button with aria-expanded that controls its detail. Undo is a separate button beside it, never nested inside.",
    },
    {
      topic: "Filter and count",
      detail:
        'The filter is a labeled group of toggle buttons with aria-pressed. The count is role="status", so the effect of a filter is announced. It is silent while the run is live, when the log itself announces each entry.',
    },
    {
      topic: "Results",
      detail:
        "Every result is a word with an icon: Done, Failed, Undone. Failed is not signaled by red alone.",
    },
    {
      topic: "Button names",
      detail:
        'Undo names its target: "Undo: Updated reserve on CL-20418". A list of buttons all called Undo cannot be told apart.',
    },
  ],
  dos: [
    "Record reads as well as changes.",
    "Give each entry a time, a target and a result.",
    "Offer Undo on the entry itself where the change can be reversed.",
    "Let the log be exported.",
  ],
  donts: [
    "Don't delete or rewrite an entry when it is undone.",
    "Don't announce every entry once the run is over.",
    "Don't show Undo on something that cannot be taken back.",
    "Don't make the log the only place an error appears. It is the record, not the alert.",
  ],
  related: ["tool-call-card", "undo-rollback", "approval-prompt"],
  sources: [
    {
      label: "Smashing: Designing for agentic AI",
      href: "https://www.smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/",
    },
    {
      label: "Microsoft HAX Toolkit: design library",
      href: "https://www.microsoft.com/en-us/haxtoolkit/library/",
    },
    {
      label: "WAI-ARIA 1.2: log role",
      href: "https://www.w3.org/TR/wai-aria-1.2/#log",
    },
  ],
};
