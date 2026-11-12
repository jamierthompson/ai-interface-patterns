import type { Pattern } from "@/lib/patterns";

export const versionHistory: Pattern = {
  id: "version-history",
  name: "Version history",
  section: "generation",
  summary:
    "A list of restore points for AI-edited work. Any version can be previewed before it is restored, restoring adds a version instead of deleting later ones, and the result says what was not undone.",
  anatomy: [
    {
      part: "Version list",
      description:
        "Newest first. Each row has a number, what changed, and when. The current version is labeled in words.",
    },
    {
      part: "Preview",
      description:
        "The content of the selected version, read-only, with a line that says nothing has changed yet.",
    },
    {
      part: "Restore action",
      description: "Named for the version it restores.",
    },
    {
      part: "Scope note",
      description:
        "What a restore covers and what it leaves alone: messages already sent, records changed by other people, external systems.",
    },
    {
      part: "Result line",
      description:
        "After a restore: what was restored, as which new version, what was not undone, and Undo.",
    },
  ],
  states: [
    {
      name: "Current",
      description:
        "The latest version is selected. There is nothing to restore.",
    },
    {
      name: "Previewing",
      description:
        "An earlier version is on screen. Nothing has changed. Restore and Back to current are offered.",
    },
    {
      name: "Restored",
      description:
        "The earlier content is now the newest version. The versions in between are still in the list.",
    },
    {
      name: "Unrestorable",
      description:
        "The version can be read but not restored, and the reason is stated: too old, or the underlying record changed outside the conversation. Its text can still be copied.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the versions in the list, then the preview's actions.",
    },
    {
      keys: "Enter / Space",
      action:
        "Previews the focused version, or activates Restore, Undo or Copy.",
    },
    {
      keys: "Esc",
      action:
        "Leaves a preview, selects the current version and moves focus to the preview heading. Works while focus is inside the history.",
    },
  ],
  behaviors: [
    "Selecting a version only previews it. Restoring is a separate, named action.",
    "A restore is added on top as a new version. Later versions are never deleted, which is why it needs no confirmation dialog and can be undone.",
    "The scope note is shown before the restore, not only afterward.",
    "If a version cannot be restored, the reason is shown in place of the button.",
    "Versions are made automatically at each AI edit. People do not have to remember to save.",
  ],
  accessibility: [
    {
      topic: "List",
      detail:
        'An ordered list of buttons. The button for the version on screen has aria-current="true" and a visible "Viewing" label.',
    },
    {
      topic: "Button names",
      detail:
        'Each row\'s visible text is its name and carries the number, the change and the time: "Version 2, Corrected the payment amount, 2:02 pm".',
    },
    {
      topic: "Preview",
      detail:
        "A region with a heading that names the version. Selecting a version leaves focus on its row, and a polite status announces which version is showing.",
    },
    {
      topic: "Restore result",
      detail:
        'The result line is role="status" and receives focus (tabindex -1), because the Restore button it replaces has been removed. It includes what was not undone.',
    },
    {
      topic: "Unrestorable",
      detail:
        "The reason is text next to the content. A disabled button with a tooltip is not used.",
    },
  ],
  dos: [
    "Let people look at a version before restoring it.",
    "Say what a restore does not undo, before and after.",
    "Keep later versions after a restore.",
    "Label the current version in words.",
  ],
  donts: [
    "Don't restore on a single click in the list.",
    "Don't delete the versions that came after the restored one.",
    "Don't imply that a restore recalls an email or reverses a payment.",
    "Don't hide a version because it can't be restored; show it and say why.",
  ],
  related: ["diff-review", "artifact-panel", "undo-rollback"],
  sources: [
    {
      label: "Claude Code: Checkpointing",
      href: "https://code.claude.com/docs/en/checkpointing",
    },
    {
      label: "AI Elements: Checkpoint",
      href: "https://elements.ai-sdk.dev/components/checkpoint",
    },
    {
      label: "VS Code: Review AI-generated code edits",
      href: "https://code.visualstudio.com/docs/agents/run/review-code-edits",
    },
  ],
};
