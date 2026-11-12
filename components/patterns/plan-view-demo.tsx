"use client";

import {
  RiCheckLine,
  RiCircleLine,
  RiSkipForwardLine,
  RiStopLine,
} from "@remixicon/react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "drafting", label: "Drafting" },
  { id: "awaiting", label: "Awaiting approval" },
  { id: "executing", label: "Executing" },
  { id: "complete", label: "Complete" },
  { id: "abandoned", label: "Abandoned" },
] as const;
type PlanState = (typeof STATES)[number]["id"];

type StepStatus = "pending" | "running" | "done" | "skipped";
type Mode = "ask" | "auto";

interface Step {
  id: string;
  title: string;
  targets: string[];
}

const TITLE = "Settle water-damage claims on Riverside";

const PLAN: Step[] = [
  {
    id: "find",
    title: "Find open water-damage claims on the Riverside account",
    targets: ["Riverside"],
  },
  {
    id: "compare",
    title: "Compare each contractor estimate with the adjuster report",
    targets: ["CL-20418", "CL-20455"],
  },
  {
    id: "reserve",
    title: "Update the reserve where the two differ by more than 10%",
    targets: ["CL-20418"],
  },
  {
    id: "letters",
    title: "Draft settlement letters for the policyholders",
    targets: ["CL-20418", "CL-20455"],
  },
  {
    id: "assign",
    title: "Assign both claims to adjuster Dana Okafor for sign-off",
    targets: ["CL-20418", "CL-20455"],
  },
];

const MODE_LABEL: Record<Mode, string> = {
  ask: "Asks before each change",
  auto: "Runs without asking",
};

const STATUS_WORD: Record<StepStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Done",
  skipped: "Skipped",
};

const countSteps = (count: number) =>
  `${count} ${count === 1 ? "step" : "steps"}`;

function statusOf(state: PlanState, index: number, progress: number) {
  if (state === "complete") return "done";
  if (state === "executing")
    return index < progress
      ? "done"
      : index === progress
        ? "running"
        : "pending";
  if (state === "abandoned") return index < progress ? "done" : "skipped";
  return "pending";
}

function StepGlyph({ status }: { status: StepStatus }) {
  if (status === "running")
    // Decorative: the word beside the step and the status line carry the meaning.
    return (
      <Spinner
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className="motion-reduce:animate-none"
      />
    );
  if (status === "done") return <RiCheckLine className="size-4" />;
  if (status === "skipped") return <RiSkipForwardLine className="size-4" />;
  return <RiCircleLine className="size-4" />;
}

