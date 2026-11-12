"use client";

import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiPencilLine,
  RiRefreshLine,
} from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "single", label: "Single version" },
  { id: "multiple", label: "Multiple versions" },
  { id: "regenerating", label: "Regenerating" },
  { id: "editing", label: "Editing" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PROMPT =
  "Draft a note to the policyholder about the delay on claim CL-20418.";

const REPLIES = [
  "Dear Ms Okafor, your claim CL-20418 is waiting on the contractor's estimate, which we expect by Friday. Once it arrives, your adjuster will review it within two working days. We are sorry for the delay.",
  "Hello Ms Okafor. A quick update on CL-20418: we cannot move forward until the repair estimate arrives. The contractor has told us to expect it on Friday. You do not need to do anything.",
  "Ms Okafor, we know CL-20418 has taken longer than we said it would. The missing piece is the contractor's estimate, due Friday. Your adjuster, Dana Whitfield, will call you by Tuesday with a decision.",
  "Update on CL-20418: the estimate from Harlow Restoration is due Friday. A decision follows within two working days. Reply to this note if your contact details have changed.",
];

/** One version of the user's message, with every reply written for it. */
interface Turn {
  prompt: string;
  replies: string[];
  /** Index of the reply on screen. */
  shown: number;
}

const turn = (count: number, shown: number): Turn => ({
  prompt: PROMPT,
  replies: REPLIES.slice(0, count),
  shown,
});

interface PickerProps {
  label: string;
  index: number;
  count: number;
  busy: boolean;
  onChange: (index: number) => void;
}

function BranchPicker({ label, index, count, busy, onChange }: PickerProps) {
  const atStart = busy || index === 0;
  const atEnd = busy || index === count - 1;

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls; this is a pager.
    <div role="group" aria-label={label} className="flex items-center">
      {/* aria-disabled, not disabled: a button that reaches the end keeps focus. */}
      <Button
        variant="ghost"
        size="icon-xs"
        className="aria-disabled:cursor-default aria-disabled:opacity-50"
        aria-label="Previous version"
        aria-disabled={atStart || undefined}
        onClick={() => {
          if (!atStart) onChange(index - 1);
        }}
      >
        <RiArrowLeftSLine />
      </Button>
      <span className="min-w-9 text-center text-xs text-muted-foreground tabular-nums">
        <span aria-hidden="true">
          {index + 1} / {count}
        </span>
        <span className="sr-only">
          Version {index + 1} of {count}
        </span>
      </span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="aria-disabled:cursor-default aria-disabled:opacity-50"
        aria-label="Next version"
        aria-disabled={atEnd || undefined}
        onClick={() => {
          if (!atEnd) onChange(index + 1);
        }}
      >
        <RiArrowRightSLine />
      </Button>
    </div>
  );
}

