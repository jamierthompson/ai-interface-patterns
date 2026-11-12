"use client";

import {
  RiAlertLine,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const STATES = [
  { id: "undoable", label: "Undoable" },
  { id: "undone", label: "Undone" },
  { id: "expired", label: "Expired" },
  { id: "irreversible", label: "Irreversible" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const GRACE_SECONDS = 30;
// One id, so a new toast replaces the last one and unmounting can dismiss it.
const TOAST_ID = "undo-rollback-demo";

const CLAIMS = [
  "CL-20418",
  "CL-20455",
  "CL-20461",
  "CL-20470",
  "CL-20502",
  "CL-20517",
];
const FROM = "Dana Whitfield";
const TO = "Marcus Oyelaran";

export function UndoRollbackDemo() {
  const [state, setState] = useState<DemoState>("undoable");
  const [remaining, setRemaining] = useState(GRACE_SECONDS);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [letters, setLetters] = useState<"pending" | "sent" | "declined">(
    "pending",
  );
  const outcomeRef = useRef<HTMLParagraphElement>(null);

  // The window does not run out while someone is reading or tabbing through
  // the record (WCAG 2.2.1), so Undo cannot vanish from under the focus.
  const paused = hovered || focused;

  useEffect(() => {
    if (state !== "undoable" || paused) return;
    const timer = setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          setState("expired");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state, paused]);

  useEffect(() => () => void toast.dismiss(TOAST_ID), []);

  function pick(next: DemoState) {
    setState(next);
    setRemaining(GRACE_SECONDS);
    setLetters("pending");
    toast.dismiss(TOAST_ID);
  }

  // The toast is the one announcement for Undo and Redo. The record updates
  // silently beside it, so the outcome is not read twice.
  function undo() {
    setState("undone");
    toast("Reassignment undone", {
      id: TOAST_ID,
      description: `6 claims are back with ${FROM}.`,
      action: { label: "Redo", onClick: redo },
    });
  }

  function redo() {
    setState("undoable");
    setRemaining(GRACE_SECONDS);
    toast(`6 claims reassigned to ${TO}`, {
      id: TOAST_ID,
      description: `Undo is available for ${GRACE_SECONDS} seconds.`,
      action: { label: "Undo", onClick: undo },
    });
  }

  function answerLetters(next: "sent" | "declined") {
    setLetters(next);
    // Both buttons are about to unmount. Move focus to the outcome line so it
    // is not dropped to the body.
    requestAnimationFrame(() => outcomeRef.current?.focus());
  }

  const reassigned = state !== "undone";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Press Undo, then Redo from the record or the toast. Leave it alone for 30 seconds and the window closes."
    >
      <div className="mx-auto w-full max-w-xl">
        <span role="status" className="sr-only">
          {state === "expired"
            ? `Undo is no longer available for the reassignment to ${TO}.`
            : ""}
        </span>

        {state === "irreversible" ? (
          <section
            aria-labelledby="letters-title"
            className="flex flex-col gap-3 rounded-lg border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="letters-title" className="text-sm font-medium">
                Send settlement letters to 6 policyholders
              </h3>
              <Badge variant="outline">
                <RiAlertLine aria-hidden />
                Cannot be undone
              </Badge>
            </div>
            <p id="letters-warning" className="text-sm text-muted-foreground">
              Letters are emailed the moment this runs and cannot be recalled.
              The claims agent is waiting for an answer.
            </p>
            {letters === "pending" ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => answerLetters("declined")}
                >
                  Don't send
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  aria-describedby="letters-warning"
                  onClick={() => answerLetters("sent")}
                >
                  Send 6 letters
                </Button>
              </div>
            ) : (
              <p
                ref={outcomeRef}
                role="status"
                tabIndex={-1}
                className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {letters === "sent"
                  ? "Sent at 14:06. There is no undo for this action. It is recorded in the activity log."
                  : "Not sent. The 6 letters stay as drafts."}
              </p>
            )}
          </section>
        ) : (
          <section
            aria-labelledby="reassign-title"
            data-state={state}
            className="flex flex-col gap-3 rounded-lg border p-4"
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          >
            <div className="flex flex-col gap-1">
              <h3 id="reassign-title" className="text-sm font-medium">
                Reassigned 6 claims to {TO}
              </h3>
              <p className="text-sm text-muted-foreground">
                Claims agent · Riverside account · 14:02
              </p>
            </div>

            <p className="text-sm">
              {state === "undoable" ? (
                <>
                  Undo available for{" "}
                  <span className="tabular-nums">{remaining}</span>{" "}
                  {remaining === 1 ? "second" : "seconds"}
                  {paused ? " (paused)" : ""}.
                </>
              ) : null}
              {state === "undone"
                ? `Undone. All 6 claims are back with ${FROM}.`
                : null}
              {state === "expired"
                ? `The undo window closed at 14:03. To reverse this, reassign the claims to ${FROM} from the claims list.`
                : null}
            </p>

            <Collapsible className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {/* One button for Undo and Redo: the element is never swapped,
                    so keyboard focus stays put when the label changes. */}
                {state === "expired" ? null : (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={
                      state === "undoable"
                        ? "Undo reassignment of 6 claims"
                        : "Redo reassignment of 6 claims"
                    }
                    onClick={state === "undoable" ? undo : redo}
                  >
                    {state === "undoable" ? (
                      <RiArrowGoBackLine data-icon="inline-start" aria-hidden />
                    ) : (
                      <RiArrowGoForwardLine
                        data-icon="inline-start"
                        aria-hidden
                      />
                    )}
                    {state === "undoable" ? "Undo" : "Redo"}
                  </Button>
                )}
                <CollapsibleTrigger
                  render={<Button size="sm" variant="ghost" />}
                >
                  What changed
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <ul className="flex flex-col gap-1 text-sm">
                  {CLAIMS.map((claim) => (
                    <li key={claim} className="flex flex-wrap gap-x-2">
                      <span className="font-medium">{claim}</span>
                      <span className="text-muted-foreground">
                        {reassigned
                          ? `Adjuster changed from ${FROM} to ${TO}`
                          : `Adjuster is ${FROM} again`}
                      </span>
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          </section>
        )}
      </div>
    </DemoFrame>
  );
}
