"use client";

import {
  RiArrowDownSLine,
  RiArrowUpLine,
  RiChatNewLine,
  RiFileTextLine,
  RiFolderLine,
  RiHistoryLine,
} from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageContent } from "@/components/ui/message";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "first-run", label: "First run" },
  { id: "returning", label: "Returning" },
  { id: "project", label: "Project-scoped" },
  { id: "started", label: "Started" },
] as const;
type DemoState = (typeof STATES)[number]["id"];
type Variant = Exclude<DemoState, "started">;

const VARIANTS: Record<
  Variant,
  {
    icon: typeof RiFileTextLine;
    scope?: string;
    title: string;
    description: string;
    starters: { prompt: string; reply: string }[];
  }
> = {
  "first-run": {
    icon: RiFileTextLine,
    title: "Ask about claims, policies and adjusters",
    description:
      "It reads the claims, policy documents and notes you can already open, and links each answer to the record it came from.",
    starters: [
      {
        prompt: "Summarize the open claims on the Riverside account",
        reply:
          "Riverside has three open claims. CL-20418 and CL-20455 are water damage from the March storm and are waiting on contractor estimates. CL-20502 is a liability claim waiting on photos from the adjuster.",
      },
      {
        prompt: "Find claims that have waited on an adjuster for over 14 days",
        reply:
          "Two claims have waited more than 14 days. CL-20391 has been with the adjuster for 19 days and CL-20418 for 16 days.",
      },
      {
        prompt: "Check CL-20418 against the policy's water damage exclusions",
        reply:
          "Policy HO-4471-2291 excludes gradual seepage and covers sudden storm water. The loss report for CL-20418 describes storm water on 3 March, so no exclusion applies on the facts recorded so far.",
      },
      {
        prompt: "Draft a status update for a broker",
        reply:
          "Which account is the update for? I can draft it once I know which claims to cover.",
      },
    ],
  },
  returning: {
    icon: RiHistoryLine,
    title: "Pick up where you left off",
    description:
      "These suggestions come from the claims you worked on this week.",
    starters: [
      {
        prompt: "Has the contractor estimate for CL-20418 arrived?",
        reply:
          "Yes. An estimate of $8,400 was uploaded to CL-20418 yesterday at 16:12. It has not been reviewed yet.",
      },
      {
        prompt: "What changed on the Riverside account since Friday?",
        reply:
          "Two things changed. A contractor estimate was added to CL-20418, and the adjuster on CL-20502 asked for photos.",
      },
      {
        prompt: "List my claims that are due this week",
        reply:
          "Three of your claims are due this week: CL-20418 on Wednesday, CL-20455 on Thursday and CL-20391 on Friday.",
      },
    ],
  },
  project: {
    icon: RiFolderLine,
    scope: "Riverside account",
    title: "Ask about the Riverside account",
    description:
      "Answers are limited to this account: 3 open claims, 2 policies and 14 documents.",
    starters: [
      {
        prompt: "Summarize the three open claims",
        reply:
          "CL-20418 and CL-20455 are water damage claims waiting on contractor estimates. CL-20502 is a liability claim waiting on photos from the adjuster.",
      },
      {
        prompt: "Which documents mention water damage?",
        reply:
          "Five of the 14 documents mention water damage: both loss reports, two contractor emails and the policy schedule for HO-4471-2291.",
      },
      {
        prompt: "Draft a status update for the account's broker",
        reply:
          "Draft: Riverside has three open claims. Two are waiting on contractor estimates and one is waiting on photos. No payments are due this week.",
      },
    ],
  },
};

const LIMITS = [
  "It cannot approve, deny or pay a claim.",
  "It does not see claims outside your team.",
  "It can misread scanned documents. Check figures against the claim record.",
];

const FALLBACK_REPLY =
  "I can look that up in the claims you have access to. This demo only has prepared answers for the starter prompts.";

const replyFor = (question: string) =>
  Object.values(VARIANTS)
    .flatMap((variant) => variant.starters)
    .find((starter) => starter.prompt === question)?.reply ?? FALLBACK_REPLY;

export function CapabilityEmptyStateDemo() {
  const [variant, setVariant] = useState<Variant>("first-run");
  const [question, setQuestion] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);
  const chat = useScriptedChat((prompt) => ({ text: replyFor(prompt) }));

  const state: DemoState = question === null ? variant : "started";
  const content = VARIANTS[variant];
  const Icon = content.icon;
  const canSend = draft.trim() !== "" && !chat.busy;

  function pick(next: DemoState) {
    setDraft("");
    if (next === "started") {
      const first = content.starters[0].prompt;
      chat.show(first);
      setQuestion(first);
      return;
    }
    chat.reset();
    setVariant(next);
    setQuestion(null);
  }

  // A starter fills the composer and does not send, so it can be edited first.
  function fillFrom(prompt: string) {
    setDraft(prompt);
    composer.current?.focus();
  }

  function newChat() {
    chat.reset();
    setQuestion(null);
    setDraft("");
    // New chat removes its own button. Focus goes to the composer.
    composer.current?.focus();
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    chat.restart(draft.trim());
    setQuestion(draft.trim());
    setDraft("");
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
      hint="Pick a starter: it fills the composer so it can be edited. Press Enter to send and the empty state gives way to the thread."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        {question === null ? (
          <Empty className="p-0 sm:p-4">
            <EmptyHeader className="max-w-md">
              <EmptyMedia variant="icon">
                <Icon aria-hidden="true" />
              </EmptyMedia>
              {content.scope ? (
                <Badge variant="secondary">{content.scope}</Badge>
              ) : null}
              <EmptyTitle>
                <h3>{content.title}</h3>
              </EmptyTitle>
              <EmptyDescription>{content.description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="max-w-md">
              <ul
                aria-label="Starter prompts"
                className="flex w-full flex-col gap-2"
              >
                {content.starters.map((starter) => (
                  <li key={starter.prompt}>
                    <Button
                      variant="outline"
                      className="h-auto min-h-9 w-full justify-start py-2 text-left whitespace-normal"
                      onClick={() => fillFrom(starter.prompt)}
                    >
                      {starter.prompt}
                    </Button>
                  </li>
                ))}
              </ul>

              <Collapsible className="flex w-full flex-col items-center gap-2">
                <p className="text-sm">
                  Answers can be wrong.{" "}
                  <CollapsibleTrigger
                    render={
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto px-0 underline"
                      />
                    }
                  >
                    What it can't do
                    <RiArrowDownSLine
                      aria-hidden="true"
                      className="transition-transform group-aria-expanded/button:rotate-180 motion-reduce:transition-none"
                    />
                  </CollapsibleTrigger>
                </p>
                <CollapsibleContent>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-left text-sm">
                    {LIMITS.map((limit) => (
                      <li key={limit}>{limit}</li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={newChat}
            >
              <RiChatNewLine data-icon="inline-start" />
              New chat
            </Button>
            <Message align="end" role="article" aria-label="You said">
              <MessageContent>
                <Bubble align="end">
                  <BubbleContent>{question}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <Message role="article" aria-label="Assistant said">
              <MessageContent>
                <span role="status" className="sr-only">
                  {messageLook(chat) === "complete" ? "Response complete" : ""}
                </span>
                <Bubble variant="ghost">
                  <BubbleContent>{chat.text}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </>
        )}

        {/* The same form in both layouts, so it keeps focus and its draft when
            the empty state is replaced by the thread. */}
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
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                className="ml-auto rounded-full"
                aria-label="Send message"
                aria-disabled={canSend ? undefined : true}
              >
                <RiArrowUpLine />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </DemoFrame>
  );
}
