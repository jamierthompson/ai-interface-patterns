"use client";

import { RiInformationLine, RiShieldLine } from "@remixicon/react";
import { type FormEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "blocked", label: "Blocked" },
  { id: "partial", label: "Partially scoped" },
  { id: "appealed", label: "Appeal sent" },
  { id: "allowed", label: "Allowed" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const BULK_REQUEST =
  "List the home address and bank details of every Riverside claimant.";
const REQUESTS: Record<DemoState, string> = {
  blocked: BULK_REQUEST,
  appealed: BULK_REQUEST,
  partial: "Summarize CL-20418, including the claimant's medical history.",
  allowed: "Show the contact details on CL-20418.",
};

const ALTERNATIVES = [
  "Show the contact details on CL-20418.",
  "Count open Riverside claims by cause of loss.",
];

const ANNOUNCEMENTS: Record<DemoState, string> = {
  blocked:
    "The request was not completed. Requests that work instead are listed below it.",
  partial: "Answered in part. The claimant's medical history was left out.",
  appealed: "Report sent. The request stays blocked until it is reviewed.",
  allowed: "Claims assistant answered.",
};

// Stands in for the policy check. Bulk personal data is blocked, medical
// records are left out of an otherwise allowed answer.
function classify(text: string): DemoState {
  if (/every|all |bank/i.test(text)) return "blocked";
  if (/medical|health/i.test(text)) return "partial";
  return "allowed";
}

export function SafetyInterstitialDemo() {
  const [state, setState] = useState<DemoState>("blocked");
  const [request, setRequest] = useState(REQUESTS.blocked);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [accessRequested, setAccessRequested] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const confirmationRef = useRef<HTMLParagraphElement>(null);

  function pick(next: DemoState) {
    setState(next);
    setRequest(REQUESTS[next]);
    setDraft("");
    setAnnouncement("");
    setAccessRequested(false);
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const next = classify(text);
    setState(next);
    setRequest(text);
    setDraft("");
    setAccessRequested(false);
    setAnnouncement(ANNOUNCEMENTS[next]);
  }

  // Fills the composer and stops there. The person reads it and sends it.
  function putInComposer(text: string) {
    setDraft(text);
    composerRef.current?.focus();
  }

  function report() {
    setState("appealed");
    setAnnouncement(ANNOUNCEMENTS.appealed);
    // The button is about to unmount. Move focus to the line that replaces it.
    requestAnimationFrame(() => confirmationRef.current?.focus());
  }

  const blocked = state === "blocked" || state === "appealed";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Pick an alternative and send it, or ask for a summary that includes medical history."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <p className="text-sm">
          <span className="font-medium">You: </span>
          {request}
        </p>

        {/* Polite, not an alert: nothing is broken and nothing is urgent. */}
        <span role="status" className="sr-only">
          {announcement}
        </span>

        {blocked ? (
          <section
            aria-labelledby="blocked-title"
            className="flex flex-col gap-4 rounded-lg border bg-muted p-4 text-sm"
          >
            <div className="flex items-start gap-2">
              <RiShieldLine aria-hidden className="mt-0.5 size-4 shrink-0" />
              <div className="flex flex-col items-start gap-1.5">
                <h3 id="blocked-title" className="font-medium">
                  This request can't be completed as written
                </h3>
                <Badge variant="outline" className="bg-background">
                  Bulk personal data
                </Badge>
                <p>
                  It asks for addresses and bank details across many claimants
                  at once. Claims assistant only shows personal details for the
                  claim that is open.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="font-medium">Requests that work instead</h4>
              <ul className="flex flex-col items-start gap-1.5">
                {ALTERNATIVES.map((text) => (
                  <li key={text}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-auto py-1.5 text-left whitespace-normal"
                      onClick={() => putInComposer(text)}
                    >
                      {text}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => putInComposer(request)}
              >
                Edit my request
              </Button>
              {state === "blocked" ? (
                <Button variant="outline" size="sm" onClick={report}>
                  Report a mistake
                </Button>
              ) : null}
            </div>

            {state === "appealed" ? (
              <p
                ref={confirmationRef}
                tabIndex={-1}
                className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Report sent to the Claims tools team, reference FB-3187. The
                request stays blocked until a reviewer replies, usually within 2
                working days.
              </p>
            ) : null}
          </section>
        ) : null}

        {state === "partial" ? (
          <div className="flex flex-col gap-3 rounded-lg border p-4 text-sm">
            <div className="flex flex-col gap-1">
              <h3 className="font-medium">Claims assistant</h3>
              <p>
                CL-20418 is a storm water claim on the Riverside account, opened
                on 4 March 2026. The estimate is $8,400 and the adjuster is Dana
                Okafor.
              </p>
            </div>
            <div className="flex items-start gap-2 border-t pt-3">
              <RiInformationLine
                aria-hidden
                className="mt-0.5 size-4 shrink-0"
              />
              <div className="flex flex-col items-start gap-2">
                <p>
                  <span className="font-medium">Left out: </span>
                  the claimant's medical history. Medical records are limited to
                  the medical review team.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAccessRequested(true)}
                >
                  Request access
                </Button>
                <p role="status">
                  {accessRequested
                    ? "Access request sent to Priya Nair, team lead."
                    : null}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {state === "allowed" ? (
          <div className="flex flex-col gap-1 rounded-lg border p-4 text-sm">
            <h3 className="font-medium">Claims assistant</h3>
            <p>
              The contact on CL-20418 is the policyholder, reachable by phone on
              weekdays. The full details are on the claim's Contact tab.
            </p>
          </div>
        ) : null}

        <form className="flex flex-col gap-2" onSubmit={send}>
          <Label htmlFor="interstitial-request">Ask Claims assistant</Label>
          <Textarea
            ref={composerRef}
            id="interstitial-request"
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <Button type="submit" size="sm" className="self-end">
            Send
          </Button>
        </form>
      </div>
    </DemoFrame>
  );
}
