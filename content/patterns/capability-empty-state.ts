import type { Pattern } from "@/lib/patterns";

export const capabilityEmptyState: Pattern = {
  id: "capability-empty-state",
  name: "Capability empty state",
  section: "onboarding",
  summary:
    "What a new thread shows before the first message: what the assistant can do, what it cannot, and a few specific prompts to start from.",
  anatomy: [
    {
      part: "Heading",
      description:
        'Names what can be asked about, in the product\'s own nouns: "Ask about claims, policies and adjusters". Not "How can I help?".',
    },
    {
      part: "Capability line",
      description:
        "One sentence on what the assistant reads and how its answers can be checked.",
    },
    {
      part: "Scope badge",
      description:
        "Present only when the thread is limited to one project, account or document. Names it.",
    },
    {
      part: "Starter prompts",
      description:
        "Three to six buttons, each a complete request that works on real data.",
    },
    {
      part: "Limitations",
      description:
        "One visible line that answers can be wrong, and a disclosure listing what the assistant cannot do.",
    },
    {
      part: "Composer",
      description:
        "Always present. The empty state sits above it and never replaces it.",
    },
  ],
  states: [
    {
      name: "First run",
      description:
        "General capabilities and starters that show the range: a summary, a search, a check and a draft.",
    },
    {
      name: "Returning",
      description:
        "Starters come from the person's recent work, and the capability line says where the suggestions came from.",
    },
    {
      name: "Project-scoped",
      description:
        "A badge names the scope. The capability line says what is inside it, and every starter stays within it.",
    },
    {
      name: "Started",
      description:
        "The first message has been sent. The empty state is gone and the thread takes its place. The composer is the same element and keeps focus.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through the starters in order, then the limitations disclosure, then the composer.",
    },
    {
      keys: "Enter / Space",
      action:
        "On a starter, puts its text in the composer and moves focus there. On the disclosure, shows or hides the list of limits.",
    },
    {
      keys: "Enter",
      action: "In the composer, sends the message and starts the thread.",
    },
    {
      keys: "Shift + Enter",
      action: "In the composer, adds a new line.",
    },
  ],
  behaviors: [
    "A starter fills the composer and does not send, so the request can be changed before anything runs.",
    "Starters are written against data the person can open. A prompt that would return nothing is not offered.",
    "The empty state is shown for every new thread, not only the first one.",
    "Once a message is sent the empty state is removed, not pushed up the thread.",
    "The composer takes focus when the person opens a new thread. On a page with other content it does not take focus on load.",
  ],
  accessibility: [
    {
      topic: "Heading",
      detail:
        "The title is a real heading at the right level for the page, so the empty thread appears in the headings list.",
    },
    {
      topic: "Starters",
      detail:
        'Buttons inside a list labeled "Starter prompts", so the count is announced. The full prompt is the button\'s name. Nothing is truncated.',
    },
    {
      topic: "Limitations",
      detail:
        "The disclosure is a button with aria-expanded. The one-line warning is plain text beside it and does not depend on opening it.",
    },
    {
      topic: "Focus",
      detail:
        "Choosing a starter moves focus to the composer with the text in place. Starting a new chat does the same. Nothing moves focus on mount.",
    },
    {
      topic: "Transition",
      detail:
        'The swap from empty state to thread is not announced. The reply is, once, through the message\'s polite status region ("Response complete").',
    },
  ],
  dos: [
    "Say what the assistant can do in terms of the product's data.",
    "Write starters as complete, specific requests.",
    "State limits before the first message.",
    "Keep the composer usable without touching a starter.",
  ],
  donts: [
    "Don't open with a greeting and nothing else. A blank prompt box does not say what is possible.",
    'Don\'t offer generic starters such as "Write a poem" in a work tool.',
    "Don't send a starter the moment it is clicked.",
    "Don't hide the limits behind a link that leaves the page.",
  ],
  related: ["suggested-prompts", "first-run-education", "composer"],
  sources: [
    {
      label: "NN/g: AI chatbot design guidelines",
      href: "https://www.nngroup.com/articles/ai-chatbots-design-guidelines/",
    },
    {
      label: "Microsoft HAX Toolkit: guidelines library",
      href: "https://www.microsoft.com/en-us/haxtoolkit/library/",
    },
  ],
};
