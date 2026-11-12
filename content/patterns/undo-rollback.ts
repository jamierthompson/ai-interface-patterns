import type { Pattern } from "@/lib/patterns";

export const undoRollback: Pattern = {
  id: "undo-rollback",
  name: "Undo and rollback",
  section: "agents",
  summary:
    "Every reversible thing an agent does carries an Undo that says what it will put back; anything that cannot be reversed says so in words before it runs.",
  anatomy: [
    {
      part: "Action record",
      description:
        'What the agent did, in the past tense, with counts and names: "Reassigned 6 claims to Marcus Oyelaran".',
    },
    {
      part: "Undo",
      description:
        "A button on the record and on the toast that reported the action. It reverses that one action, not the whole session.",
    },
    {
      part: "Window",
      description:
        "How long Undo stays available, as text. Omitted when the action can be undone at any time.",
    },
    {
      part: "What changed",
      description:
        "A disclosure listing each item with its value before and after, so the effect of Undo is known before pressing it.",
    },
    {
      part: "Outcome line",
      description:
        'Replaces the window once answered: "Undone. All 6 claims are back with Dana Whitfield."',
    },
    {
      part: "Irreversible label",
      description:
        '"Cannot be undone" beside the action before it runs, with the reason and a way to decline.',
    },
  ],
  states: [
    {
      name: "Undoable",
      description:
        "The action has run. Undo is offered with the time left. The countdown pauses while the record has focus or the pointer.",
    },
    {
      name: "Undone",
      description:
        "The outcome line says what was put back. Undo becomes Redo in the same place.",
    },
    {
      name: "Expired",
      description:
        "The window closed. Undo is removed, not disabled, and the line says how to reverse the action by hand.",
    },
    {
      name: "Irreversible",
      description:
        "Shown before the action runs. Labeled in text, with the reason. The safe choice is the default and nothing runs on a timer.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Moves to Undo or Redo, then to the What changed disclosure.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates Undo or Redo. Focus stays on the same button, which now offers the opposite action.",
    },
    {
      keys: "Enter / Space (on What changed)",
      action: "Expands and collapses the list of changed items.",
    },
    {
      keys: "Alt+T",
      action:
        "Moves focus to the toast region (the Sonner default), where the same Undo is the toast's action button.",
    },
  ],
  behaviors: [
    "Undo reverses one named action and leaves later, unrelated work alone. If later work depends on it, Undo says what else will be reverted.",
    "Files are restored from a checkpoint. External effects need a compensating action (reassign back, reopen, refund), and the record says which one will run.",
    "The toast is a shortcut. The same Undo stays on the record after the toast has gone.",
    "The window is long enough to read the record, and the countdown stops while the record is hovered or focused.",
    "An action is classed as irreversible before it runs, never discovered afterward.",
  ],
  accessibility: [
    {
      topic: "Announcements",
      detail:
        'Undo and Redo are confirmed once, by the toast, with what was reverted: "Reassignment undone. 6 claims are back with Dana Whitfield." Expiry is announced through a polite role="status" region.',
    },
    {
      topic: "Button names",
      detail:
        'The accessible name includes the object: "Undo reassignment of 6 claims", not "Undo" alone, since several records can be on screen.',
    },
    {
      topic: "Timing",
      detail:
        "The seconds remaining are visible text outside any live region, so the count is not read out every second. The window pauses on focus and hover (WCAG 2.2.1).",
    },
    {
      topic: "Focus",
      detail:
        "Undo and Redo share one button, so focus is never dropped when the label changes. After an irreversible action is sent or declined, focus moves to the outcome line (tabindex -1).",
    },
    {
      topic: "Irreversible warning",
      detail:
        "An icon and the words Cannot be undone, tied to the action button with aria-describedby. Color is not the signal.",
    },
  ],
  dos: [
    "Say what Undo will put back, with names and counts.",
    "Keep Undo on the record after the toast has gone.",
    "Label irreversible actions before they run and give the reason.",
    "Offer Redo after Undo.",
  ],
  donts: [
    "Don't make a toast that disappears the only place to undo.",
    "Don't show a disabled Undo with no explanation once the window has closed.",
    "Don't reveal that an action was permanent only after it has run.",
    "Don't let Undo silently revert unrelated work done since.",
  ],
  related: ["approval-prompt", "activity-log", "version-history"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "Carbon: AI label, revert to AI input",
      href: "https://carbondesignsystem.com/components/ai-label/usage/",
    },
  ],
};
