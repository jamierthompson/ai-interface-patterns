"use client";

import { RiArrowGoBackLine, RiSparklingLine } from "@remixicon/react";
import { useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "present", label: "Present" },
  { id: "explained", label: "Explained" },
  { id: "edited", label: "Edited by a person" },
  { id: "absent", label: "Absent" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const AI_DRAFT =
  "Hi Dana, thanks for sending the photos. Your claim for the basement flooding has been approved for $8,400, and payment should reach you within five working days.";
const HUMAN_NOTE =
  "Called Dana on Tuesday. She would prefer payment by check. Following up with accounts.";

const DETAILS = [
  { term: "Based on", detail: "Claim CL-20418 and 3 adjuster notes" },
  { term: "Model", detail: "Claims assistant, March 2026 release" },
  { term: "Not used", detail: "Payment details or other customers' data" },
];

export function AiLabelDemo() {
  const [state, setState] = useState<DemoState>("present");
  const [text, setText] = useState(AI_DRAFT);

  function pick(next: DemoState) {
    setState(next);
    if (next === "present" || next === "explained") setText(AI_DRAFT);
    if (next === "edited")
      setText(AI_DRAFT.replace("five working days", "three working days"));
    if (next === "absent") setText(HUMAN_NOTE);
  }

  const labeled = state === "present" || state === "explained";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open the label, or edit the draft and watch the label give way to Revert."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <label htmlFor="reply" className="text-sm font-medium">
            {state === "absent" ? "Internal note" : "Reply to customer"}
          </label>

          {labeled ? (
            <Popover
              open={state === "explained"}
              onOpenChange={(open) => setState(open ? "explained" : "present")}
            >
              <PopoverTrigger
                render={
                  <Button
                    id="reply-ai-label"
                    variant="outline"
                    size="xs"
                    aria-label="AI generated, show details"
                  />
                }
              >
                <RiSparklingLine data-icon="inline-start" />
                AI
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <PopoverHeader>
                  <PopoverTitle>Drafted by AI</PopoverTitle>
                  <PopoverDescription>
                    This reply was written for you to review. It has not been
                    sent.
                  </PopoverDescription>
                </PopoverHeader>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                  {DETAILS.map((row) => (
                    <div key={row.term} className="contents">
                      <dt className="text-muted-foreground">{row.term}</dt>
                      <dd>{row.detail}</dd>
                    </div>
                  ))}
                </dl>
              </PopoverContent>
            </Popover>
          ) : null}

          {state === "edited" ? (
            <Button variant="outline" size="xs" onClick={() => pick("present")}>
              <RiArrowGoBackLine data-icon="inline-start" />
              Revert to AI draft
            </Button>
          ) : null}
        </div>

        <Textarea
          id="reply"
          rows={4}
          value={text}
          aria-describedby={labeled ? "reply-ai-label" : undefined}
          onChange={(event) => {
            setText(event.target.value);
            if (state !== "absent") setState("edited");
          }}
        />
        <p className="text-xs text-muted-foreground">
          {state === "absent"
            ? "Written by a person, so there is no label."
            : state === "edited"
              ? "Edited by you. It is no longer labeled as AI-written."
              : "AI generated and unedited."}
        </p>
      </div>
    </DemoFrame>
  );
}
