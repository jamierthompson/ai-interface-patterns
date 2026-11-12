"use client";

import {
  RiFileCopyLine,
  RiRefreshLine,
  RiThumbDownLine,
  RiThumbUpLine,
} from "@remixicon/react";
import { useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Marker, MarkerContent } from "@/components/ui/marker";
import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "submitted", label: "Submitted" },
  { id: "streaming", label: "Streaming" },
  { id: "complete", label: "Complete" },
  { id: "stopped", label: "Stopped" },
  { id: "error", label: "Error" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PROMPT = "What's open on the Riverside account?";

const REPLY =
  "The Riverside account has three open claims. Two are water damage from the March storm and are waiting on contractor estimates. The third is a liability claim opened last week; the adjuster has asked for photos before it can move forward.";
const PARTIAL = REPLY.slice(0, 118);

const ANNOUNCEMENT: Record<DemoState, string> = {
  submitted: "Thinking",
  streaming: "",
  complete: "Response complete",
  stopped: "Stopped",
  error: "",
};

const ACTIONS = [
  { label: "Copy", icon: RiFileCopyLine },
  { label: "Regenerate", icon: RiRefreshLine },
  { label: "Good response", icon: RiThumbUpLine },
  { label: "Bad response", icon: RiThumbDownLine },
];

export function MessageDemo() {
  const [picked, setPicked] = useState<DemoState>("complete");
  const chat = useScriptedChat(() => ({ text: REPLY }));

  // Streaming plays a real turn, so the look follows useChat from there on.
  const live = picked === "streaming";
  const state: DemoState = live ? messageLook(chat) : picked;

  function pick(next: DemoState) {
    setPicked(next);
    if (next === "streaming") chat.restart(PROMPT);
    else chat.reset();
  }

  const text = live
    ? chat.text
    : {
        submitted: "",
        streaming: "",
        complete: REPLY,
        stopped: PARTIAL,
        error: PARTIAL,
      }[state];
  const over = state === "complete" || state === "stopped" || state === "error";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Stopped and Error keep the partial reply. Nothing is cleared."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>{PROMPT}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said" data-state={state}>
          <MessageContent>
            {/* The turn's one live region. Streamed text is not in it. */}
            <span role="status" className="sr-only">
              {ANNOUNCEMENT[state]}
            </span>

            {state === "submitted" ? (
              <Marker>
                <MarkerContent className="shimmer motion-reduce:shimmer-none">
                  Thinking
                </MarkerContent>
              </Marker>
            ) : (
              <Bubble variant="ghost">
                <BubbleContent>
                  {text}
                  {state === "streaming" ? (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-foreground motion-reduce:animate-none"
                    />
                  ) : null}
                </BubbleContent>
              </Bubble>
            )}

            {state === "stopped" ? (
              <Marker>
                <MarkerContent>Stopped</MarkerContent>
              </Marker>
            ) : null}

            {state === "error" ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>The connection dropped</AlertTitle>
                <AlertDescription>
                  The reply above is incomplete.
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-fit"
                    onClick={() => pick("streaming")}
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}
            {over ? (
              <MessageFooter className="gap-1 px-0">
                {ACTIONS.map(({ label, icon: Icon }) => (
                  <Tooltip key={label}>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={label}
                          onClick={
                            label === "Regenerate"
                              ? () => pick("streaming")
                              : undefined
                          }
                        />
                      }
                    >
                      <Icon />
                    </TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                  </Tooltip>
                ))}
              </MessageFooter>
            ) : null}
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
