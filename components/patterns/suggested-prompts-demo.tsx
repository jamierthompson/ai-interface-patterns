"use client";

import { RiArrowUpLine } from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageContent } from "@/components/ui/message";
import { Skeleton } from "@/components/ui/skeleton";

const STATES = [
  { id: "starter", label: "Starter" },
  { id: "loading", label: "Loading" },
  { id: "follow-up", label: "Follow-up" },
  { id: "hidden", label: "Hidden" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

interface Suggestion {
  label: string;
  /** Sent as is when clicked. */
  answer?: string;
  /** A prompt with a blank: it is put in the composer to finish, not sent. */
  fill?: string;
}

const STARTERS: Suggestion[] = [
  {
    label: "Summarize the open claims for Riverside",
    answer:
      "Riverside has three open claims. CL-20418 and CL-20455 are water damage from the March storm and are waiting on contractor estimates. CL-20502 is a liability claim; the adjuster has asked for photos.",
  },
  {
    label: "Which claims have waited over 14 days for an adjuster?",
    answer:
      "Two claims have waited more than 14 days: CL-20391 (19 days) and CL-20418 (16 days). Both are assigned to the property team, which has no adjuster free until Thursday.",
  },
  {
    label: "List the documents missing from CL-20418",
    answer:
      "CL-20418 is missing two documents: the contractor estimate and the signed proof of loss. The claim form and four photos were received on 5 March.",
  },
  {
    label: "Draft a status update for a claim…",
    fill: "Draft a status update for claim CL-",
  },
];

const FOLLOW_UPS: Suggestion[] = [
  {
    label: "Who is the adjuster on CL-20418?",
    answer:
      "CL-20418 is assigned to Dana Whitfield on the property team. She took it over on 9 March.",
  },
  {
    label: "Show the contractor estimates received so far",
    answer:
      "One estimate has been received: $8,400 for CL-20455, from Harlow Restoration. No estimate has arrived for CL-20418.",
  },
  {
    label: "Draft an email to the policyholder about…",
    fill: "Draft an email to the policyholder about ",
  },
];

const FALLBACK =
  "This demo only answers the suggested prompts. In a product, the reply to this message would be here.";

const SAMPLE_EXCHANGE = {
  prompt: STARTERS[0].label,
  answer: STARTERS[0].answer ?? FALLBACK,
};

export function SuggestedPromptsDemo() {
  const [state, setState] = useState<DemoState>("starter");
  const [draft, setDraft] = useState("");
  const [exchange, setExchange] = useState<typeof SAMPLE_EXCHANGE | null>(null);
  const [notice, setNotice] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);

  // Follow-ups arrive a moment after the answer does.
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => {
      setState("follow-up");
      setNotice(`${FOLLOW_UPS.length} follow-up suggestions available`);
    }, 1400);
    return () => clearTimeout(timer);
  }, [state]);

  function pick(next: DemoState) {
    setState(next);
    setNotice("");
    setDraft(next === "hidden" ? "Who approved the payment on CL-20455?" : "");
    setExchange(
      next === "loading" || next === "follow-up" ? SAMPLE_EXCHANGE : null,
    );
  }

  function send(prompt: string, answer = FALLBACK) {
    setExchange({ prompt, answer });
    setDraft("");
    setNotice("");
    setState("loading");
  }

  function choose(suggestion: Suggestion) {
    if (suggestion.fill) {
      setDraft(suggestion.fill);
      setState("hidden");
      setNotice("Prompt added to the message field. Finish it and send.");
    } else {
      send(suggestion.label, suggestion.answer);
    }
    // The clicked button is about to be removed. Focus goes to the composer
    // so it is not dropped to the page.
    textarea.current?.focus();
  }

  function onDraftChange(value: string) {
    setDraft(value);
    if (value.trim()) setState("hidden");
    else setState(exchange ? "follow-up" : "starter");
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (draft.trim()) send(draft.trim());
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  const suggestions =
    state === "starter" ? STARTERS : state === "follow-up" ? FOLLOW_UPS : [];
  const groupLabel = exchange ? "Follow-ups" : "Try asking";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Click a suggestion to send it. The ones ending in … fill the field instead. Type to hide them."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <span role="status" className="sr-only">
          {notice}
        </span>

        {exchange ? (
          <div className="flex flex-col gap-4">
            <Message align="end" role="article" aria-label="You said">
              <MessageContent>
                <Bubble align="end">
                  <BubbleContent>{exchange.prompt}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <Message role="article" aria-label="Assistant said">
              <MessageContent>
                <Bubble variant="ghost">
                  <BubbleContent>{exchange.answer}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-medium">Ask about a claim</h3>
            <p className="text-sm text-muted-foreground">
              Answers come from claim records, policies and adjuster notes.
            </p>
          </div>
        )}

        {state === "hidden" ? (
          <p className="text-xs text-muted-foreground">
            Suggestions are hidden while a draft is in progress. Clear the field
            to bring them back.
          </p>
        ) : (
          // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics; these buttons are not form controls.
          <div
            role="group"
            aria-labelledby="suggested-prompts-label"
            aria-busy={state === "loading" || undefined}
            className="flex flex-col gap-2"
          >
            <p id="suggested-prompts-label" className="text-xs font-medium">
              {groupLabel}
            </p>
            {state === "loading" ? (
              // The row's height is reserved so the composer does not jump.
              <div className="flex flex-wrap gap-2">
                <span className="sr-only">Loading suggestions</span>
                <Skeleton
                  aria-hidden="true"
                  className="h-8 w-52 rounded-full motion-reduce:animate-none"
                />
                <Skeleton
                  aria-hidden="true"
                  className="h-8 w-64 rounded-full motion-reduce:animate-none"
                />
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <Button
                    key={suggestion.label}
                    variant="outline"
                    size="sm"
                    className="h-auto min-h-8 rounded-full py-1.5 text-left whitespace-normal"
                    onClick={() => choose(suggestion)}
                  >
                    {suggestion.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        <form aria-label="Message" onSubmit={submit} className="w-full">
          <InputGroup className="h-auto">
            <InputGroupTextarea
              ref={textarea}
              aria-label="Message"
              placeholder="Ask about a claim…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => onDraftChange(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                className="ml-auto rounded-full"
                aria-label="Send message"
                aria-disabled={draft.trim() ? undefined : true}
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
