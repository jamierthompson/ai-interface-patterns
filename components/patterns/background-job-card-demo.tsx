"use client";

import {
  RiCheckLine,
  RiCloseLine,
  RiQuestionLine,
  RiStopCircleLine,
  RiTimeLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

const STATES = [
  { id: "queued", label: "Queued" },
  { id: "running", label: "Running" },
  { id: "needs-input", label: "Needs input" },
  { id: "done", label: "Done" },
  { id: "failed", label: "Failed" },
  { id: "stopped", label: "Stopped" },
] as const;
type JobState = (typeof STATES)[number]["id"];

const TITLE = "Reconcile Riverside claims against policy records";
const TOTAL = 840;
const STEP = 42;
const POLICIES = ["HO-4471-2291", "HO-4471-3050"];

// Where the count sits when a state is forced from the switcher.
const CHECKED: Record<JobState, number> = {
  queued: 0,
  running: 294,
  "needs-input": 420,
  done: TOTAL,
  failed: 546,
  stopped: 294,
};

const WORD: Record<JobState, string> = {
  queued: "Queued",
  running: "Running",
  "needs-input": "Needs input",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
};

const RESULT = "840 claims checked. 12 mismatches flagged for an adjuster.";

function StatusGlyph({ state }: { state: JobState }) {
  if (state === "running")
    // Decorative: the word beside it and the status region carry the meaning.
    return (
      <Spinner
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className="motion-reduce:animate-none"
      />
    );
  if (state === "queued") return <RiTimeLine aria-hidden />;
  if (state === "needs-input") return <RiQuestionLine aria-hidden />;
  if (state === "failed") return <RiCloseLine aria-hidden />;
  if (state === "stopped") return <RiStopCircleLine aria-hidden />;
  return <RiCheckLine aria-hidden />;
}

export function BackgroundJobCardDemo() {
  const [state, setState] = useState<JobState>("running");
  const [checked, setChecked] = useState(CHECKED.running);
  const [answer, setAnswer] = useState<string | null>(null);
  const detailRef = useRef<HTMLParagraphElement>(null);

  // A queued job is picked up by a worker after a moment.
  useEffect(() => {
    if (state !== "queued") return;
    const timer = setTimeout(() => setState("running"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  // The mock run advances by itself and finishes at the total.
  useEffect(() => {
    if (state !== "running") return;
    const timer = setInterval(() => {
      setChecked((current) => {
        const next = Math.min(current + STEP, TOTAL);
        if (next >= TOTAL) setState("done");
        return next;
      });
    }, 500);
    return () => clearInterval(timer);
  }, [state]);

  function pick(next: JobState) {
    setState(next);
    setChecked(CHECKED[next]);
    setAnswer(null);
  }

  function resolve(policy: string) {
    setAnswer(policy);
    setState("running");
    // The answer buttons are about to unmount. Move focus to the detail line
    // so it is not dropped to the body.
    requestAnimationFrame(() => detailRef.current?.focus());
  }

  // One button whose label follows the state. Because the element is never
  // swapped for another, keyboard focus stays on it from Stop to Resume.
  const control = {
    queued: { label: "Stop", run: () => setState("stopped") },
    running: { label: "Stop", run: () => setState("stopped") },
    "needs-input": { label: "Stop", run: () => setState("stopped") },
    failed: { label: "Retry", run: () => setState("queued") },
    stopped: { label: "Resume", run: () => setState("queued") },
    done: {
      label: "Run again",
      run: () => {
        setChecked(0);
        setAnswer(null);
        setState("queued");
      },
    },
  }[state];

  const detail = {
    queued:
      checked > 0
        ? `Waiting for a free worker. Resumes from claim ${checked + 1}.`
        : "Waiting for a free worker. 2 jobs are ahead of this one.",
    running: answer
      ? `Using policy ${answer} for CL-20418. Checking the remaining claims.`
      : "Checking each open claim against its policy record. This page can be closed.",
    "needs-input": "Paused at CL-20418 until the question below is answered.",
    done: `${RESULT} The other 828 match.`,
    failed: `Failed after ${checked} of ${TOTAL} claims.`,
    stopped:
      checked > 0
        ? `Stopped by you at claim ${checked}. Claims already checked keep their results.`
        : "Stopped by you before it started. Nothing was checked.",
  }[state];

  // Needs input and failure are announced by their own alerts, so the polite
  // region stays empty for those two and nothing is read twice.
  const announcement =
    state === "needs-input" || state === "failed"
      ? ""
      : state === "done"
        ? `${TITLE}: done. ${RESULT}`
        : `${TITLE}: ${WORD[state].toLowerCase()}`;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Let it run to the end, stop and resume it, or pick Needs input and answer the question."
    >
      <article
        aria-labelledby="job-title"
        aria-busy={state === "running" || undefined}
        data-state={state}
        className="mx-auto w-full max-w-xl"
      >
        <span role="status" className="sr-only">
          {announcement}
        </span>
        <Card>
          <CardHeader>
            <CardTitle>
              <h3 id="job-title">{TITLE}</h3>
            </CardTitle>
            <CardDescription>
              Claims agent ·{" "}
              {state === "queued" && checked === 0
                ? "Queued just now"
                : "Started 4 min ago"}
            </CardDescription>
            <CardAction>
              <Badge variant="outline">
                <StatusGlyph state={state} />
                {WORD[state]}
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="gap-4">
            <p
              ref={detailRef}
              tabIndex={-1}
              className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {detail}
            </p>

            {state === "failed" ? (
              <p role="alert" className="text-sm text-destructive">
                The policy service returned 503 three times in a row. No claim
                was changed. Retry resumes from claim {checked + 1}.
              </p>
            ) : null}

            {state !== "done" && checked > 0 ? (
              <Progress
                aria-label="Claims checked"
                value={checked}
                max={TOTAL}
                getAriaValueText={() => `${checked} of ${TOTAL} claims checked`}
                className="[&_[data-slot=progress-indicator]]:motion-reduce:transition-none"
              >
                <ProgressLabel>Claims checked</ProgressLabel>
                <ProgressValue>{() => `${checked} of ${TOTAL}`}</ProgressValue>
              </Progress>
            ) : null}

            {state === "needs-input" ? (
              <div className="flex flex-col gap-3 rounded-lg border p-3">
                <p role="alert" className="text-sm font-medium">
                  CL-20418 has two policies on file. Which one covers the loss
                  on 3 March?
                </p>
                <div className="flex flex-wrap gap-2">
                  {POLICIES.map((policy) => (
                    <Button
                      key={policy}
                      size="sm"
                      variant="outline"
                      onClick={() => resolve(policy)}
                    >
                      Use {policy}
                    </Button>
                  ))}
                </div>
              </div>
            ) : null}

            <Collapsible className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <CollapsibleTrigger
                  render={<Button size="sm" variant="outline" />}
                >
                  Open run
                </CollapsibleTrigger>
                <Button size="sm" variant="outline" onClick={control.run}>
                  {control.label}
                </Button>
              </div>
              <CollapsibleContent>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Scope</dt>
                  <dd>Open claims on the Riverside account</dd>
                  <dt className="text-muted-foreground">Checks</dt>
                  <dd>Policy number, cover dates, named insured</dd>
                  <dt className="text-muted-foreground">Writes</dt>
                  <dd>None. Mismatches are flagged, not corrected.</dd>
                  <dt className="text-muted-foreground">Progress</dt>
                  <dd>
                    {checked} of {TOTAL} claims
                  </dd>
                </dl>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>
      </article>
    </DemoFrame>
  );
}
