import type { Pattern } from "@/lib/patterns";

export const generationProgress: Pattern = {
  id: "generation-progress",
  name: "Generation progress",
  section: "generation",
  summary:
    "Progress for a long generation, in the most specific form the system can honestly give: a label, then named steps, then a real count, with a way to stop it or send it to the background.",
  anatomy: [
    {
      part: "Title",
      description: "What is being generated.",
    },
    {
      part: "Activity label",
      description:
        "A spinner and a few words, for waits under about five seconds or before anything is known.",
    },
    {
      part: "Step list",
      description:
        "The stages in order, each marked done, in progress or waiting, in words as well as icons.",
    },
    {
      part: "Progress bar",
      description:
        'A determinate bar with the count beside it: "48 of 212 claims". Used only when the total is known.',
    },
    {
      part: "Actions",
      description: "Stop, and Run in background for anything over a minute.",
    },
    {
      part: "Outcome line",
      description:
        "Replaces the progress when it ends: the result, or how far it got and what was kept.",
    },
  ],
  states: [
    {
      name: "Indeterminate",
      description:
        "Work has started and nothing can be measured yet. A spinner and a label that names the activity.",
    },
    {
      name: "Steps",
      description:
        "The stages are known but their length is not. The list shows which step is running.",
    },
    {
      name: "Determinate",
      description:
        "There is a real count. A progress bar with the number done and the total.",
    },
    {
      name: "Backgrounded",
      description:
        "The work continues while the person does something else. A compact row keeps the count and a way back.",
    },
    {
      name: "Done",
      description:
        "The outcome in one line. The bar reaches the end only when the result is ready to open.",
    },
    {
      name: "Interrupted",
      description:
        "Stopped by the person or failed. Says where it stopped and what is kept, and offers Resume.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Moves to Stop, then Run in background.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates the focused action: Stop, Run in background, Show progress, Resume or Run again.",
    },
  ],
  behaviors: [
    "The form follows what is known, not how long it has been: no total, no bar.",
    "Numbers come from the work. A bar never advances on a timer to look busy, and never sits at 99%.",
    "Stop takes effect at once and keeps what was finished. Resume continues from there.",
    "Sending the work to the background does not restart it. The count carries on.",
    "The primary action stays in one place and changes its label (Stop, Resume, Run again), so it is not removed from under the pointer or focus when the work ends.",
  ],
  accessibility: [
    {
      topic: "Progress bar",
      detail:
        'role="progressbar" with a label, aria-valuenow, and aria-valuetext in the units shown on screen: "48 of 212 claims".',
    },
    {
      topic: "Step changes",
      detail:
        'A polite role="status" region announces each step once, when it starts. The step list itself is not live.',
    },
    {
      topic: "Counts",
      detail:
        "The running count is not in a live region. Only the start and the end are announced, so a screen reader is not interrupted every second.",
    },
    {
      topic: "Step state",
      detail:
        'Each step has its state in text ("done", "in progress", "waiting") next to the icon. The running step has aria-current="step".',
    },
    {
      topic: "Failure",
      detail:
        'A failure is role="alert". A stop the person asked for is a polite status, because they already know.',
    },
    {
      topic: "Motion",
      detail:
        "The spinner stops under prefers-reduced-motion. The words and the count carry the meaning without it.",
    },
  ],
  dos: [
    "Name the activity, even when nothing can be measured.",
    "Show real counts when a total exists.",
    "Offer Stop for the whole run.",
    "Say what was kept when a run is interrupted.",
  ],
  donts: [
    "Don't invent a percentage.",
    "Don't show 100% before the result can be opened.",
    "Don't announce every increment to screen readers.",
    "Don't block the rest of the product for a run that takes minutes.",
  ],
  related: ["thinking-indicator", "background-job-card", "stream-skeleton"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "NN/g: Progress indicators",
      href: "https://www.nngroup.com/articles/progress-indicators/",
    },
  ],
};
