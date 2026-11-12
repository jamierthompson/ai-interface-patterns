"use client";

import { RiCheckLine, RiCircleLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

const STATES = [
  { id: "indeterminate", label: "Indeterminate" },
  { id: "steps", label: "Steps" },
  { id: "determinate", label: "Determinate" },
  { id: "backgrounded", label: "Backgrounded" },
  { id: "done", label: "Done" },
  { id: "interrupted", label: "Interrupted" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

/** How much is known about the run, which decides the form progress takes. */
type Mode = "indeterminate" | "steps" | "determinate";
type Phase = "running" | "backgrounded" | "done" | "interrupted";

interface Run {
  mode: Mode;
  phase: Phase;
  step: number;
  count: number;
  failed: boolean;
}

const TOTAL = 212;
const STEPS = [
  "Reading open claims on Riverside",
  "Grouping by cause of loss",
  "Checking reserves against estimates",
  "Writing the report",
];

const PRESETS: Record<DemoState, Run> = {
  indeterminate: run("indeterminate", "running"),
  steps: { ...run("steps", "running"), step: 1 },
  determinate: { ...run("determinate", "running"), count: 48 },
  backgrounded: { ...run("determinate", "backgrounded"), count: 48 },
  done: { ...run("determinate", "done"), count: TOTAL },
  interrupted: {
    ...run("determinate", "interrupted"),
    count: 131,
    failed: true,
  },
};

function run(mode: Mode, phase: Phase): Run {
  return { mode, phase, step: 0, count: 0, failed: false };
}

// Decorative everywhere it is used: the words beside it carry the meaning.
function Busy() {
  return (
    <Spinner
      role="presentation"
      aria-label={undefined}
      aria-hidden
      className="shrink-0 motion-reduce:animate-none"
    />
  );
}

export function GenerationProgressDemo() {
  const [current, setCurrent] = useState<Run>(PRESETS.determinate);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const { mode, phase, step, count, failed } = current;

  const active = phase === "running" || phase === "backgrounded";
  const state: DemoState = phase === "running" ? mode : phase;

  // The mock run. One timer at a time, cleared on every change.
  useEffect(() => {
    if (!active) return;

    function finish() {
      // "Run in background" is removed when the run ends. If focus was on it
      // (or anywhere in the card), keep it in the card instead of the body.
      if (cardRef.current?.contains(document.activeElement)) {
        requestAnimationFrame(() => primaryRef.current?.focus());
      }
      setCurrent((value) => ({ ...value, phase: "done", count: TOTAL }));
    }

    const timer = setTimeout(
      () => {
        if (mode === "indeterminate") {
          setCurrent((value) => ({ ...value, mode: "steps", step: 0 }));
        } else if (mode === "steps") {
          if (step + 1 >= STEPS.length) finish();
          else setCurrent((value) => ({ ...value, step: step + 1 }));
        } else if (count + 4 >= TOTAL) {
          finish();
        } else {
          setCurrent((value) => ({ ...value, count: count + 4 }));
        }
      },
      mode === "indeterminate" ? 2500 : mode === "steps" ? 1500 : 150,
    );
    return () => clearTimeout(timer);
  }, [active, mode, step, count]);

  // One button in one place for the whole run. It changes its label instead
  // of being replaced, so it keeps focus when the run ends on its own.
  const primary = active
    ? {
        label: "Stop",
        act: () =>
          setCurrent({ ...current, phase: "interrupted", failed: false }),
      }
    : phase === "interrupted"
      ? {
          label: "Resume",
          act: () => setCurrent({ ...current, phase: "running" }),
        }
      : {
          label: "Run again",
          act: () => setCurrent(run("indeterminate", "running")),
        };

  const announcement = !active
    ? phase === "done"
      ? "Report ready"
      : ""
    : phase === "backgrounded"
      ? "Running in the background"
      : mode === "indeterminate"
        ? "Starting the report"
        : mode === "steps"
          ? `Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`
          : `Reviewing ${TOTAL} claims`;

  const stoppedAt =
    mode === "determinate"
      ? `Stopped at ${count} of ${TOTAL} claims. The ${count} reviewed claims are kept.`
      : mode === "steps"
        ? `Stopped during step ${step + 1} of ${STEPS.length}. The finished steps are kept.`
        : "Stopped before any claims were read.";

  const bar = (
    <Progress
      aria-label="Reviewing claims"
      value={count}
      max={TOTAL}
      getAriaValueText={() => `${count} of ${TOTAL} claims`}
      className="motion-reduce:**:data-[slot=progress-indicator]:transition-none"
    >
      <ProgressLabel>Reviewing claims</ProgressLabel>
      <span className="ml-auto text-sm text-muted-foreground tabular-nums">
        {count} of {TOTAL}
      </span>
    </Progress>
  );

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={(next) => setCurrent(PRESETS[next])}
      hint="Stop the run and resume it, or send it to the background. Run again to watch it start from nothing."
    >
      <Card
        ref={cardRef}
        role="region"
        aria-labelledby="progress-title"
        className="mx-auto w-full max-w-lg"
      >
        <CardHeader>
          <CardTitle>
            <h3 id="progress-title">Claims backlog report</h3>
          </CardTitle>
          <CardDescription>
            Riverside · open claims over reserve
          </CardDescription>
        </CardHeader>

        <CardContent className="min-h-36 text-sm">
          {/* Announces the start, each step once, and the end. The running
              count is never in a live region. */}
          <span role="status" className="sr-only">
            {announcement}
          </span>

          {phase === "backgrounded" ? (
            <p>
              Running in the background. You can keep working; this card updates
              when the report is ready.
            </p>
          ) : null}

          {active && mode === "indeterminate" ? (
            <p className="flex items-center gap-2">
              <Busy />
              Connecting to the claims service…
            </p>
          ) : null}

          {active && mode === "steps" && phase === "backgrounded" ? (
            <p className="flex items-center gap-2">
              <Busy />
              Step {step + 1} of {STEPS.length}: {STEPS[step]}
            </p>
          ) : null}

          {phase === "running" && mode === "steps" ? (
            <ol className="flex flex-col gap-2">
              {STEPS.map((label, index) => {
                const status =
                  index < step
                    ? "Done"
                    : index === step
                      ? "In progress"
                      : "Waiting";
                return (
                  <li
                    key={label}
                    aria-current={index === step ? "step" : undefined}
                    className="flex items-start gap-2"
                  >
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                      {index < step ? (
                        <RiCheckLine aria-hidden className="size-4" />
                      ) : index === step ? (
                        <Busy />
                      ) : (
                        <RiCircleLine aria-hidden className="size-4" />
                      )}
                    </span>
                    <span
                      className={index === step ? "font-medium" : undefined}
                    >
                      {label}
                    </span>
                    <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                      {status}
                    </span>
                  </li>
                );
              })}
            </ol>
          ) : null}

          {active && mode === "determinate" ? bar : null}

          {phase === "done" ? (
            <p className="flex items-start gap-2">
              <RiCheckLine aria-hidden className="mt-0.5 size-4 shrink-0" />
              Report ready. {TOTAL} open claims reviewed, 37 over reserve.
            </p>
          ) : null}

          {phase === "interrupted" && failed ? (
            <div role="alert">
              <p className="font-medium text-destructive">
                The report did not finish
              </p>
              <p>
                The claims service stopped responding at {count} of {TOTAL}{" "}
                claims. The {count} reviewed claims are kept.
              </p>
            </div>
          ) : null}

          {phase === "interrupted" && !failed ? (
            <p role="status">{stoppedAt}</p>
          ) : null}
        </CardContent>

        <CardFooter className="flex-wrap gap-2">
          <Button
            ref={primaryRef}
            size="sm"
            variant={active ? "outline" : "default"}
            onClick={primary.act}
          >
            {primary.label}
          </Button>
          {active && mode !== "indeterminate" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setCurrent({
                  ...current,
                  phase: phase === "running" ? "backgrounded" : "running",
                })
              }
            >
              {phase === "running" ? "Run in background" : "Show progress"}
            </Button>
          ) : null}
        </CardFooter>
      </Card>
    </DemoFrame>
  );
}
