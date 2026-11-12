"use client";

import { RiQuestionLine } from "@remixicon/react";
import { useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const STATES = [
  { id: "closed", label: "Closed" },
  { id: "open", label: "Open" },
  { id: "partial", label: "Partial" },
  { id: "adjusted", label: "Adjusted" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const REASONS = [
  {
    id: "timing",
    text: "The claim was filed 6 days after the policy started.",
  },
  {
    id: "amount",
    text: "The $8,400 estimate is 3 times the median for storm water claims.",
  },
  {
    id: "history",
    text: "There are 2 earlier claims at the same address, both on the Riverside account.",
  },
];

export function ExplainabilityPopoverDemo() {
  const [state, setState] = useState<DemoState>("closed");
  const [excluded, setExcluded] = useState(false);
  const [message, setMessage] = useState("");

  function pick(next: DemoState) {
    setState(next);
    setExcluded(next === "adjusted");
    setMessage("");
  }

  function setHistoryExcluded(next: boolean) {
    setExcluded(next);
    setState(next ? "adjusted" : "closed");
    setMessage(
      next
        ? "Recalculated without earlier claims. Suggested queue is now standard review."
        : "Recalculated with earlier claims. Suggested queue is now fraud review.",
    );
  }

  function report() {
    setState(excluded ? "adjusted" : "closed");
    setMessage("Reported. A reviewer will check this suggestion.");
  }

  const queue = excluded ? "Standard review" : "Fraud review";
  const reasons = excluded
    ? REASONS.filter((reason) => reason.id !== "history")
    : REASONS;
  const partial = state === "partial";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open “Why this?”, then stop the suggestion using earlier claims and watch it change."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <section
          aria-labelledby="triage-title"
          className="flex flex-col gap-3 rounded-lg border p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h3 id="triage-title" className="text-sm font-medium">
                Suggested queue: {queue}
              </h3>
              <p className="text-sm text-muted-foreground">
                Claim CL-20418, Riverside. Suggested by AI, not yet applied.
              </p>
            </div>

            <Popover
              open={state === "open" || partial}
              onOpenChange={(open) =>
                setState(open ? "open" : excluded ? "adjusted" : "closed")
              }
            >
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    size="xs"
                    // Starts with the visible text, then adds the subject so
                    // several triggers on one page can be told apart.
                    aria-label="Why this? Suggested queue for CL-20418"
                  />
                }
              >
                <RiQuestionLine data-icon="inline-start" />
                Why this?
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <PopoverHeader>
                  <PopoverTitle>Why {queue.toLowerCase()}?</PopoverTitle>
                  <PopoverDescription>
                    {partial
                      ? "Only part of the reasoning can be shown for this suggestion."
                      : "The signals that counted most. This is not the full calculation."}
                  </PopoverDescription>
                </PopoverHeader>

                {partial ? (
                  <p>
                    This claim resembles 14 earlier claims that were confirmed
                    as fraud. The model cannot say which details of the claim
                    made the match.
                  </p>
                ) : (
                  <ul className="flex list-disc flex-col gap-1.5 pl-4">
                    {reasons.map((reason) => (
                      <li key={reason.id}>{reason.text}</li>
                    ))}
                  </ul>
                )}

                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                  <dt className="text-muted-foreground">Used</dt>
                  <dd>
                    Claim CL-20418, policy HO-4471-2291
                    {excluded ? "" : ", earlier claims at the address"}
                  </dd>
                  <dt className="text-muted-foreground">Not used</dt>
                  <dd>
                    Claimant name, age or ZIP code
                    {excluded ? ", earlier claims at the address" : ""}
                  </dd>
                  <dt className="text-muted-foreground">Model</dt>
                  <dd>Triage model, October 2026 release</dd>
                </dl>

                <div className="flex flex-wrap gap-2">
                  {partial ? null : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setHistoryExcluded(!excluded)}
                    >
                      {excluded
                        ? "Use earlier claims again"
                        : "Stop using earlier claims"}
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={report}>
                    This reason is wrong
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {excluded ? (
            <p className="text-sm">
              Recalculated without earlier claims at the address. Two signals
              remain, which is below the threshold for fraud review.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() =>
                setMessage(`CL-20418 sent to ${queue.toLowerCase()}.`)
              }
            >
              Send to {queue.toLowerCase()}
            </Button>
            {excluded ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setHistoryExcluded(false)}
              >
                Use earlier claims again
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setMessage("Suggestion dismissed. CL-20418 was not moved.")
                }
              >
                Dismiss
              </Button>
            )}
          </div>
        </section>

        <p role="status" className="min-h-5 text-sm">
          {message}
        </p>
      </div>
    </DemoFrame>
  );
}
