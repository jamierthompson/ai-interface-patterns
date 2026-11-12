"use client";

import { RiPauseCircleLine } from "@remixicon/react";
import { type FormEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "asking", label: "Asking" },
  { id: "answered", label: "Answered" },
  { id: "skipped", label: "Skipped" },
  { id: "expired", label: "Expired" },
] as const;
type GateState = (typeof STATES)[number]["id"];

const QUESTION = "Which amount should the settlement letter for CL-20418 use?";
const REASON =
  "The contractor estimate and the adjuster report differ by $1,250, and the policy does not say which one applies.";

const AMOUNTS = [
  {
    value: "adjuster",
    label: "Adjuster report, $7,150",
    detail: "Matches the reserve already on the claim.",
    isDefault: true,
  },
  {
    value: "contractor",
    label: "Contractor estimate, $8,400",
    detail: "Raises the reserve by $1,250 and needs supervisor sign-off.",
    isDefault: false,
  },
  {
    value: "hold",
    label: "Neither yet",
    detail: "Hold the letter and ask the adjuster to reconcile the two.",
    isDefault: false,
  },
] as const;
const DEFAULT_AMOUNT = AMOUNTS[0];

const COPIES = [
  { value: "broker", label: "Broker, Hartwell & Lane" },
  { value: "adjuster", label: "Adjuster, Dana Okafor" },
] as const;

export function HitlGateDemo() {
  const [state, setState] = useState<GateState>("asking");
  const [amount, setAmount] = useState("");
  const [copies, setCopies] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstOptionRef = useRef<HTMLElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  function pick(next: GateState) {
    setState(next);
    setMissing(false);
    if (next === "asking" || next === "skipped" || next === "expired") {
      setAmount("");
      setCopies([]);
      setNote("");
    }
    if (next === "answered" && !amount) {
      setAmount("contractor");
      setCopies(["broker"]);
    }
  }

  // The form is about to unmount. Move focus to the line that replaces it.
  function resolve(next: GateState) {
    setState(next);
    setMissing(false);
    requestAnimationFrame(() => answerRef.current?.focus());
  }

  function submit() {
    if (!amount) {
      setMissing(true);
      firstOptionRef.current?.focus();
      return;
    }
    resolve("answered");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit();
  }

  // Reopens with whatever was answered before still filled in.
  function reopen() {
    setState("asking");
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  const chosen = AMOUNTS.find((option) => option.value === amount);
  const copyNames = COPIES.filter((copy) => copies.includes(copy.value)).map(
    (copy) => copy.label,
  );

  const answer = {
    asking: "",
    answered: [
      `You answered: ${chosen?.label ?? ""}.`,
      copyNames.length > 0 ? `Copy to: ${copyNames.join("; ")}.` : "",
      note.trim() ? `Note: ${note.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    skipped: `Skipped. The agent used its default: ${DEFAULT_AMOUNT.label}.`,
    expired:
      "Expired. The run ended before this was answered. The letter for CL-20418 was not drafted and no default was applied.",
  }[state];

  const reopenLabel = {
    asking: "",
    answered: "Change answer",
    skipped: "Answer instead",
    expired: "Ask again",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Send with nothing chosen to see the error. Answer, then change the answer."
    >
      <div className="mx-auto w-full max-w-xl">
        {state === "asking" ? (
          <form
            aria-labelledby="hitl-gate-question"
            noValidate
            onSubmit={onSubmit}
            className="flex flex-col gap-5 rounded-lg border p-4"
          >
            <div className="flex flex-col gap-2">
              {/* The one assertive announcement: a run that waits must not be missed. */}
              <p
                role="alert"
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <RiPauseCircleLine aria-hidden className="size-4 shrink-0" />
                Step 4 of 5 is paused until this is answered
              </p>
              <h3
                ref={headingRef}
                id="hitl-gate-question"
                tabIndex={-1}
                className="rounded-md font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {QUESTION}
              </h3>
              <p
                id="hitl-gate-reason"
                className="text-sm text-muted-foreground"
              >
                {REASON}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {/* Nothing is preselected: a checked radio would be a default in disguise. */}
              <RadioGroup
                aria-labelledby="hitl-gate-question"
                aria-describedby={
                  missing
                    ? "hitl-gate-reason hitl-gate-error"
                    : "hitl-gate-reason"
                }
                aria-invalid={missing || undefined}
                aria-required
                value={amount}
                onValueChange={(value) => {
                  setAmount(String(value));
                  setMissing(false);
                }}
                className="gap-2"
              >
                {AMOUNTS.map((option, index) => (
                  // The whole row is the label, so the target is the row, not the 16px control.
                  <Label
                    key={option.value}
                    className="items-start gap-3 rounded-md border p-3 leading-snug font-normal select-auto has-data-checked:border-primary"
                  >
                    <RadioGroupItem
                      ref={index === 0 ? firstOptionRef : undefined}
                      value={option.value}
                      aria-labelledby={`hitl-gate-${option.value}-label`}
                      aria-describedby={`hitl-gate-${option.value}-detail`}
                      className="mt-0.5"
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span
                        id={`hitl-gate-${option.value}-label`}
                        className="flex flex-wrap items-center gap-2 font-medium"
                      >
                        {option.label}
                        {option.isDefault ? (
                          <Badge variant="outline">Default</Badge>
                        ) : null}
                      </span>
                      <span
                        id={`hitl-gate-${option.value}-detail`}
                        className="text-muted-foreground"
                      >
                        {option.detail}
                      </span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
              {missing ? (
                <p
                  id="hitl-gate-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  Choose an amount, or skip to use the default.
                </p>
              ) : null}
            </div>

            <FieldSet className="gap-2">
              <FieldLegend variant="label">
                Also send a copy to (optional)
              </FieldLegend>
              {COPIES.map((copy) => (
                <Label key={copy.value} className="gap-3 py-1 font-normal">
                  <Checkbox
                    checked={copies.includes(copy.value)}
                    aria-labelledby={`hitl-gate-copy-${copy.value}`}
                    onCheckedChange={(checked) =>
                      setCopies((current) =>
                        checked
                          ? [...current, copy.value]
                          : current.filter((value) => value !== copy.value),
                      )
                    }
                  />
                  <span id={`hitl-gate-copy-${copy.value}`}>{copy.label}</span>
                </Label>
              ))}
            </FieldSet>

            <Field>
              <FieldLabel htmlFor="hitl-gate-note">
                Anything else it should know? (optional)
              </FieldLabel>
              <Textarea
                id="hitl-gate-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    (event.metaKey || event.ctrlKey)
                  ) {
                    event.preventDefault();
                    submit();
                  }
                }}
              />
            </Field>

            <div className="flex flex-wrap gap-2">
              <Button type="submit">Send answer</Button>
              {/* Skip says which default it will use. */}
              <Button
                type="button"
                variant="outline"
                onClick={() => resolve("skipped")}
              >
                Skip, use the adjuster report
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <div
              ref={answerRef}
              role="status"
              tabIndex={-1}
              data-answer={state}
              className="flex flex-col gap-1 rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <p className="text-muted-foreground">{QUESTION}</p>
              <p className="font-medium">{answer}</p>
            </div>
            <Button size="sm" variant="outline" onClick={reopen}>
              {reopenLabel}
            </Button>
          </div>
        )}
      </div>
    </DemoFrame>
  );
}
