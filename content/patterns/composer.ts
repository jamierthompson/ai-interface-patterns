import type { Pattern } from "@/lib/patterns";

export const composer: Pattern = {
  id: "composer",
  name: "Composer",
  section: "conversation",
  summary:
    "The prompt input: a growing textarea, slots for attachments and tools, and one primary button that is Send or Stop depending on whether a turn is in flight.",
  anatomy: [
    {
      part: "Form",
      description:
        "A real form element with an accessible name, so it is a landmark and Enter submits natively.",
    },
    {
      part: "Textarea",
      description:
        "The draft. One line that grows to a maximum number of rows and then scrolls.",
    },
    {
      part: "Toolbar",
      description:
        "Optional slot for attach, mode and model controls. Each is a labeled control in its own right.",
    },
    {
      part: "Primary control",
      description:
        "One button. Send while idle, Stop while a turn is pending. Same element, same size, same position.",
    },
    {
      part: "Disclaimer",
      description: "Optional single line under the form.",
    },
  ],
  states: [
    {
      name: "Empty",
      description:
        "Placeholder visible. Send is soft-disabled with aria-disabled, so it stays focusable and nothing jumps when the user starts typing.",
    },
    {
      name: "Filled",
      description: "Send is enabled and Enter submits.",
    },
    {
      name: "Pending",
      description:
        "A turn is submitted or streaming. The button is Stop. The textarea stays editable so the next message can be drafted, but Enter does not send it.",
    },
    {
      name: "Error",
      description:
        "Send returns and the draft is untouched. The error and its Retry belong to the message, not the composer.",
    },
    {
      name: "Disabled",
      description:
        "There is no thread to send to. Not used to signal an empty draft or a busy model.",
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      action: "Sends the draft when it is not empty and no turn is pending.",
    },
    { keys: "Shift + Enter", action: "Inserts a newline." },
    { keys: "Esc", action: "Stops the current turn while one is pending." },
    {
      keys: "Tab",
      action:
        "Moves from the textarea through the toolbar to the primary control.",
    },
  ],
  behaviors: [
    "Send and Stop are derived from the thread status. The composer keeps no loading flag of its own.",
    "Only an accepted submit clears the draft. A stop, an error or a status change never does.",
    "Text typed during a turn is kept as the next draft.",
    "During IME composition, Enter confirms the composition and does not send.",
  ],
  accessibility: [
    {
      topic: "Name",
      detail:
        'The form and textarea are named with aria-label ("Message"). The placeholder is a hint, never the name.',
    },
    {
      topic: "Primary control",
      detail:
        'The button\'s accessible name changes between "Send message" and "Stop generating". The icon is decorative.',
    },
    {
      topic: "Focus",
      detail:
        "Because Send and Stop are one element whose attributes change, focus is never dropped during the swap. Focus stays in the textarea after sending.",
    },
    {
      topic: "Announcements",
      detail:
        'None from the composer. "Thinking" and "Response complete" are announced by the message.',
    },
  ],
  dos: [
    "Swap Send for Stop the moment a turn starts, in the same slot.",
    "Keep the textarea editable while the model is working.",
    "Leave the draft in place when a request fails.",
    'Name the button with a verb and an object: "Send message".',
  ],
  donts: [
    "Don't show a spinner on a disabled Send button. That removes the only way to stop.",
    "Don't render Send and Stop as two elements that mount and unmount; keyboard focus falls to the body.",
    "Don't let Enter queue a second turn while one is pending.",
    "Don't use the placeholder as the only label.",
  ],
  related: ["message", "thinking-indicator", "tool-call-card"],
  sources: [
    {
      label: "shadcn/ui Prompt Input",
      href: "https://ui.shadcn.com/docs/ai-elements/base/prompt-input",
    },
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
  ],
};
