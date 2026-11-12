import type { Pattern } from "@/lib/patterns";

export const variationGrid: Pattern = {
  id: "variation-grid",
  name: "Variation grid",
  section: "generation",
  summary:
    "Several candidates for the same prompt shown side by side, each revealed as it finishes, so the person picks one instead of prompting again.",
  anatomy: [
    {
      part: "Prompt",
      description:
        "The request the candidates answer, shown with the grid so the two are read together.",
    },
    {
      part: "Grid",
      description:
        "Two to four cells with the same aspect ratio, in a fixed order.",
    },
    {
      part: "Cell",
      description:
        "A candidate, its number and a short description. A placeholder of the same size stands in until it arrives.",
    },
    {
      part: "Selection control",
      description: "A radio button per cell. One candidate can be chosen.",
    },
    {
      part: "Cell actions",
      description:
        '"More like this" on a finished cell, Retry on a failed one.',
    },
    {
      part: "Grid actions",
      description: "Use the selected candidate, or regenerate all of them.",
    },
  ],
  states: [
    {
      name: "Generating",
      description:
        "Every cell is reserved. Candidates replace their placeholders one at a time, and a finished one can be selected before the rest arrive.",
    },
    {
      name: "Complete",
      description:
        "All candidates are showing and none is selected. The Use button is unavailable and says why.",
    },
    {
      name: "Selected",
      description:
        "One candidate is chosen. It is marked with a checked radio, a border and the word Selected, and the Use button names it.",
    },
    {
      name: "Partial failure",
      description:
        "One candidate could not be generated. Its cell says so and offers Retry. The others are unaffected.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves into the group of candidates (to the selected one, or the first), then to each cell action, then to the grid actions.",
    },
    {
      keys: "Arrow keys",
      action: "Move between candidates and select the one that takes focus.",
    },
    {
      keys: "Space",
      action: "Selects the focused candidate if it is not already selected.",
    },
    {
      keys: "Enter / Space (on a button)",
      action: "Activates More like this, Retry, Use or Regenerate all.",
    },
  ],
  behaviors: [
    "Cells keep their position and number from the first placeholder to the finished candidate. Nothing reorders as results arrive.",
    "The grid does not wait for the slowest candidate. Each one appears when it is ready.",
    "Selecting does not commit. A separate Use action does, and it names the candidate it will use.",
    "More like this starts a new set based on that candidate and says so in the prompt line.",
    "A failed cell is retried on its own. The other candidates and the selection are kept.",
  ],
  accessibility: [
    {
      topic: "Group semantics",
      detail:
        'A radio group named by the heading. Each radio is named by its candidate: "Variation 2: Chart left, summary right".',
    },
    {
      topic: "Alternative text",
      detail:
        "Every candidate has a text description. For generated images this is generated alt text, which stays editable after the image is used.",
    },
    {
      topic: "Selection",
      detail:
        "Shown by the radio's checked state, a thicker border and the word Selected. Not by color alone.",
    },
    {
      topic: "Loading",
      detail:
        "aria-busy on the group while cells are pending. Placeholders are hidden from assistive technology. A polite status announces the start and the finish, not each cell.",
    },
    {
      topic: "Failure",
      detail:
        'The failed cell contains text and a Retry button named for the cell: "Retry variation 3".',
    },
  ],
  dos: [
    "Keep every cell the same size and aspect ratio.",
    "Reveal each candidate as soon as it is ready.",
    "Show the prompt next to the results.",
    "Describe each candidate in text.",
  ],
  donts: [
    "Don't hold the whole grid back until the slowest candidate finishes.",
    "Don't commit on selection; keep choosing and using as two steps.",
    "Don't throw away the finished candidates because one failed.",
    "Don't reorder cells when results arrive out of order.",
  ],
  related: ["generation-progress", "stream-skeleton", "generate-button"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "WAI-ARIA APG: Radio Group",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/radio/",
    },
  ],
};
