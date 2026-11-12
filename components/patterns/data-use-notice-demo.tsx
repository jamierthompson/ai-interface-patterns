"use client";

import { RiArrowDownSLine, RiLock2Line } from "@remixicon/react";
import { useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

const STATES = [
  { id: "not-asked", label: "Not asked" },
  { id: "opted-in", label: "Opted in" },
  { id: "opted-out", label: "Opted out" },
  { id: "locked", label: "Locked by organization" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const STORED = [
  {
    term: "Read",
    detail: "The claim that is open, its notes and its attachments",
  },
  { term: "Kept", detail: "Your questions and the answers, for 30 days" },
  {
    term: "Never used",
    detail: "Payment details and claimants' medical records",
  },
];

const CONSEQUENCE: Record<DemoState, string> = {
  "not-asked":
    "Off until you choose. Your questions are not used to train the model.",
  "opted-in":
    "On. Your questions and corrections on Riverside claims may be used to train the model. They are kept for 30 days.",
  "opted-out":
    "Off. The assistant works the same. Your questions are not used to train the model.",
  locked: "Off for everyone at Riverside Mutual. Nothing is used for training.",
};

const LEARNED = 3;

export function DataUseNoticeDemo() {
  const [state, setState] = useState<DemoState>("not-asked");
  const [learned, setLearned] = useState(LEARNED);
  const [message, setMessage] = useState("");
  const switchRef = useRef<HTMLElement>(null);

  function pick(next: DemoState) {
    setState(next);
    setLearned(LEARNED);
    setMessage("");
  }

  function save(optIn: boolean) {
    setState(optIn ? "opted-in" : "opted-out");
    setMessage(
      optIn
        ? "Saved. Training is on from your next question."
        : "Saved. Training is off.",
    );
  }

  function answerNotice(optIn: boolean) {
    save(optIn);
    // The notice is about to unmount. Move focus to the switch, which now
    // shows the choice just made, so it is not dropped to the body.
    requestAnimationFrame(() => switchRef.current?.focus());
  }

  function reset() {
    setMessage(
      learned === 0
        ? "There is nothing to reset."
        : `Personalization reset. ${learned} learned preferences removed.`,
    );
    setLearned(0);
  }

  const locked = state === "locked";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Answer the first-run notice, flip the switch, or reset what the assistant has learned."
    >
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        {state === "not-asked" ? (
          <section
            aria-labelledby="data-notice-title"
            className="flex flex-col gap-3 rounded-lg border p-4"
          >
            <h3 id="data-notice-title" className="text-sm font-medium">
              Before you use Claims assistant
            </h3>
            <p className="text-sm">
              It reads the claim you have open to answer your questions.
              Questions and answers are kept for 30 days. They are not used to
              train the model unless you allow it.
            </p>
            {/* Same variant on both: declining is not the lesser choice. */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => answerNotice(false)}
              >
                Don't allow training
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => answerNotice(true)}
              >
                Allow training
              </Button>
            </div>
          </section>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>
              <h3>AI data use</h3>
            </CardTitle>
            <CardDescription>
              Claims assistant in the Riverside Mutual workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <Label id="training-label" htmlFor="training-switch">
                  Use my questions to improve the assistant
                </Label>
                <p id="training-consequence" className="text-sm">
                  {CONSEQUENCE[state]}
                </p>
              </div>
              <Switch
                ref={switchRef}
                id="training-switch"
                aria-labelledby="training-label"
                aria-describedby="training-consequence"
                checked={state === "opted-in"}
                disabled={locked}
                onCheckedChange={save}
              />
            </div>

            {/* The reason is text beside the control: a tooltip on a disabled
                switch cannot be reached with the keyboard. */}
            {locked ? (
              <p className="flex items-start gap-1.5 text-sm">
                <RiLock2Line aria-hidden className="mt-0.5 size-4 shrink-0" />
                Set by your organization's administrator. It cannot be changed
                here.
              </p>
            ) : null}

            <Collapsible>
              <CollapsibleTrigger
                render={<Button variant="outline" size="sm" />}
              >
                What is read and kept
                <RiArrowDownSLine data-icon="inline-end" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 pt-3 text-sm">
                  {STORED.map((row) => (
                    <div key={row.term} className="contents">
                      <dt className="text-muted-foreground">{row.term}</dt>
                      <dd>{row.detail}</dd>
                    </div>
                  ))}
                </dl>
              </CollapsibleContent>
            </Collapsible>

            <Separator />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm">
                {learned === 0
                  ? "No learned preferences."
                  : `${learned} learned preferences, such as your reply tone.`}
              </p>
              {/* Left enabled when there is nothing to reset: disabling the
                  button while it has focus would drop focus to the body. */}
              <Button variant="outline" size="sm" onClick={reset}>
                Reset personalization
              </Button>
            </div>

            <p role="status" className="min-h-5 text-sm text-muted-foreground">
              {message}
            </p>
          </CardContent>
        </Card>
      </div>
    </DemoFrame>
  );
}
