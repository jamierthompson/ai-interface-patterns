"use client";

import {
  RiArrowUpLine,
  RiCloseLine,
  RiFileTextLine,
  RiQuestionAnswerLine,
  RiStopFill,
} from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "closed", label: "Closed" },
  { id: "open", label: "Open" },
  { id: "answering", label: "Answering" },
  { id: "answered", label: "Answered" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PAGE = "Claim CL-20418";

const SECTIONS = [
  {
    id: "ask-page-summary",
    title: "Summary",
    body: "Storm water damage at 14 Riverside Close, reported 3 March 2026. Status: awaiting adjuster.",
  },
  {
    id: "ask-page-policy",
    title: "Policy",
    body: "HO-4471-2291. Covers storm water up to $25,000. Excess $500.",
  },
  {
    id: "ask-page-notes",
    title: "Adjuster notes",
    body: "Contractor estimate of $8,400 received 10 March. No sign of prior damage.",
  },
] as const;

const SUGGESTED = ["Is this covered?", "What is the payable amount?"];

const WITH_PAGE =
  "Yes. Storm water is covered under policy HO-4471-2291 up to $25,000, and the $8,400 estimate is within that limit. The $500 excess applies, so the payable amount is $7,900.";
const WITHOUT_PAGE =
  "This claim is not attached, so this is a general answer. Most home policies cover sudden storm water damage and exclude gradual seepage. Attach the page to check this policy.";

const focusNext = (ref: RefObject<HTMLElement | null>) =>
  requestAnimationFrame(() => ref.current?.focus());

export function AskAboutThisPageDemo() {
  const [state, setState] = useState<DemoState>("closed");
  const [attached, setAttached] = useState(true);
  const [question, setQuestion] = useState<string | null>(null);
  // Whether the page was attached when the question was sent. The answer keeps
  // saying what it was based on even if the chip changes afterward.
  const [usedPage, setUsedPage] = useState(true);
  const [length, setLength] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const entryRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const attachRef = useRef<HTMLButtonElement>(null);

  const open = state !== "closed";
  const answering = state === "answering";
  const script = usedPage ? WITH_PAGE : WITHOUT_PAGE;

  // The mock stream. No network: a canned answer is revealed on a timer.
  useEffect(() => {
    if (state !== "answering") return;
    const timer = setInterval(() => setLength((current) => current + 4), 30);
    return () => clearInterval(timer);
  }, [state]);

  useEffect(() => {
    if (state === "answering" && length >= script.length) setState("answered");
  }, [state, length, script]);

  function pick(next: DemoState) {
    const asked = next === "answering" || next === "answered";
    setState(next);
    setAttached(true);
    setUsedPage(true);
    setQuestion(asked ? SUGGESTED[0] : null);
    setLength(next === "answered" ? WITH_PAGE.length : 0);
    setStopped(false);
    setDraft("");
    setNote("");
  }

  function toggle() {
    if (open) {
      close();
      return;
    }
    setState(question ? "answered" : "open");
    // Opening is the person's own action, so focus may move: to the question field.
    focusNext(inputRef);
  }

  function close() {
    setState("closed");
    focusNext(entryRef);
  }

  function ask(text: string) {
    const next = text.trim();
    if (!next || answering) return;
    setQuestion(next);
    setUsedPage(attached);
    setLength(0);
    setStopped(false);
    setDraft("");
    setNote("");
    setState("answering");
  }

  function stop() {
    setStopped(true);
    setState("answered");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  function onPanelKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") close();
  }

  const announcement =
    note ||
    (answering
      ? "Answering…"
      : state === "answered"
        ? stopped
          ? "Answer stopped."
          : `Answer: ${script}`
        : "");

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open the assistant, ask a question, and follow a source link back into the page. Remove the chip to see what changes."
    >
      <div
        className={cn(
          "mx-auto grid w-full max-w-3xl gap-4",
          open && "md:grid-cols-[minmax(0,1fr)_19rem]",
        )}
      >
        <article className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium">{PAGE}</h3>
            {/* The same button, in the same place, on every page. */}
            <Button
              ref={entryRef}
              variant="outline"
              size="sm"
              aria-expanded={open}
              aria-controls="ask-page-panel"
              onClick={toggle}
            >
              <RiQuestionAnswerLine data-icon="inline-start" aria-hidden />
              Ask about this claim
            </Button>
          </div>
          {SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24 rounded-md border p-3 target:border-ring target:bg-muted"
            >
              <h4 id={`${section.id}-title`} className="text-sm font-medium">
                {section.title}
              </h4>
              <p className="text-sm text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </article>

        {/* A labeled region, not <aside>: a complementary landmark must not sit
            inside main. Kept in the DOM while closed so aria-controls resolves. */}
        <section
          id="ask-page-panel"
          hidden={!open}
          aria-labelledby="ask-page-panel-title"
          aria-busy={answering || undefined}
          onKeyDown={onPanelKeyDown}
          className={cn(
            "min-w-0 flex-col gap-3 rounded-lg border p-3",
            open && "flex",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h4 id="ask-page-panel-title" className="text-sm font-medium">
              Ask about this claim
            </h4>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close assistant"
              onClick={close}
            >
              <RiCloseLine aria-hidden />
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span id="ask-page-context" className="text-xs font-medium">
              What the assistant can read
            </span>
            {attached ? (
              <ul
                aria-labelledby="ask-page-context"
                className="flex flex-wrap gap-2"
              >
                <li className="flex max-w-full items-center gap-1 rounded-md border py-0.5 pr-0.5 pl-2 text-xs">
                  <RiFileTextLine aria-hidden className="size-3.5 shrink-0" />
                  <span className="truncate">{PAGE} · this page</span>
                  <Button
                    ref={removeRef}
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${PAGE} from context`}
                    onClick={() => {
                      setAttached(false);
                      setNote(
                        `${PAGE} removed. Answers will not use this page.`,
                      );
                      focusNext(attachRef);
                    }}
                  >
                    <RiCloseLine aria-hidden />
                  </Button>
                </li>
              </ul>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span>Nothing. Answers will be general.</span>
                <Button
                  ref={attachRef}
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setAttached(true);
                    setNote(`${PAGE} attached.`);
                    focusNext(removeRef);
                  }}
                >
                  Attach this page
                </Button>
              </div>
            )}
          </div>

          {question ? (
            <div className="flex flex-col gap-3 text-sm">
              <p className="self-end rounded-lg bg-muted px-3 py-2">
                <span className="sr-only">You asked: </span>
                {question}
              </p>
              <div className="flex flex-col gap-2">
                <Badge variant="outline">AI answer</Badge>
                <p className="min-h-10 leading-relaxed">
                  {script.slice(0, length)}
                </p>
                {state === "answered" && stopped ? (
                  <p className="text-xs text-muted-foreground">Stopped.</p>
                ) : null}
                {state === "answered" && !stopped && usedPage ? (
                  <p className="text-xs">
                    From this page:{" "}
                    <a
                      href="#ask-page-policy"
                      className="underline underline-offset-3"
                    >
                      Policy
                    </a>
                    ,{" "}
                    <a
                      href="#ask-page-notes"
                      className="underline underline-offset-3"
                    >
                      Adjuster notes
                    </a>
                  </p>
                ) : null}
                {state === "answered" && !stopped && !usedPage ? (
                  <p className="text-xs text-muted-foreground">
                    Not based on this page.
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.map((text) => (
                <Button
                  key={text}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    ask(text);
                    focusNext(inputRef);
                  }}
                >
                  {text}
                </Button>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} aria-label="Question" className="mt-auto">
            <InputGroup>
              <InputGroupInput
                ref={inputRef}
                aria-label="Ask about this claim"
                placeholder="Ask about this claim…"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <InputGroupAddon align="inline-end">
                {/* One button for send and stop, so focus survives the swap. */}
                <InputGroupButton
                  type={answering ? "button" : "submit"}
                  size="icon-xs"
                  variant="default"
                  aria-label={answering ? "Stop answering" : "Send question"}
                  aria-disabled={
                    !answering && draft.trim() === "" ? true : undefined
                  }
                  onClick={answering ? stop : undefined}
                >
                  {answering ? (
                    <RiStopFill aria-hidden />
                  ) : (
                    <RiArrowUpLine aria-hidden />
                  )}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </section>

        {/* The streaming text is not live. The answer is announced once, whole. */}
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </div>
    </DemoFrame>
  );
}
