"use client";

import {
  RiThumbDownFill,
  RiThumbDownLine,
  RiThumbUpFill,
  RiThumbUpLine,
} from "@remixicon/react";
import { type FormEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";

const STATES = [
  { id: "none", label: "None" },
  { id: "positive", label: "Positive" },
  { id: "reason", label: "Negative, choosing a reason" },
  { id: "submitted", label: "Submitted" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const REASONS = [
  { id: "inaccurate", label: "Inaccurate" },
  { id: "sources", label: "Wrong sources" },
  { id: "unsafe", label: "Unsafe" },
  { id: "unhelpful", label: "Not helpful" },
  { id: "style", label: "Style" },
];

export function FeedbackControlDemo() {
  const [state, setState] = useState<DemoState>("none");
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [missing, setMissing] = useState(false);
  const downRef = useRef<HTMLButtonElement>(null);
  const firstReasonRef = useRef<HTMLElement>(null);

  function pick(next: DemoState) {
    setState(next);
    setReason(next === "submitted" ? "inaccurate" : "");
    setComment("");
    setMissing(false);
  }

  function clear() {
    pick("none");
  }

  // The form is about to unmount. Thumbs down is still on screen, so focus
  // goes back to it.
  function focusDown() {
    requestAnimationFrame(() => downRef.current?.focus());
  }

  function pressUp(pressed: boolean) {
    if (!pressed) return clear();
    pick("positive");
    toast("Marked as a good answer", {
      action: { label: "Undo", onClick: clear },
    });
  }

  function pressDown(pressed: boolean) {
    if (!pressed) return clear();
    pick("reason");
    requestAnimationFrame(() => firstReasonRef.current?.focus());
  }

  function cancel() {
    clear();
    focusDown();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!reason) {
      setMissing(true);
      return;
    }
    setState("submitted");
    toast("Feedback sent", {
      description: REASONS.find((item) => item.id === reason)?.label,
      action: { label: "Undo", onClick: clear },
    });
    focusDown();
  }

  const up = state === "positive";
  const down = state === "reason" || state === "submitted";
  const sentReason = REASONS.find((item) => item.id === reason)?.label;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Press thumbs down, try to send without a reason, then pick one. Press a thumb again to withdraw."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <div className="flex flex-col gap-1 rounded-lg border p-4">
          <h3 className="text-sm font-medium">Claims assistant</h3>
          <p className="text-sm">
            Claim CL-20418 is covered. Storm water damage is included under
            section 4.2 of policy HO-4471-2291, with a $500 excess.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pressed state is aria-pressed plus a filled icon, not color alone. */}
          <Toggle
            variant="outline"
            size="sm"
            aria-label="Good answer"
            pressed={up}
            onPressedChange={pressUp}
          >
            {up ? <RiThumbUpFill /> : <RiThumbUpLine />}
          </Toggle>
          <Toggle
            ref={downRef}
            variant="outline"
            size="sm"
            aria-label="Bad answer"
            pressed={down}
            onPressedChange={pressDown}
          >
            {down ? <RiThumbDownFill /> : <RiThumbDownLine />}
          </Toggle>
          {/* Plain text on purpose: the toast's live region already announces
              the confirmation, and a second status here would repeat it. */}
          <p className="text-sm text-muted-foreground">
            {state === "positive" ? "Marked as a good answer." : null}
            {state === "submitted" ? `Feedback sent: ${sentReason}.` : null}
          </p>
        </div>

        {state === "reason" ? (
          <form
            aria-labelledby="feedback-legend"
            className="flex flex-col gap-4 rounded-lg border p-4"
            onSubmit={submit}
            onKeyDown={(event) => {
              if (event.key === "Escape") cancel();
            }}
          >
            <FieldSet>
              <FieldLegend id="feedback-legend" variant="label">
                What was wrong with this answer?
              </FieldLegend>
              <RadioGroup
                aria-labelledby="feedback-legend"
                aria-describedby={missing ? "feedback-missing" : undefined}
                value={reason}
                onValueChange={(value) => {
                  setReason(String(value));
                  setMissing(false);
                }}
              >
                {REASONS.map((item, index) => (
                  <Field key={item.id} orientation="horizontal">
                    <RadioGroupItem
                      ref={index === 0 ? firstReasonRef : undefined}
                      id={`feedback-${item.id}`}
                      value={item.id}
                    />
                    <FieldLabel
                      htmlFor={`feedback-${item.id}`}
                      className="font-normal"
                    >
                      {item.label}
                    </FieldLabel>
                  </Field>
                ))}
              </RadioGroup>
              {missing ? (
                <p
                  id="feedback-missing"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  Choose a reason before sending.
                </p>
              ) : null}
            </FieldSet>

            <Field>
              <FieldLabel htmlFor="feedback-details">
                Details (optional)
              </FieldLabel>
              <Textarea
                id="feedback-details"
                rows={2}
                aria-describedby="feedback-destination"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </Field>

            <p
              id="feedback-destination"
              className="text-xs text-muted-foreground"
            >
              Sent to the Claims tools team with this answer and the claim
              number. The rest of the conversation is not included. Feedback is
              reviewed weekly.
            </p>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm">
                Send feedback
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={cancel}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </DemoFrame>
  );
}
