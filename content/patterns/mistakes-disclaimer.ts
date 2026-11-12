import type { Pattern } from "@/lib/patterns";

export const mistakesDisclaimer: Pattern = {
  id: "mistakes-disclaimer",
  name: "Mistakes disclaimer",
  section: "trust",
  summary:
    "One persistent line under the composer saying answers can be wrong and what to check, with a link to known limits and a stronger note on answers that carry money or decisions.",
  anatomy: [
    {
      part: "Disclaimer line",
      description:
        "One sentence under the composer. Names the things worth checking in this product.",
    },
    {
      part: "Limits link",
      description:
        "Opens a short list of what the assistant gets wrong, written for this product.",
    },
    {
      part: "High-stakes note",
      description:
        "A callout attached to a specific answer that states an amount or a decision, saying what to check it against.",
    },
  ],
  states: [
    {
      name: "Default",
      description: "The line sits under the composer. The answer has no note.",
    },
    {
      name: "High stakes",
      description:
        "The answer states a payout. A note under that answer says to check the figure against the policy schedule.",
    },
    {
      name: "Limitations open",
      description:
        "The limits dialog is open. The thread behind it is unchanged.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Reaches the limits link after the composer and Send.",
    },
    { keys: "Enter", action: "Sends the question, or opens the limits link." },
    { keys: "Shift + Enter", action: "Adds a new line in the composer." },
    {
      keys: "Esc",
      action: "Closes the limits dialog and returns focus to the link.",
    },
  ],
  behaviors: [
    "The line is always present. It cannot be dismissed and does not disappear after the first answer.",
    "The high-stakes note appears on the answer that needs it and nowhere else, so it keeps its meaning.",
    "The limits list is specific: which kinds of fact go wrong and why. It is not a legal notice.",
    "The disclaimer is a baseline. Sources and uncertainty markers still do the real work of verification.",
  ],
  accessibility: [
    {
      topic: "Contrast",
      detail:
        "Small text still meets 4.5:1. The muted text color is used at full strength, never with reduced opacity.",
    },
    {
      topic: "Association",
      detail:
        "The composer references the line with aria-describedby, so it is read once when the field receives focus.",
    },
    {
      topic: "Not a live region",
      detail:
        "The line does not change, so it is never announced on its own. Only the arrival of an answer is announced.",
    },
    {
      topic: "High-stakes note",
      detail:
        'role="note" with an icon and a text heading. It follows the answer in reading order and is not conveyed by color.',
    },
    {
      topic: "Limits dialog",
      detail:
        "A modal dialog named by its title. Focus moves in on open and returns to the link on close.",
    },
  ],
  dos: [
    "Name what to check: dates, amounts, policy terms.",
    "Link to limits written for this product.",
    "Add a stronger note where an answer states money, coverage or a decision.",
  ],
  donts: [
    "Don't use the line as a reason to leave out sources.",
    "Don't repeat it under every message. One place, always visible.",
    "Don't shrink or fade it until it fails contrast.",
    "Don't put it in a banner that can be closed.",
  ],
  related: ["composer", "uncertainty-display", "inline-citation"],
  sources: [
    {
      label: "Apple HIG: Generative AI",
      href: "https://developer.apple.com/design/human-interface-guidelines/generative-ai",
    },
    {
      label: "Microsoft HAX Toolkit: design library",
      href: "https://www.microsoft.com/en-us/haxtoolkit/library/",
    },
  ],
};
