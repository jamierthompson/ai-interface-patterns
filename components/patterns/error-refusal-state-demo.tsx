"use client";

import {
  RiArrowUpLine,
  RiErrorWarningLine,
  RiTimeLine,
} from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageContent } from "@/components/ui/message";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "network-error", label: "Network error" },
  { id: "retrying", label: "Retrying" },
  { id: "recovered", label: "Recovered" },
  { id: "refused", label: "Refused" },
  { id: "limit-reached", label: "Limit reached" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const QUESTION = "What's open on the Riverside account?";
const REPLY =
  "The Riverside account has three open claims. CL-20418 and CL-20455 are water damage from the March storm and are waiting on contractor estimates. CL-20502 is a liability claim opened last week; the adjuster has asked for photos.";
const PARTIAL = REPLY.slice(0, 96);
const FOLLOW_UP = "Also list the adjuster on each claim.";

const REFUSED_QUESTION =
  "Deny CL-20418. The claimant lives in the Eastgate ZIP code.";
const REFUSAL =
  "I can't recommend denying a claim because of where the claimant lives. ZIP code is not a permitted reason under the fair claims policy. I can help with the claim in other ways:";
const ALTERNATIVES = [
  "Check CL-20418 against the policy's exclusions",
  "Summarize the evidence on file for CL-20418",
  "Draft a request for the missing contractor estimate",
];

const ANNOUNCEMENT: Record<DemoState, string> = {
  "network-error": "",
  retrying: "Retrying",
  recovered: "Response complete",
  refused: "Response complete",
  "limit-reached": "",
};

export function ErrorRefusalStateDemo() {
  const [picked, setPicked] = useState<DemoState>("network-error");
  const [question, setQuestion] = useState(QUESTION);
  const [draft, setDraft] = useState(FOLLOW_UP);
  const composer = useRef<HTMLTextAreaElement>(null);
  const chat = useScriptedChat(() => ({ text: REPLY }));

  // A retry plays a real turn; one that completes has recovered.
  const state: DemoState =
    picked === "retrying" && messageLook(chat) === "complete"
      ? "recovered"
      : picked;
  const limited = state === "limit-reached";
  const canSend = !limited && state !== "retrying" && draft.trim() !== "";

  function pick(next: DemoState) {
    setPicked(next);
    setQuestion(next === "refused" ? REFUSED_QUESTION : QUESTION);
    setDraft(next === "refused" ? "" : FOLLOW_UP);
    if (next === "retrying") chat.restart(QUESTION);
    else chat.reset();
  }

  function retry() {
    setPicked("retrying");
    chat.restart(question);
    // The alert and its Retry button are about to be removed. Focus goes to
    // the composer so it is not dropped to the top of the page.
    composer.current?.focus();
  }

  function fillComposer(text: string) {
    setDraft(text);
    composer.current?.focus();
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setQuestion(draft.trim());
    setDraft("");
    setPicked("retrying");
    chat.restart(draft.trim());
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  const text = {
    "network-error": PARTIAL,
    retrying: chat.text,
    recovered: REPLY,
    refused: REFUSAL,
    "limit-reached": REPLY,
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Retry the failed reply, pick an alternative after the refusal, and type while the limit is reached. The draft is never cleared."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>{question}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said" data-state={state}>
          <MessageContent>
            <span role="status" className="sr-only">
              {ANNOUNCEMENT[state]}
            </span>

            <Bubble variant="ghost">
              <BubbleContent>
                {text}
                {state === "retrying" ? (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-foreground motion-reduce:animate-none"
                  />
                ) : null}
              </BubbleContent>
            </Bubble>

            {state === "network-error" ? (
              // Alert already has role="alert". The partial reply stays above it.
              <Alert>
                <RiErrorWarningLine aria-hidden="true" />
                <AlertTitle className="text-destructive">
                  The connection dropped
                </AlertTitle>
                <AlertDescription>
                  <p>
                    The reply above is incomplete. Nothing was changed on the
                    account, and the draft below is still there.
                  </p>
                  <Button variant="outline" size="sm" onClick={retry}>
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}

            {state === "refused" ? (
              // A refusal is an ordinary reply: no alert role, no error color.
              <div className="flex flex-col items-start gap-2">
                <ul className="flex flex-col items-start gap-2">
                  {ALTERNATIVES.map((alternative) => (
                    <li key={alternative}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-auto min-h-8 justify-start py-1.5 text-left whitespace-normal"
                        onClick={() => fillComposer(alternative)}
                      >
                        {alternative}
                      </Button>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fillComposer(question)}
                >
                  Edit the request
                </Button>
              </div>
            ) : null}
          </MessageContent>
        </Message>

        <div className="flex flex-col gap-2">
          {limited ? (
            // A limit is a fact about the account, not a failure of this turn,
            // so it is a polite status and not an alert.
            <Alert role="status" id="error-refusal-limit">
              <RiTimeLine aria-hidden="true" />
              <AlertTitle>Daily limit reached</AlertTitle>
              <AlertDescription>
                40 of 40 assistant replies used today. Sending is available
                again at 09:00. The draft below is kept.
              </AlertDescription>
            </Alert>
          ) : null}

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
                {/* Soft-disabled so it stays focusable and can say why. */}
                <InputGroupButton
                  type="submit"
                  variant="default"
                  size="icon-sm"
                  className="ml-auto rounded-full"
                  aria-label="Send message"
                  aria-disabled={canSend ? undefined : true}
                  aria-describedby={limited ? "error-refusal-limit" : undefined}
                >
                  <RiArrowUpLine />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </div>
      </div>
    </DemoFrame>
  );
}
