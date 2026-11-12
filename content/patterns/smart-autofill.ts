import type { Pattern } from "@/lib/patterns";

export const smartAutofill: Pattern = {
  id: "smart-autofill",
  name: "Smart autofill",
  section: "in-product",
  summary:
    "AI-proposed form values that look provisional until a person confirms them, and can always be reverted.",
  anatomy: [
    {
      part: "Suggested value",
      description:
        "Pre-filled in the field with a distinct treatment and an AI label.",
    },
    {
      part: "Field label",
      description: "Unchanged. The suggestion never replaces the label.",
    },
    {
      part: "Revert",
      description:
        "Appears once a suggestion is edited. Restores the AI's value.",
    },
    {
      part: "Review bar",
      description: "How many fields are still unreviewed, with Accept all.",
    },
  ],
  states: [
    {
      name: "Extracting",
      description: "Fields show a skeleton while the document is read.",
    },
    {
      name: "Suggested",
      description:
        'Value present, tinted, labeled "AI suggestion". Not yet part of the record.',
    },
    {
      name: "Accepted",
      description:
        "The person confirmed it. The treatment and label are removed.",
    },
    {
      name: "Edited",
      description:
        "The person typed over it. It becomes their value and a Revert button appears.",
    },
    {
      name: "No suggestion",
      description:
        "The AI could not find a value. The field is empty and says so, rather than guessing.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action: "Moves to the next field. Does not accept on its own.",
    },
    {
      keys: "Typing",
      action: "Replaces the suggestion and marks the field as edited.",
    },
    {
      keys: "Enter / Space",
      action: "On a field's Accept or Revert button, applies it.",
    },
  ],
  behaviors: [
    "Nothing is committed until the person accepts or submits the reviewed form.",
    "Submit is blocked, with an explanation, while required fields are still unreviewed.",
    'A low-confidence value is flagged in words ("Check this"), not with a percentage.',
  ],
  accessibility: [
    {
      topic: "Field description",
      detail:
        'Each suggested field has aria-describedby pointing at "AI suggestion, not yet confirmed".',
    },
    {
      topic: "Not color alone",
      detail:
        "The provisional state is a text label plus a tint, so it survives high contrast mode.",
    },
    {
      topic: "Review count",
      detail:
        'The "3 fields to review" bar is a polite status that updates as fields are confirmed.',
    },
    {
      topic: "Revert",
      detail:
        'A real button named for its field: "Revert claim date to AI suggestion".',
    },
  ],
  dos: [
    "Make suggested values look different from confirmed ones.",
    "Let people accept field by field or all at once.",
    "Leave a field empty when the AI is not sure.",
  ],
  donts: [
    "Don't silently commit AI values to the record.",
    "Don't hide which fields the AI filled after the form is saved, where an audit needs it.",
    "Don't make Tab accept; people Tab through forms without reading.",
  ],
  related: ["ai-label", "ai-summary-card"],
  sources: [
    {
      label: "IBM Carbon: AI label",
      href: "https://carbondesignsystem.com/components/ai-label/usage/",
    },
    { label: "Shape of AI: Auto-fill", href: "https://www.shapeof.ai/" },
  ],
};
