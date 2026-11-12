"use client";

import {
  RiCheckLine,
  RiCloseLine,
  RiForbidLine,
  RiSearchLine,
  RiTimeLine,
} from "@remixicon/react";
import { useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import { Spinner } from "@/components/ui/spinner";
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

const STATES = [
  { id: "input-streaming", label: "Preparing" },
  { id: "input-available", label: "Running" },
  { id: "approval-requested", label: "Needs approval" },
  { id: "output-available", label: "Completed" },
  { id: "output-error", label: "Error" },
  { id: "output-denied", label: "Denied" },
] as const;
type ToolState = (typeof STATES)[number]["id"];

const INPUT = JSON.stringify(
  { query: "water damage", account: "Riverside", status: "open" },
  null,
  2,
);
const OUTPUT = JSON.stringify(
  { matches: 2, claims: ["CL-20418", "CL-20455"] },
  null,
  2,
);

// One word and one glyph per state. Color is never the only signal.
// Trace's "pending" style dims the row to 60%, which fails contrast, so a row
// that is waiting on the person is left at full strength.
const STATUS: Record<
  ToolState,
  { word: string; title: string; line?: "running" | "error" | "pending" }
> = {
  "input-streaming": {
    word: "Preparing",
    title: "Preparing claim search",
    line: "running",
  },
  "input-available": {
    word: "Running",
    title: "Searching claims for “water damage”",
    line: "running",
  },
  "approval-requested": {
    word: "Needs approval",
    title: "Search claims for “water damage”",
  },
  "output-available": {
    word: "Completed",
    title: "Searched claims for “water damage”",
  },
  "output-error": {
    word: "Error",
    title: "Claim search failed",
    line: "error",
  },
  "output-denied": {
    word: "Denied",
    title: "Claim search was not run",
  },
};

function StatusGlyph({ state }: { state: ToolState }) {
  if (state === "input-streaming" || state === "input-available")
    // Decorative here: the word beside it and the status region carry the meaning.
    return <Spinner role="presentation" aria-label={undefined} aria-hidden />;
  if (state === "approval-requested") return <RiTimeLine />;
  if (state === "output-error") return <RiCloseLine />;
  if (state === "output-denied") return <RiForbidLine />;
  return <RiCheckLine />;
}

// Error and approval open by themselves; everything else stays collapsed.
const opensItself = (state: ToolState) =>
  state === "approval-requested" || state === "output-error";

export function ToolCallCardDemo() {
  const [state, setState] = useState<ToolState>("output-available");
  const [open, setOpen] = useState(false);
  const status = STATUS[state];
  const running = state === "input-streaming" || state === "input-available";

  function pick(next: ToolState) {
    setState(next);
    setOpen(opensItself(next));
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Click the row to see its input and output. Error and approval open by themselves."
    >
      <div className="mx-auto w-full max-w-xl">
        {/* The announcement for the state change, once, politely. */}
        <span role="status" className="sr-only">
          {status.title}
        </span>
        <Trace
          role="group"
          aria-label={status.title}
          aria-busy={running || undefined}
          data-state={state}
        >
          <TraceCollapsible open={open} onOpenChange={setOpen}>
            <TraceCollapsibleTrigger>
              <TraceLine status={status.line}>
                <TraceIcon>
                  <RiSearchLine />
                </TraceIcon>
                <TraceTitle>{status.title}</TraceTitle>
                {/* Full-strength muted text: the default 70% tint fails AA contrast. */}
                <TraceDescription className="flex items-center gap-1 text-muted-foreground">
                  <StatusGlyph state={state} />
                  {status.word}
                </TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Input</span>
                {state === "input-streaming" ? (
                  <p className="text-sm">No input yet</p>
                ) : (
                  <CodeBlock size="sm">
                    <CodeBlockContent>{INPUT}</CodeBlockContent>
                  </CodeBlock>
                )}
              </div>

              {state === "approval-requested" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-foreground">
                    Allow this search?
                  </span>
                  <Button size="sm" onClick={() => pick("input-available")}>
                    Allow once
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pick("output-denied")}
                  >
                    Deny
                  </Button>
                </div>
              ) : null}

              {state === "output-available" ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium">Output</span>
                  <CodeBlock size="sm">
                    <CodeBlockContent>{OUTPUT}</CodeBlockContent>
                  </CodeBlock>
                </div>
              ) : null}

              {state === "output-error" ? (
                <div className="flex flex-col items-start gap-2">
                  <p role="alert" className="text-sm text-destructive">
                    The claims service timed out after 30 seconds.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pick("input-available")}
                  >
                    Retry
                  </Button>
                </div>
              ) : null}

              {state === "output-denied" ? (
                <p className="text-sm">You denied this search.</p>
              ) : null}
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </div>
    </DemoFrame>
  );
}
