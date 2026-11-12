"use client";

import {
  RiCheckLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiThumbDownFill,
  RiThumbDownLine,
  RiThumbUpFill,
  RiThumbUpLine,
} from "@remixicon/react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "default", label: "Default" },
  { id: "copied", label: "Copied" },
  { id: "rated-good", label: "Rated good" },
  { id: "asking-why", label: "Asking why" },
  { id: "regenerating", label: "Regenerating" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PROMPT = "What is CL-20418 waiting on?";

const REPLIES = [
  "CL-20418 is waiting on a second contractor estimate. The first came in at $8,400, and the policy requires two estimates for any repair over $5,000. The adjuster requested the second on 12 March.",
  "The claim needs one more contractor estimate before it can be decided. Policy HO-4471-2291 asks for two estimates above $5,000 and only one, for $8,400, is on file. Priya Nair asked for the second on 12 March.",
];

const REASONS = [
  "Not accurate",
  "Cites the wrong policy",
  "Missed part of the question",
  "Too long",
  "Something else",
];

export function MessageActionsDemo() {
  const [version, setVersion] = useState(0);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState<"good" | "bad" | null>(null);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // Read by the scripted reply at request time, before a re-render could
  // pass it the new version.
  const versionRef = useRef(0);
  const chat = useScriptedChat(() => ({
    text: REPLIES[versionRef.current % REPLIES.length],
  }));
  const badRef = useRef<HTMLButtonElement>(null);

  // Submitted counts too: it is the moment between asking and the first token.
  const look = messageLook(chat);
  const regenerating = busy && (look === "submitted" || look === "streaming");
  const text = regenerating ? chat.text : REPLIES[version % REPLIES.length];

  // The check mark is temporary; the toast is what confirms the copy.
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const state: DemoState = regenerating
    ? "regenerating"
    : asking
      ? "asking-why"
      : copied
        ? "copied"
        : rating === "good"
          ? "rated-good"
          : "default";

  function copy() {
    // The clipboard can be unavailable (permissions, insecure context); the
    // demo confirms either way.
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    toast("Copied to clipboard");
  }

  function regenerate() {
    setCopied(false);
    setRating(null);
    setAsking(false);
    setNote("");
    versionRef.current += 1;
    setVersion(versionRef.current);
    setBusy(true);
    chat.restart(PROMPT);
  }

  function rate(next: "good" | "bad", pressed: boolean) {
    setRating(pressed ? next : null);
    setAsking(pressed && next === "bad");
    setNote(
      !pressed
        ? "Rating removed"
        : next === "good"
          ? "Marked as a good response"
          : "Marked as a bad response. You can say why.",
    );
  }

  function closeReasons(reason?: string) {
    setAsking(false);
    if (reason) setNote(`Thanks. Reason recorded: ${reason}.`);
    // The reason buttons are about to go; put focus back on the rating.
    badRef.current?.focus();
  }

  function onReasonsKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    closeReasons();
  }

  function pick(next: DemoState) {
    chat.reset();
    setBusy(false);
    setCopied(false);
    setRating(null);
    setAsking(false);
    setNote("");
    if (next === "copied") copy();
    if (next === "rated-good") rate("good", true);
    if (next === "asking-why") rate("bad", true);
    if (next === "regenerating") regenerate();
  }

  // While a new reply streams the buttons stay in the page, disabled, so a
  // keyboard user who pressed Regenerate still has focus on it afterward.
  const guard = (action: () => void) => () => {
    if (!regenerating) action();
  };
  const disabled = {
    "aria-disabled": regenerating || undefined,
    className: "aria-disabled:cursor-default aria-disabled:opacity-50",
  };

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Every button works. Press Bad response to be asked why; Esc closes the reasons and keeps the rating."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>{PROMPT}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said">
          <MessageContent>
            <Bubble variant="ghost">
              <BubbleContent>{text}</BubbleContent>
            </Bubble>

            <MessageFooter
              role="group"
              aria-label="Message actions"
              className="gap-1 px-0"
            >
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Copy"
                      {...disabled}
                      onClick={guard(copy)}
                    />
                  }
                >
                  {copied ? <RiCheckLine /> : <RiFileCopyLine />}
                </TooltipTrigger>
                <TooltipContent>Copy</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Regenerate"
                      {...disabled}
                      onClick={guard(regenerate)}
                    />
                  }
                >
                  <RiRefreshLine
                    className={
                      regenerating
                        ? "animate-spin motion-reduce:animate-none"
                        : undefined
                    }
                  />
                </TooltipTrigger>
                <TooltipContent>Regenerate</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Toggle
                      size="sm"
                      aria-label="Good response"
                      pressed={rating === "good"}
                      onPressedChange={(pressed) => {
                        if (!regenerating) rate("good", pressed);
                      }}
                      {...disabled}
                    />
                  }
                >
                  {/* Filled when pressed, so the state is not color alone. */}
                  {rating === "good" ? <RiThumbUpFill /> : <RiThumbUpLine />}
                </TooltipTrigger>
                <TooltipContent>Good response</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Toggle
                      ref={badRef}
                      size="sm"
                      aria-label="Bad response"
                      pressed={rating === "bad"}
                      onPressedChange={(pressed) => {
                        if (!regenerating) rate("bad", pressed);
                      }}
                      {...disabled}
                    />
                  }
                >
                  {rating === "bad" ? <RiThumbDownFill /> : <RiThumbDownLine />}
                </TooltipTrigger>
                <TooltipContent>Bad response</TooltipContent>
              </Tooltip>
            </MessageFooter>

            {asking ? (
              <fieldset className="min-w-0" onKeyDown={onReasonsKeyDown}>
                <legend className="mb-2 p-0 text-sm font-medium">
                  What was wrong with it? (optional)
                </legend>
                <div className="flex flex-wrap gap-2">
                  {REASONS.map((reason) => (
                    <Button
                      key={reason}
                      variant="outline"
                      size="sm"
                      onClick={() => closeReasons(reason)}
                    >
                      {reason}
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => closeReasons()}
                  >
                    Skip
                  </Button>
                </div>
              </fieldset>
            ) : null}

            {/* Always mounted so the first rating is announced too. */}
            <p role="status" className="min-h-5 text-sm text-muted-foreground">
              {regenerating ? "Writing a new reply" : note}
            </p>
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
