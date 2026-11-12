"use client";

import {
  RiCheckLine,
  RiQuestionLine,
  RiStopCircleLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const STATES = [
  { id: "running", label: "Running" },
  { id: "needs-input", label: "Needs input" },
  { id: "done", label: "Done" },
  { id: "comparing", label: "Comparing" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const RUNS = [
  {
    id: "quote",
    label: "Quote",
    approach: "From the contractor quote",
    estimate: "$8,400",
    basis: "Contractor quote dated 14 March",
    time: "1 min 12 s",
  },
  {
    id: "similar",
    label: "Similar",
    approach: "From 23 similar claims",
    estimate: "$9,150",
    basis: "Median of 23 storm water claims nearby",
    time: "3 min 40 s",
  },
  {
    id: "notes",
    label: "Notes",
    approach: "From the adjuster's notes",
    estimate: "$7,900",
    basis: "Adjuster visit notes, 9 March",
    time: "58 s",
  },
] as const;
type RunId = (typeof RUNS)[number]["id"];

type RunStatus = "running" | "needs-input" | "done" | "stopped";
type RunState = Record<RunId, { status: RunStatus; progress: number }>;

const WORD: Record<RunStatus, string> = {
  running: "Running",
  "needs-input": "Needs input",
  done: "Done",
  stopped: "Stopped",
};

const ALL_DONE: RunState = {
  quote: { status: "done", progress: 100 },
  similar: { status: "done", progress: 100 },
  notes: { status: "done", progress: 100 },
};

const PRESETS: Record<DemoState, RunState> = {
  running: {
    quote: { status: "running", progress: 40 },
    similar: { status: "running", progress: 10 },
    notes: { status: "running", progress: 60 },
  },
  "needs-input": {
    quote: { status: "needs-input", progress: 60 },
    similar: { status: "running", progress: 30 },
    notes: { status: "done", progress: 100 },
  },
  done: ALL_DONE,
  comparing: ALL_DONE,
};

function StatusGlyph({ status }: { status: RunStatus }) {
  if (status === "running")
    // Decorative: the status word beside or after it carries the meaning.
    return (
      <Spinner
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className="motion-reduce:animate-none"
      />
    );
  if (status === "needs-input") return <RiQuestionLine aria-hidden />;
  if (status === "stopped") return <RiStopCircleLine aria-hidden />;
  return <RiCheckLine aria-hidden />;
}

function summarize(runs: RunState) {
  const statuses = Object.values(runs).map((run) => run.status);
  return (["needs-input", "running", "done", "stopped"] as const)
    .map((status) => {
      const count = statuses.filter((each) => each === status).length;
      return count > 0 ? `${count} ${WORD[status].toLowerCase()}` : null;
    })
    .filter(Boolean)
    .join(", ");
}

export function MultiAgentViewDemo() {
  const [runs, setRuns] = useState<RunState>(PRESETS.running);
  const [comparing, setComparing] = useState(false);
  const [tab, setTab] = useState<RunId>("quote");
  const [winner, setWinner] = useState<RunId | null>(null);
  const detailRefs = useRef<Partial<Record<RunId, HTMLParagraphElement>>>({});

  const statuses = Object.values(runs).map((run) => run.status);
  const anyRunning = statuses.includes("running");
  const anyActive = anyRunning || statuses.includes("needs-input");
  const doneCount = statuses.filter((status) => status === "done").length;

  const state: DemoState = comparing
    ? "comparing"
    : statuses.includes("needs-input")
      ? "needs-input"
      : anyRunning
        ? "running"
        : "done";

  // Every running agent advances on the same clock and finishes on its own.
  useEffect(() => {
    if (!anyRunning) return;
    const timer = setInterval(() => {
      setRuns((current) => {
        const next = { ...current };
        for (const { id } of RUNS) {
          const run = current[id];
          if (run.status !== "running") continue;
          const progress = Math.min(run.progress + 10, 100);
          next[id] = { status: progress >= 100 ? "done" : "running", progress };
        }
        return next;
      });
    }, 700);
    return () => clearInterval(timer);
  }, [anyRunning]);

  function pick(next: DemoState) {
    setRuns(PRESETS[next]);
    setComparing(next === "comparing");
    setTab("quote");
    setWinner(null);
  }

  function update(id: RunId, status: RunStatus, progress?: number) {
    setRuns((current) => ({
      ...current,
      [id]: { status, progress: progress ?? current[id].progress },
    }));
  }

  function answer(id: RunId) {
    update(id, "running");
    // The answer buttons are about to unmount. Move focus to the run's detail
    // line so it is not dropped to the body.
    requestAnimationFrame(() => detailRefs.current[id]?.focus());
  }

  function stopAll() {
    setRuns((current) => {
      const next = { ...current };
      for (const { id } of RUNS) {
        if (
          current[id].status === "running" ||
          current[id].status === "needs-input"
        )
          next[id] = { ...current[id], status: "stopped" };
      }
      return next;
    });
  }

  const chosen = RUNS.find((run) => run.id === winner);

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Switch between runs with the arrow keys, answer the one that is waiting, then compare the results and pick one."
    >
      <section
        aria-labelledby="agents-title"
        className="mx-auto flex w-full max-w-2xl flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h3 id="agents-title" className="font-medium">
            Estimate the repair reserve for CL-20418
          </h3>
          {/* The one live summary for the group. Each run's own progress is
              not announced as it moves. */}
          <p role="status" className="text-sm text-muted-foreground">
            3 agents: {summarize(runs)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* One button for both views: the element is never swapped, so focus
              stays on it when the view changes. Both header buttons stay
              focusable while disabled for the same reason. */}
          <Button
            size="sm"
            variant="outline"
            disabled={!comparing && doneCount < 2}
            focusableWhenDisabled
            aria-describedby={
              !comparing && doneCount < 2 ? "agents-compare-hint" : undefined
            }
            onClick={() => setComparing((current) => !current)}
          >
            {comparing ? "Back to runs" : "Compare results"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!anyActive}
            focusableWhenDisabled
            onClick={stopAll}
          >
            Stop all
          </Button>
          {!comparing && doneCount < 2 ? (
            <span
              id="agents-compare-hint"
              className="self-center text-sm text-muted-foreground"
            >
              Comparing needs two finished runs.
            </span>
          ) : null}
        </div>

        {comparing ? (
          <div className="flex flex-col gap-3">
            <Table>
              <TableCaption className="sr-only">
                Results by run, for comparison
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Run</TableHead>
                  <TableHead scope="col">Estimate</TableHead>
                  <TableHead scope="col">Based on</TableHead>
                  <TableHead scope="col">Time</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">Choose</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RUNS.map((run) => {
                  const finished = runs[run.id].status === "done";
                  const selected = winner === run.id;
                  return (
                    <TableRow key={run.id}>
                      <TableHead scope="row" className="font-medium">
                        {run.approach}
                      </TableHead>
                      <TableCell className="tabular-nums">
                        {finished ? run.estimate : "No result"}
                      </TableCell>
                      <TableCell>
                        {finished ? run.basis : WORD[runs[run.id].status]}
                      </TableCell>
                      <TableCell>{finished ? run.time : ""}</TableCell>
                      <TableCell>
                        {finished ? (
                          <Button
                            size="sm"
                            variant={selected ? "secondary" : "outline"}
                            aria-label={
                              selected
                                ? `Selected: estimate ${run.approach.toLowerCase()}`
                                : `Use this estimate: ${run.approach.toLowerCase()}`
                            }
                            onClick={() => setWinner(run.id)}
                          >
                            {selected ? (
                              <RiCheckLine
                                data-icon="inline-start"
                                aria-hidden
                              />
                            ) : null}
                            {selected ? "Selected" : "Use this estimate"}
                          </Button>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <p role="status" className="min-h-5 text-sm">
              {chosen
                ? `${chosen.estimate} selected, ${chosen.approach.toLowerCase()}. The other runs are kept for reference.`
                : ""}
            </p>
          </div>
        ) : (
          <Tabs value={tab} onValueChange={(next) => setTab(next as RunId)}>
            <TabsList aria-label="Agent runs">
              {RUNS.map((run) => (
                // Full-strength muted text: the default 60% tint fails AA.
                <TabsTrigger
                  key={run.id}
                  value={run.id}
                  className="text-muted-foreground"
                >
                  <StatusGlyph status={runs[run.id].status} />
                  {run.label}
                  <span className="sr-only">, {WORD[runs[run.id].status]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            {RUNS.map((run) => {
              const { status, progress } = runs[run.id];
              return (
                <TabsContent
                  key={run.id}
                  value={run.id}
                  className="flex flex-col gap-3 rounded-lg border p-4"
                >
                  <div className="flex flex-col gap-1">
                    <h4 className="font-medium">{run.approach}</h4>
                    <p
                      ref={(node) => {
                        if (node) detailRefs.current[run.id] = node;
                        else delete detailRefs.current[run.id];
                      }}
                      tabIndex={-1}
                      className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {status === "done"
                        ? `Done in ${run.time}. Estimate ${run.estimate}, based on: ${run.basis.toLowerCase()}.`
                        : null}
                      {status === "running"
                        ? "Running. Reading the claim file and pricing each line of the repair."
                        : null}
                      {status === "needs-input"
                        ? "Needs input. Paused until the question below is answered."
                        : null}
                      {status === "stopped"
                        ? "Stopped by you. No estimate was produced."
                        : null}
                    </p>
                  </div>

                  {status === "done" ? null : (
                    <Progress
                      aria-label="Progress"
                      value={progress}
                      className="[&_[data-slot=progress-indicator]]:motion-reduce:transition-none"
                    >
                      <ProgressLabel>Progress</ProgressLabel>
                      <ProgressValue />
                    </Progress>
                  )}

                  {status === "needs-input" ? (
                    <div className="flex flex-col gap-2">
                      <p role="alert" className="text-sm font-medium">
                        The quote leaves out flooring. Add flooring at the
                        policy rate?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => answer(run.id)}
                        >
                          Add flooring
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => answer(run.id)}
                        >
                          Leave it out
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  <div>
                    {/* One button for Stop and Restart, so focus stays on it
                        when the run ends. */}
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={
                        status === "running" || status === "needs-input"
                          ? `Stop run: ${run.approach.toLowerCase()}`
                          : `Restart run: ${run.approach.toLowerCase()}`
                      }
                      onClick={() => {
                        if (status === "running" || status === "needs-input") {
                          update(run.id, "stopped");
                        } else {
                          update(run.id, "running", 0);
                          if (winner === run.id) setWinner(null);
                        }
                      }}
                    >
                      {status === "running" || status === "needs-input"
                        ? "Stop"
                        : "Restart"}
                    </Button>
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        )}
      </section>
    </DemoFrame>
  );
}
