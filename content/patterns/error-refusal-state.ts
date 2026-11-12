import type { Pattern } from "@/lib/patterns";

export const errorRefusalState: Pattern = {
  id: "error-refusal-state",
  name: "Error and refusal states",
  section: "conversation",
  summary:
    "Three different designs for a turn that did not go to plan: a transport error with Retry, a refusal that reads as a normal reply and offers alternatives, and a usage limit stated as a fact with its reset time.",
  anatomy: [
    {
      part: "Transport error",
      description:
        "An inline alert in the assistant's slot, after whatever text had arrived. It says what failed, whether anything was changed, and offers Retry.",
    },
    {
      part: "Refusal",
      description:
        "An ordinary assistant message. It names what it will not do, gives the reason in one sentence, and lists what it can do instead.",
    },
    {
      part: "Alternatives",
      description:
        "Two to four buttons under a refusal. Each puts a workable request in the composer for the person to edit and send.",
    },
    {
      part: "Limit notice",
      description:
        "A notice above the composer with the limit, the usage and the reset time. The full design is the quota notice pattern.",
    },
    {
      part: "Composer",
      description:
        "Keeps its draft in all three cases. Send is soft-disabled only while the limit applies.",
    },
  ],
  states: [
    {
      name: "Network error",
      description:
        "The stream failed part way. The partial reply stays, followed by an alert with Retry. The draft in the composer is untouched.",
    },
    {
      name: "Retrying",
      description:
        "The alert is gone and a new attempt streams into the same message. No second message is added to the thread.",
    },
    {
      name: "Recovered",
      description:
        "The retry finished. The message is a normal completed reply with no trace of the error.",
    },
    {
      name: "Refused",
      description:
        "A calm reply in normal message styling, with the reason and a short list of alternatives. No red, no warning icon.",
    },
    {
      name: "Limit reached",
      description:
        "A status notice above the composer gives the limit and the reset time. Send is soft-disabled and typing still works. See the quota notice pattern for the approaching and reset states.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Reaches Retry inside the alert, then each alternative under a refusal, then the composer.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates Retry, or puts the focused alternative in the composer and moves focus there.",
    },
    {
      keys: "Enter",
      action:
        "In the composer, sends the draft. While the limit applies it does nothing and the draft stays.",
    },
  ],
  behaviors: [
    "Retry repeats the same request in the same message. It does not resend the composer's draft.",
    "An error message says whether the failed turn changed anything, so the person knows if retrying is safe.",
    "Choosing an alternative fills the composer and does not send, so the request can be edited first.",
    "After Retry the alert is removed, so focus moves to the composer instead of being lost.",
    "A stopped turn is not an error. It gets a Stopped note, not an alert.",
  ],
  accessibility: [
    {
      topic: "Errors",
      detail:
        'The transport error is role="alert" on the inline notice only, so it is read once, immediately, without re-reading the partial reply.',
    },
    {
      topic: "Refusals",
      detail:
        'A refusal has no alert role. It is announced like any reply, through the message\'s polite status region ("Response complete").',
    },
    {
      topic: "Limit",
      detail:
        'The limit notice is role="status". Send uses aria-disabled, stays focusable, and points at the notice with aria-describedby so the reason is read with the button.',
    },
    {
      topic: "Not color alone",
      detail:
        "Each case has a title in words and its own icon. The error is not distinguished from the limit by color.",
    },
    {
      topic: "Focus",
      detail:
        "Nothing takes focus when an error or refusal appears. Focus moves only after the person presses Retry or picks an alternative.",
    },
  ],
  dos: [
    "Keep the partial reply and the draft on every kind of failure.",
    "Say what the assistant can do next when it refuses.",
    "Give the reset time as a clock time when a limit is reached.",
    "Use different components for the three cases, so a refusal never looks like an outage.",
  ],
  donts: [
    "Don't style a refusal as an error. Red tells the person the system broke.",
    "Don't show a raw status code or stack trace as the message.",
    "Don't retry automatically without saying so. Repeated silent retries look like a hang.",
    "Don't remove the failed turn from the thread. The person loses the question they asked.",
  ],
  related: ["message", "quota-notice", "safety-interstitial"],
  sources: [
    {
      label: "assistant-ui primitives",
      href: "https://www.assistant-ui.com/docs/primitives",
    },
    {
      label: "People + AI Guidebook: Errors + Graceful Failure",
      href: "https://pair.withgoogle.com/chapter/errors-failing/",
    },
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
  ],
};
