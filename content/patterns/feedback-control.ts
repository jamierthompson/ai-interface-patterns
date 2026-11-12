import type { Pattern } from "@/lib/patterns";

export const feedbackControl: Pattern = {
  id: "feedback-control",
  name: "Feedback control",
  section: "trust",
  summary:
    "Thumbs up and down on an AI answer, where thumbs down asks for a specific reason and both say what happens to the feedback.",
  anatomy: [
    {
      part: "Thumbs",
      description:
        "Two toggle buttons under the answer. Only one can be pressed.",
    },
    {
      part: "Reason picker",
      description:
        "A short list of specific reasons: Inaccurate, Wrong sources, Unsafe, Not helpful, Style.",
    },
    {
      part: "Details",
      description: "An optional free-text field.",
    },
    {
      part: "What happens next",
      description:
        "One sentence: who sees the feedback, what is sent with it, and when it is reviewed.",
    },
    {
      part: "Confirmation",
      description: "A toast with Undo, and a line under the answer that stays.",
    },
  ],
  states: [
    { name: "None", description: "Neither thumb is pressed." },
    {
      name: "Positive",
      description: "Thumbs up is pressed. Recorded with one click.",
    },
    {
      name: "Negative, choosing a reason",
      description:
        "Thumbs down is pressed and the reason form is open under the answer. Nothing is sent yet.",
    },
    {
      name: "Submitted",
      description:
        "Thumbs down stays pressed. The form is replaced by a line naming the reason that was sent.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space",
      action:
        "Presses or releases the focused thumb. Releasing it withdraws the feedback.",
    },
    {
      keys: "Arrow keys",
      action: "Move between reasons and select the one that receives focus.",
    },
    {
      keys: "Esc",
      action:
        "Closes the reason form without sending and returns focus to thumbs down.",
    },
    {
      keys: "Tab",
      action:
        "Moves from the reasons to the details field, then Send feedback and Cancel.",
    },
  ],
  behaviors: [
    "Thumbs up is one click. Thumbs down opens the form; it is sent only on Send feedback.",
    "Sending without a reason shows an error on the reason group and sends nothing.",
    "Pressing the other thumb replaces the earlier feedback. Pressing the same thumb again removes it.",
    "The form opens inline under the answer, so the answer stays visible while the reason is chosen.",
    "Accepting, editing or discarding the answer is recorded separately. Thumbs are not the only signal.",
  ],
  accessibility: [
    {
      topic: "Thumbs",
      detail:
        'Buttons with aria-pressed, named "Good answer" and "Bad answer". The pressed one also changes to a filled icon, so state is not carried by color.',
    },
    {
      topic: "Reason form",
      detail:
        "A form named by its legend. Reasons are a radio group inside a fieldset; each radio is named by its visible label.",
    },
    {
      topic: "Focus",
      detail:
        "Opening the form moves focus to the first reason. Sending or canceling returns focus to thumbs down, which is still on screen.",
    },
    {
      topic: "Errors",
      detail:
        'The missing-reason message is role="alert" and referenced from the radio group with aria-describedby.',
    },
    {
      topic: "Confirmation",
      detail:
        "Announced once by the toast's polite live region. The line under the answer is plain text, so it is not announced a second time.",
    },
  ],
  dos: [
    "Offer reasons that match how answers fail: wrong, badly sourced, unsafe, unhelpful.",
    "Say who reads the feedback and what is sent with it.",
    "Let the person undo it.",
    "Keep the free text optional.",
  ],
  donts: [
    'Don\'t interrupt with "Was this helpful?" prompts.',
    "Don't treat thumbs as the only quality measure. People reward answers that agree with them.",
    "Don't send the whole conversation with a rating unless the form says so.",
    "Don't hide the thumbs until hover. Touch and keyboard users never see them.",
  ],
  related: ["message-actions", "message", "safety-interstitial"],
  sources: [
    {
      label: "OpenAI: Expanding on sycophancy",
      href: "https://openai.com/index/expanding-on-sycophancy/",
    },
    {
      label: "Google PAIR: Feedback + Control",
      href: "https://pair.withgoogle.com/chapter/feedback-controls/",
    },
    {
      label: "WAI-ARIA APG: Radio group",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/radio/",
    },
  ],
};
