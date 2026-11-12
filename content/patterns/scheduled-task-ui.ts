import type { Pattern } from "@/lib/patterns";

export const scheduledTaskUi: Pattern = {
  id: "scheduled-task-ui",
  name: "Scheduled tasks",
  section: "agents",
  summary:
    "The management view for agents that run on a schedule: each task's cadence in plain language, when it runs next, how the last run went, and controls to pause it or run it now.",
  anatomy: [
    {
      part: "Task list",
      description:
        "A table with one row per task: name, cadence, next run, last run, on/off, Run now.",
    },
    {
      part: "Cadence",
      description:
        'The schedule as a sentence: "Every Monday at 08:00". Never a cron expression on its own.',
    },
    {
      part: "Next run",
      description:
        'A date and time in the user\'s time zone, or the reason there is none: "Paused", "No further runs".',
    },
    {
      part: "Last run",
      description:
        "An icon, a word (Succeeded, Failed, Running) and when. Links to that run's job card.",
    },
    {
      part: "On/off switch",
      description:
        "Pauses and resumes the schedule without deleting the task or its history.",
    },
    {
      part: "Run now",
      description: "Starts one extra run. The schedule is not shifted by it.",
    },
    {
      part: "Editor",
      description:
        "The instructions as editable text, and a structured picker for how often it repeats. The picker's result is echoed back as the cadence sentence and the next run.",
    },
    {
      part: "Failure notice",
      description:
        "What failed, when, whether anything was sent, and what happens to the schedule.",
    },
  ],
  states: [
    {
      name: "Active",
      description:
        "Switched on. Next run shows a date and time. Last run shows the most recent result.",
    },
    {
      name: "Paused",
      description:
        'Switched off. Next run reads "Paused". The cadence and history are kept and the task can still be run by hand.',
    },
    {
      name: "Last run failed",
      description:
        "Still on and still scheduled. Last run reads Failed, and a notice gives the reason and says the schedule is unchanged.",
    },
    {
      name: "One-off complete",
      description:
        'A task set to run once has run. Next run reads "No further runs" and the switch and cadence picker are disabled.',
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through each row's switch and Run now, then the editor fields.",
    },
    {
      keys: "Space",
      action: "Toggles the focused switch, pausing or resuming that task.",
    },
    {
      keys: "Enter",
      action: "On Run now, starts a run. Focus stays on the button.",
    },
    {
      keys: "Enter / Space (in Repeats)",
      action:
        "Selects the focused cadence. The sentence and next run under it update.",
    },
    {
      keys: "Arrow keys (in Repeats)",
      action: "Move between cadence options.",
    },
  ],
  behaviors: [
    "Pausing takes effect at once and changes nothing else. Resuming schedules the next occurrence; it does not run the ones that were missed.",
    "Run now is extra to the schedule. The next scheduled run stays where it was.",
    "A failed run does not pause the task. Repeated failures do, and the row then says the task was paused and why.",
    "Every time is shown in the user's time zone, and the zone is named wherever the task is created or edited.",
    "Changing the cadence shows the new next run before anything is saved.",
    "Deleting a task asks first and says that the run history goes with it.",
  ],
  accessibility: [
    {
      topic: "Table",
      detail:
        "A real table with a caption, column headers, and the task name as each row's header, so every cell is read with its task and column.",
    },
    {
      topic: "Control names",
      detail:
        'Each switch and Run now button is named with its task: "Run Riverside backlog digest on schedule", "Run Riverside backlog digest now".',
    },
    {
      topic: "Status",
      detail:
        "Last run is an icon and a word. Paused is the word Paused in the Next run column as well as the switch position.",
    },
    {
      topic: "Announcements",
      detail:
        'Pausing, resuming, starting a run, a run finishing and a cadence change are each announced once through a polite role="status" region. The failure notice is role="alert".',
    },
    {
      topic: "Focus",
      detail:
        "Run now stays focusable while its run is in progress (aria-disabled, not removed from the tab order), so focus is not lost.",
    },
    {
      topic: "Cadence picker",
      detail:
        "A labeled group of toggle buttons described by the cadence sentence, so the plain-language result is read with the control.",
    },
  ],
  dos: [
    "State the cadence as a sentence and show the next run as a date.",
    "Keep the last result on the row.",
    "Let a task be paused without being deleted.",
    "Say what a failure did to the schedule.",
  ],
  donts: [
    "Don't show a cron expression as the only description of a schedule.",
    "Don't show a time without making the time zone knowable.",
    "Don't let a schedule keep failing silently; say so on the row.",
    "Don't use this for a single task the user is waiting on. That is a background job.",
  ],
  related: ["background-job-card", "activity-log", "multi-agent-view"],
  sources: [
    {
      label: "ChatGPT release notes: Tasks",
      href: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    },
  ],
};
