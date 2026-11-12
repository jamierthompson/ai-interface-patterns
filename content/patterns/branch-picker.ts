import type { Pattern } from "@/lib/patterns";

export const branchPicker: Pattern = {
  id: "branch-picker",
  name: "Branch picker",
  section: "conversation",
  summary:
    "Regenerating a reply or editing a sent message adds a sibling version and keeps the earlier ones. A small pager on the message steps between them.",
  anatomy: [
    {
      part: "Previous and Next",
      description:
        "Two icon buttons. Each is unavailable at its end of the range; the pager does not wrap.",
    },
    {
      part: "Position",
      description:
        'The current version and the total, shown as "2 / 3" and read as "Version 2 of 3".',
    },
    {
      part: "Regenerate",
      description:
        "On the assistant's reply. Adds a new sibling reply to the same message.",
    },
    {
      part: "Edit",
      description:
        "On the user's message. Opens the message as a form with Save and Cancel.",
    },
    {
      part: "Edit form",
      description:
        "A textarea holding the sent text, a line saying the original is kept, and the two actions.",
    },
  ],
  states: [
    {
      name: "Single version",
      description:
        "One version exists. The pager is not rendered; a pager that reads 1 / 1 is noise.",
    },
    {
      name: "Multiple versions",
      description:
        "The pager appears beside the message's actions. Changing version redraws that message and everything after it.",
    },
    {
      name: "Regenerating",
      description:
        "A new sibling is being written. The pager already counts it, both arrows are unavailable, and the earlier versions are untouched.",
    },
    {
      name: "Editing",
      description:
        "The user's message is a form. Saving adds a sibling of the message and starts a reply to it. Canceling changes nothing.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through Previous, Next and the message's other actions. The position text is not a stop.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates the focused arrow, Regenerate or Edit. Focus stays on the arrow so it can be pressed again.",
    },
    {
      keys: "Enter (in the edit field)",
      action: "Saves the edit and resends. Shift + Enter inserts a newline.",
    },
    {
      keys: "Esc (in the edit field)",
      action: "Cancels the edit and returns focus to the Edit button.",
    },
  ],
  behaviors: [
    "Nothing is overwritten. Regenerating and editing only ever add versions.",
    "A new version becomes the one on screen as soon as it starts.",
    "Each message remembers which of its versions was last shown, so paging a parent and coming back restores the same child.",
    "The composer always continues from the versions on screen.",
    "Saving an edit with no change does nothing. Save is marked unavailable but stays focusable.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        'The pager is a group named for what it pages: "Reply versions" or "Message versions". The arrows are named "Previous version" and "Next version".',
    },
    {
      topic: "Position",
      detail:
        'The visible "2 / 3" is hidden from screen readers and replaced by "Version 2 of 3", because a slash is read inconsistently.',
    },
    {
      topic: "Announcements",
      detail:
        'A polite status region announces the new position after each press, "Writing a new version" when one starts, and "Version 4 of 4 ready" when it ends.',
    },
    {
      topic: "Ends of the range",
      detail:
        "The arrow at an end is aria-disabled, not disabled, so focus is not thrown to the page when the last version is reached.",
    },
    {
      topic: "Edit form",
      detail:
        'A form named "Edit message". Focus moves into the textarea when it opens and back to the Edit button when it closes, whichever way it closes.',
    },
  ],
  dos: [
    "Keep every earlier version reachable.",
    "Put the pager on the message it changes, next to that message's actions.",
    "Say in the edit form that the original is kept.",
    "Announce the position in words after each change.",
  ],
  donts: [
    "Don't replace the previous reply when regenerating.",
    "Don't show the pager when there is only one version.",
    "Don't wrap from the last version to the first; the ends should be felt.",
    "Don't use branching in transcripts that must stay a fixed record, such as support or compliance logs.",
  ],
  related: ["message", "message-actions", "version-history"],
  sources: [
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "AI Elements Message",
      href: "https://elements.ai-sdk.dev/components/message",
    },
  ],
};
