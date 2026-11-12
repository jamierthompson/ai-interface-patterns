"use client";

import {
  RiArrowUpLine,
  RiCheckLine,
  RiCloseLine,
  RiInformationLine,
  RiTimeLine,
} from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";

const STATES = [
  { id: "approaching", label: "Approaching" },
  { id: "reached", label: "Reached" },
  { id: "fallback", label: "Smaller model" },
  { id: "reset", label: "Reset" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const LIMIT = 40;
const WARN_AT = 35;
const DRAFT = "Compare the contractor estimates on CL-20418 and CL-20455.";

const USED: Record<DemoState, number> = {
  approaching: 37,
  reached: LIMIT,
  fallback: LIMIT,
  reset: 0,
};

export function QuotaNoticeDemo() {
  const [state, setState] = useState<DemoState>("approaching");
  const [used, setUsed] = useState(USED.approaching);
  const [draft, setDraft] = useState(DRAFT);
  const [dismissed, setDismissed] = useState(false);
  const [sent, setSent] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);

  const reached = state === "reached";
  const left = LIMIT - used;
  const canSend = !reached && draft.trim() !== "";

  function pick(next: DemoState) {
    setState(next);
    setUsed(USED[next]);
    setDraft(DRAFT);
    setDismissed(false);
    setSent("");
  }

  // Both controls remove the notice they sit in, so focus goes to the composer.
  function dismiss() {
    setDismissed(true);
    composer.current?.focus();
  }

  function switchToStandard() {
    setState("fallback");
    setDismissed(false);
    composer.current?.focus();
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setSent(draft.trim());
    setDraft("");
    // Standard replies are not metered.
    if (state === "fallback") return;
    const next = used + 1;
    setUsed(next);
    if (next >= LIMIT) {
      setState("reached");
      setDismissed(false);
    } else if (next >= WARN_AT && state === "reset") {
      setState("approaching");
      setDismissed(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Send messages from Approaching until the limit is reached, then switch to the Standard model. The draft is kept throughout."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <h3 className="text-sm font-medium">Claims assistant</h3>

        {/* One polite region for every notice. The limit is not an error, so
            Alert's default role="alert" is replaced. */}
        <div role="status" id="quota-notice" className="flex flex-col gap-2">
          {state === "approaching" && !dismissed ? (
            <Alert role="presentation">
              <RiInformationLine aria-hidden="true" />
              <AlertTitle>
                {left} of {LIMIT} Deep analysis replies left today
              </AlertTitle>
              <AlertDescription>
                The count resets at 09:00 tomorrow. Standard replies are not
                counted.
              </AlertDescription>
              <AlertAction>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Dismiss notice"
                  onClick={dismiss}
                >
                  <RiCloseLine />
                </Button>
              </AlertAction>
            </Alert>
          ) : null}

          {reached ? (
            <Alert role="presentation">
              <RiTimeLine aria-hidden="true" />
              <AlertTitle>Daily limit reached</AlertTitle>
              <AlertDescription>
                <p>
                  All {LIMIT} Deep analysis replies for today are used. Sending
                  is available again at 09:00 tomorrow. The draft is kept.
                </p>
                <Button variant="outline" size="sm" onClick={switchToStandard}>
                  Use the Standard model
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}

          {state === "fallback" ? (
            <p className="flex items-start gap-2 text-sm">
              <RiInformationLine
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              Using the Standard model. Deep analysis is available again at
              09:00 tomorrow.
            </p>
          ) : null}

          {state === "reset" && !dismissed ? (
            <Alert role="presentation">
              <RiCheckLine aria-hidden="true" />
              <AlertTitle>The daily limit has reset</AlertTitle>
              <AlertDescription>
                {left} of {LIMIT} Deep analysis replies are available.
              </AlertDescription>
              <AlertAction>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Dismiss notice"
                  onClick={dismiss}
                >
                  <RiCloseLine />
                </Button>
              </AlertAction>
            </Alert>
          ) : null}
        </div>

        <form aria-label="Message" onSubmit={submit} className="w-full">
          <InputGroup className="h-auto">
            <InputGroupTextarea
              ref={composer}
              aria-label="Message"
              placeholder="Ask about a claim…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <InputGroupAddon align="block-end">
              <span className="text-xs font-normal text-foreground">
                {state === "fallback" ? "Standard" : "Deep analysis"}
              </span>
              {/* Soft-disabled: still focusable, and described by the notice
                  so the reason is read with the button. */}
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                className="ml-auto rounded-full"
                aria-label="Send message"
                aria-disabled={canSend ? undefined : true}
                aria-describedby={reached ? "quota-notice" : undefined}
              >
                <RiArrowUpLine />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>

        {/* The meter stays after a notice is dismissed, so usage is always
            findable. */}
        <Progress
          aria-label="Deep analysis replies today"
          value={used}
          max={LIMIT}
          getAriaValueText={() => `${used} of ${LIMIT} replies used`}
        >
          <ProgressLabel className="font-normal">
            Deep analysis replies today
          </ProgressLabel>
          <ProgressValue>{() => `${used} of ${LIMIT}`}</ProgressValue>
        </Progress>

        <p className="min-h-5 text-xs text-muted-foreground">
          {sent ? `Sent: “${sent}”` : null}
        </p>
      </div>
    </DemoFrame>
  );
}
