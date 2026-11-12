"use client";

import { RiSparkling2Line } from "@remixicon/react";
import { type KeyboardEvent, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "matching", label: "Matching commands" },
  { id: "fallback", label: "AI fallback" },
  { id: "answering", label: "Answering" },
  { id: "answered", label: "Answered" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const COMMANDS = [
  "Open claim CL-20418",
  "Assign adjuster",
  "Reassign claim to another adjuster",
  "New claim",
  "Export open claims",
  "Go to Riverside account",
];

const QUESTION = "Which Riverside claims are waiting on an adjuster?";
const ANSWER =
  "Three open Riverside claims have no adjuster: CL-20418 (storm water, $8,400), CL-20455 (roof, $3,150) and CL-20467 (theft, $1,900). The oldest, CL-20418, has waited 6 days.";

export function NlCommandBarDemo() {
  const [mode, setState] = useState<DemoState>("matching");
  const [query, setQuery] = useState("assign");
  const [asked, setAsked] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const chat = useScriptedChat(() => ({ text: ANSWER }), { latencyMs: 300 });
  const { text, stopped, reset } = chat;

  const term = query.trim();
  const answerOpen = asked !== null;
  // Once a question is asked, the answer's state is the chat's, not the demo's.
  const look = messageLook(chat);
  const state: DemoState = !answerOpen
    ? mode
    : look === "submitted" || look === "streaming"
      ? "answering"
      : "answered";
  // Exact, deterministic matching. The AI row never outranks a real command.
  const matches = answerOpen
    ? []
    : COMMANDS.filter((command) =>
        command.toLowerCase().includes(term.toLowerCase()),
      );

  function pick(next: DemoState) {
    setState(next);
    setNote("");
    if (next === "matching" || next === "fallback") {
      setQuery(next === "matching" ? "assign" : QUESTION);
      setAsked(null);
      reset();
      return;
    }
    setQuery(QUESTION);
    setAsked(QUESTION);
    if (next === "answering") chat.restart(QUESTION);
    else chat.show(QUESTION);
  }

  function onQuery(value: string) {
    setQuery(value);
    setNote("");
    // Typing again leaves the answer and goes back to matching commands.
    setAsked(null);
    reset();
    const found = COMMANDS.some((command) =>
      command.toLowerCase().includes(value.trim().toLowerCase()),
    );
    setState(found ? "matching" : "fallback");
  }

  function ask() {
    if (!term) return;
    setAsked(term);
    setNote("");
    setState("answering");
    chat.restart(term);
  }

  function run(command: string) {
    setQuery("");
    setState("matching");
    setNote(`Ran “${command}”.`);
  }

  function back() {
    setAsked(null);
    reset();
    setQuery("");
    setState("matching");
    setNote("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      // Asks AI whichever row is highlighted. preventDefault stops the
      // highlighted command from running as well.
      event.preventDefault();
      ask();
    }
    if (event.key === "Escape" && answerOpen) back();
  }

  const announcement =
    state === "answering"
      ? "Asking AI…"
      : note ||
        (state !== "answered"
          ? ""
          : stopped
            ? "Answer stopped."
            : `AI answer: ${ANSWER}`);

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Type a command name, then type a question no command matches. Enter runs the highlighted row; Ctrl or Cmd + Enter always asks AI."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <div className="overflow-hidden rounded-xl border shadow-sm">
          <Command
            label="Search commands or ask AI"
            shouldFilter={false}
            className="h-auto rounded-none!"
            onKeyDown={onKeyDown}
          >
            <CommandInput
              ref={inputRef}
              placeholder="Search commands or ask about claims…"
              value={query}
              onValueChange={onQuery}
            />
            <CommandList>
              {matches.length > 0 ? (
                <CommandGroup heading="Commands">
                  {matches.map((command) => (
                    <CommandItem
                      key={command}
                      value={command}
                      onSelect={() => run(command)}
                    >
                      {command}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : null}
              {term ? (
                <CommandGroup heading="AI">
                  <CommandItem value="ask-ai" onSelect={ask}>
                    <RiSparkling2Line aria-hidden />
                    <span className="min-w-0 truncate">
                      Ask AI: “{asked ?? term}”
                    </span>
                  </CommandItem>
                </CommandGroup>
              ) : null}
            </CommandList>
          </Command>

          {/* Outside the Command root on purpose: cmdk treats Enter anywhere
              inside it as "run the highlighted row", which would hijack these
              buttons. */}
          {answerOpen ? (
            <section
              aria-label="AI answer"
              aria-busy={state === "answering" || undefined}
              className="flex flex-col gap-3 border-t p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">AI answer</Badge>
                <span className="text-xs text-muted-foreground">
                  {state === "answering"
                    ? "Answering…"
                    : stopped
                      ? "Stopped"
                      : "From 3 open claims on Riverside"}
                </span>
              </div>
              <p className="min-h-16 text-sm leading-relaxed">{text}</p>
              <div className="flex flex-wrap gap-2">
                {state === "answering" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void chat.stop()}
                  >
                    Stop
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setNote(
                        "Opened in chat with the question and answer carried over.",
                      )
                    }
                  >
                    Continue in chat
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={back}>
                  Back to commands
                </Button>
              </div>
            </section>
          ) : null}
        </div>

        {/* The streaming text is not live. The answer is announced once, whole. */}
        <p role="status" className="sr-only">
          {announcement}
        </p>
        <p className="min-h-4 text-xs text-muted-foreground">
          {note ||
            (answerOpen
              ? "Esc or typing returns to the commands."
              : "Commands are matched first. The AI row is always last.")}
        </p>
      </div>
    </DemoFrame>
  );
}
