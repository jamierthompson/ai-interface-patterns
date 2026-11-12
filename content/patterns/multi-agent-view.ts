import type { Pattern } from "@/lib/patterns";

export const multiAgentView: Pattern = {
  id: "multi-agent-view",
  name: "Multi-agent view",
  section: "agents",
  summary:
    "Several agent runs side by side as a list or a set of tabs: one status per run, one summary for the group, and a table to compare results and pick one.",
  anatomy: [
    {
      part: "Group title",
      description:
        "The task the runs share, or the name of the batch when they differ.",
    },
    {
      part: "Group summary",
      description:
        'Counts by status in one line: "3 agents: 1 needs input, 1 running, 1 done".',
    },
    {
      part: "Run tabs",
      description:
        "One tab per run with a short name and a status glyph. A list of job cards does the same job when there are more than a handful.",
    },
    {
      part: "Run panel",
      description:
        "The selected run: its approach, a status sentence, progress, any question it is waiting on, and Stop or Restart.",
    },
    {
      part: "Group actions",
      description: "Stop all, and Compare results once two runs have finished.",
    },
    {
      part: "Comparison table",
      description:
        "One row per run, the same columns for each, and a button to choose that result.",
    },
    {
      part: "Selection line",
      description: "Which result was chosen and what happened to the others.",
    },
  ],
  states: [
    {
      name: "Running",
      description:
        "At least one run is in progress and none is blocked. Each tab shows its own glyph; the summary gives the counts.",
    },
    {
      name: "Needs input",
      description:
        "One run is paused on a question. Its tab is marked, the summary leads with it, and the other runs keep going.",
    },
    {
      name: "Done",
      description:
        "Every run has finished or been stopped. Each panel shows its result. Compare results is enabled.",
    },
    {
      name: "Comparing",
      description:
        "The tabs are replaced by a table of results. Choosing a row marks it Selected; the choice can be changed.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves to Compare results, Stop all, the tab list (one stop), then into the selected run's panel.",
    },
    {
      keys: "Left / Right Arrow",
      action: "Moves focus between run tabs, wrapping at the ends.",
    },
    {
      keys: "Home / End",
      action: "Moves focus to the first or last run tab.",
    },
    {
      keys: "Enter / Space",
      action:
        "Shows the focused tab's run, or activates the focused button. In the table, chooses that row's result.",
    },
  ],
  behaviors: [
    "Runs are independent. Stopping, restarting or answering one never affects another.",
    "A run that needs input does not steal the selected tab. It is marked in place and counted first in the summary.",
    "Stop all asks nothing and stops only runs that are still active. Finished results are kept.",
    "Comparison uses the same fields for every run so rows can be read down a column.",
    "Choosing a result does not delete the others. They stay available until the user discards them.",
    "A graph canvas is an addition for authored workflows, never the only view. The list or tabs remain available.",
  ],
  accessibility: [
    {
      topic: "Tabs",
      detail:
        'A tablist named "Agent runs". Each tab\'s name includes its status in text ("Quote, Needs input"), not only the glyph.',
    },
    {
      topic: "Announcements",
      detail:
        'The group summary is the one polite role="status" region: it changes only when a run changes status, so per-run progress is never read out. A run\'s question is role="alert" in its panel.',
    },
    {
      topic: "Comparison",
      detail:
        "A real table with a caption, column headers, and the run as the row header. Choose buttons are named with their run.",
    },
    {
      topic: "Focus",
      detail:
        "Compare results and Back to runs are one button, as are Stop and Restart, so focus survives the change. Disabled group actions stay focusable and say why they are unavailable. After a question is answered, focus moves to that run's status sentence (tabindex -1).",
    },
    {
      topic: "Status without color",
      detail:
        "Every status is a glyph and a word: in the tab name, at the start of the panel's status sentence, and in the summary.",
    },
  ],
  dos: [
    "Start with a list or tabs of runs. It is enough for most products.",
    "Give the group one summary line.",
    "Compare results in a table with the same columns for each run.",
    "Keep the unchosen results until the user discards them.",
  ],
  donts: [
    "Don't build a graph canvas when a list of runs would do.",
    "Don't jump to another tab because a different run changed status.",
    "Don't announce every run's progress; announce status changes.",
    "Don't pick a winner on the user's behalf without showing why.",
  ],
  related: ["background-job-card", "agent-status", "plan-view"],
  sources: [
    {
      label: "Cursor 2.0 changelog: multi-agents",
      href: "https://cursor.com/changelog/2-0",
    },
    {
      label: "WAI-ARIA APG: Tabs pattern",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/",
    },
  ],
};
