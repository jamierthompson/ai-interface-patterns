import type { Pattern } from "@/lib/patterns";

export const quotaNotice: Pattern = {
  id: "quota-notice",
  name: "Quota notice",
  section: "conversation",
  summary:
    "A plain statement of a usage limit: what is limited, how much is left, when it resets, and what still works in the meantime.",
  anatomy: [
    {
      part: "Notice",
      description:
        "Sits directly above the composer, where the limit takes effect. Not a toast and not a modal.",
    },
    {
      part: "What is limited",
      description:
        'The metered thing by name and number: "3 of 40 Deep analysis replies left today".',
    },
    {
      part: "Reset time",
      description:
        'A clock time in the person\'s time zone: "resets at 09:00 tomorrow".',
    },
    {
      part: "Alternative",
      description:
        "One action that keeps the person working: a smaller model that is not metered, or an upgrade.",
    },
    {
      part: "Usage meter",
      description:
        "A labeled bar with the count in text. It stays visible after the notice is dismissed and also lives in settings.",
    },
    {
      part: "Dismiss",
      description:
        "On the approaching and reset notices only. The reached notice stays until the limit lifts or the model is switched.",
    },
  ],
  states: [
    {
      name: "Approaching",
      description:
        "A dismissible notice appears once a fixed threshold is passed. Sending still works and each send updates the count.",
    },
    {
      name: "Reached",
      description:
        "The notice gives the reset time and one alternative. Send is soft-disabled, typing still works, and the draft is kept.",
    },
    {
      name: "Smaller model",
      description:
        "The person switched to a model that is not metered. One line says which model is in use and when the larger one returns. Sending works again.",
    },
    {
      name: "Reset",
      description:
        "A short dismissible notice says the limit has lifted. The meter is back to zero and nothing else changes.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Reaches the notice's action and its Dismiss button before the composer. The meter is not focusable.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates the focused action. Dismissing or switching model moves focus to the composer.",
    },
    {
      keys: "Enter",
      action:
        "In the composer, sends the draft. While the limit is reached it does nothing and the draft stays.",
    },
  ],
  behaviors: [
    "The approaching notice appears once per threshold, not on every message after it.",
    "The reset time is a fixed clock time. There is no ticking countdown.",
    "The draft in the composer is never cleared by reaching the limit, switching model or dismissing a notice.",
    "A turn that is already streaming when the limit is reached is allowed to finish.",
    "Dismissing a notice hides the notice only. The meter keeps showing current usage.",
  ],
  accessibility: [
    {
      topic: "Announcement",
      detail:
        'The notice area is one role="status" region. Each change of state is read once, politely, without interrupting typing.',
    },
    {
      topic: "Send button",
      detail:
        "Uses aria-disabled instead of disabled so it stays in the tab order, and aria-describedby points at the notice so the reason and reset time are read with it.",
    },
    {
      topic: "Meter",
      detail:
        'The bar has a visible label and aria-valuetext with the real count ("37 of 40 replies used"), not a bare percentage.',
    },
    {
      topic: "Not color alone",
      detail:
        "Every state has a title in words and its own icon. The bar is never the only sign that the limit is close.",
    },
    {
      topic: "Focus",
      detail:
        "A notice never takes focus when it appears. When a notice is removed by its own button, focus moves to the composer.",
    },
  ],
  dos: [
    "Name the thing that is limited and give the numbers.",
    "Give the reset time as a clock time.",
    "Offer one way to keep working that costs nothing, where one exists.",
    "Warn before the limit, at a threshold the person can plan around.",
  ],
  donts: [
    "Don't use a countdown timer or urgent color to sell an upgrade.",
    "Don't clear or block the composer. The person may want to finish the draft and send it later.",
    "Don't wait for a failed send to reveal the limit.",
    "Don't make Upgrade the only action when waiting or a smaller model also works.",
  ],
  related: ["error-refusal-state", "context-meter", "model-mode-selector"],
  sources: [
    {
      label: "WAI-ARIA APG: Meter",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/meter/",
    },
    {
      label: "WCAG 4.1.3 Status Messages",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
    },
  ],
};
