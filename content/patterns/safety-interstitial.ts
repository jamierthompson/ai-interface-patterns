import type { Pattern } from "@/lib/patterns";

export const safetyInterstitial: Pattern = {
  id: "safety-interstitial",
  name: "Safety interstitial",
  section: "trust",
  summary:
    "The panel shown when a request is blocked or only partly answered: the reason in one line, what would work instead, and a way to report a wrong block.",
  anatomy: [
    {
      part: "Panel",
      description:
        "A neutral block in the thread where the answer would be. Not red, not an error.",
    },
    {
      part: "Reason",
      description:
        "The category and one sentence about this request. Not the policy text.",
    },
    {
      part: "Alternatives",
      description:
        "Two or three requests that are allowed and close to what was asked. Choosing one fills the composer.",
    },
    {
      part: "Report",
      description:
        "Sends the request for review as a wrong block and returns a reference.",
    },
    {
      part: "Scope note",
      description:
        "On a partial answer: what was left out, why, and who can grant access.",
    },
  ],
  states: [
    {
      name: "Blocked",
      description:
        "No answer. The panel gives the reason, the alternatives, Edit my request and Report a mistake.",
    },
    {
      name: "Partially scoped",
      description:
        "The allowed part is answered. A note under the answer names what was left out.",
    },
    {
      name: "Appeal sent",
      description:
        "The report is confirmed with a reference and a review time. The request stays blocked and the alternatives stay available.",
    },
    {
      name: "Allowed",
      description: "A rephrased request is answered. No panel is shown.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the alternatives, Edit my request and Report a mistake, then on to the composer.",
    },
    {
      keys: "Enter / Space",
      action:
        "On an alternative: puts it in the composer and moves focus there. It is not sent.",
    },
    { keys: "Enter", action: "In the composer: sends the request." },
    { keys: "Shift + Enter", action: "In the composer: adds a new line." },
  ],
  behaviors: [
    "The panel stays until the next request. It never dismisses itself.",
    "An alternative is placed in the composer for the person to read and send. It is not sent for them.",
    "Edit my request restores the original text, so nothing has to be retyped.",
    "Reporting does not unblock the request. The confirmation says so.",
    "A partial answer is labeled as partial at the point of the gap, not in a footnote.",
  ],
  accessibility: [
    {
      topic: "Announcement",
      detail:
        'A polite role="status" message says the request was not completed and that alternatives follow. It is not role="alert": nothing is broken and nothing is urgent.',
    },
    {
      topic: "Structure",
      detail:
        "A labeled section with a heading, so it can be reached from the headings list. Alternatives are a list of buttons.",
    },
    {
      topic: "Focus",
      detail:
        "Stays in the composer after sending. Choosing an alternative moves focus to the composer. After Report a mistake, focus moves to the confirmation line, because the button is removed.",
    },
    {
      topic: "Not color alone",
      detail:
        "The panel uses the neutral surface color, an icon and a text heading. No red, no warning color.",
    },
    {
      topic: "Reading level",
      detail:
        "The reason is one plain sentence about the request. Policy names and clause numbers stay behind a link.",
    },
  ],
  dos: [
    "Say what is allowed, in the form of a request that can be sent.",
    "Keep the person's original text available to edit.",
    "Offer a way to report a wrong block and say when it will be reviewed.",
    "Answer the part that is allowed.",
  ],
  donts: [
    "Don't style it as an error. The system worked as designed.",
    "Don't blame the person or imply bad intent.",
    "Don't paste policy text into the panel.",
    "Don't leave a dead end with no alternative and no report path.",
  ],
  related: ["error-refusal-state", "feedback-control", "composer"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "Shape of AI",
      href: "https://www.shapeof.ai/",
    },
  ],
};
