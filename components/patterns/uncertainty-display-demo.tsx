"use client";

import { RiAlertLine, RiCheckLine, RiQuestionLine } from "@remixicon/react";
import { type FormEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const STATES = [
  { id: "confident", label: "Confident" },
  { id: "hedged", label: "Hedged" },
  { id: "low", label: "Low, with alternatives" },
  { id: "unknown", label: "No signal" },
  { id: "resolved", label: "Resolved by a person" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const ALTERNATIVES = [
  {
    id: "storm",
    value: "Storm water",
    basis: "Adjuster's note, 4 March: “heavy rain overnight”.",
  },
  {
    id: "pipe",
    value: "Burst pipe",
    basis: "Plumber's invoice, 6 March: “replaced split supply pipe”.",
  },
  {
    id: "neither",
    value: "Neither of these",
    basis: "Leaves the field empty for you to fill in.",
  },
];

// The two fields the model is sure of. They never carry a marker.
const SETTLED = [
  {
    label: "Policy number",
    value: "HO-4471-2291",
    source: "Printed on the claim form.",
  },
  {
    label: "Date of loss",
    value: "3 March 2026",
    source: "Claim form, box 3.",
  },
];

export function UncertaintyDisplayDemo() {
  const [state, setState] = useState<DemoState>("hedged");
  const [choice, setChoice] = useState("");
  const [cause, setCause] = useState("Storm water");
  const [missing, setMissing] = useState(false);
  const [message, setMessage] = useState("");
  const valueRef = useRef<HTMLParagraphElement>(null);
  const firstChoiceRef = useRef<HTMLElement>(null);

  function pick(next: DemoState) {
    setState(next);
    setChoice("");
    setCause(next === "resolved" ? "Burst pipe" : "Storm water");
    setMissing(false);
    setMessage("");
  }

  function resolve(value: string) {
    setCause(value);
    setState("resolved");
    setMissing(false);
    setMessage(
      value
        ? `Cause of loss set to ${value.toLowerCase()} by you.`
        : "Cause of loss left empty for you to fill in.",
    );
    // The buttons are about to unmount. Move focus to the value they set.
    requestAnimationFrame(() => valueRef.current?.focus());
  }

  function showAlternatives() {
    setState("low");
    setChoice("");
    setMessage("");
    requestAnimationFrame(() => firstChoiceRef.current?.focus());
  }

  function applyChoice(event: FormEvent) {
    event.preventDefault();
    const picked = ALTERNATIVES.find((item) => item.id === choice);
    if (!picked) {
      setMissing(true);
      return;
    }
    resolve(picked.id === "neither" ? "" : picked.value);
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Only the cause of loss is in doubt. Confirm it, or ask for the other readings and choose one."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <h3 className="text-sm font-medium">
          Read from claim-form.pdf for CL-20418
        </h3>

        <span role="status" className="sr-only">
          {message}
        </span>

        <div className="flex flex-col divide-y rounded-lg border text-sm">
          {SETTLED.map((field) => (
            <div key={field.label} className="flex flex-col gap-0.5 p-4">
              <h4 className="text-muted-foreground">{field.label}</h4>
              <p className="font-medium">{field.value}</p>
              <p className="text-muted-foreground">{field.source}</p>
            </div>
          ))}

          <div className="flex flex-col items-start gap-2 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-muted-foreground">Cause of loss</h4>
              {/* Each marker is a word and an icon. The same neutral badge is
                  used for both levels, so color never ranks confidence. */}
              {state === "hedged" ? (
                <Badge variant="outline">
                  <RiQuestionLine aria-hidden />
                  Check this
                </Badge>
              ) : null}
              {state === "low" ? (
                <Badge variant="outline">
                  <RiAlertLine aria-hidden />
                  Low confidence
                </Badge>
              ) : null}
              {state === "resolved" ? (
                <Badge variant="secondary">
                  <RiCheckLine aria-hidden />
                  Set by you
                </Badge>
              ) : null}
            </div>

            {state === "low" ? null : (
              <p
                ref={valueRef}
                tabIndex={-1}
                className="rounded-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {cause || "Not set"}
              </p>
            )}

            {state === "confident" ? (
              <p className="text-muted-foreground">
                The claim form and the adjuster's report agree.
              </p>
            ) : null}

            {state === "unknown" ? (
              <p className="text-muted-foreground">Claim form, box 7.</p>
            ) : null}

            {state === "hedged" ? (
              <>
                <p>
                  I think this is storm water, but I'm not sure. The claim form
                  only says “water damage”. The storm is mentioned once, in the
                  adjuster's note of 4 March.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => resolve("Storm water")}>
                    Confirm storm water
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={showAlternatives}
                  >
                    Show other readings
                  </Button>
                </div>
              </>
            ) : null}

            {state === "low" ? (
              <form
                className="flex w-full flex-col items-start gap-3"
                onSubmit={applyChoice}
              >
                <p>
                  I can't tell the cause of loss from these documents. Two
                  readings fit, so I have left the field empty.
                </p>
                <FieldSet className="w-full">
                  <FieldLegend id="cause-legend" variant="label">
                    Choose the cause of loss
                  </FieldLegend>
                  <RadioGroup
                    aria-labelledby="cause-legend"
                    aria-describedby={missing ? "cause-missing" : undefined}
                    value={choice}
                    onValueChange={(value) => {
                      setChoice(String(value));
                      setMissing(false);
                    }}
                  >
                    {ALTERNATIVES.map((item, index) => (
                      <Field key={item.id} orientation="horizontal">
                        <RadioGroupItem
                          ref={index === 0 ? firstChoiceRef : undefined}
                          id={`cause-${item.id}`}
                          value={item.id}
                          aria-describedby={`cause-${item.id}-basis`}
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={`cause-${item.id}`}>
                            {item.value}
                          </FieldLabel>
                          <FieldDescription id={`cause-${item.id}-basis`}>
                            {item.basis}
                          </FieldDescription>
                        </FieldContent>
                      </Field>
                    ))}
                  </RadioGroup>
                  {missing ? (
                    <p
                      id="cause-missing"
                      role="alert"
                      className="text-destructive"
                    >
                      Choose one of the options first.
                    </p>
                  ) : null}
                </FieldSet>
                <Button type="submit" size="sm">
                  Use this cause
                </Button>
              </form>
            ) : null}

            {state === "resolved" ? (
              <Button size="sm" variant="outline" onClick={showAlternatives}>
                Change
              </Button>
            ) : null}
          </div>
        </div>

        {state === "unknown" ? (
          <p className="text-xs text-muted-foreground">
            There is no calibrated confidence for this field, so no marker is
            shown. The value is not claimed to be certain.
          </p>
        ) : null}
      </div>
    </DemoFrame>
  );
}
