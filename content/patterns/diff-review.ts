import type { Pattern } from "@/lib/patterns";

export const diffReview: Pattern = {
  id: "diff-review",
  name: "Diff review",
  section: "generation",
  summary:
    "AI edits shown as a diff before they land, accepted or rejected one change at a time or all at once, with every decision reversible until the review is closed.",
  anatomy: [
    {
      part: "File header",
      description:
        "The file name and how many lines were added and removed, in words or numbers.",
    },
    {
      part: "Summary line",
      description:
        'How many changes are left to review: "1 of 2 changes to review".',
    },
    {
      part: "Change",
      description:
        "One hunk: a title that says what it does, where it is in the file, and the removed and added lines with a few lines of context.",
    },
    {
      part: "Change actions",
      description:
        "Accept and Reject on each change. Once decided they are replaced by the decision and Undo.",
    },
    {
      part: "Bulk actions",
      description:
        "Accept all and Reject all. They act only on changes that are still undecided.",
    },
    {
      part: "Auto-accept setting",
      description:
        "If edits are ever applied without review, the rule that allows it is shown next to the diff and can be turned off there.",
    },
  ],
  states: [
    {
      name: "Proposed",
      description:
        "Changes are listed and undecided. The file on disk is untouched.",
    },
    {
      name: "Accepted",
      description:
        "Every change is applied. Each one shows Accepted and an Undo button.",
    },
    {
      name: "Rejected",
      description:
        "Every change is discarded and the file is unchanged. The diff stays readable so the decision can be undone.",
    },
    {
      name: "Conflict",
      description:
        "The file changed after the edit was proposed, so a change no longer applies. Accept is removed for that change; it can be proposed again or rejected.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through Accept all, Reject all, then each change's code block, Accept and Reject.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused Accept, Reject or Undo.",
    },
    {
      keys: "J / K",
      action:
        "Moves focus to the next or previous change. Works only while focus is inside the review.",
    },
    {
      keys: "Arrow keys (in a code block)",
      action: "Scrolls a diff that is wider than its container.",
    },
  ],
  behaviors: [
    "Nothing is written until a change is accepted. Rejecting never needs a confirmation because it changes nothing.",
    "Accept all and Reject all skip changes that are already decided or in conflict.",
    "A decision can be undone for as long as the review is open.",
    "Changes are numbered in file order and keep their numbers after a decision, so 'change 2' always means the same hunk.",
    "A conflict is detected by comparing the file with the version the edit was written against, at the moment of accepting.",
  ],
  accessibility: [
    {
      topic: "Structure",
      detail:
        'Each change is a section named by its heading: "Change 2 of 2: Send storm claims to senior adjusters". The headings list is the table of contents for the review.',
    },
    {
      topic: "Added and removed lines",
      detail:
        "Marked with + and − glyphs as well as a background, and the change states its counts in words. Color is never the only signal.",
    },
    {
      topic: "Button names",
      detail:
        'Accept and Reject include the change number in their accessible name ("Accept change 2"), so they are distinct in a list of buttons.',
    },
    {
      topic: "Focus after a decision",
      detail:
        "Accept and Reject are replaced by Undo, and focus moves to Undo. After Accept all or Reject all focus moves to the summary line.",
    },
    {
      topic: "Announcements",
      detail:
        'The summary line is role="status" and is announced politely after each decision. A conflict is role="alert".',
    },
    {
      topic: "Shortcuts",
      detail:
        "Single-letter shortcuts fire only while focus is inside the review, which keeps them clear of speech input and typing elsewhere on the page.",
    },
  ],
  dos: [
    "Give each change a title that says what it does, not only where it is.",
    "Let people decide one change at a time as well as all at once.",
    "Keep Undo available after a decision.",
    "Say plainly when the file is updated and when it is unchanged.",
  ],
  donts: [
    "Don't apply edits first and show the diff afterward as a receipt.",
    "Don't mark added and removed lines with red and green alone.",
    "Don't auto-accept on a timer without showing the setting that allows it.",
    "Don't offer Accept on a change that no longer applies to the file.",
  ],
  related: ["version-history", "approval-prompt", "artifact-panel"],
  sources: [
    {
      label: "VS Code: Review AI-generated code edits",
      href: "https://code.visualstudio.com/docs/agents/run/review-code-edits",
    },
    {
      label: "Cursor changelog 2.5",
      href: "https://cursor.com/changelog/2-5",
    },
    {
      label: "WCAG 2.2: Character Key Shortcuts",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html",
    },
  ],
};
