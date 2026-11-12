import type { Pattern } from "@/lib/patterns";

export const inlineCitation: Pattern = {
  id: "inline-citation",
  name: "Inline citation",
  section: "conversation",
  summary:
    "A small marker placed directly after a claim that opens a card with the source, the quoted passage and a link to it.",
  anatomy: [
    {
      part: "Marker",
      description:
        'A short button in the sentence, straight after the claim it supports. It shows the source\'s short name, and "+2" when further sources back the same claim.',
    },
    {
      part: "Card",
      description:
        "A popover with the source title, where and when it is from, and the passage that supports the claim.",
    },
    {
      part: "Link",
      description:
        "Opens the source itself, at the quoted passage where the product can deep link.",
    },
    {
      part: "Pager",
      description:
        'Previous and Next buttons with a position such as "2 of 3" when the marker stands for several sources.',
    },
  ],
  states: [
    {
      name: "Resting",
      description:
        "The marker sits in the text. Nothing else is shown and the sentence reads normally without it.",
    },
    {
      name: "Open",
      description:
        "The card is shown next to the marker with title, origin, quoted passage and link.",
    },
    {
      name: "Multiple",
      description:
        'The marker ends in "+2". The card shows one source at a time with a pager.',
    },
    {
      name: "Missing",
      description:
        'The source could not be retrieved. The marker says "Source unavailable" with a warning icon, and the card says the claim is unverified. The marker is not removed.',
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Focuses each marker in reading order. With the card open, moves into it: link, then pager.",
    },
    {
      keys: "Enter / Space",
      action:
        "Opens the card and moves focus into it. Pressing again closes it.",
    },
    {
      keys: "Esc",
      action: "Closes the card and returns focus to the marker.",
    },
    {
      keys: "Enter (on the link)",
      action: "Opens the source in a new tab.",
    },
  ],
  behaviors: [
    "The card opens on click, tap, Enter and Space. Hover also opens it after a short delay, as a shortcut for pointer users, not as the only way in.",
    "The card stays open while the pointer is over it and closes on Esc, on an outside click or tap, or when focus leaves it.",
    "A marker is attached to a claim, not to a paragraph. A sentence with two claims gets two markers.",
    "Only one card is open at a time.",
    "The pager changes the source inside the card. It does not close the card or move it.",
  ],
  accessibility: [
    {
      topic: "Marker",
      detail:
        'A real button, not a superscript link with only a number. Its name starts with visually hidden "Source:" so it reads as "Source: Adjuster notes, plus 2 more".',
    },
    {
      topic: "Card",
      detail:
        "A non-modal dialog named by the source title. The trigger exposes aria-expanded. Focus moves in on keyboard open and back to the marker on close.",
    },
    {
      topic: "Hover content",
      detail:
        "Meets WCAG 1.4.13: the card can be dismissed with Esc, the pointer can move onto it, and it stays until dismissed.",
    },
    {
      topic: "Touch",
      detail:
        "A tap opens the card. The marker is at least 24 CSS pixels high so it can be hit inside running text.",
    },
    {
      topic: "Not live",
      detail:
        'Opening a card is not announced through a live region. Only the pager position is role="status", so paging is heard.',
    },
    {
      topic: "Missing source",
      detail:
        "Stated in words on the marker and in the card. The warning icon is decorative.",
    },
  ],
  dos: [
    "Place the marker straight after the claim it supports.",
    "Quote the passage that supports the claim.",
    "Show a missing source as missing.",
    "Make the marker work with click, tap and keyboard.",
  ],
  donts: [
    "Don't open the card on hover only.",
    "Don't add citations to an answer that had no retrieval step.",
    "Don't put one marker at the end of a paragraph to cover every sentence in it.",
    "Don't silently drop a citation whose source failed to load.",
  ],
  related: ["sources-panel", "explainability-popover", "message"],
  sources: [
    {
      label: "AI Elements: Inline Citation",
      href: "https://elements.ai-sdk.dev/components/inline-citation",
    },
    {
      label: "Shape of AI: Citations",
      href: "https://www.shapeof.ai/patterns/citations",
    },
    {
      label: "WCAG 1.4.13 Content on Hover or Focus",
      href: "https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html",
    },
  ],
};
