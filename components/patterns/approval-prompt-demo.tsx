"use client";

import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "requested", label: "Requested" },
  { id: "allow-once", label: "Allowed once" },
  { id: "allow-always", label: "Always allowed" },
  { id: "deny", label: "Denied" },
  { id: "timed-out", label: "Timed out" },
] as const;
type Decision = (typeof STATES)[number]["id"];

const TITLE = "Cancel 14 duplicate claims";
const SCOPE = "canceling duplicates on the Riverside account";
const PAYLOAD = `POST /claims/bulk-cancel
{ "account": "Riverside", "reason": "duplicate", "ids": ["CL-20391", "CL-20392", "… 12 more"] }`;

const RISK = [
  { term: "Touches", detail: "14 claims on one account" },
  { term: "Undo", detail: "Not possible. Canceled claims must be refiled." },
  { term: "Reach", detail: "Policyholders are emailed a cancellation notice" },
];

export function ApprovalPromptDemo() {
  const [state, setState] = useState<Decision>("requested");
  const [correction, setCorrection] = useState("");
  const denyRef = useRef<HTMLButtonElement>(null);
  const decisionRef = useRef<HTMLParagraphElement>(null);

  function decide(next: Decision) {
    setState(next);
    // The buttons are about to unmount. Move focus to the decision line so it
    // is not dropped to the body.
    requestAnimationFrame(() => decisionRef.current?.focus());
  }

  function pick(next: Decision) {
    setState(next);
    if (next === "requested") {
      setCorrection("");
      // This action destroys data, so Deny is the default focus.
      requestAnimationFrame(() => denyRef.current?.focus());
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === "Escape") decide("deny");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    decide("allow-once");
  }

  const decision = {
    requested: "",
    "allow-once": "Allowed once",
    "allow-always": `Always allowed: ${SCOPE}`,
    deny: correction.trim() ? `Denied: ${correction.trim()}` : "Denied",
    "timed-out": "Timed out, denied",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Pick Requested, then answer with the keyboard: Esc denies from anywhere."
    >
      <div className="mx-auto w-full max-w-xl">
        {state === "requested" ? (
          <form
            aria-labelledby="approval-title"
            data-effect="destroy"
            onSubmit={onSubmit}
            onKeyDown={onKeyDown}
            className="flex flex-col gap-4 rounded-lg border border-l-4 border-l-destructive p-4"
          >
            <p id="approval-title" role="alert" className="font-medium">
              <span className="block text-xs font-normal text-muted-foreground">
                Approval needed
              </span>
              {TITLE}
            </p>

            <CodeBlock size="sm">
              <CodeBlockContent wrap>{PAYLOAD}</CodeBlockContent>
            </CodeBlock>

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {RISK.map((row) => (
                <div key={row.term} className="contents">
                  <dt className="text-muted-foreground">{row.term}</dt>
                  <dd>{row.detail}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="destructive">
                Allow once
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => decide("allow-always")}
              >
                Always allow {SCOPE}
              </Button>
              <Button
                ref={denyRef}
                type="button"
                variant="outline"
                onClick={() => decide("deny")}
              >
                Deny
              </Button>
            </div>

            <Textarea
              aria-label="What should it do instead?"
              placeholder="What should it do instead?"
              rows={1}
              className="min-h-9"
              value={correction}
              onChange={(event) => setCorrection(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  decide("deny");
                }
              }}
            />
          </form>
        ) : (
          <p
            ref={decisionRef}
            role="status"
            tabIndex={-1}
            data-decision={state}
            className="rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-medium">{TITLE}</span>
            <span className="text-muted-foreground"> · {decision}</span>
          </p>
        )}
      </div>
    </DemoFrame>
  );
}