export function PlanViewDemo() {
  const [state, setState] = useState<PlanState>("awaiting");
  const [steps, setSteps] = useState<Step[]>(PLAN);
  // Drafting: how many steps have arrived. Otherwise: how many are finished.
  const [visible, setVisible] = useState(PLAN.length);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<Mode>("ask");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const total = steps.length;

  // The mock draft arrives one step at a time, then waits for approval.
  useEffect(() => {
    if (state !== "drafting") return;
    const timer = setTimeout(
      () => {
        if (visible >= total) setState("awaiting");
        else setVisible(visible + 1);
      },
      visible >= total ? 500 : 700,
    );
    return () => clearTimeout(timer);
  }, [state, visible, total]);

  // The mock run finishes one step at a time.
  useEffect(() => {
    if (state !== "executing") return;
    const timer = setTimeout(() => {
      if (progress + 1 >= total) setState("complete");
      else setProgress(progress + 1);
    }, 1400);
    return () => clearTimeout(timer);
  }, [state, progress, total]);

  // The button that was pressed is about to unmount. Move focus to the status
  // line so it is not dropped to the body.
  const focusStatus = () =>
    requestAnimationFrame(() => statusRef.current?.focus());

  function pick(next: PlanState) {
    setState(next);
    setEditing(false);
    setDraftError(false);
    if (next === "drafting") {
      setSteps(PLAN);
      setVisible(0);
    }
    if (next === "executing") setProgress(Math.min(1, total - 1));
    if (next === "abandoned") setProgress(Math.min(2, total));
  }

  function approve(next: Mode) {
    setMode(next);
    setProgress(0);
    setState("executing");
    focusStatus();
  }

  function openEditor() {
    setDraft(steps.map((step) => step.title).join("\n"));
    setDraftError(false);
    setEditing(true);
    requestAnimationFrame(() => editorRef.current?.focus());
  }

  function closeEditor() {
    setEditing(false);
    requestAnimationFrame(() => editRef.current?.focus());
  }

  function saveEditor() {
    const titles = draft
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (titles.length === 0) {
      setDraftError(true);
      editorRef.current?.focus();
      return;
    }
    setSteps(
      titles.map((title, index) => {
        const known = steps.find((step) => step.title === title);
        return {
          id: `${known?.id ?? "edited"}-${index}`,
          title,
          targets: known?.targets ?? [],
        };
      }),
    );
    closeEditor();
  }

  function onEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") closeEditor();
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      saveEditor();
    }
  }

  const statusText = {
    drafting: "Drafting the plan…",
    awaiting: `Plan ready. ${countSteps(total)}. Nothing has run yet.`,
    executing: `Step ${Math.min(progress + 1, total)} of ${total}: ${steps[Math.min(progress, total - 1)]?.title}`,
    complete: `Plan complete. ${total} of ${countSteps(total)} done.`,
    abandoned: `Plan stopped. ${progress} of ${countSteps(total)} done. The rest did not run.`,
  }[state];

  const shown = state === "drafting" ? steps.slice(0, visible) : steps;
  const started =
    state === "executing" || state === "complete" || state === "abandoned";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Edit the plan as text, then approve it in one of two modes. Stop a run part-way to see what is marked skipped."
    >
      <section
        aria-labelledby="plan-view-title"
        aria-busy={state === "drafting" || undefined}
        className="mx-auto flex w-full max-w-xl flex-col gap-4 rounded-lg border p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="plan-view-title" className="font-medium">
            <span className="block text-xs font-normal text-muted-foreground">
              Plan
            </span>
            {TITLE}
          </h3>
          {started ? (
            <Badge variant="outline">Mode: {MODE_LABEL[mode]}</Badge>
          ) : null}
        </div>

        {/* Announces the plan being ready, each step as it starts, and the outcome. */}
        <p
          ref={statusRef}
          role="status"
          tabIndex={-1}
          className="rounded-md text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {statusText}
        </p>

        {editing ? (
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel htmlFor="plan-view-editor">
                Plan steps, one per line
              </FieldLabel>
              <Textarea
                ref={editorRef}
                id="plan-view-editor"
                rows={6}
                value={draft}
                aria-invalid={draftError || undefined}
                aria-describedby="plan-view-editor-hint"
                onChange={(event) => {
                  setDraft(event.target.value);
                  setDraftError(false);
                }}
                onKeyDown={onEditorKeyDown}
              />
              <FieldDescription id="plan-view-editor-hint">
                Reorder, reword or delete lines. Saving does not approve the
                plan.
              </FieldDescription>
              {draftError ? (
                <p role="alert" className="text-sm text-destructive">
                  A plan needs at least one step.
                </p>
              ) : null}
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button onClick={saveEditor}>Save plan</Button>
              <Button variant="outline" onClick={closeEditor}>
                Cancel
              </Button>
            </div>
          </div>
        ) : shown.length > 0 ? (
          // Visible numbers keep the list semantics that Safari drops for unstyled lists.
          <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm marker:text-muted-foreground">
            {shown.map((step, index) => {
              const status = statusOf(state, index, progress);
              return (
                <li key={step.id} data-status={status}>
                  <div className="flex items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span>{step.title}</span>
                      {step.targets.length > 0 ? (
                        <span className="flex flex-wrap gap-1">
                          {step.targets.map((target) => (
                            <Badge key={target} variant="secondary">
                              {target}
                            </Badge>
                          ))}
                        </span>
                      ) : null}
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-xs leading-5 text-muted-foreground">
                      <span aria-hidden className="flex">
                        <StepGlyph status={status} />
                      </span>
                      {STATUS_WORD[status]}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : null}

        {state === "awaiting" && !editing ? (
          <div className="flex flex-wrap gap-2">
            {/* The safer mode comes first. Neither button is a bare "Approve". */}
            <Button onClick={() => approve("ask")}>
              Approve, ask before each change
            </Button>
            <Button variant="outline" onClick={() => approve("auto")}>
              Approve, run without asking
            </Button>
            <Button ref={editRef} variant="outline" onClick={openEditor}>
              Edit plan
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                pick("drafting");
                focusStatus();
              }}
            >
              Keep planning
            </Button>
          </div>
        ) : null}

        {state === "executing" ? (
          <div>
            <Button
              variant="outline"
              onClick={() => {
                setState("abandoned");
                focusStatus();
              }}
            >
              <RiStopLine aria-hidden />
              Stop
            </Button>
          </div>
        ) : null}

        {state === "abandoned" ? (
          <div>
            <Button
              variant="outline"
              onClick={() => {
                pick("drafting");
                focusStatus();
              }}
            >
              Plan again
            </Button>
          </div>
        ) : null}
      </section>
    </DemoFrame>
  );
}
