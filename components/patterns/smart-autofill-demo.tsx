"use client";

import { RiArrowGoBackLine, RiCheckLine } from "@remixicon/react";
import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "extracting", label: "Extracting" },
  { id: "suggested", label: "Suggested" },
  { id: "accepted", label: "Accepted" },
  { id: "edited", label: "Edited" },
  { id: "none", label: "No suggestion" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type FieldStatus = "suggested" | "accepted" | "edited" | "none";

const FIELDS = [
  { id: "policy", label: "Policy number", suggestion: "HO-4471-2291" },
  { id: "date", label: "Date of loss", suggestion: "3 March 2026" },
  { id: "cause", label: "Cause of loss", suggestion: "Storm water" },
  { id: "amount", label: "Estimated amount", suggestion: "$8,400" },
] as const;
type FieldId = (typeof FIELDS)[number]["id"];

type FormState = Record<FieldId, { value: string; status: FieldStatus }>;

const fill = (
  status: FieldStatus,
  edits: Partial<Record<FieldId, string>> = {},
) =>
  Object.fromEntries(
    FIELDS.map((field) => [
      field.id,
      field.id in edits
        ? { value: edits[field.id] ?? "", status: "edited" as const }
        : { value: field.suggestion, status },
    ]),
  ) as FormState;

const PRESETS: Record<Exclude<DemoState, "extracting">, FormState> = {
  suggested: fill("suggested"),
  accepted: fill("accepted"),
  edited: fill("suggested", { amount: "$9,150" }),
  none: {
    ...fill("suggested"),
    cause: { value: "", status: "none" },
  },
};

export function SmartAutofillDemo() {
  const [state, setState] = useState<DemoState>("suggested");
  const [form, setForm] = useState<FormState>(PRESETS.suggested);

  // The mock extraction finishes on its own.
  useEffect(() => {
    if (state !== "extracting") return;
    const timer = setTimeout(() => {
      setForm(PRESETS.suggested);
      setState("suggested");
    }, 2500);
    return () => clearTimeout(timer);
  }, [state]);

  function pick(next: DemoState) {
    setState(next);
    if (next !== "extracting") setForm(PRESETS[next]);
  }

  function update(id: FieldId, value: string, status: FieldStatus) {
    setForm((current) => ({ ...current, [id]: { value, status } }));
  }

  const toReview = FIELDS.filter(
    (field) => form[field.id].status === "suggested",
  ).length;
  const extracting = state === "extracting";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Accept a field, or type over one and then revert it."
    >
      <form
        className="mx-auto flex w-full max-w-lg flex-col gap-5"
        onSubmit={(event) => event.preventDefault()}
        aria-busy={extracting || undefined}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm">
            {extracting
              ? "Reading claim-form.pdf…"
              : toReview === 0
                ? "All fields reviewed"
                : `${toReview} ${toReview === 1 ? "field" : "fields"} to review`}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={extracting || toReview === 0}
            onClick={() =>
              setForm(
                (current) =>
                  Object.fromEntries(
                    Object.entries(current).map(([id, field]) => [
                      id,
                      field.status === "suggested"
                        ? { ...field, status: "accepted" }
                        : field,
                    ]),
                  ) as FormState,
              )
            }
          >
            Accept all
          </Button>
        </div>

        <FieldGroup>
          {FIELDS.map((field) => {
            const { value, status } = form[field.id];
            const suggested = status === "suggested";
            const hintId = `${field.id}-hint`;

            return (
              <Field key={field.id}>
                <div className="flex items-center gap-2">
                  <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
                  {!extracting && suggested ? (
                    <Badge variant="secondary">AI suggestion</Badge>
                  ) : null}
                </div>
                {extracting ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <div className="flex gap-2">
                    <Input
                      id={field.id}
                      value={value}
                      aria-describedby={
                        suggested || status === "none" ? hintId : undefined
                      }
                      className={cn(
                        suggested && "border-dashed bg-muted/60 italic",
                      )}
                      onChange={(event) =>
                        update(field.id, event.target.value, "edited")
                      }
                    />
                    {suggested ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Accept ${field.label.toLowerCase()}`}
                        onClick={() => update(field.id, value, "accepted")}
                      >
                        <RiCheckLine />
                      </Button>
                    ) : null}
                    {status === "edited" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Revert ${field.label.toLowerCase()} to AI suggestion`}
                        onClick={() =>
                          update(field.id, field.suggestion, "suggested")
                        }
                      >
                        <RiArrowGoBackLine />
                      </Button>
                    ) : null}
                  </div>
                )}
                {!extracting && suggested ? (
                  <FieldDescription id={hintId}>
                    AI suggestion, not yet confirmed.
                  </FieldDescription>
                ) : null}
                {!extracting && status === "none" ? (
                  <FieldDescription id={hintId}>
                    Not found in the document. Enter it yourself.
                  </FieldDescription>
                ) : null}
              </Field>
            );
          })}
        </FieldGroup>
      </form>
    </DemoFrame>
  );
}
