"use client";

import { RiChat3Line, RiSendPlaneLine, RiStopLine } from "@remixicon/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerScrollable,
} from "@/components/ui/message-scroller";
import { Spinner } from "@/components/ui/spinner";
import {
  messageLook,
  partText,
  useScriptedChat,
} from "@/lib/use-scripted-chat";

const STATES = [
  { id: "empty", label: "Empty" },
  { id: "following", label: "Following" },
  { id: "released", label: "Released" },
  { id: "loading-history", label: "Loading history" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

interface Turn {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const EARLIER: Turn[] = [
  {
    id: "h1",
    role: "user",
    text: "Who is the adjuster on the Riverside account?",
  },
  {
    id: "h2",
    role: "assistant",
    text: "Priya Nair has been the assigned adjuster since January. Before that the account was handled by the regional desk.",
  },
  {
    id: "h3",
    role: "user",
    text: "And which policy covers the warehouse?",
  },
  {
    id: "h4",
    role: "assistant",
    text: "Commercial property policy CP-3310-8842. It renews on 1 September and has a $5,000 deductible for water damage.",
  },
];

const SEED: Turn[] = [
  { id: "s1", role: "user", text: "What's open on the Riverside account?" },
  {
    id: "s2",
    role: "assistant",
    text: "Three claims are open. CL-20418 and CL-20455 are water damage from the March storm and are waiting on contractor estimates. CL-20502 is a liability claim opened last week.",
  },
  { id: "s3", role: "user", text: "What is CL-20418 waiting on exactly?" },
  {
    id: "s4",
    role: "assistant",
    text: "A second contractor estimate. The first came in at $8,400 and the policy requires two estimates for any repair over $5,000. The adjuster requested the second on 12 March.",
  },
  { id: "s5", role: "user", text: "Has the policyholder been told?" },
  {
    id: "s6",
    role: "assistant",
    text: "Yes. A status letter went out on 14 March explaining the two-estimate rule and giving a target date of 28 March for a decision.",
  },
];

const PROMPT = "And CL-20455?";

const REPLY =
  "CL-20455 is the basement claim at the same address. The estimate is $3,150, which is under the two-estimate threshold, so it only needs the adjuster's sign-off. Priya Nair has it in her queue with a review date of 21 March. Nothing is waiting on the policyholder. If it is approved as estimated, payment would go out within five working days, less the $5,000 water damage deductible shared with CL-20418, which means this claim on its own would pay nothing until the two are assessed together.";

function TurnRow({ turn, caret }: { turn: Turn; caret?: boolean }) {
  const mine = turn.role === "user";
  return (
    <Message
      align={mine ? "end" : "start"}
      role="article"
      aria-label={mine ? "You said" : "Assistant said"}
    >
      <MessageContent>
        <Bubble
          variant={mine ? "default" : "ghost"}
          align={mine ? "end" : "start"}
        >
          <BubbleContent>
            {turn.text}
            {caret ? (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-foreground motion-reduce:animate-none"
              />
            ) : null}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}

function Thread() {
  const [turns, setTurns] = useState<Turn[]>(SEED);
  const [history, setHistory] = useState<"available" | "loading" | "loaded">(
    "available",
  );
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(false);
  const [historyNote, setHistoryNote] = useState("");
  const [jump, setJump] = useState<{ to: "start" | "end" } | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  // Earlier turns come from history; this session's turns live in useChat.
  const chat = useScriptedChat(() => ({ text: REPLY }), { delayMs: 60 });

  const scroller = useMessageScroller();
  const scrollable = useMessageScrollerScrollable();
  const scrollerRef = useRef(scroller);
  const viewportRef = useRef<HTMLDivElement>(null);
  const loadRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    scrollerRef.current = scroller;
  }, [scroller]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // The state switcher asks for a scroll position; apply it after the thread has rendered.
  useEffect(() => {
    if (!jump) return;
    const frame = requestAnimationFrame(() => {
      if (jump.to === "start")
        scrollerRef.current.scrollToStart({ behavior: "auto" });
      else scrollerRef.current.scrollToEnd({ behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [jump]);

  // Mock fetch of earlier messages.
  useEffect(() => {
    if (history !== "loading") return;
    const timer = setTimeout(() => {
      // The button is about to be replaced. If it had focus, hand focus to the
      // viewport so it is not dropped to the page.
      if (document.activeElement === loadRef.current)
        viewportRef.current?.focus({ preventScroll: true });
      setTurns((current) => [...EARLIER, ...current]);
      setHistory("loaded");
      setHistoryNote(`${EARLIER.length} earlier messages loaded`);
    }, 1600);
    return () => clearTimeout(timer);
  }, [history]);

  const streaming = chat.busy;
  const empty = turns.length === 0 && chat.messages.length === 0;

  // The state is read from the thread, so scrolling by hand moves the switcher too.
  const state: DemoState = empty
    ? "empty"
    : history === "loading"
      ? "loading-history"
      : scrollable.end
        ? "released"
        : "following";

  function pick(next: DemoState) {
    setSent(false);
    setHistoryNote("");
    setDraft("");
    setHistory(next === "loading-history" ? "loading" : "available");
    if (next === "empty") {
      setTurns([]);
      chat.reset();
      return;
    }
    setTurns(SEED);
    if (next === "following") {
      chat.restart(PROMPT);
      setJump({ to: "end" });
    } else {
      chat.show(PROMPT);
      setJump({ to: "start" });
    }
  }

  function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || streaming) return;
    setDraft("");
    setSent(true);
    setHistoryNote("");
    chat.send(text);
  }

  // One announcement per event. The reply is read once, when it is complete.
  const look = messageLook(chat);
  const replyNote = !sent
    ? ""
    : look === "submitted" || look === "streaming"
      ? "Assistant is replying"
      : look === "complete"
        ? `Assistant said: ${chat.text}`
        : look === "stopped"
          ? "Reply stopped"
          : "";
  const announcement =
    history === "loading"
      ? "Loading earlier messages"
      : historyNote || replyNote;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Send a message, then scroll up while the reply streams. The view stops following and the jump button appears."
    >
      <div className="mx-auto flex h-112 w-full max-w-xl flex-col overflow-hidden rounded-lg border">
        <span role="status" className="sr-only">
          {announcement}
        </span>

        {empty ? (
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <RiChat3Line />
              </EmptyMedia>
              <EmptyTitle>No messages yet</EmptyTitle>
              <EmptyDescription>
                Ask about a claim, a policy or an adjuster's queue.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <MessageScroller className="flex-1">
            <MessageScrollerViewport
              ref={viewportRef}
              preserveScrollOnPrepend
              className="p-4"
            >
              {/* The default role here is "log", a live region. A reply that
                  streams inside a live region is read in fragments, so the
                  content is a plain list and the status region above carries
                  the announcements. */}
              <MessageScrollerContent role="list" className="gap-6">
                <MessageScrollerItem role="listitem">
                  {history === "loaded" ? (
                    <Marker variant="separator">
                      <MarkerContent>Start of conversation</MarkerContent>
                    </Marker>
                  ) : (
                    <Button
                      ref={loadRef}
                      variant="ghost"
                      size="sm"
                      className="mx-auto flex"
                      aria-disabled={history === "loading" || undefined}
                      onClick={() => {
                        if (history === "available") setHistory("loading");
                      }}
                    >
                      {history === "loading" ? (
                        <>
                          {/* Decorative: the button text and the status region say it. */}
                          <Spinner
                            role="presentation"
                            aria-label={undefined}
                            aria-hidden
                          />
                          Loading earlier messages
                        </>
                      ) : (
                        "Load earlier messages"
                      )}
                    </Button>
                  )}
                </MessageScrollerItem>

                {turns.map((turn) => (
                  <MessageScrollerItem
                    key={turn.id}
                    role="listitem"
                    messageId={turn.id}
                    scrollAnchor={turn.role === "user"}
                  >
                    <TurnRow turn={turn} />
                  </MessageScrollerItem>
                ))}

                {chat.messages.map((message) => (
                  <MessageScrollerItem
                    key={message.id}
                    role="listitem"
                    messageId={message.id}
                    scrollAnchor={message.role === "user"}
                  >
                    <TurnRow
                      turn={{
                        id: message.id,
                        role: message.role === "user" ? "user" : "assistant",
                        text: partText(message),
                      }}
                      caret={
                        chat.status === "streaming" &&
                        message === chat.messages.at(-1)
                      }
                    />
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton
              aria-label="Jump to latest"
              behavior={reduceMotion ? "auto" : "smooth"}
              className="motion-reduce:transition-none"
            />
          </MessageScroller>
        )}

        <form onSubmit={send} className="flex gap-2 border-t p-3">
          <label htmlFor="message-list-draft" className="sr-only">
            Message
          </label>
          <Input
            id="message-list-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask about a claim"
            autoComplete="off"
          />
          {/* One button that changes job, so focus is never left on a control
              that has gone. */}
          {streaming ? (
            <Button
              key="action"
              type="button"
              variant="outline"
              onClick={() => void chat.stop()}
            >
              <RiStopLine data-icon="inline-start" />
              Stop
            </Button>
          ) : (
            <Button key="action" type="submit">
              <RiSendPlaneLine data-icon="inline-start" />
              Send
            </Button>
          )}
        </form>
      </div>
    </DemoFrame>
  );
}

export function MessageListDemo() {
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <Thread />
    </MessageScrollerProvider>
  );
}
