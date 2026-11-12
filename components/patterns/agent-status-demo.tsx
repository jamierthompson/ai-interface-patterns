"use client";

import {
  RiCheckLine,
  RiCloseLine,
  RiPauseLine,
  RiPlayLine,
  RiQuestionLine,
  RiRestartLine,
  RiStopLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const STATES = [
  { id: "working", label: "Working" },
  { id: "needs-input", label: "Needs input" },
  { id: "paused", label: "Paused" },
  { id: "done", label: "Done" },
  { id: "failed", label: "Failed" },
  { id: "stopped", label: "Stopped" },
] as const;
type RunState = (typeof STATES)[number]["id"];

const STEPS = [
  "Reading open claims on Riverside",
  "Pulling invoices from the document store",
  "Matching invoices to CL-20418",
  "Checking totals against the reserve",
  "Flagging mismatches for the adjuster",
  "Writing the reconciliation note",
];

// Where the switcher drops the run for each state.
const PRESETS: Record<RunState, { step: number; elapsed: number }> = {
  working: { step: 1, elapsed: 38 },
  "needs-input": { step: 3, elapsed: 127 },
  paused: { step: 2, elapsed: 84 },
  done: { step: STEPS.length - 1, elapsed: 312 },
  failed: { step: 1, elapsed: 71 },
  stopped: { step: 2, elapsed: 84 },
};

const WORD: Record<RunState, string> = {
  working: "Working",
  "needs-input": "Needs input",
  paused: "Paused",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function StatusGlyph({ state }: { state: RunState }) {
  if (state === "working")
    // Decorative: the word beside it and the status region carry the meaning.
    return (
      <Spinner
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className="motion-reduce:animate-none"
      />
    );
  if (state === "needs-input") return <RiQuestionLine className="size-4" />;
  if (state === "paused") return <RiPauseLine className="size-4" />;
  if (state === "done") return <RiCheckLine className="size-4" />;
  if (state === "failed") return <RiCloseLine className="size-4" />;
  return <RiStopLine className="size-4" />;
}

export function AgentStatusDemo() {
  const [state, setState] = useState<RunState>("working");
  const [step, setStep] = useState(PRESETS.working.step);
  const [elapsed, setElapsed] = useState(PRESETS.working.elapsed);
  const statusRef = useRef<HTMLParagraphElement>(null);

  // The clock counts working time only.
  useEffect(() => {
    if (state !== "working") return;
    const timer = setInterval(() => setElapsed((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, [state]);

  // The mock run moves on a step at a time and then finishes.
  useEffect(() => {
    if (state !== "working") return;
    const timer = setTimeout(() => {
      if (step + 1 >= STEPS.length) setState("done");
      else setStep(step + 1);
    }, 2500);
    return () => clearTimeout(timer);
  }, [state, step]);

  function pick(next: RunState) {
    setState(next);
    setStep(PRESETS[next].step);
    setElapsed(PRESETS[next].elapsed);
  }

  // For controls that remove themselves: keep focus in the bar, on the status.
  function go(next: RunState) {
    setState(next);
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  function restart() {
    setStep(0);
    setElapsed(0);
    go("working");
  }

  const position = `Step ${step + 1} of ${STEPS.length}`;
  const detail = {
    working: `${position}: ${STEPS[step]}`,
    "needs-input": `${position} is waiting on you: which amount to use for CL-20418.`,
    paused: `Paused before ${position.toLowerCase()}: ${STEPS[step]}`,
    done: `All ${STEPS.length} steps finished.`,
    failed: `${position} failed: the document store did not respond after 30 seconds.`,
    stopped: `Stopped by you. ${step} of ${STEPS.length} steps finished. The rest did not run.`,
  }[state];

  // Blocked on a person: announced assertively. Everything else is polite.
  const blocking = state === "needs-input" || state === "failed";
  const running = state === "working" || state === "paused";
  const finished = state === "done" || state === "stopped";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Pause, resume and stop the run. In Needs input, follow the link to the question and answer it."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        {/* One polite announcement per transition. The clock is kept out of it. */}
        <span role="status" className="sr-only">
          {blocking ? "" : `${WORD[state]}. ${detail}`}
        </span>

        <section
          aria-label="Agent run status"
          data-state={state}
          className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-start"
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <span aria-hidden className="mt-0.5 flex shrink-0">
              <StatusGlyph state={state} />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <p
                ref={statusRef}
                tabIndex={-1}
                className="w-fit rounded-md text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {WORD[state]}
              </p>
              {/* Keyed so the alert is a new node, which is what gets announced. */}
              <p
                key={state}
                role={blocking ? "alert" : undefined}
                className="text-sm text-muted-foreground"
              >
                {detail}{" "}
                {state === "needs-input" ? (
                  // A real in-page link. The target has tabindex -1, so focus
                  // follows the scroll position.
                  <a
                    href="#agent-status-question"
                    className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Go to question
                  </a>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                <Badge variant="outline">Mode: Asks before edits</Badge>
                <span>
                  Elapsed <span className="tabular-nums">{clock(elapsed)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {/* One button whose label changes, so focus stays on it across pause and resume. */}
            {running ? (
              <Button
                key="pause"
                size="sm"
                variant="outline"
                onClick={() =>
                  setState(state === "working" ? "paused" : "working")
                }
              >
                {state === "working" ? (
                  <RiPauseLine aria-hidden />
                ) : (
                  <RiPlayLine aria-hidden />
                )}
                {state === "working" ? "Pause" : "Resume"}
              </Button>
            ) : null}
            {running || state === "needs-input" ? (
              <Button
                key="stop"
                size="sm"
                variant="outline"
                onClick={() => go("stopped")}
              >
                <RiStopLine aria-hidden />
                Stop
              </Button>
            ) : null}
            {finished ? (
              <Button size="sm" variant="outline" onClick={restart}>
                <RiRestartLine aria-hidden />
                Run again
              </Button>
            ) : null}
            {state === "failed" ? (
              <Button size="sm" variant="outline" onClick={() => go("working")}>
                <RiRestartLine aria-hidden />
                Retry
              </Button>
            ) : null}
          </div>
        </section>

        {state === "needs-input" ? (
          <div
            id="agent-status-question"
            tabIndex={-1}
            className="flex flex-col gap-3 rounded-lg border p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <h3 className="text-sm font-medium">
              Which amount should the reserve check use for CL-20418?
            </h3>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => go("working")}>
                Adjuster report, $7,150
              </Button>
              <Button size="sm" variant="outline" onClick={() => go("working")}>
                Contractor estimate, $8,400
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </DemoFrame>
  );
}
