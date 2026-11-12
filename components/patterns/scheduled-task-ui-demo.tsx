"use client";

import { RiAlertLine, RiCheckLine, RiCloseLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const STATES = [
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "failed", label: "Last run failed" },
  { id: "completed", label: "One-off complete" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type LastRun = "succeeded" | "failed" | "running";

interface Task {
  id: string;
  name: string;
  /** The schedule in plain language. This is what is shown and read out. */
  cadence: string;
  next: string;
  enabled: boolean;
  once: boolean;
  last: LastRun;
  lastWhen: string;
}

const CADENCES = [
  {
    id: "weekdays",
    label: "Weekdays",
    text: "Every weekday at 08:00",
    next: "Fri 13 Nov, 08:00",
  },
  {
    id: "mondays",
    label: "Mondays",
    text: "Every Monday at 08:00",
    next: "Mon 16 Nov, 08:00",
  },
  {
    id: "monthly",
    label: "Monthly",
    text: "On the 1st of each month at 08:00",
    next: "Tue 1 Dec, 08:00",
  },
] as const;
type CadenceId = (typeof CADENCES)[number]["id"];

const DIGEST_ID = "digest";
const DIGEST_NAME = "Riverside backlog digest";

// The first row is the one the state switcher drives.
function digest(state: DemoState): Task {
  const mondays = CADENCES[1];
  const base = {
    id: DIGEST_ID,
    name: DIGEST_NAME,
    cadence: mondays.text,
    next: mondays.next,
    enabled: true,
    once: false,
    last: "succeeded" as LastRun,
    lastWhen: "Mon 9 Nov",
  };
  if (state === "paused") return { ...base, enabled: false };
  if (state === "failed") return { ...base, last: "failed" };
  if (state === "completed")
    return {
      ...base,
      cadence: "Once, on Thu 12 Nov at 08:00",
      enabled: false,
      once: true,
      lastWhen: "Today, 08:00",
    };
  return base;
}

const OTHERS: Task[] = [
  {
    id: "idle",
    name: "Flag claims idle for 14 days",
    cadence: "Every weekday at 07:00",
    next: "Fri 13 Nov, 07:00",
    enabled: true,
    once: false,
    last: "succeeded",
    lastWhen: "Today, 07:00",
  },
  {
    id: "renewals",
    name: "List policies renewing next month",
    cadence: "On the 25th of each month at 09:00",
    next: "Wed 25 Nov, 09:00",
    enabled: true,
    once: false,
    last: "succeeded",
    lastWhen: "Sun 25 Oct",
  },
];

function stateOf(task: Task): DemoState {
  if (task.once) return "completed";
  if (!task.enabled) return "paused";
  if (task.last === "failed") return "failed";
  return "active";
}

function LastRunCell({ task }: { task: Task }) {
  const word = {
    succeeded: "Succeeded",
    failed: "Failed",
    running: "Running",
  }[task.last];

  return (
    <span className="flex items-center gap-1.5">
      {task.last === "running" ? (
        // Decorative: the word beside it carries the meaning.
        <Spinner
          role="presentation"
          aria-label={undefined}
          aria-hidden
          className="motion-reduce:animate-none"
        />
      ) : task.last === "failed" ? (
        <RiCloseLine aria-hidden className="size-4" />
      ) : (
        <RiCheckLine aria-hidden className="size-4" />
      )}
      <span>
        {word}
        {task.last === "running" ? null : (
          <span className="text-muted-foreground"> · {task.lastWhen}</span>
        )}
      </span>
    </span>
  );
}

export function ScheduledTaskUiDemo() {
  const [tasks, setTasks] = useState<Task[]>([digest("active"), ...OTHERS]);
  const [cadenceId, setCadenceId] = useState<CadenceId>("mondays");
  const [instructions, setInstructions] = useState(
    "List open Riverside claims with no activity for 14 days and email the list to the claims lead.",
  );
  const [message, setMessage] = useState("");
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  function clearTimers() {
    for (const timer of timers.current) clearTimeout(timer);
    timers.current.clear();
  }

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) clearTimeout(timer);
    };
  }, []);

  const first = tasks[0];
  const state = stateOf(first);

  function patch(id: string, change: Partial<Task>) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...change } : task)),
    );
  }

  function pick(next: DemoState) {
    clearTimers();
    setTasks([digest(next), ...OTHERS]);
    setCadenceId("mondays");
    setMessage("");
  }

  function toggle(task: Task, enabled: boolean) {
    patch(task.id, { enabled });
    setMessage(
      enabled
        ? `${task.name} resumed. Next run ${task.next}.`
        : `${task.name} paused. It will not run until it is turned back on.`,
    );
  }

  function runNow(task: Task) {
    patch(task.id, { last: "running" });
    setMessage(`${task.name} is running now.`);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      patch(task.id, { last: "succeeded", lastWhen: "Just now" });
      setMessage(`${task.name} succeeded.`);
    }, 1800);
    timers.current.add(timer);
  }

  function changeCadence(next: CadenceId) {
    const cadence = CADENCES.find((option) => option.id === next);
    if (!cadence) return;
    setCadenceId(next);
    patch(DIGEST_ID, { cadence: cadence.text, next: cadence.next });
    setMessage(
      `${DIGEST_NAME} now runs ${cadence.text.toLowerCase()}. Next run ${cadence.next}.`,
    );
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Pause a task with its switch, press Run now, or change how often the first task repeats."
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <span role="status" className="sr-only">
          {message}
        </span>

        <Table>
          <TableCaption className="sr-only">Scheduled tasks</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Task</TableHead>
              <TableHead scope="col">Next run</TableHead>
              <TableHead scope="col">Last run</TableHead>
              <TableHead scope="col">On</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id} data-state={stateOf(task)}>
                <TableHead
                  scope="row"
                  className="h-auto min-w-44 py-2 font-normal whitespace-normal"
                >
                  <span className="block font-medium">{task.name}</span>
                  <span className="block text-muted-foreground">
                    {task.cadence}
                  </span>
                </TableHead>
                <TableCell>
                  {task.once
                    ? "No further runs"
                    : task.enabled
                      ? task.next
                      : "Paused"}
                </TableCell>
                <TableCell>
                  <LastRunCell task={task} />
                </TableCell>
                <TableCell>
                  <Switch
                    aria-label={`Run ${task.name} on schedule`}
                    checked={task.enabled}
                    disabled={task.once}
                    onCheckedChange={(checked) => toggle(task, checked)}
                  />
                </TableCell>
                <TableCell>
                  {/* Stays focusable while disabled, so focus is not dropped
                      to the body for the length of the run. */}
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Run now: ${task.name}`}
                    disabled={task.last === "running"}
                    focusableWhenDisabled
                    onClick={() => runNow(task)}
                  >
                    Run now
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {first.last === "failed" ? (
          <Alert>
            <RiAlertLine aria-hidden />
            <AlertTitle>{DIGEST_NAME} failed on Mon 9 Nov</AlertTitle>
            <AlertDescription>
              The claims export timed out after 60 seconds, so no digest was
              sent. The schedule is unchanged. Run now tries again.
            </AlertDescription>
          </Alert>
        ) : null}

        <form
          aria-labelledby="schedule-editor-title"
          className="flex flex-col gap-4 rounded-lg border p-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <h3 id="schedule-editor-title" className="text-sm font-medium">
            Edit {DIGEST_NAME}
          </h3>
          <Field>
            <FieldLabel htmlFor="schedule-instructions">
              Instructions
            </FieldLabel>
            <Textarea
              id="schedule-instructions"
              rows={2}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
            />
          </Field>
          <Field>
            <span id="schedule-repeats-label" className="text-sm font-medium">
              Repeats
            </span>
            <ToggleGroup
              aria-labelledby="schedule-repeats-label"
              aria-describedby="schedule-repeats-summary"
              variant="outline"
              size="sm"
              spacing={1}
              className="flex-wrap"
              disabled={first.once}
              value={first.once ? [] : [cadenceId]}
              onValueChange={(next) => {
                // Pressing the current option would clear it. A schedule always
                // has a cadence, so the current one is kept.
                const picked = next[0] as CadenceId | undefined;
                if (picked) changeCadence(picked);
              }}
            >
              {CADENCES.map((cadence) => (
                <ToggleGroupItem key={cadence.id} value={cadence.id}>
                  {cadence.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <FieldDescription id="schedule-repeats-summary">
              {first.once
                ? "This task was set to run once and has run. It will not repeat."
                : `${first.cadence}. ${
                    first.enabled
                      ? `Next run ${first.next}.`
                      : "Paused, so nothing is scheduled."
                  }`}
            </FieldDescription>
          </Field>
        </form>
      </div>
    </DemoFrame>
  );
}
