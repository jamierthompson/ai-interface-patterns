import type { Pattern } from "@/lib/patterns";

export const hitlGate: Pattern = {
  id: "hitl-gate",
  name: "Clarifying question",
  section: "agents",
  summary:
    "The agent pauses mid-run to ask a structured question it cannot answer by itself. The answer goes back into the run and stays in the thread as a record.",
  anatomy: [
    {
      part: "Paused line",
      description:
        "Says the run is waiting and on what. It is the only assertive announcement.",
    },
    {
      part: "Question",
      description:
        "One question as a heading, phrased so the options complete it.",
    },
    {
      part: "Reason",
      description:
        "Why it is asking: the fact that made the choice ambiguous, with the numbers.",
    },
    {
      part: "Choices",
      description:
        "Radio buttons for one answer or checkboxes for several. Each has a label and a line of consequence. The option used on Skip is marked Default.",
    },
    {
      part: "Note",
      description: "An optional free-text field for anything the options miss.",
    },
    {
      part: "Actions",
      description:
        "Send answer and Skip. The Skip button names the default it will use.",
    },
    {
      part: "Answer line",
      description:
        "Replaces the form once answered: the question, the answer in words, and Change answer.",
    },
  ],
  states: [
    {
      name: "Asking",
      description:
        "The form is open inline in the thread. The step that needs the answer is paused; unrelated steps continue.",
    },
    {
      name: "Answered",
      description:
        "Collapses to the answer line, written as the user's own message, with Change answer.",
    },
    {
      name: "Skipped",
      description:
        "The agent's stated default was used. The line says which default and offers Answer instead.",
    },
    {
      name: "Expired",
      description:
        "The run ended before an answer came. The line says what was not done and offers Ask again. No default is applied.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the radio group (one stop), each checkbox, the note, Send answer, Skip.",
    },
    {
      keys: "↑ ↓",
      action: "Moves between radio options and selects the one focused.",
    },
    {
      keys: "Space",
      action:
        "Selects the focused radio option or toggles the focused checkbox.",
    },
    {
      keys: "Enter (on Send answer)",
      action:
        "Submits. With no option chosen, focus moves to the first option and the error is announced.",
    },
    {
      keys: "Ctrl / ⌘ + Enter (in the note)",
      action: "Submits from the note field.",
    },
  ],
  behaviors: [
    "No option is preselected. A preselected radio turns a question into a default with extra steps.",
    "Skip always means the default that is marked in the list. It never means a different, hidden choice.",
    "Nothing answers the question except the person: no countdown submits or skips it.",
    "Change answer reopens the form with the previous answer filled in.",
    "Only what cannot be looked up is asked. Facts in the claim file are read, not requested.",
  ],
  accessibility: [
    {
      topic: "Form semantics",
      detail:
        "A form named by the question heading. The radio group is labeled by the same heading and described by the reason. The checkboxes sit in a fieldset with a legend.",
    },
    {
      topic: "Announcements",
      detail:
        'The paused line is role="alert" so a waiting run is not missed. The answer line is role="status".',
    },
    {
      topic: "Errors",
      detail:
        'The required-answer error is role="alert", is referenced from the radio group with aria-describedby, and the group is marked aria-invalid. Focus moves to the first option.',
    },
    {
      topic: "Focus",
      detail:
        "Sending or skipping moves focus to the answer line (tabindex -1). Change answer moves focus to the question heading. Focus is not taken when the question first appears unless the whole run is blocked on it.",
    },
    {
      topic: "Targets",
      detail:
        "The whole option row is the label, so the click and touch target is the full row, not the 16px control.",
    },
  ],
  dos: [
    "Say why the question is being asked.",
    "Give each option its consequence in one line.",
    "Mark the default and let Skip use it.",
    "Keep the answer in the thread and let it be changed.",
  ],
  donts: [
    "Don't ask what the agent could look up or safely infer.",
    "Don't stack several questions in one card when one would unblock the run.",
    "Don't apply a default when the run expires. Unanswered is not the same as skipped.",
    "Don't use a modal. The thread and the rest of the page stay reachable.",
  ],
  related: ["approval-prompt", "plan-view", "agent-status"],
  sources: [
    {
      label: "shadcn/ui Questionnaire",
      href: "https://ui.shadcn.com/docs/components/base/questionnaire",
    },
    {
      label: "WAI-ARIA APG: Radio group",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/radio/",
    },
    {
      label: "NN/g: First impressions of ChatGPT Agent",
      href: "https://www.nngroup.com/articles/impressions-chatgpt-agent/",
    },
  ],
};
