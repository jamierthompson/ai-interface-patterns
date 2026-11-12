import type { Pattern } from "@/lib/patterns";

export const conversationHistory: Pattern = {
  id: "conversation-history",
  name: "Conversation history",
  section: "conversation",
  summary:
    "The list of past threads: grouped by date, searchable by title, with one current item and a menu on each row to rename, pin or delete it.",
  anatomy: [
    {
      part: "New conversation",
      description:
        "A button at the top of the panel. Always visible, in the same place.",
    },
    {
      part: "Search",
      description:
        "A labeled search field that filters the list as the user types, with a Clear button once it has text.",
    },
    {
      part: "Result count",
      description:
        'A line under the field while a search is active: "2 conversations match".',
    },
    {
      part: "Date groups",
      description:
        "Headings that divide the list: Pinned first, then Today, Yesterday, Previous 7 days and older.",
    },
    {
      part: "Thread row",
      description:
        "A button with the thread's title on one line. The current thread is marked.",
    },
    {
      part: "Row menu",
      description:
        "A More button on every row that opens Rename, Pin and Delete.",
    },
  ],
  states: [
    {
      name: "Populated",
      description:
        "Threads in date groups, newest first. Exactly one row is current.",
    },
    {
      name: "Searching",
      description:
        "The list is filtered to matching titles and the count is shown. Groups with no match are removed, headings included.",
    },
    {
      name: "No results",
      description:
        "Nothing matches. The panel says so with the query quoted and offers Clear search.",
    },
    {
      name: "Renaming",
      description:
        "One row's title is a text field holding the current name, with Save and Cancel. The rest of the list still works.",
    },
    {
      name: "Empty",
      description:
        "No threads exist. A sentence says what will appear here. Search is hidden and New conversation remains.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through New, the search field, then each row's title button followed by its menu button.",
    },
    {
      keys: "Enter / Space",
      action: "Opens the focused thread, or opens the focused row's menu.",
    },
    {
      keys: "Arrow Down / Arrow Up",
      action: "Moves between items in an open row menu.",
    },
    {
      keys: "Esc",
      action:
        "Closes the open menu or dialog. In the search field, clears the query. In a rename field, cancels the rename.",
    },
    {
      keys: "Enter (in a rename field)",
      action: "Saves the new name.",
    },
  ],
  behaviors: [
    "Groups are computed from each thread's last activity, in the user's time zone.",
    "Search filters as the user types. No submit step.",
    "Delete asks for confirmation in an alert dialog that names the thread. Rename and Pin take effect at once.",
    "An empty or unchanged name on save keeps the old title.",
    "A new thread is added to the top of Today and becomes current.",
    "Long titles are cut to one line with an ellipsis. The full title is still the button's accessible name.",
  ],
  accessibility: [
    {
      topic: "Landmark",
      detail:
        'A nav element named "Conversations", so it is listed with the page\'s landmarks and can be jumped to.',
    },
    {
      topic: "Structure",
      detail:
        "Each date group is a section with a heading and a list. Screen reader users can move by heading and hear how many threads a group holds.",
    },
    {
      topic: "Current item",
      detail:
        "The current thread's button has aria-current. Visually it has a filled background and heavier text, not color alone.",
    },
    {
      topic: "Row menu",
      detail:
        'The More button is always rendered, not shown on hover, and is named for its row: "Options for Riverside open claims".',
    },
    {
      topic: "Announcements",
      detail:
        "The result count is a polite status region and is read as the query changes. Renames, pins and deletes are confirmed through a second, visually hidden status region.",
    },
    {
      topic: "Focus",
      detail:
        "Rename moves focus into the field and selects the name; saving or canceling returns it to the row. After a delete, focus moves to the next row, or to New if none is left. Canceling a delete returns to the row's menu button.",
    },
  ],
  dos: [
    "Mark the current thread in a way that survives grayscale.",
    "Keep the row menu reachable by keyboard and touch.",
    "Confirm before deleting, and name the thread in the confirmation.",
    "Put focus somewhere sensible after a row is removed.",
  ],
  donts: [
    "Don't reveal row actions on hover only.",
    "Don't nest the menu button inside the row's button.",
    "Don't leave an empty list blank; say what belongs there.",
    "Don't use a full history panel for a single-purpose embedded assistant. A short recent list in a menu is enough.",
  ],
  related: ["message-list", "memory-indicator", "composer"],
  sources: [
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "WAI-ARIA APG: Menu Button",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
    },
    {
      label: "WAI-ARIA APG: Alert Dialog",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/",
    },
  ],
};
