import type { Pattern } from "@/lib/patterns";

export const messageList: Pattern = {
  id: "message-list",
  name: "Message list",
  section: "conversation",
  summary:
    "The scrolling container for a thread. It follows a streaming reply only while the reader is at the end, and stops following the moment they scroll up.",
  anatomy: [
    {
      part: "Viewport",
      description:
        'The scrolling element. A focusable region named "Messages" so it can be scrolled from the keyboard.',
    },
    {
      part: "Items",
      description:
        "One wrapper per turn. The scroller measures each one to hold position, anchor a turn and track what is visible.",
    },
    {
      part: "Jump to latest",
      description:
        "A button over the bottom edge of the viewport. It is shown only when there is content below the fold.",
    },
    {
      part: "History loader",
      description:
        "A button or sentinel at the top that prepends earlier messages without moving what is on screen.",
    },
    {
      part: "Empty slot",
      description:
        "What fills the viewport before the first message: a line about what can be asked.",
    },
    {
      part: "Status region",
      description:
        "One visually hidden polite region outside the scroller. It carries every announcement for the thread.",
    },
  ],
  states: [
    {
      name: "Empty",
      description:
        "No messages. The empty slot fills the viewport and the jump button is absent.",
    },
    {
      name: "Following",
      description:
        "The reader is at the end. A new turn is scrolled into view and the viewport keeps pace with the reply as it grows.",
    },
    {
      name: "Released",
      description:
        "The reader scrolled up. The viewport stops moving, new content arrives below the fold and the jump button appears.",
    },
    {
      name: "Loading history",
      description:
        "Earlier messages are being fetched. A loader row sits at the top; when they arrive the scroll offset is corrected so the message being read stays put.",
    },
  ],
  keyboard: [
    {
      keys: "Tab",
      action:
        "Focuses the viewport, then the controls inside each message, then the jump button when it is shown, then the composer.",
    },
    {
      keys: "Arrow Up / Arrow Down / Page Up / Page Down / Space",
      action:
        "Scrolls the focused viewport. Any upward scroll releases following.",
    },
    {
      keys: "Home / End",
      action:
        "Scrolls to the start or the end. Reaching the end resumes following.",
    },
    {
      keys: "Enter / Space (on the jump button)",
      action: "Scrolls to the end and resumes following.",
    },
  ],
  behaviors: [
    "Following is decided by scroll position, not by a toggle: within a few pixels of the end means following.",
    "Wheel, touch drag, scrollbar drag and scroll keys all release following immediately, including in the middle of a streamed reply.",
    "Sending a message scrolls the person's own turn to the top of the viewport, so the reply is read from its first line.",
    "Prepending history never changes what is on screen. The offset is adjusted by the height that was added.",
    "The jump button removes itself from the tab order while it is hidden.",
  ],
  accessibility: [
    {
      topic: "Scrollable region",
      detail:
        'The viewport has tabindex="0", role="region" and a label, so keyboard users can scroll it and screen reader users can find it.',
    },
    {
      topic: "Announcements",
      detail:
        'Message Scroller puts role="log" on its content by default. A log is a live region, and a reply that streams inside it is read in fragments or, with aria-relevant="additions", announced as an empty placeholder and then never again. The demo overrides the content to role="list" with each item a listitem, and uses one separate role="status" region: "Assistant is replying" when a turn starts, then the whole reply once when it ends.',
    },
    {
      topic: "One live region",
      detail:
        "Use the log role or a separate status region, never both. Two live regions announce every reply twice.",
    },
    {
      topic: "Messages",
      detail:
        'Each turn is an article with a label such as "You said" or "Assistant said", so screen readers can move turn by turn.',
    },
    {
      topic: "Focus",
      detail:
        "Scrolling and streaming never move focus. After sending, focus stays in the composer. If the Load earlier button had focus when it is replaced by the loaded messages, focus moves to the viewport instead of dropping to the page.",
    },
    {
      topic: "Motion",
      detail:
        "The jump button scrolls smoothly by default. With reduced motion it jumps without animation and its own show and hide transition is removed.",
    },
  ],
  dos: [
    "Stop following as soon as the reader scrolls up.",
    "Show a jump button whenever there is unseen content below.",
    "Hold the scroll position when earlier messages are prepended.",
    "Make the viewport focusable and give it a name.",
  ],
  donts: [
    "Don't pull the reader back to the end while they are reading earlier text.",
    "Don't put a streaming reply inside a live region.",
    "Don't write a scroll listener and a ResizeObserver by hand when the scroller already does it.",
    "Don't hide the jump button behind hover.",
  ],
  related: ["message", "composer", "thinking-indicator"],
  sources: [
    {
      label: "shadcn/ui Message Scroller",
      href: "https://ui.shadcn.com/docs/components/base/message-scroller",
    },
    {
      label: "WAI-ARIA 1.2: log role",
      href: "https://www.w3.org/TR/wai-aria-1.2/#log",
    },
    {
      label: "NN/g: AI chatbot design guidelines",
      href: "https://www.nngroup.com/articles/ai-chatbots-design-guidelines/",
    },
  ],
};
