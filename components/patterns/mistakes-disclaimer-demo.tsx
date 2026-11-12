"use client";

import { RiErrorWarningLine } from "@remixicon/react";
import { type FormEvent, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "default", label: "Default" },
  { id: "high-stakes", label: "High stakes" },
  { id: "limitations", label: "Limitations open" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const TURNS = {
  routine: {
    question: "When was CL-20418 opened?",
    answer:
      "CL-20418 was opened on 4 March 2026 by Dana Okafor, on the Riverside account.",
  },
  money: {
    question: "How much will we pay on CL-20418?",
    answer:
      "The payout on CL-20418 is $7,900: the $8,400 estimate less the $500 excess on policy HO-4471-2291.",
  },
};

const LIMITS = [
  "Amounts: it can misread a handwritten estimate or apply the wrong excess.",
  "Policy terms: it may quote a clause from an earlier version of the policy.",
  "Dates: it can confuse the date of loss with the date the claim was reported.",
  "Recent changes: it does not see notes added to a claim in the last few minutes.",
];

// A question about money gets the answer that carries the stronger note.
const asksAboutMoney = (text: string) =>
  /pay|amount|much|excess|settle|\$/i.test(text);

export function MistakesDisclaimerDemo() {
  const [highStakes, setHighStakes] = useState(false);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [question, setQuestion] = useState(TURNS.routine.question);
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const state: DemoState = limitsOpen
    ? "limitations"
    : highStakes
      ? "high-stakes"
      : "default";

  function pick(next: DemoState) {
    const money = next === "high-stakes";
    setHighStakes(money);
    setLimitsOpen(next === "limitations");
    setQuestion(money ? TURNS.money.question : TURNS.routine.question);
    setDraft("");
    setAnnouncement("");
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const money = asksAboutMoney(text);
    setHighStakes(money);
    setQuestion(text);
    setDraft("");
    setAnnouncement(
      money
        ? "Claims assistant answered. The answer states a payout to check."
        : "Claims assistant answered.",
    );
  }

  const turn = highStakes ? TURNS.money : TURNS.routine;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Ask when the claim was opened, then ask how much will be paid. The line under the composer never goes away."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-lg border p-4">
          <p className="text-sm">
            <span className="font-medium">You: </span>
            {question}
          </p>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">Claims assistant</h3>
            <p className="text-sm">{turn.answer}</p>
          </div>
          {/* A note, not an alert: nothing has failed, and the arrival of the
              answer is announced once by the status region below. */}
          {highStakes ? (
            <Alert role="note">
              <RiErrorWarningLine aria-hidden />
              <AlertTitle>Check this figure before quoting it</AlertTitle>
              <AlertDescription>
                It was worked out by AI from the adjuster's estimate and the
                policy schedule. Compare it with the schedule for HO-4471-2291.
              </AlertDescription>
            </Alert>
          ) : null}
        </div>

        <span role="status" className="sr-only">
          {announcement}
        </span>

        <form className="flex flex-col gap-2" onSubmit={send}>
          <Label htmlFor="disclaimer-question">Ask about this claim</Label>
          <Textarea
            id="disclaimer-question"
            rows={2}
            // Read once when the field receives focus, never as a live region.
            aria-describedby="assistant-disclaimer"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p
              id="assistant-disclaimer"
              className="max-w-prose text-xs text-muted-foreground"
            >
              Claims assistant can make mistakes. Check dates, amounts and
              policy terms.
            </p>
            <Button type="submit" size="sm">
              Send
            </Button>
          </div>
        </form>

        <Dialog open={limitsOpen} onOpenChange={setLimitsOpen}>
          {/* Underlined so the link is not told apart by color alone. */}
          <DialogTrigger
            render={
              <Button
                variant="link"
                size="xs"
                className="self-start px-0 underline"
              />
            }
          >
            What Claims assistant gets wrong
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>What Claims assistant gets wrong</DialogTitle>
              <DialogDescription>
                It drafts and looks things up. A person decides.
              </DialogDescription>
            </DialogHeader>
            <ul className="flex list-disc flex-col gap-2 pl-4 text-sm">
              {LIMITS.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Close
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DemoFrame>
  );
}