export function BranchPickerDemo() {
  const [turns, setTurns] = useState<Turn[]>([turn(3, 1)]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(PROMPT);
  const [notice, setNotice] = useState("");
  const editButton = useRef<HTMLButtonElement>(null);
  const editField = useRef<HTMLTextAreaElement>(null);

  const current = turns[turnIndex];
  // While a reply is being written the picker already counts it.
  const replyCount = current.replies.length + (generating ? 1 : 0);
  const replyIndex = generating ? replyCount - 1 : current.shown;

  const state: DemoState = editing
    ? "editing"
    : generating
      ? "regenerating"
      : turns.length > 1 || current.replies.length > 1
        ? "multiple"
        : "single";

  // The mock model finishes a new version after a moment.
  useEffect(() => {
    if (!generating) return;
    const timer = setTimeout(() => {
      setTurns((all) =>
        all.map((item, index) => {
          if (index !== turnIndex) return item;
          const reply = REPLIES[item.replies.length % REPLIES.length];
          return {
            ...item,
            replies: [...item.replies, reply],
            shown: item.replies.length,
          };
        }),
      );
      setGenerating(false);
      setNotice(`Version ${replyCount} of ${replyCount} ready`);
    }, 1600);
    return () => clearTimeout(timer);
  }, [generating, turnIndex, replyCount]);

  function pick(next: DemoState) {
    setTurns([next === "multiple" ? turn(3, 1) : turn(1, 0)]);
    setTurnIndex(0);
    setGenerating(next === "regenerating");
    setEditing(next === "editing");
    setDraft(PROMPT);
    setNotice("");
  }

  function showReply(index: number) {
    setTurns((all) =>
      all.map((item, at) =>
        at === turnIndex ? { ...item, shown: index } : item,
      ),
    );
    setNotice(`Reply version ${index + 1} of ${current.replies.length}`);
  }

  function showTurn(index: number) {
    setTurnIndex(index);
    setNotice(`Message version ${index + 1} of ${turns.length}`);
  }

  function regenerate() {
    if (generating) return;
    setGenerating(true);
    setNotice("Writing a new version");
  }

  function startEdit() {
    if (generating) return;
    flushSync(() => {
      setDraft(current.prompt);
      setEditing(true);
    });
    editField.current?.focus();
  }

  function closeEdit(apply: () => void) {
    flushSync(apply);
    // The form is gone; focus returns to the button that opened it.
    editButton.current?.focus();
  }

  const text = draft.trim();
  const canSave = text !== "" && text !== current.prompt;

  function save(event?: FormEvent) {
    event?.preventDefault();
    if (!canSave) return;
    closeEdit(() => {
      // The edit is a new sibling. The original and its replies are kept.
      setTurns((all) => [...all, { prompt: text, replies: [], shown: 0 }]);
      setTurnIndex(turns.length);
      setEditing(false);
      setGenerating(true);
      setNotice(
        `Message version ${turns.length + 1} of ${turns.length + 1}. Writing a reply.`,
      );
    });
  }

  function cancel() {
    closeEdit(() => setEditing(false));
  }

  function onEditKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      save();
    }
    if (event.key === "Escape") cancel();
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Regenerate to add a version, page with the arrows, then edit the message to branch the thread."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <span role="status" className="sr-only">
          {notice}
        </span>

        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            {editing ? (
              <form
                aria-label="Edit message"
                onSubmit={save}
                className="flex w-full flex-col gap-2"
              >
                <Textarea
                  ref={editField}
                  aria-label="Message"
                  aria-describedby="branch-edit-help"
                  rows={3}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={onEditKeyDown}
                />
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <p
                    id="branch-edit-help"
                    className="mr-auto text-xs text-muted-foreground"
                  >
                    The original stays as version {turnIndex + 1}.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={cancel}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="aria-disabled:cursor-default aria-disabled:opacity-50"
                    aria-disabled={canSave ? undefined : true}
                  >
                    Save and resend
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <Bubble align="end">
                  <BubbleContent>{current.prompt}</BubbleContent>
                </Bubble>
                <MessageFooter className="gap-1 px-0">
                  {turns.length > 1 ? (
                    <BranchPicker
                      label="Message versions"
                      index={turnIndex}
                      count={turns.length}
                      busy={generating}
                      onChange={showTurn}
                    />
                  ) : null}
                  <Button
                    ref={editButton}
                    variant="ghost"
                    size="icon-xs"
                    className="aria-disabled:cursor-default aria-disabled:opacity-50"
                    aria-label="Edit message"
                    aria-disabled={generating || undefined}
                    onClick={startEdit}
                  >
                    <RiPencilLine />
                  </Button>
                </MessageFooter>
              </>
            )}
          </MessageContent>
        </Message>

        <Message
          role="article"
          aria-label="Assistant said"
          aria-busy={generating || undefined}
        >
          <MessageContent>
            <Bubble variant="ghost">
              <BubbleContent>
                {generating ? (
                  <span className="flex items-center gap-2">
                    <Spinner
                      role="presentation"
                      aria-label={undefined}
                      aria-hidden
                      className="motion-reduce:animate-none"
                    />
                    Writing version {replyCount}…
                  </span>
                ) : (
                  current.replies[current.shown]
                )}
              </BubbleContent>
            </Bubble>
            <MessageFooter className="gap-1 px-0">
              {replyCount > 1 ? (
                <BranchPicker
                  label="Reply versions"
                  index={replyIndex}
                  count={replyCount}
                  busy={generating}
                  onChange={showReply}
                />
              ) : null}
              <Button
                variant="ghost"
                size="xs"
                className="aria-disabled:cursor-default aria-disabled:opacity-50"
                aria-disabled={generating || editing || undefined}
                onClick={() => {
                  if (!editing) regenerate();
                }}
              >
                <RiRefreshLine />
                Regenerate
              </Button>
            </MessageFooter>
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
