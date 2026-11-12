"use client";

import { RiAlertLine, RiErrorWarningLine } from "@remixicon/react";
import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "normal", label: "Normal" },
  { id: "warning", label: "Warning" },
  { id: "full", label: "Full" },
  { id: "unknown", label: "Unknown" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const LIMIT = 200_000;
const WARN_AT = 80;
/** Parts of the window the conversation cannot shrink. */
const FIXED = [
  { label: "Instructions and tools", tokens: 6_200 },
  { label: "Attached files (3)", tokens: 31_000 },
];
const FIXED_TOTAL = FIXED.reduce((sum, row) => sum + row.tokens, 0);
const PER_MESSAGE = 9_000;

/** Conversation tokens for each forced state. Null: the model reports nothing. */
const PRESETS: Record<DemoState, number | null> = {
  normal: 46_800,
  warning: 130_800,
  full: LIMIT - FIXED_TOTAL,
  unknown: null,
};

const number = new Intl.NumberFormat("en-US");

export function ContextMeterDemo() {
  const [conversation, setConversation] = useState<number | null>(
    PRESETS.normal,
  );
  const [compacting, setCompacting] = useState(false);
  const [notice, setNotice] = useState("");

  const used = conversation === null ? null : FIXED_TOTAL + conversation;
  const percent = used === null ? null : Math.round((used / LIMIT) * 100);

  const state: DemoState =
    percent === null
      ? "unknown"
      : percent >= 100
        ? "full"
        : percent >= WARN_AT
          ? "warning"
          : "normal";

  // Mock compaction: earlier messages are replaced by a summary a third the size.
  useEffect(() => {
    if (!compacting || conversation === null) return;
    const next = Math.round(conversation * 0.3);
    const timer = setTimeout(() => {
      setCompacting(false);
      setConversation(next);
      setNotice(
        `Earlier messages summarized. ${Math.round(((FIXED_TOTAL + next) / LIMIT) * 100)}% of context used.`,
      );
    }, 1600);
    return () => clearTimeout(timer);
  }, [compacting, conversation]);

  function pick(next: DemoState) {
    setConversation(PRESETS[next]);
    setCompacting(false);
    setNotice("");
  }

  const full = state === "full";

  function addMessage() {
    if (full || compacting) return;
    setNotice("");
    setConversation((current) =>
      current === null
        ? current
        : Math.min(current + PER_MESSAGE, LIMIT - FIXED_TOTAL),
    );
  }

  function compact() {
    if (compacting) return;
    setCompacting(true);
    setNotice("Summarizing earlier messages");
  }

  const rows =
    conversation === null || used === null
      ? []
      : [
          ...FIXED,
          { label: "Conversation", tokens: conversation },
          { label: "Free", tokens: LIMIT - used },
        ];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Send messages until the warning appears, open the breakdown, then summarize to free space."
    >
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        {/* Results of actions. The warning and full messages below announce themselves. */}
        <span role="status" className="sr-only">
          {notice}
        </span>

        {percent === null || used === null ? (
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">Context used</h3>
            <p className="text-sm text-muted-foreground">
              Not reported by this model. The thread still has a limit; a notice
              appears if a message does not fit.
            </p>
          </div>
        ) : (
          <>
            <Progress
              aria-label="Context used"
              value={percent}
              aria-valuetext={`${number.format(used)} of ${number.format(LIMIT)} tokens, ${percent} percent`}
              className={cn(
                "gap-x-3 gap-y-2",
                full && "**:data-[slot=progress-indicator]:bg-destructive",
              )}
            >
              <ProgressLabel>Context used</ProgressLabel>
              <span className="ml-auto text-sm text-muted-foreground tabular-nums">
                {number.format(used)} of {number.format(LIMIT)} · {percent}%
              </span>
            </Progress>

            {/* Mounted in every state so a change of text is announced. */}
            <p role="status" className="flex min-h-5 items-start gap-2 text-sm">
              {state === "warning" ? (
                <>
                  <RiAlertLine
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  Context is nearly full. Replies may start to miss details from
                  early in the thread.
                </>
              ) : null}
            </p>
            {full ? (
              <p
                role="alert"
                className="flex items-start gap-2 text-sm text-destructive"
              >
                <RiErrorWarningLine
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                Context is full. Summarize earlier messages to keep going.
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              {/* A popover, not a hover card: it opens on hover, but also on
                  click, tap, Enter and Space. */}
              <Popover>
                <PopoverTrigger
                  openOnHover
                  render={<Button variant="outline" size="sm" />}
                >
                  Breakdown
                </PopoverTrigger>
                <PopoverContent align="start" className="w-72 max-w-[90vw]">
                  <PopoverHeader>
                    <PopoverTitle>Context breakdown</PopoverTitle>
                    <PopoverDescription>
                      {number.format(LIMIT)} token window
                    </PopoverDescription>
                  </PopoverHeader>
                  <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5">
                    {rows.map((row) => (
                      <div key={row.label} className="contents">
                        <dt>{row.label}</dt>
                        <dd className="text-right tabular-nums">
                          {number.format(row.tokens)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </PopoverContent>
              </Popover>

              <Button
                variant={state === "normal" ? "outline" : "default"}
                size="sm"
                className="aria-disabled:cursor-default"
                aria-disabled={compacting || undefined}
                onClick={compact}
              >
                {compacting ? (
                  <Spinner
                    role="presentation"
                    aria-label={undefined}
                    aria-hidden
                    className="motion-reduce:animate-none"
                  />
                ) : null}
                {compacting ? "Summarizing…" : "Summarize earlier messages"}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t pt-4">
              <Button
                variant="ghost"
                size="sm"
                className="aria-disabled:cursor-default aria-disabled:opacity-50"
                aria-disabled={full || compacting || undefined}
                onClick={addMessage}
              >
                Send another message
              </Button>
              <span className="text-xs text-muted-foreground">
                Adds {number.format(PER_MESSAGE)} tokens to the thread.
              </span>
            </div>
          </>
        )}
      </div>
    </DemoFrame>
  );
}
