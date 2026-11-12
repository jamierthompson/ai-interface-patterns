import type { Pattern } from "@/lib/patterns";

export const terminalPanel: Pattern = {
  id: "terminal-panel",
  name: "Terminal panel",
  section: "agents",
  summary:
    "The output of a command an agent ran: the command, the text it printed, and how it ended, with the same follow-then-release scrolling as a chat thread.",
  anatomy: [
    {
      part: "Command",
      description:
        "The exact command line that ran, in the header. Not a description of it.",
    },
    {
      part: "Output",
      description:
        "Monospace text in a fixed-height scrolling region. Real text that can be selected, searched and copied.",
    },
    {
      part: "Exit status",
      description:
        'A line under the output: "Running", "Exited with code 0 after 2.3 s", "Exited with code 1", "Stopped by you".',
    },
    {
      part: "Run control",
      description: "Stop while running, Run again once it has ended.",
    },
    {
      part: "Copy",
      description: "Copies the output as plain text, without color codes.",
    },
    {
      part: "Jump to latest",
      description:
        "Appears when the reader has scrolled up. Returns to the newest line and resumes following.",
    },
    {
      part: "File links",
      description:
        "Paths in a stack trace open the file at that line and column.",
    },
    {
      part: "Truncation notice",
      description:
        "How many lines are shown out of how many, with a control to show the rest.",
    },
  ],
  states: [
    {
      name: "Running",
      description:
        "Lines arrive and the view follows the newest one. Stop is available. The panel is aria-busy.",
    },
    {
      name: "Exit 0",
      description:
        "Finished without error. The status line gives the code and the duration.",
    },
    {
      name: "Exit 1",
      description:
        "Finished with a non-zero code. The status line says so in words, failing lines are marked with a symbol and the word FAIL, and trace paths are links.",
    },
    {
      name: "Stopped",
      description:
        "Interrupted by the user. The output so far is kept, ends with ^C, and no exit code is claimed.",
    },
    {
      name: "Truncated",
      description:
        "Long output shows its tail. A notice gives the line counts and offers the full output.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves to Stop or Run again, Copy, the output region, any file links inside it, then Jump to latest.",
    },
    {
      keys: "Arrow keys / Page Up / Page Down",
      action:
        "Scroll the output when it has focus. Scrolling up releases the follow.",
    },
    {
      keys: "End",
      action: "Scrolls to the last line, which resumes following.",
    },
    {
      keys: "Enter",
      action: "On a file link, opens the file at that line.",
    },
    {
      keys: "Enter / Space",
      action: "Activates Stop, Run again, Copy or Jump to latest.",
    },
  ],
  behaviors: [
    "The view follows new output only while it is scrolled to the bottom. Any scroll up releases it, and new lines then leave the view where it is.",
    "Stop sends an interrupt and the panel reports what happened. It does not show an exit code the process never returned.",
    "Color from ANSI codes is kept as decoration. Pass, fail and warning are always also a word or a symbol in the text.",
    "Output past a line limit is cut from the top, since the end of a log is where the result is.",
    "The panel keeps a fixed height while running so the page below does not move with every line.",
  ],
  accessibility: [
    {
      topic: "Output region",
      detail:
        'role="log" named "Output of" plus the command, and focusable (tabindex 0) so it can be scrolled from the keyboard.',
    },
    {
      topic: "Announcements",
      detail:
        'Live announcements on the log are off: a command prints faster than speech. The exit status line is role="status" and is announced once when the command ends.',
    },
    {
      topic: "Status without color",
      detail:
        "The exit line is an icon and a sentence. Failing lines carry ✗ and FAIL in the text as well as the error color.",
    },
    {
      topic: "Focus",
      detail:
        "Stop and Run again are one button that changes label, so focus survives the command ending. After Jump to latest or Show all lines, focus moves to the output region.",
    },
    {
      topic: "File links",
      detail:
        "Real buttons or links whose name is the path with line and column. Opening one is confirmed through a status region.",
    },
  ],
  dos: [
    "Show the command exactly as it ran.",
    "State the exit code and the duration in words.",
    "Keep the output as selectable text.",
    "Release auto-scroll the moment the reader scrolls up.",
  ],
  donts: [
    "Don't pull the view back to the bottom while someone is reading earlier output.",
    "Don't signal failure with red text alone.",
    "Don't drop the start of a long log without saying how much is hidden.",
    "Don't put raw terminal output in front of non-technical users; summarize the result instead.",
  ],
  related: ["tool-call-card", "diff-review", "activity-log"],
  sources: [
    {
      label: "Vercel changelog: AI Elements code components",
      href: "https://vercel.com/changelog/ai-code-elements",
    },
    {
      label: "MDN: ARIA log role",
      href: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role",
    },
  ],
};
