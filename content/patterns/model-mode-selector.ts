import type { Pattern } from "@/lib/patterns";

export const modelModeSelector: Pattern = {
  id: "model-mode-selector",
  name: "Model and mode selector",
  section: "conversation",
  summary:
    "Two choices in the composer: the mode, which sets what the assistant is allowed to do, and the model, which sets which engine answers. Mode is always visible; model sits in a menu.",
  anatomy: [
    {
      part: "Mode control",
      description:
        "A segmented control in the composer toolbar with two to four plain-word options. All options are visible without opening anything.",
    },
    {
      part: "Mode description",
      description:
        "One line under the composer saying what the current mode does and does not do.",
    },
    {
      part: "Model trigger",
      description:
        "A button showing the current model's name. Opens the model menu.",
    },
    {
      part: "Model menu",
      description:
        "A single-choice list. Each row has a name and a short line on what it is best for. Rows that cannot be chosen say why.",
    },
    {
      part: "Transcript marker",
      description:
        'A line in the thread at the point a change was made: "Model changed to Extended".',
    },
  ],
  states: [
    {
      name: "Default",
      description:
        "A new thread with the workspace's default mode and model. Changes apply to the first message and leave no marker.",
    },
    {
      name: "Changed mid-thread",
      description:
        "A change in a thread that has messages. A marker is added to the transcript and the change applies from the next message. Earlier replies are not rewritten.",
    },
    {
      name: "Model unavailable",
      description:
        "The thread's model was retired or removed from the plan. The trigger shows it with a warning, sending is blocked, and an error asks for another choice.",
    },
    {
      name: "Locked",
      description:
        "An administrator has fixed the mode. The control is disabled, still shows the current value, and the description says who set it.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves from the textarea through the mode options, the model trigger and Send.",
    },
    {
      keys: "Enter / Space",
      action:
        "Selects the focused mode, opens the model menu, or chooses the highlighted model.",
    },
    {
      keys: "Arrow Down / Arrow Up",
      action:
        "Opens the menu from the trigger and moves between models. Disabled rows can be reached and read but not chosen.",
    },
    {
      keys: "Esc",
      action:
        "Closes the menu without changing the model and returns focus to the trigger.",
    },
    {
      keys: "Any letter",
      action: "In the open menu, jumps to the next model starting with it.",
    },
  ],
  behaviors: [
    "Choosing a model closes the menu and returns focus to the trigger, which now carries the new name.",
    "A change never takes effect on a turn that is already in flight.",
    "One mode is always selected. Pressing the current mode again does nothing.",
    "The choice is remembered per thread. A new thread starts from the workspace default, not from the last thread's choice.",
    "Raising the mode to one that can change data is the user's act only. The assistant can suggest it but not switch it.",
  ],
  accessibility: [
    {
      topic: "Mode control",
      detail:
        'A group named "Mode" containing toggle buttons with aria-pressed. The group is described by the mode description line, so the consequence is read with the control.',
    },
    {
      topic: "Model trigger",
      detail:
        'The accessible name includes the label and the value, "Model: Extended", and starts with the visible text. It has aria-haspopup and aria-expanded.',
    },
    {
      topic: "Model menu",
      detail:
        "A menu with a labeled group of menuitemradio rows. The current model is aria-checked and has a check mark; it is not marked by color alone.",
    },
    {
      topic: "Announcements",
      detail:
        'A polite status message confirms each change and when it applies: "Model changed to Extended. Applies from the next message." The unavailable-model error uses role="alert".',
    },
    {
      topic: "Disabled options",
      detail:
        "The reason is written in the row or beside the control. A grayed-out option with no explanation is not used.",
    },
  ],
  dos: [
    "Label modes by what the assistant may do, in plain words.",
    "Keep every mode visible; put the longer model list in a menu.",
    "Mark the transcript where a change happened.",
    "Say why an option cannot be chosen.",
  ],
  donts: [
    "Don't show a selector when there is only one real choice.",
    "Don't list models by internal identifier or version string alone.",
    "Don't switch model silently when the chosen one is unavailable.",
    "Don't apply a change to replies that are already in the thread.",
  ],
  related: ["composer", "autonomy-dial", "model-version-badge"],
  sources: [
    {
      label: "AI Elements Model Selector",
      href: "https://elements.ai-sdk.dev/components/model-selector",
    },
    {
      label: "WAI-ARIA APG: Menu Button",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/",
    },
    {
      label: "Claude Code permission modes",
      href: "https://code.claude.com/docs/en/permission-modes",
    },
  ],
};
