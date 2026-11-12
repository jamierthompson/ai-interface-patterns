import type { Pattern } from "@/lib/patterns";

export const uncertaintyDisplay: Pattern = {
  id: "uncertainty-display",
  name: "Uncertainty display",
  section: "trust",
  summary:
    "Shows doubt on the specific value it applies to, in words: a first-person hedge with its basis, or a short list of alternatives when the model cannot choose.",
  anatomy: [
    {
      part: "Hedge",
      description:
        'A first-person sentence that says what is unsure and why: "I think this is storm water, but I\'m not sure. The form only says water damage."',
    },
    {
      part: "Marker",
      description:
        'A text badge on the one value in doubt: "Check this" or "Low confidence". Never a bare percentage.',
    },
    {
      part: "Basis",
      description:
        "The evidence for and against, in visible text next to the value.",
    },
    {
      part: "Alternatives",
      description:
        "When confidence is low: the readings that fit, each with its evidence, and an option for none of them.",
    },
    {
      part: "Resolution",
      description:
        "Replaces the marker once a person confirms or chooses, and says a person decided.",
    },
  ],
  states: [
    {
      name: "Confident",
      description:
        "No marker. The value and where it came from. Absence of a marker is the signal.",
    },
    {
      name: "Hedged",
      description:
        'A "Check this" marker and a hedge sentence with its basis. Confirm, or ask for other readings.',
    },
    {
      name: "Low, with alternatives",
      description:
        "No value is filled in. The readings that fit are offered as choices, each with its evidence.",
    },
    {
      name: "No signal",
      description:
        "The system has no calibrated confidence for this value, so it shows none. It does not show a guess.",
    },
    {
      name: "Resolved by a person",
      description:
        "The marker is replaced by a confirmation that names who decided. Change reopens the alternatives.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves to the actions on the value in doubt. Values without a marker have nothing to stop on.",
    },
    {
      keys: "Arrow keys",
      action:
        "Move between alternatives and select the one that receives focus.",
    },
    {
      keys: "Enter / Space",
      action:
        "Activates Confirm, Show other readings, Use this cause or Change.",
    },
  ],
  behaviors: [
    "The marker sits on the single value it applies to. There is no overall score for the record.",
    "Confident values get nothing. Marking everything teaches people to ignore the marker.",
    "A marker is shown only when the signal behind it is calibrated and would change what the person does.",
    "Low confidence leaves the field empty and asks, instead of filling in the most likely reading.",
    "Once a person decides, the value is theirs and the AI marker goes.",
  ],
  accessibility: [
    {
      topic: "Text first",
      detail:
        "The hedge is a sentence in the content, so it is read in order by every screen reader with no extra markup.",
    },
    {
      topic: "Marker",
      detail:
        "A badge with a word and an icon. Color is not used to rank confidence.",
    },
    {
      topic: "Basis",
      detail:
        "Visible text, not a tooltip. Nothing needed for the decision is hidden behind hover.",
    },
    {
      topic: "Alternatives",
      detail:
        "A radio group in a fieldset with a legend. Each option's evidence is attached with aria-describedby.",
    },
    {
      topic: "Focus and announcements",
      detail:
        'Confirming removes the buttons, so focus moves to the resolved value. The change is announced once through a polite role="status" region.',
    },
  ],
  dos: [
    "Say what is unsure and why, in the first person.",
    "Put the marker on the value, cell or line it applies to.",
    "Offer the alternatives when there is no clear best reading.",
    "Show nothing when there is no calibrated signal.",
  ],
  donts: [
    "Don't show a raw percentage. People read 80% as certain.",
    "Don't put one confidence score on a whole answer.",
    "Don't use red, amber and green as the only difference between levels.",
    "Don't hedge everything. A hedge on every sentence carries no information.",
  ],
  related: ["explainability-popover", "smart-autofill", "inline-citation"],
  sources: [
    {
      label: "Kim et al. (FAccT 2024): expressions of uncertainty and reliance",
      href: "https://arxiv.org/abs/2405.00623",
    },
    {
      label: "Vasconcelos et al.: highlighting uncertainty in code completions",
      href: "https://arxiv.org/abs/2302.07248",
    },
    {
      label: "Google PAIR: Explainability + Trust",
      href: "https://pair.withgoogle.com/chapter/explainability-trust/",
    },
  ],
};
