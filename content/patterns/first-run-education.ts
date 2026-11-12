import type { Pattern } from "@/lib/patterns";

export const firstRunEducation: Pattern = {
  id: "first-run-education",
  name: "First-run education",
  section: "onboarding",
  summary:
    "A short explanation of how the assistant works, shown once as the first message in the thread, dismissible in one action and always reachable again from Help.",
  anatomy: [
    {
      part: "Guide message",
      description:
        "A card in the assistant's slot at the top of the thread. Not a modal and not a multi-step tour.",
    },
    {
      part: "Heading",
      description:
        'Names the content: "How this assistant works", or "What changed in the assistant" after an update.',
    },
    {
      part: "Topics",
      description:
        "Four short items at most: what it reads, what it remembers, how data is used, and what to do when it is wrong.",
    },
    {
      part: "Dismiss",
      description: 'One button, "Got it". "Close" when reopened from Help.',
    },
    {
      part: "Help entry",
      description:
        "A permanent button near the thread title that reopens the same guide.",
    },
    {
      part: "Closed note",
      description:
        "One line left in the guide's place after dismissal that says where to find it again.",
    },
  ],
  states: [
    {
      name: "Unseen",
      description:
        "First session. The guide is the first message in an otherwise empty thread. The composer is usable straight away.",
    },
    {
      name: "Seen",
      description:
        "The person sent a message without dismissing. The guide stays where it was, scrolls away with the thread, and is not shown in later threads.",
    },
    {
      name: "Dismissed",
      description:
        "The guide is replaced by a one-line note pointing at Help. Focus is in the composer.",
    },
    {
      name: "Reopened",
      description:
        "Opened from Help. The same content returns in the same place with a Close button, and its heading has focus.",
    },
    {
      name: "Updated",
      description:
        "After a release that changes behavior. A dated badge and only the items that changed, with a button that opens the full guide.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Reaches Help, then the guide's buttons, then the composer. Tab is never trapped inside the guide.",
    },
    {
      keys: "Enter / Space",
      action:
        "Dismisses from Got it or Close. On Help, opens the guide and moves focus to its heading.",
    },
    {
      keys: "Esc",
      action:
        "Dismisses the guide while focus is inside it. Focus returns to Help if it was opened from there, otherwise to the composer.",
    },
  ],
  behaviors: [
    "Shown once per person, not once per device or per thread. Dismissal and first send both count as seen.",
    "The composer works while the guide is on screen. Nothing has to be read or accepted first.",
    "Help opens the same content in the same place, so there is one guide to keep current.",
    "After an update only the changes are shown, and people who never saw the first guide get the full one.",
    "The guide fits in one card with no pagination. Longer material is linked from Help.",
  ],
  accessibility: [
    {
      topic: "Not a modal",
      detail:
        "The guide is in the page flow with no overlay, no aria-modal and no focus trap. It is a region labeled by its heading.",
    },
    {
      topic: "Focus on first run",
      detail:
        "Nothing takes focus when the guide appears on its own. It is read in document order as the first message.",
    },
    {
      topic: "Focus when reopened",
      detail:
        "Help moves focus to the guide's heading (tabindex -1), so a screen reader starts reading from the top. Close returns focus to Help.",
    },
    {
      topic: "Dismissal",
      detail:
        'Dismissing announces "Guide closed. It can be reopened from How this works." through a polite status region, and focus moves to the composer.',
    },
    {
      topic: "Icons",
      detail:
        "Topic icons are decorative and hidden. Each topic starts with its title in text.",
    },
  ],
  dos: [
    "Deliver it as a message in the thread.",
    "Cover data use and memory, not only features.",
    "Leave a visible way back to it after dismissal.",
    "Show what changed after a release that alters behavior.",
  ],
  donts: [
    "Don't block the composer with a multi-step tour.",
    "Don't show it again on every visit or every new thread.",
    "Don't make dismissal mean consent. Agreeing to terms is a separate step.",
    "Don't put the only copy behind a one-time screen with no route back.",
  ],
  related: ["capability-empty-state", "data-use-notice", "mistakes-disclaimer"],
  sources: [
    {
      label: "Microsoft HAX Toolkit: guidelines library",
      href: "https://www.microsoft.com/en-us/haxtoolkit/library/",
    },
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
  ],
};
