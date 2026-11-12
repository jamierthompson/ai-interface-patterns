"use client";

import { RiBrainLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "thinking", label: "Thinking" },
  { id: "collapsed", label: "Collapsed" },
  { id: "expanded", label: "Expanded" },
  { id: "none", label: "No reasoning" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const REASONING = [
  "The question is whether CL-20418 can be paid this week. Payment needs an approved estimate, and the policy sets the approval rule, so check the policy first.",
  "Policy HO-4471-2291, section 6.2: repairs over $5,000 need two independent estimates. The estimate on file is $8,400, so one is not enough.",
  "Adjuster notes from 12 March show a second estimate was requested and has not come back. Without it the claim cannot be approved, so it cannot be paid this week unless the estimate arrives and is reviewed in time.",
];
const REASONING_TEXT = REASONING.join("\n\n");

const ANSWER =
  "Not as it stands. CL-20418 needs a second contractor estimate before it can be approved, because the first is over the policy's $5,000 threshold. The adjuster asked for it on 12 March and it has not arrived. If it comes in by Wednesday, payment this week is still possible.";

const PRESET_SECONDS = 6;

const PROMPT = "Can CL-20418 be paid this week?";

export function ReasoningDisclosureDemo() {
  // "live" plays a real turn; "preset" and "none" show a finished one.
  const [phase, setPhase] = useState<"live" | "preset" | "none">("preset");
  const [open, setOpen] = useState(false);
  // Once the reader has toggled the row it no longer opens or closes by itself.
  const [touched, setTouched] = useState(false);
  const [seconds, setSeconds] = useState(PRESET_SECONDS);
  const chat = useScriptedChat(
    () => ({ reasoning: REASONING_TEXT, text: ANSWER }),
    { delayMs: 40, latencyMs: 300 },
  );

  // Thinking lasts until the reasoning part's own state is done. The chat
  // status is still streaming then, because the answer follows in the same
  // message.
  const reasoningPart = chat.assistant?.parts.find(
    (part) => part.type === "reasoning",
  );
  const thinking =
    phase === "live" && !chat.stopped && reasoningPart?.state !== "done";

  // The elapsed-time counter.
  useEffect(() => {
    if (!thinking) return;
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, [thinking]);

  // Reasoning has ended and the answer starts: the row closes, unless the
  // reader has already made their own choice.
  const wasThinking = useRef(false);
  useEffect(() => {
    if (wasThinking.current && !thinking && !touched) setOpen(false);
    wasThinking.current = thinking;
  }, [thinking, touched]);

  const state: DemoState =
    phase === "none"
      ? "none"
      : thinking
        ? "thinking"
        : open
          ? "expanded"
          : "collapsed";

  function pick(next: DemoState) {
    setTouched(false);
    if (next === "thinking") {
      setPhase("live");
      setOpen(true);
      setSeconds(0);
      chat.restart(PROMPT);
      return;
    }
    setPhase(next === "none" ? "none" : "preset");
    setOpen(next === "expanded");
    setSeconds(PRESET_SECONDS);
    chat.reset();
  }

  const duration = `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  const shown = phase === "live" ? chat.reasoning : REASONING_TEXT;
  const answerText = phase === "live" ? chat.text : ANSWER;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Press Thinking and leave it alone: the row closes when the answer starts. Toggle it yourself first and it stays as you left it."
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
            {/* Start and end are announced once each. The reasoning text and
                the running counter are not. */}
            <span role="status" className="sr-only">
              {phase === "none"
                ? ""
                : thinking
                  ? "Thinking"
                  : `Thought for ${duration}`}
            </span>

            {phase === "none" ? null : (
              <Trace>
                <TraceCollapsible
                  open={open}
                  onOpenChange={(next) => {
                    setOpen(next);
                    setTouched(true);
                  }}
                >
                  <TraceCollapsibleTrigger>
                    <TraceLine status={thinking ? "running" : undefined}>
                      <TraceIcon>
                        <RiBrainLine />
                      </TraceIcon>
                      <TraceTitle>
                        {thinking ? "Thinking" : `Thought for ${duration}`}
                      </TraceTitle>
                      {thinking ? (
                        // Full-strength muted text: the default 70% tint fails AA contrast.
                        <TraceDescription className="text-muted-foreground">
                          {seconds}s
                        </TraceDescription>
                      ) : null}
                    </TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent className="flex flex-col gap-3 text-sm">
                    {shown.split("\n\n").map((paragraph, index) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: paragraphs only ever append while streaming
                      <p key={index}>{paragraph}</p>
                    ))}
                    {thinking ? null : (
                      <p className="text-xs">
                        A summary of the model's working. It may not match how
                        the answer was actually produced.
                      </p>
                    )}
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              </Trace>
            )}

            {answerText ? (
              <Bubble variant="ghost">
                <BubbleContent>{answerText}</BubbleContent>
              </Bubble>
            ) : null}
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
