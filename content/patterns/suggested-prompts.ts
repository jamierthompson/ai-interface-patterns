import type { Pattern } from "@/lib/patterns";

export const suggestedPrompts: Pattern = {
  id: "suggested-prompts",
  name: "Suggested prompts",
  section: "conversation",
  summary:
    "A short row of specific prompts, as buttons, at the start of a thread and after an answer. One click sends the prompt or puts it in the composer to finish.",
  anatomy: [
    {
      part: "Group label",
      description:
        'A visible word or two that names the row: "Try asking" on an empty thread, "Follow-ups" after an answer.',
    },
    {
      part: "Suggestion",
      description:
        "A button whose text is the whole prompt, written the way a person would type it and naming real things: an account, a claim number, a time span.",
    },
    {
      part: "Fill marker",
      description:
        "A trailing ellipsis on prompts that have a blank. It says the click will fill the composer, not send.",
    },
    {
      part: "Placeholder row",
      description:
        "Skeleton pills that hold the row's height while follow-ups are generated.",
    },
  ],
  states: [
    {
      name: "Starter",
      description:
        "Empty thread. Two to six prompts that show what the assistant can do with this product's data.",
    },
    {
      name: "Loading",
      description:
        "The answer has arrived and follow-ups are being generated. The row's space is reserved and nothing is clickable.",
    },
    {
      name: "Follow-up",
      description:
        "Two to four next steps that depend on the answer above. Replaces the starter set; the two are never shown together.",
    },
    {
      name: "Hidden",
      description:
        "The composer has a draft, or a turn is in flight. The row is removed, and it returns when the field is cleared.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the suggestions in reading order, then into the composer.",
    },
    {
      keys: "Enter / Space",
      action:
        "Sends the focused suggestion, or puts it in the composer if it has a blank.",
    },
    {
      keys: "Enter (in the composer)",
      action: "Sends a filled-in suggestion like any other draft.",
    },
  ],
  behaviors: [
    "A sent suggestion appears in the thread as the user's own message, word for word.",
    "A prompt with a blank is placed in the composer with the caret at the end. It is never sent half-finished.",
    "On narrow screens the row wraps. If it scrolls sideways instead, every button must still be reachable by Tab and by swipe.",
    "Follow-ups are generated from the answer. If none are relevant, the row is left out.",
    "Starter prompts are chosen from what this user can reach. A prompt that would fail on permissions is not offered.",
  ],
  accessibility: [
    {
      topic: "Role and name",
      detail:
        "Real buttons inside a group that is named by its visible label. The button's text is the prompt; there is no separate aria-label to drift from it.",
    },
    {
      topic: "Focus after a click",
      detail:
        "The clicked button is removed with its row, so focus moves to the composer textarea. It is never left on the page body.",
    },
    {
      topic: "Announcements",
      detail:
        'One polite status message when follow-ups arrive ("3 follow-up suggestions available") and one when a prompt is placed in the composer. The answer itself is announced by the message.',
    },
    {
      topic: "Loading",
      detail:
        'The group is aria-busy and holds the text "Loading suggestions" for screen readers. The skeleton shapes are hidden from them.',
    },
    {
      topic: "Wrapping text",
      detail:
        "Long prompts wrap inside the button. They are not truncated, because the text is the only description of what will be sent.",
    },
  ],
  dos: [
    "Write each suggestion as a complete prompt that names real data.",
    "Use buttons. The whole pill is the target.",
    "Hide the row once the user starts typing.",
    "Mark prompts that need finishing, and put them in the composer.",
  ],
  donts: [
    'Don\'t offer generic prompts such as "Get ideas" or "Tell me more".',
    "Don't render suggestions as plain text or links that look like part of the answer.",
    "Don't add follow-ups whose only purpose is to keep the conversation going.",
    "Don't shift the composer when the row loads; reserve its height.",
  ],
  related: ["composer", "capability-empty-state", "message-actions"],
  sources: [
    {
      label: "NN/g: Designing use-case prompt suggestions",
      href: "https://www.nngroup.com/articles/designing-use-case-prompt-suggestions/",
    },
    {
      label: "AI Elements Suggestion",
      href: "https://elements.ai-sdk.dev/components/suggestion",
    },
  ],
};
