"use client";

import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "skeleton", label: "Skeleton" },
  { id: "partial", label: "Partly filled" },
  { id: "filled", label: "Filled" },
  { id: "incomplete", label: "Incomplete" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Phase = "generating" | "filled" | "incomplete";
interface Stream {
  phase: Phase;
  /** Rows that have arrived. */
  arrived: number;
  failed: boolean;
}

const ROWS = [
  { claim: "CL-20418", cause: "Storm water", over: "$900" },
  { claim: "CL-20455", cause: "Burst pipe", over: "$2,150" },
  { claim: "CL-20467", cause: "Storm water", over: "$4,300" },
  { claim: "CL-20502", cause: "Roof leak", over: "$1,200" },
  { claim: "CL-20511", cause: "Subsidence", over: "$15,100" },
];
const TOTAL = "$23,650";

// Placeholder widths per row, so the skeleton looks like a table of values
// and not a block of stripes.
const WIDTHS = ["w-20", "w-24", "w-16", "w-20", "w-24"];

const PRESETS: Record<DemoState, Stream> = {
  skeleton: { phase: "generating", arrived: 0, failed: false },
  partial: { phase: "generating", arrived: 2, failed: false },
  filled: { phase: "filled", arrived: ROWS.length, failed: false },
  incomplete: { phase: "incomplete", arrived: 3, failed: true },
};

function Placeholder({ className }: { className: string }) {
  // h-5 is the line height of the text that replaces it, so a row does not
  // change height when its values arrive.
  return (
    <Skeleton className={cn("h-5 motion-reduce:animate-none", className)} />
  );
}

export function StreamSkeletonDemo() {
  const [stream, setStream] = useState<Stream>(PRESETS.filled);
  const { phase, arrived, failed } = stream;
  const generating = phase === "generating";
  const missing = ROWS.length - arrived;

  const state: DemoState = generating
    ? arrived === 0
      ? "skeleton"
      : "partial"
    : phase;

  // The mock stream delivers one row at a time, top to bottom.
  useEffect(() => {
    if (!generating) return;
    const timer = setTimeout(
      () =>
        setStream({
          phase: arrived + 1 === ROWS.length ? "filled" : "generating",
          arrived: arrived + 1,
          failed: false,
        }),
      arrived === 0 ? 1500 : 900,
    );
    return () => clearTimeout(timer);
  }, [generating, arrived]);

  // One button in one place. Its label changes with the phase, so it is not
  // removed from under focus when the last row lands.
  const action = generating
    ? {
        label: "Stop",
        act: () => setStream({ phase: "incomplete", arrived, failed: false }),
      }
    : phase === "incomplete"
      ? {
          label: "Retry",
          act: () => setStream({ phase: "generating", arrived, failed: false }),
        }
      : { label: "Regenerate", act: () => setStream(PRESETS.skeleton) };

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={(next) => setStream(PRESETS[next])}
      hint="Regenerate and watch rows replace their placeholders. Stop part-way: the placeholders go and the rows stay."
    >
      <section
        aria-labelledby="skeleton-title"
        aria-busy={generating || undefined}
        className="mx-auto flex w-full max-w-xl flex-col gap-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 id="skeleton-title" className="text-sm font-medium">
              Riverside claims over reserve
            </h3>
            {/* Plain text while rows arrive. Only the end is announced. */}
            <p className="text-xs text-muted-foreground">
              {generating
                ? `Generating… ${arrived} of ${ROWS.length} rows`
                : `${arrived} of ${ROWS.length} rows · AI generated`}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={action.act}>
            {action.label}
          </Button>
        </div>

        <span role="status" className="sr-only">
          {phase === "filled" ? `${ROWS.length} claims loaded` : ""}
        </span>

        {phase === "incomplete" ? (
          <p role={failed ? "alert" : "status"} className="text-sm">
            {failed ? "Generation failed. " : "Stopped. "}
            {arrived} of {ROWS.length} rows loaded; {missing}{" "}
            {missing === 1 ? "is" : "are"} missing and the total is not
            calculated.
          </p>
        ) : null}

        <dl className="grid grid-cols-2 gap-3">
          {[
            { term: "Claims over reserve", value: String(ROWS.length) },
            { term: "Total over reserve", value: TOTAL },
          ].map((tile) => (
            <div key={tile.term} className="rounded-md border p-3">
              <dt className="text-xs text-muted-foreground">{tile.term}</dt>
              <dd className="mt-1 text-lg leading-7 font-medium tabular-nums">
                {phase === "filled" ? tile.value : null}
                {generating ? (
                  <Skeleton
                    aria-hidden
                    className="h-7 w-16 motion-reduce:animate-none"
                  />
                ) : null}
                {phase === "incomplete" ? (
                  <span className="text-sm font-normal">Not calculated</span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        <Table>
          <TableCaption>
            Open claims where the contractor estimate is higher than the
            reserve.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Claim</TableHead>
              <TableHead scope="col">Cause of loss</TableHead>
              <TableHead scope="col" className="text-right">
                Over by
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row, index) =>
              index < arrived ? (
                <TableRow key={row.claim}>
                  <TableCell className="font-medium">{row.claim}</TableCell>
                  <TableCell>{row.cause}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.over}
                  </TableCell>
                </TableRow>
              ) : generating ? (
                // Placeholders exist only while the request is live, and are
                // hidden from assistive technology.
                <TableRow key={row.claim} aria-hidden>
                  <TableCell>
                    <Placeholder className="w-16" />
                  </TableCell>
                  <TableCell>
                    <Placeholder className={WIDTHS[index]} />
                  </TableCell>
                  <TableCell>
                    <Placeholder className="ms-auto w-12" />
                  </TableCell>
                </TableRow>
              ) : null,
            )}
          </TableBody>
        </Table>
      </section>
    </DemoFrame>
  );
}
