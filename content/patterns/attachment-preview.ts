import type { Pattern } from "@/lib/patterns";

export const attachmentPreview: Pattern = {
  id: "attachment-preview",
  name: "Attachment preview",
  section: "conversation",
  summary:
    "How a file looks before and after it is sent: a card with its name, type and size, upload progress, a way to remove or retry it, and a preview on click.",
  anatomy: [
    {
      part: "Group",
      description:
        "A list of attachments above the textarea, inside the composer's form. After sending, the same list sits in the user's message.",
    },
    {
      part: "Media",
      description:
        "A thumbnail for images, a type icon for everything else. Shows a spinner while uploading and a warning icon on failure.",
    },
    {
      part: "Title",
      description:
        "The file name on one line, cut with an ellipsis when it does not fit.",
    },
    {
      part: "Description",
      description:
        'One line under the name: type and size when ready, "Uploading… 40%" in flight, the reason on failure.',
    },
    {
      part: "Trigger",
      description:
        "A button that covers the card and opens the preview. Present only once the file is usable.",
    },
    {
      part: "Actions",
      description:
        "Remove, and Retry after a failure. Small buttons layered above the trigger, not inside it.",
    },
  ],
  states: [
    {
      name: "Uploading",
      description:
        "The card appears at once with the file's name and a percentage. Send is soft-disabled until every upload ends. The action is Cancel upload.",
    },
    {
      name: "Ready",
      description:
        "Type and size are shown. The card opens a preview and Remove takes the file out of the draft.",
    },
    {
      name: "Error",
      description:
        "The card stays, with the reason in words and a Retry action. A failed file blocks Send until it is retried or removed.",
    },
    {
      name: "Sent",
      description:
        "The files are part of the user's message. They can be previewed but no longer removed, and the composer is empty.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Moves through each attachment's preview trigger, then its Retry and Remove buttons, then into the textarea.",
    },
    {
      keys: "Enter / Space",
      action:
        "Opens the preview from the trigger, or activates Retry or Remove.",
    },
    {
      keys: "Esc",
      action: "Closes the preview and returns focus to the card it came from.",
    },
    {
      keys: "Enter (in the textarea)",
      action:
        "Sends the draft with its files, once nothing is uploading or failed.",
    },
  ],
  behaviors: [
    "The card is added the moment a file is chosen, before any bytes are sent, so the user sees it was picked up.",
    "Files can also arrive by paste and by drag and drop onto the composer. The Attach button remains the path that always works.",
    "Removing a file while it uploads cancels the upload.",
    "Limits on size, type and count are checked on selection and stated in the error, with the limit in the message.",
    "A failed upload never clears the draft text or the other files.",
  ],
  accessibility: [
    {
      topic: "Structure",
      detail:
        'The group is a list named "Attachments" and each card is a list item, so the count is announced.',
    },
    {
      topic: "Names",
      detail:
        'Every icon button names its file: "Remove claim-form.pdf", "Retry upload of kitchen-ceiling.jpg". Image thumbnails take their alt text from the file name.',
    },
    {
      topic: "Progress",
      detail:
        'A polite status line reports the count ("Uploading 1 of 2 files") and changes when uploads finish. Individual percentages are visible but not announced one by one.',
    },
    {
      topic: "Errors",
      detail:
        'The failure is announced with role="alert" and names the file. It is also written on the card, with an icon, not shown by color alone.',
    },
    {
      topic: "Focus on remove",
      detail:
        "Focus moves to the next attachment's Remove button, or to Attach when the list is empty.",
    },
    {
      topic: "Preview",
      detail:
        "A modal dialog titled with the file name. Focus is trapped while it is open and returns to the card on close.",
    },
  ],
  dos: [
    "Show the card immediately, then the progress.",
    "Say why an upload failed and offer Retry on the card.",
    "Keep Send focusable while uploads run, and explain why it is unavailable.",
    "Show the same card in the sent message that was in the composer.",
  ],
  donts: [
    "Don't show Remove only on hover. Touch and keyboard users need it.",
    "Don't nest the Remove button inside the preview button.",
    "Don't send a message while a file is still uploading or has failed.",
    "Don't announce every percent of progress to a screen reader.",
  ],
  related: ["composer", "message", "context-chips"],
  sources: [
    {
      label: "shadcn/ui Attachment",
      href: "https://ui.shadcn.com/docs/components/base/attachment",
    },
    {
      label: "WAI-ARIA APG: Dialog (Modal)",
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/",
    },
    {
      label: "NN/g: AI chatbot design guidelines",
      href: "https://www.nngroup.com/articles/ai-chatbots-design-guidelines/",
    },
  ],
};
