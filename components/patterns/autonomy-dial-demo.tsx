"use client";

import { RiAlertLine, RiLockLine } from "@remixicon/react";
import { useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const LEVELS = [
  {
    id: "suggest",
    label: "Suggest only",
    detail: "Proposes changes to claims. Makes none.",
  },
  {
    id: "ask",
    label: "Ask before edits",
    detail: "Reads claims and documents freely. Asks before each change.",
  },
  {
    id: "auto-edit",
    label: "Auto-edit",
    detail:
      "Edits claim records without asking. Asks before anything leaves the system.",
  },
  {
    id: "full",
    label: "Full auto",
    detail: "Runs every action without asking, except the list below.",
  },
] as const;
type Level = (typeof LEVELS)[number]["id"];

const STATES = [...LEVELS, { id: "locked", label: "Locked" }] as const;
type DemoState = (typeof STATES)[number]["id"];

// The highest level a locked workspace allows.
const CAP: Level = "ask";
const CAP_INDEX = LEVELS.findIndex((level) => level.id === CAP);

const ALWAYS_ASK = [
  "Paying or denying a claim",
  "Emailing a policyholder",
  "Deleting a claim or document",
];

const nameOf = (id: Level) =>
  LEVELS.find((level) => level.id === id)?.label ?? "";

export function AutonomyDialDemo() {
  const [level, setLevel] = useState<Level>("ask");
  const [locked, setLocked] = useState(false);
  // Full auto has been selected but not confirmed. The old level is still in force.
  const [confirming, setConfirming] = useState(false);
  const currentRef = useRef<HTMLParagraphElement>(null);

  function pick(next: DemoState) {
    setConfirming(false);
    setLocked(next === "locked");
    setLevel(next === "locked" ? CAP : next);
  }

  function select(next: Level) {
    // Arrowing onto Full auto opens the warning. It does not apply the level.
    if (next === "full" && level !== "full") {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setLevel(next);
  }

  // The warning's buttons are about to unmount. Move focus to the current level line.
  function settle(next: Level) {
    setConfirming(false);
    setLevel(next);
    requestAnimationFrame(() => currentRef.current?.focus());
  }

  return (
    <DemoFrame
      states={STATES}
      value={locked ? "locked" : level}
      onValueChange={pick}
      hint="Use the arrow keys in the list. Full auto asks for confirmation before it takes effect."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h3 id="autonomy-dial-title" className="font-medium">
            How much the agent does without asking
          </h3>
          <p
            ref={currentRef}
            role="status"
            tabIndex={-1}
            className="flex w-fit flex-wrap items-center gap-2 rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Current level:
            <Badge variant="secondary">{nameOf(level)}</Badge>
            {confirming ? <span>Full auto is not on yet.</span> : null}
          </p>
          {locked ? (
            <p className="flex items-start gap-2 text-sm">
              <RiLockLine aria-hidden className="mt-0.5 size-4 shrink-0" />
              Set by your administrator. The Claims team cannot go above{" "}
              {nameOf(CAP)}.
            </p>
          ) : null}
        </div>

        <RadioGroup
          aria-labelledby="autonomy-dial-title"
          value={confirming ? "full" : level}
          onValueChange={(value) => select(value as Level)}
          className="gap-2"
        >
          {LEVELS.map((option, index) => {
            const unavailable = locked && index > CAP_INDEX;
            return (
              <Label
                key={option.id}
                className="items-start gap-3 rounded-md border p-3 leading-snug font-normal select-auto has-data-checked:border-primary"
              >
                <RadioGroupItem
                  value={option.id}
                  disabled={unavailable}
                  aria-labelledby={`autonomy-dial-${option.id}-label`}
                  aria-describedby={`autonomy-dial-${option.id}-detail`}
                  className="mt-0.5"
                />
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    id={`autonomy-dial-${option.id}-label`}
                    className="font-medium"
                  >
                    {option.label}
                  </span>
                  {/* A locked level keeps full contrast and says so in words. */}
                  <span
                    id={`autonomy-dial-${option.id}-detail`}
                    className="text-muted-foreground"
                  >
                    {unavailable
                      ? "Not available. Limited by your administrator."
                      : option.detail}
                  </span>
                </span>
              </Label>
            );
          })}
        </RadioGroup>

        {confirming ? (
          <Alert>
            <RiAlertLine aria-hidden />
            <AlertTitle>Turn on Full auto?</AlertTitle>
            <AlertDescription>
              The agent will edit claims, reassign adjusters and add notes
              without asking. It still asks before anything in the list below.
            </AlertDescription>
            <div className="col-start-2 mt-2 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => settle(level)}>
                Keep {nameOf(level)}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => settle("full")}
              >
                Turn on Full auto
              </Button>
            </div>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-2 text-sm">
          <h4 className="font-medium">Always asks, at every level</h4>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {ALWAYS_ASK.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </div>
      </div>
    </DemoFrame>
  );
}
