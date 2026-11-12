import type { Pattern } from "@/lib/patterns";

export const sourcesPanel: Pattern = {
  id: "sources-panel",
  name: "Sources panel",
  section: "conversation",
  summary:
    "The list of everything an answer drew on: a count under the answer that expands into numbered, linked sources.",
  anatomy: [
    {
      part: "Trigger",
      description:
        'A button after the answer that states the count: "Used 4 sources".',
    },
    {
      part: "List",
      description:
        "An ordered list. The numbers match the inline citation markers in the answer.",
    },
    {
      part: "Source",
      description:
        "A link whose text is the source's title, followed by where it comes from, its date and the passage that was used.",
    },
    {
      part: "Report",
      description:
        "A button on each source for saying it is the wrong document or does not support the answer.",
    },
  ],
  states: [
    {
      name: "Searching",
      description:
        "Retrieval is running. A row with a shimmer says what is being searched and counts sources as they are found. It cannot be opened yet.",
    },
    {
      name: "Collapsed",
      description:
        "The answer is complete and the row states the count. This is the resting state.",
    },
    {
      name: "Expanded",
      description:
        "The numbered list is shown under the row, in the order the sources are cited.",
    },
    {
      name: "No sources",
      description:
        'The answer was written without retrieval. A plain line says so: "No sources used". It is not left blank.',
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Focuses the trigger, then each source link and its Report button in list order.",
    },
    {
      keys: "Enter / Space (on the trigger)",
      action: "Expands or collapses the list. Focus stays on the trigger.",
    },
    {
      keys: "Enter (on a source)",
      action: "Opens the source in a new tab.",
    },
  ],
  behaviors: [
    "The count is the number of distinct sources cited in the answer, not the number of documents retrieved.",
    "A source cited several times appears once and keeps one number.",
    "With many sources, or on a wide layout, the same list can open in a side sheet instead of inline. The sheet is a dialog: it takes focus and returns it to the trigger on close.",
    "A single-source answer does not need a panel. The inline citation is enough.",
    "Reporting a source marks it in place. It does not remove the source or rewrite the answer.",
  ],
  accessibility: [
    {
      topic: "Disclosure",
      detail:
        "The trigger is a button with aria-expanded. Its name includes the count, so the number is not only visual.",
    },
    {
      topic: "List",
      detail:
        "A real ol with one li per source, so screen readers announce the position and total.",
    },
    {
      topic: "Links",
      detail:
        'Link text is the document title, never "[1]" or a bare URL. Links that open a new tab say so in visually hidden text.',
    },
    {
      topic: "Announcements",
      detail:
        'One role="status" region: "Searching claim records", then "Used 4 sources" or "No sources used". The running count is not announced.',
    },
    {
      topic: "Report",
      detail:
        "A toggle button named with the source's title and aria-pressed. The reported state is also shown as text.",
    },
  ],
  dos: [
    "State the number of sources in the trigger.",
    "Number the list to match the inline citations.",
    "Show the passage that was used, not only the title.",
    "Say plainly when no sources were used.",
  ],
  donts: [
    "Don't list documents that were retrieved but not used.",
    "Don't hide the sources behind a hover-only control.",
    "Don't use favicons or numbers as the only link text.",
    "Don't show a sources row on an answer that had no retrieval step.",
  ],
  related: ["inline-citation", "message-actions", "tool-call-card"],
  sources: [
    {
      label: "AI Elements: Sources",
      href: "https://elements.ai-sdk.dev/components/sources",
    },
    {
      label: "Shape of AI: Citations",
      href: "https://www.shapeof.ai/patterns/citations",
    },
    {
      label: "WAI-ARIA APG: Disclosure",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
    },
  ],
};
