"use client";

import {
  RiArrowGoBackLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "live", label: "Live" },
  { id: "complete", label: "Complete" },
  { id: "filtered", label: "Filtered" },
  { id: "empty", label: "Empty" },
] as const;
type LogState = (typeof STATES)[number]["id"];

const FILTERS = [
  { id: "all", label: "All", noun: "entries" },
  { id: "changes", label: "Changes", noun: "changes" },
  { id: "reads", label: "Reads", noun: "reads" },
  { id: "errors", label: "Errors", noun: "errors" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

type Result = "done" | "failed" | "undone";

interface Entry {
  id: string;
  time: string;
  kind: "read" | "change";
  title: string;
  result: Result;
  tool: string;
  target: string;
  duration: string;
  detail: string;
  /** Present only when the change can be reversed. */
  undo?: { title: string; detail: string };
}

const ENTRIES: Entry[] = [
  {
    id: "search",
    time: "09:14:02",
    kind: "read",
    title: "Searched open claims on Riverside",
    result: "done",
    tool: "claims.search",
    target: "Riverside",
    duration: "0.4 s",
    detail: "2 matches: CL-20418, CL-20455",
  },
  {
    id: "report",
    time: "09:14:05",
    kind: "read",
    title: "Read adjuster report for CL-20418",
    result: "done",
    tool: "documents.read",
    target: "CL-20418",
    duration: "0.9 s",
    detail: "Report dated 3 March 2026, total $7,150",
  },
  {
    id: "estimate",
    time: "09:14:11",
    kind: "read",
    title: "Read contractor estimate for CL-20418",
    result: "done",
    tool: "documents.read",
    target: "CL-20418",
    duration: "1.1 s",
    detail: "Estimate total $8,400",
  },
  {
    id: "reserve",
    time: "09:14:31",
    kind: "change",
    title: "Updated reserve on CL-20418",
    result: "done",
    tool: "claims.update",
    target: "CL-20418",
    duration: "0.3 s",
    detail: "Reserve: $7,150 → $8,400",
    undo: {
      title: "Reverted reserve on CL-20418",
      detail: "Reserve: $8,400 → $7,150. Undone by you.",
    },
  },
  {
    id: "assign",
    time: "09:14:36",
    kind: "change",
    title: "Assigned CL-20418 to Dana Okafor",
    result: "done",
    tool: "claims.assign",
    target: "CL-20418",
    duration: "0.2 s",
    detail: "Adjuster: unassigned → Dana Okafor",
    undo: {
      title: "Unassigned CL-20418",
      detail: "Adjuster: Dana Okafor → unassigned. Undone by you.",
    },
  },
  {
    id: "attach-failed",
    time: "09:14:44",
    kind: "change",
    title: "Could not attach estimate to CL-20455",
    result: "failed",
    tool: "documents.attach",
    target: "CL-20455",
    duration: "30.0 s",
    detail: "The document store timed out. Nothing was attached.",
  },
  {
    id: "attach",
    time: "09:15:20",
    kind: "change",
    title: "Attached estimate to CL-20455",
    result: "done",
    tool: "documents.attach",
    target: "CL-20455",
    duration: "1.4 s",
    detail: "estimate-20455.pdf added to the claim file",
  },
  {
    id: "note",
    time: "09:15:27",
    kind: "change",
    title: "Sent internal note to Dana Okafor",
    result: "done",
    tool: "notes.send",
    target: "Dana Okafor",
    duration: "0.2 s",
    detail: "Delivered. A sent note cannot be undone.",
  },
];

const RESULT_WORD: Record<Result, string> = {
  done: "Done",
  failed: "Failed",
  undone: "Undone",
};

const matches = (entry: Entry, filter: Filter) =>
  filter === "all" ||
  (filter === "changes" && entry.kind === "change") ||
  (filter === "reads" && entry.kind === "read") ||
  (filter === "errors" && entry.result === "failed");

const countEntries = (count: number) =>
  `${count} ${count === 1 ? "entry" : "entries"}`;

function ResultGlyph({ result }: { result: Result }) {
  if (result === "failed") return <RiCloseLine className="size-3.5" />;
  if (result === "undone") return <RiArrowGoBackLine className="size-3.5" />;
  return <RiCheckLine className="size-3.5" />;
}

export function ActivityLogDemo() {
  const [state, setState] = useState<LogState>("complete");
  const [count, setCount] = useState(ENTRIES.length);
  const [filter, setFilter] = useState<Filter>("all");
  // Ids of undone entries, in the order they were undone.
  const [undone, setUndone] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const noticeRef = useRef<HTMLParagraphElement>(null);

  // The mock run appends an entry at a time, then ends.
  useEffect(() => {
    if (state !== "live") return;
    const timer = setTimeout(() => {
      if (count >= ENTRIES.length)
        setState(filter === "all" ? "complete" : "filtered");
      else setCount(count + 1);
    }, 1500);
    return () => clearTimeout(timer);
  }, [state, count, filter]);

  function pick(next: LogState) {
    setState(next);
    setUndone([]);
    setNotice("");
    setFilter(next === "filtered" ? "changes" : "all");
    setCount(next === "live" ? 3 : next === "empty" ? 0 : ENTRIES.length);
  }

  function applyFilter(next: Filter) {
    setFilter(next);
    setNotice("");
    if (state === "complete" || state === "filtered")
      setState(next === "all" ? "complete" : "filtered");
  }

  // The log is append-only: an undo adds an entry and marks the original.
  const all: Entry[] = [
    ...ENTRIES.slice(0, count).map((entry) =>
      undone.includes(entry.id)
        ? { ...entry, result: "undone" as const }
        : entry,
    ),
    ...undone.flatMap((id, index) => {
      const original = ENTRIES.find((entry) => entry.id === id);
      if (!original?.undo) return [];
      return [
        {
          ...original,
          id: `${id}-undo`,
          time: `09:16:${String(10 + index * 7).padStart(2, "0")}`,
          title: original.undo.title,
          detail: original.undo.detail,
          duration: "0.3 s",
          undo: undefined,
        },
      ];
    }),
  ];
  const shown = all.filter((entry) => matches(entry, filter));
  const live = state === "live";

  // Focus leaves a button that is about to unmount and lands on the confirmation.
  const focusNotice = () =>
    requestAnimationFrame(() => noticeRef.current?.focus());

  function undoEntry(entry: Entry) {
    if (!entry.undo) return;
    setUndone((current) => [...current, entry.id]);
    setNotice(`${entry.undo.title}. Added to the log as a new entry.`);
    focusNotice();
  }

  async function copyCsv() {
    const rows = [
      ["Time", "Action", "Target", "Result"],
      ...shown.map((entry) => [
        entry.time,
        entry.title,
        entry.target,
        RESULT_WORD[entry.result],
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    try {
      await navigator.clipboard.writeText(csv);
      setNotice(`Copied ${countEntries(shown.length)} as CSV.`);
    } catch {
      setNotice("Could not copy. The browser blocked clipboard access.");
    }
  }

  const countText =
    all.length === 0
      ? "No entries yet"
      : filter === "all"
        ? countEntries(all.length)
        : `Showing ${shown.length} of ${countEntries(all.length)}`;
  const noun = FILTERS.find((option) => option.id === filter)?.noun;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open an entry, filter the list, and undo a change: the undo is added as a new entry."
    >
      <section
        aria-labelledby="activity-log-title"
        className="mx-auto flex w-full max-w-xl flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <h3 id="activity-log-title" className="font-medium">
            Activity: Riverside reconciliation
          </h3>
          {/* Silent while the run is live: the log already announces each entry. */}
          <p
            role="status"
            aria-live={live ? "off" : "polite"}
            className="text-sm text-muted-foreground"
          >
            {live ? "Run in progress. " : ""}
            {countText}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <ToggleGroup
            aria-label="Filter entries"
            variant="outline"
            size="sm"
            spacing={1}
            className="flex-wrap"
            value={[filter]}
            onValueChange={(next) => {
              // Pressing the active filter leaves it on: one is always selected.
              applyFilter((next[0] as Filter | undefined) ?? filter);
            }}
          >
            {FILTERS.map((option) => (
              <ToggleGroupItem key={option.id} value={option.id}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button
            size="sm"
            variant="outline"
            disabled={shown.length === 0}
            onClick={copyCsv}
          >
            <RiFileCopyLine aria-hidden />
            Copy as CSV
          </Button>
        </div>

        <p
          ref={noticeRef}
          role="status"
          tabIndex={-1}
          className={cn(
            "rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            !notice && "sr-only",
          )}
        >
          {notice}
        </p>

        {/* Live only during the run. Afterward a filter change re-adds old
            entries, and a live log would read every one of them out again. */}
        <div
          role="log"
          aria-label="Agent activity"
          aria-live={live ? "polite" : "off"}
        >
          {shown.length > 0 ? (
            // Tailwind removes the list markers, and Safari then drops the list
            // semantics unless the role is stated.
            // biome-ignore lint/a11y/noRedundantRoles: restores list semantics in Safari when list-style is none
            <ol role="list" className="flex flex-col divide-y">
              {shown.map((entry) => (
                <li key={entry.id} data-result={entry.result} className="py-1">
                  <Collapsible>
                    <div className="flex items-start gap-2">
                      <CollapsibleTrigger className="group/entry flex min-w-0 flex-1 cursor-pointer flex-wrap items-start gap-x-2 gap-y-0.5 rounded-md py-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        <RiArrowRightSLine
                          aria-hidden
                          className="mt-0.5 size-4 shrink-0 transition-transform group-aria-expanded/entry:rotate-90 motion-reduce:transition-none"
                        />
                        <time className="shrink-0 font-mono text-xs leading-5 text-muted-foreground">
                          {entry.time}
                        </time>
                        <span className="order-last basis-full pl-6 group-hover/entry:underline sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0 sm:pl-0">
                          {entry.title}
                        </span>
                        {/* A word and a glyph: failure is not signaled by color alone. */}
                        <span
                          className={cn(
                            "ml-auto flex shrink-0 items-center gap-1 text-xs leading-5",
                            entry.result === "failed"
                              ? "text-destructive"
                              : "text-muted-foreground",
                          )}
                        >
                          <span aria-hidden className="flex">
                            <ResultGlyph result={entry.result} />
                          </span>
                          {RESULT_WORD[entry.result]}
                        </span>
                      </CollapsibleTrigger>
                      {/* Beside the trigger, never inside it. */}
                      {entry.undo && entry.result === "done" ? (
                        <Button
                          size="xs"
                          variant="outline"
                          className="mt-1.5"
                          aria-label={`Undo: ${entry.title}`}
                          onClick={() => undoEntry(entry)}
                        >
                          Undo
                        </Button>
                      ) : null}
                    </div>
                    <CollapsibleContent>
                      <dl className="mt-1 mb-2 ml-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-l pl-4 text-sm">
                        <dt className="text-muted-foreground">Tool</dt>
                        <dd className="font-mono text-xs leading-5">
                          {entry.tool}
                        </dd>
                        <dt className="text-muted-foreground">Target</dt>
                        <dd>{entry.target}</dd>
                        <dt className="text-muted-foreground">Took</dt>
                        <dd>{entry.duration}</dd>
                        <dt className="text-muted-foreground">Detail</dt>
                        <dd>{entry.detail}</dd>
                      </dl>
                    </CollapsibleContent>
                  </Collapsible>
                </li>
              ))}
            </ol>
          ) : all.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              No actions yet. Entries appear here when the agent reads or
              changes something.
            </p>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6 text-sm">
              <p>No {noun} in this run.</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  applyFilter("all");
                  setNotice("Showing all entries.");
                  focusNotice();
                }}
              >
                Show all
              </Button>
            </div>
          )}
        </div>
      </section>
    </DemoFrame>
  );
}
