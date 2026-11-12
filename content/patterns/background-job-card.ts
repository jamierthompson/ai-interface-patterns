import type { Pattern } from "@/lib/patterns";

export const backgroundJobCard: Pattern = {
  id: "background-job-card",
  name: "Background job card",
  section: "agents",
  summary:
    "A card for a run the user can walk away from: what it is doing, how far it has got, and whether it finished, failed or is waiting on a question.",
  anatomy: [
    {
      part: "Title",
      description:
        'The job in the words the user gave it: "Reconcile Riverside claims against policy records".',
    },
    {
      part: "Status",
      description:
        "One word and one glyph: Queued, Running, Needs input, Done, Failed, Stopped.",
    },
    {
      part: "Meta line",
      description: "Who is running it and when it started.",
    },
    {
      part: "Progress",
      description:
        "A bar with a count in real units (294 of 840 claims) when the total is known. No bar when it is not.",
    },
    {
      part: "Detail line",
      description:
        "One sentence for the current state. When done it is the result: what was checked and what was found.",
    },
    {
      part: "Question",
      description:
        "Shown only when the job is blocked: the question and its answers, on the card itself.",
    },
    {
      part: "Actions",
      description:
        "Open run, plus one control whose label follows the state: Stop, Retry, Resume or Run again.",
    },
  ],
  states: [
    {
      name: "Queued",
      description:
        "Accepted but not started. Says what it is waiting for. Stop cancels it.",
    },
    {
      name: "Running",
      description:
        "The count and bar advance. The card is aria-busy. Stop is available.",
    },
    {
      name: "Needs input",
      description:
        "Paused on a question. Progress holds its place and the answers sit on the card. Answering resumes the run.",
    },
    {
      name: "Done",
      description:
        "The detail line becomes the result summary. Progress is removed.",
    },
    {
      name: "Failed",
      description:
        "Says where it stopped, why, whether anything was changed, and what Retry will do.",
    },
    {
      name: "Stopped",
      description:
        "Stopped by the user. Work already finished is kept and Resume picks up from the same place.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the answers (when a question is open), Open run, then the state control.",
    },
    {
      keys: "Enter / Space",
      action: "Activates the focused button, or expands and collapses the run.",
    },
    {
      keys: "Enter (on an answer)",
      action:
        "Answers the question and resumes the run. Focus moves to the detail line.",
    },
  ],
  behaviors: [
    "The job keeps running when the card is scrolled away, the page is closed or the user signs out. The card is a view of the job, not the job.",
    "Done and needs input are different notifications. Needs input interrupts; done does not.",
    "Stop takes effect at once and says what was kept.",
    "Retry and Resume continue from the last finished item when the job allows it, and say so before they are pressed.",
    "Progress counts finished units of work. It never moves backward and is never estimated from elapsed time.",
  ],
  accessibility: [
    {
      topic: "Structure",
      detail:
        "An article named by its title (an h3), so a list of jobs can be walked by heading or by article.",
    },
    {
      topic: "Status",
      detail:
        'The status is text beside an icon. A change is announced once through a polite role="status" region as "title: state". The moving count is not in the live region.',
    },
    {
      topic: "Needs input and failure",
      detail:
        'The question and the failure reason are role="alert". They are the only assertive announcements the card makes.',
    },
    {
      topic: "Progress",
      detail:
        'A progressbar with a visible label and aria-valuetext in units: "294 of 840 claims checked".',
    },
    {
      topic: "Focus",
      detail:
        "The state control is one button that changes label, so focus stays on it from Stop to Resume. When the answers are removed, focus moves to the detail line (tabindex -1).",
    },
    {
      topic: "Motion",
      detail:
        "The spinner and the bar transition stop under prefers-reduced-motion. The word and the count still change.",
    },
  ],
  dos: [
    "Put anything longer than about a minute in the background and say that leaving is safe.",
    "Summarize the result on the card so opening the run is optional.",
    "Say what Stop keeps and what Retry repeats.",
    "Ask the blocking question on the card, with the answers as buttons.",
  ],
  donts: [
    "Don't show a spinner with no count when the total is known.",
    "Don't send the same notification for done and for needs input.",
    "Don't discard finished work when a job is stopped or fails.",
    "Don't make the user open the run to learn why it failed.",
  ],
  related: ["agent-status", "multi-agent-view", "scheduled-task-ui"],
  sources: [
    {
      label: "NN/g: First impressions of ChatGPT Agent",
      href: "https://www.nngroup.com/articles/impressions-chatgpt-agent/",
    },
    {
      label: "Cursor 3.0 changelog: Agents Window",
      href: "https://cursor.com/changelog/3-0",
    },
  ],
};
