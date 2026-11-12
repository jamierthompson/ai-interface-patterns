"use client";

import { RiAlertLine, RiRefreshLine } from "@remixicon/react";
import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const STATES = [
  { id: "generating", label: "Generating" },
  { id: "ready", label: "Ready" },
  { id: "stale", label: "Stale" },
  { id: "error", label: "Error" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const NOTES = [
  {
    id: "note-1",
    when: "3 Mar",
    text: "Policyholder reports basement flooding after the storm.",
  },
  {
    id: "note-2",
    when: "9 Mar",
    text: "Adjuster visit. Damage limited to flooring and drywall.",
  },
  {
    id: "note-3",
    when: "14 Mar",
    text: "Contractor estimate received: $8,400.",
  },
];

export function AiSummaryCardDemo() {
  const [state, setState] = useState<DemoState>("ready");

  // The mock generation finishes on its own.
  useEffect(() => {
    if (state !== "generating") return;
    const timer = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const busy = state === "generating";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={setState}
      hint="Each sentence links to the note it came from."
    >
      <div className="mx-auto grid w-full max-w-3xl gap-6 md:grid-cols-2">
        <Card
          role="region"
          aria-labelledby="summary-title"
          aria-busy={busy || undefined}
        >
          <CardHeader>
            <CardTitle>
              <h3 id="summary-title">AI summary</h3>
            </CardTitle>
            <CardAction>
              <Badge variant="secondary">AI generated</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <span role="status" className="sr-only">
              {state === "ready" ? "Summary ready" : ""}
            </span>

            {busy ? (
              <>
                <p className="text-muted-foreground">Reading 3 claim notes…</p>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-2/3" />
              </>
            ) : null}

            {state === "stale" ? (
              <Alert>
                <RiAlertLine />
                <AlertTitle>Out of date</AlertTitle>
                <AlertDescription>
                  A note was added after this summary was written.
                </AlertDescription>
              </Alert>
            ) : null}

            {state === "ready" || state === "stale" ? (
              <p className="leading-relaxed">
                Basement flooding after the March storm{" "}
                <a href="#note-1" className="underline underline-offset-3">
                  (note of 3 Mar)
                </a>
                . Damage is limited to flooring and drywall{" "}
                <a href="#note-2" className="underline underline-offset-3">
                  (adjuster visit, 9 Mar)
                </a>
                , with a contractor estimate of $8,400{" "}
                <a href="#note-3" className="underline underline-offset-3">
                  (estimate, 14 Mar)
                </a>
                .
              </p>
            ) : null}

            {state === "error" ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>The summary could not be written</AlertTitle>
                <AlertDescription>
                  The claim notes are unaffected.
                </AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
          {busy ? null : (
            <CardFooter className="justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {state === "error"
                  ? "Not generated"
                  : "From 3 notes · 14 Mar, 4:10 pm"}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setState("generating")}
              >
                <RiRefreshLine data-icon="inline-start" />
                {state === "stale"
                  ? "Update"
                  : state === "error"
                    ? "Retry"
                    : "Regenerate"}
              </Button>
            </CardFooter>
          )}
        </Card>

        <section aria-labelledby="notes-title" className="flex flex-col gap-3">
          <h3 id="notes-title" className="text-sm font-medium">
            Claim notes
          </h3>
          <ol className="flex flex-col gap-3 text-sm">
            {NOTES.map((note) => (
              <li
                key={note.id}
                id={note.id}
                className="scroll-mt-24 rounded-md border p-3 target:border-ring target:bg-muted"
              >
                <span className="block text-xs text-muted-foreground">
                  {note.when}
                </span>
                {note.text}
              </li>
            ))}
            {state === "stale" ? (
              <li className="rounded-md border border-dashed p-3">
                <span className="block text-xs text-muted-foreground">
                  Today
                </span>
                Policyholder disputes the estimate and requests a second visit.
              </li>
            ) : null}
          </ol>
        </section>
      </div>
    </DemoFrame>
  );
}
