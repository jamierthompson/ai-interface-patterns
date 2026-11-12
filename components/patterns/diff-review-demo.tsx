"use client";

import {
  RiArrowGoBackLine,
  RiCheckLine,
  RiCloseLine,
  RiErrorWarningLine,
} from "@remixicon/react";
import { type KeyboardEvent, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLine,
} from "@/components/ui/code-block";

const STATES = [
  { id: "proposed", label: "Proposed" },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Rejected" },
  { id: "conflict", label: "Conflict" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Decision = "pending" | "accepted" | "rejected" | "conflict";

const FILE = "rules/water-damage.yaml";

const HUNKS = [
  {
    id: "limit",
    title: "Raise the auto-approve limit",
    where: "Line 12 · 1 added, 1 removed",
    lines: [
      { text: "auto_approve:" },
      { kind: "removed", text: "  max_amount: 5000" },
      { kind: "added", text: "  max_amount: 7500" },
      { text: "  requires_photos: true" },
    ],
  },
  {
    id: "routing",
    title: "Send storm claims to senior adjusters",
    where: "Line 31 · 2 added, 1 removed",
    lines: [
      { text: "routing:" },
      { text: "  cause: storm_water" },
      { kind: "removed", text: "  queue: general" },
      { kind: "added", text: "  queue: senior_adjusters" },
      { kind: "added", text: "  sla_hours: 48" },
    ],
  },
] as const;
type HunkId = (typeof HUNKS)[number]["id"];
type Decisions = Record<HunkId, Decision>;

const PRESETS: Record<DemoState, Decisions> = {
  proposed: { limit: "pending", routing: "pending" },
  accepted: { limit: "accepted", routing: "accepted" },
  rejected: { limit: "rejected", routing: "rejected" },
  conflict: { limit: "pending", routing: "conflict" },
};

// Buttons are swapped out after a decision. Focus is moved to what replaced
// them, after React has rendered it.
const focusLater = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.focus());

export function DiffReviewDemo() {
  const [decisions, setDecisions] = useState<Decisions>(PRESETS.proposed);

  const values = Object.values(decisions);
  const count = (decision: Decision) =>
    values.filter((value) => value === decision).length;
  const pending = count("pending");
  const conflicts = count("conflict");
  const accepted = count("accepted");

  const state: DemoState =
    conflicts > 0
      ? "conflict"
      : accepted === HUNKS.length
        ? "accepted"
        : count("rejected") === HUNKS.length
          ? "rejected"
          : "proposed";

  const summary =
    pending + conflicts > 0
      ? `${pending + conflicts} of ${HUNKS.length} changes to review`
      : `${accepted} accepted, ${count("rejected")} rejected. ${
          accepted > 0 ? "The file is updated." : "The file is unchanged."
        }`;

  function decide(id: HunkId, decision: Decision) {
    setDecisions((current) => ({ ...current, [id]: decision }));
    focusLater(
      decision === "pending" ? `diff-accept-${id}` : `diff-undo-${id}`,
    );
  }

  function decideAll(decision: "accepted" | "rejected") {
    setDecisions(
      (current) =>
        Object.fromEntries(
          Object.entries(current).map(([id, value]) => [
            id,
            value === "pending" ? decision : value,
          ]),
        ) as Decisions,
    );
    focusLater("diff-summary");
  }

  // J and K step through changes. The handler sits on the review container,
  // so the keys do nothing unless focus is already inside it.
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== "j" && key !== "k") return;
    const current = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-hunk]",
    );
    const index = HUNKS.findIndex((hunk) => hunk.id === current?.dataset.hunk);
    const next =
      key === "j"
        ? Math.min(index + 1, HUNKS.length - 1)
        : Math.max(index - 1, 0);
    document.getElementById(`diff-title-${HUNKS[next].id}`)?.focus();
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={(next) => setDecisions(PRESETS[next])}
      hint="Accept one change and reject the other, then undo. With focus in the review, J and K move between changes."
    >
      <section
        aria-labelledby="diff-file"
        className="mx-auto flex w-full max-w-2xl flex-col gap-4"
        onKeyDown={onKeyDown}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h3
              id="diff-file"
              className="font-mono text-sm font-medium break-all"
            >
              {FILE}
            </h3>
            <p className="text-xs text-muted-foreground">
              Proposed by the assistant · 3 lines added, 2 removed
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={pending === 0}
              onClick={() => decideAll("accepted")}
            >
              Accept all
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pending === 0}
              onClick={() => decideAll("rejected")}
            >
              Reject all
            </Button>
          </div>
        </div>

        <p
          id="diff-summary"
          role="status"
          tabIndex={-1}
          className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {summary}
        </p>

        {HUNKS.map((hunk, index) => {
          const decision = decisions[hunk.id];
          const number = index + 1;
          const titleId = `diff-title-${hunk.id}`;

          return (
            <section
              key={hunk.id}
              data-hunk={hunk.id}
              aria-labelledby={titleId}
              className="flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <h4
                    id={titleId}
                    tabIndex={-1}
                    className="rounded-sm text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Change {number} of {HUNKS.length}: {hunk.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">{hunk.where}</p>
                </div>

                {decision === "pending" ? (
                  <div className="flex gap-2">
                    <Button
                      id={`diff-accept-${hunk.id}`}
                      size="sm"
                      variant="outline"
                      aria-label={`Accept change ${number}`}
                      onClick={() => decide(hunk.id, "accepted")}
                    >
                      <RiCheckLine data-icon="inline-start" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Reject change ${number}`}
                      onClick={() => decide(hunk.id, "rejected")}
                    >
                      <RiCloseLine data-icon="inline-start" />
                      Reject
                    </Button>
                  </div>
                ) : null}

                {decision === "accepted" || decision === "rejected" ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {decision === "accepted" ? (
                        <RiCheckLine />
                      ) : (
                        <RiCloseLine />
                      )}
                      {decision === "accepted" ? "Accepted" : "Rejected"}
                    </Badge>
                    <Button
                      id={`diff-undo-${hunk.id}`}
                      size="sm"
                      variant="ghost"
                      aria-label={`Undo decision on change ${number}`}
                      onClick={() => decide(hunk.id, "pending")}
                    >
                      <RiArrowGoBackLine data-icon="inline-start" />
                      Undo
                    </Button>
                  </div>
                ) : null}

                {decision === "conflict" ? (
                  <Badge variant="outline">
                    <RiErrorWarningLine />
                    Conflict
                  </Badge>
                ) : null}
              </div>

              <CodeBlock size="sm">
                <CodeBlockContent>
                  {hunk.lines.map((line) => (
                    <CodeBlockLine
                      key={line.text}
                      variant={"kind" in line ? line.kind : "default"}
                    >
                      {line.text}
                    </CodeBlockLine>
                  ))}
                </CodeBlockContent>
              </CodeBlock>

              {decision === "conflict" ? (
                <div className="flex flex-col items-start gap-2">
                  <p role="alert" className="text-sm">
                    This part of the file was edited by J. Okafor at 2:14 pm,
                    after the change was proposed. It can no longer be applied
                    as shown.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => decide(hunk.id, "pending")}
                    >
                      Propose again
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Reject change ${number}`}
                      onClick={() => decide(hunk.id, "rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </section>
    </DemoFrame>
  );
}
