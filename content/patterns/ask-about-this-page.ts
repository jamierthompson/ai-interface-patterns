import type { Pattern } from "@/lib/patterns";

export const askAboutThisPage: Pattern = {
  id: "ask-about-this-page",
  name: "Ask about this page",
  section: "in-product",
  summary:
    "One assistant entry point, in the same place on every page, that opens a panel beside the content, shows that the current page is attached, and cites the page in its answers.",
  anatomy: [
    {
      part: "Entry point",
      description:
        'A button named for what it does on this page: "Ask about this claim". Same position on every page.',
    },
    {
      part: "Panel",
      description:
        "Docked beside the page, not over it, so the content being asked about stays readable.",
    },
    {
      part: "Page chip",
      description:
        "Names the page that is attached as context. It can be removed, and put back.",
    },
    {
      part: "Suggested questions",
      description: "Two or three starters that fit this kind of page.",
    },
    {
      part: "Composer",
      description: "A single-line field with Send, which becomes Stop.",
    },
    {
      part: "Answer",
      description:
        "Labeled as AI, followed by links to the sections of the page it used.",
    },
  ],
  states: [
    {
      name: "Closed",
      description:
        "Only the entry point is visible. Its aria-expanded is false.",
    },
    {
      name: "Open",
      description:
        "The panel shows the page chip, suggested questions and the composer. Nothing has been sent.",
    },
    {
      name: "Answering",
      description:
        "The question is shown and the answer streams under it. Send has become Stop.",
    },
    {
      name: "Answered",
      description:
        "The answer is complete, with links into the page. Or it says it was not based on the page, if the chip had been removed.",
    },
  ],
  keyboard: [
    {
      keys: "Enter / Space",
      action:
        "On the entry point, opens the panel and moves focus to the question field. Pressed again, closes it.",
    },
    {
      keys: "Enter",
      action: "In the question field, sends the question.",
    },
    {
      keys: "Esc",
      action:
        "From anywhere in the panel, closes it and returns focus to the entry point.",
    },
    {
      keys: "Tab",
      action:
        "Moves through Close, the page chip's Remove button, the source links, then the composer. The page stays reachable; focus is not trapped.",
    },
  ],
  behaviors: [
    "The page is attached by default and the chip says so. If the chip is removed, the next answer says it was not based on the page.",
    "Closing the panel keeps the conversation. Reopening shows it again.",
    "Source links go to sections of the current page and mark the section they land on.",
    "The conversation can be carried into the full chat. A product has one assistant, not one per page.",
    "On a narrow screen the panel stacks under the content or becomes a sheet. It does not shrink the page to a sliver.",
  ],
  accessibility: [
    {
      topic: "Entry point",
      detail:
        "A real button with a text label, aria-expanded and aria-controls pointing at the panel. It keeps its name and position across pages.",
    },
    {
      topic: "Panel role",
      detail:
        "A region named by its heading. Use a complementary landmark only when the panel is a sibling of main, not nested inside it. A modal dialog is the fallback on small screens, with focus trapped while it is open.",
    },
    {
      topic: "Focus",
      detail:
        "Opening moves focus to the question field. Closing returns it to the entry point. Removing the chip moves focus to Attach this page, and attaching moves it back.",
    },
    {
      topic: "Announcements",
      detail:
        'The panel is aria-busy while streaming. "Answering" and the complete answer are announced once each through a polite status. Chip changes are announced the same way.',
    },
    {
      topic: "Context list",
      detail:
        'The chip is an item in a list labeled "What the assistant can read". Its remove button is named "Remove Claim CL-20418 from context".',
    },
    {
      topic: "Source links",
      detail:
        'Real links with the section name as their text ("Policy", "Adjuster notes"), not bare numbers.',
    },
  ],
  dos: [
    "Show what the assistant can read before the first question.",
    "Keep the entry point in one place on every page.",
    "Link answers back to the part of the page they came from.",
    "Return focus to the entry point when the panel closes.",
  ],
  donts: [
    "Don't add a second chatbot next to one the product already has.",
    "Don't cover the content the question is about.",
    "Don't read the page without showing that it is attached.",
    "Don't open the panel by itself on page load.",
  ],
  related: ["context-chips", "composer", "inline-citation"],
  sources: [
    {
      label: "NN/g: AI chatbot design guidelines",
      href: "https://www.nngroup.com/articles/ai-chatbots-design-guidelines/",
    },
    { label: "Raycast manual: AI", href: "https://manual.raycast.com/ai" },
    {
      label: "WAI-ARIA APG: Landmark regions",
      href: "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/",
    },
  ],
};
