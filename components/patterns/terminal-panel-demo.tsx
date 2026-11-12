"use client";

import {
  RiArrowDownLine,
  RiCheckLine,
  RiCloseLine,
  RiStopCircleLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "running", label: "Running" },
  { id: "exit-0", label: "Exit 0" },
  { id: "exit-1", label: "Exit 1" },
  { id: "stopped", label: "Stopped" },
  { id: "truncated", label: "Truncated" },
] as const;
type RunState = (typeof STATES)[number]["id"];

interface Line {
  id: number;
  text: string;
  error?: boolean;
  /** A file reference at the end of the line, opened on click. */
  path?: string;
}

const TEST_COMMAND = "npm test -- claims";
const RECONCILE_COMMAND = "npm run reconcile -- --account Riverside";

// Output lines repeat (blank lines, for one), so each gets a number to key on.
const number = (lines: Omit<Line, "id">[]): Line[] =>
  lines.map((line, id) => ({ ...line, id }));

const PASS = number([
  { text: "> claims-app@4.12.0 test" },
  { text: "> vitest run claims" },
  { text: "" },
  { text: " ✓ src/claims/intake.test.ts (14 tests) 212ms" },
  { text: " ✓ src/claims/coverage.test.ts (22 tests) 388ms" },
  { text: " ✓ src/claims/reserve.test.ts (9 tests) 141ms" },
  { text: " ✓ src/claims/reconcile.test.ts (17 tests) 506ms" },
  { text: "" },
  { text: " Test Files  4 passed (4)" },
  { text: "      Tests  62 passed (62)" },
  { text: "   Duration  2.31s" },
]);

const FAIL = number([
  ...PASS.slice(0, 6),
  {
    text: " ✗ src/claims/reconcile.test.ts (17 tests | 1 failed) 498ms",
    error: true,
  },
  { text: "   FAIL  matches CL-20418 to policy HO-4471-2291", error: true },
  {
    text: "   AssertionError: expected 'HO-4471-3050' to be 'HO-4471-2291'",
    error: true,
  },
  { text: "     at matchPolicy ", path: "src/claims/reconcile.ts:48:11" },
  { text: "     at ", path: "src/claims/reconcile.test.ts:102:20" },
  { text: "" },
  { text: " Test Files  1 failed | 3 passed (4)" },
  { text: "      Tests  1 failed | 61 passed (62)" },
  { text: "   Duration  2.29s" },
]);

const RECONCILE = number([
  ...Array.from({ length: 238 }, (_, index) => ({
    text: `CL-${20180 + index}  policy matched`,
  })),
  { text: "" },
  { text: "238 claims checked, 0 mismatches" },
]);
const TAIL = 20;
const STOPPED_AT = 5;

function StatusGlyph({ state }: { state: RunState }) {
  if (state === "running")
    // Decorative: the words beside it carry the meaning.
    return (
      <Spinner
        role="presentation"
        aria-label={undefined}
        aria-hidden
        className="motion-reduce:animate-none"
      />
    );
  if (state === "exit-1") return <RiCloseLine aria-hidden className="size-4" />;
  if (state === "stopped")
    return <RiStopCircleLine aria-hidden className="size-4" />;
  return <RiCheckLine aria-hidden className="size-4" />;
}

export function TerminalPanelDemo() {
  const [state, setState] = useState<RunState>("running");
  const [count, setCount] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [following, setFollowing] = useState(true);
  const [opened, setOpened] = useState<string | null>(null);
  const outputRef = useRef<HTMLPreElement>(null);

  // The mock command prints a line at a time and exits 0 by itself.
  useEffect(() => {
    if (state !== "running") return;
    const timer = setInterval(() => {
      setCount((current) => {
        const next = current + 1;
        if (next >= PASS.length) setState("exit-0");
        return Math.min(next, PASS.length);
      });
    }, 450);
    return () => clearInterval(timer);
  }, [state]);

  const command = state === "truncated" ? RECONCILE_COMMAND : TEST_COMMAND;
  const lines: Line[] = {
    running: PASS.slice(0, count),
    "exit-0": PASS,
    "exit-1": FAIL,
    stopped: [...PASS.slice(0, count), { id: PASS.length, text: "^C" }],
    truncated: expanded ? RECONCILE : RECONCILE.slice(-TAIL),
  }[state];
  const lineCount = lines.length;

  // Follow the newest line only while the reader is at the bottom. Scrolling
  // up releases the follow, and new output then leaves the view where it is.
  useEffect(() => {
    const output = outputRef.current;
    if (output && following && lineCount > 0)
      output.scrollTop = output.scrollHeight;
  }, [following, lineCount]);

  function pick(next: RunState) {
    setState(next);
    setCount(next === "stopped" ? STOPPED_AT : 0);
    setExpanded(false);
    setFollowing(true);
    setOpened(null);
  }

  function onScroll() {
    const output = outputRef.current;
    if (!output) return;
    const fromBottom =
      output.scrollHeight - output.scrollTop - output.clientHeight;
    setFollowing(fromBottom < 8);
  }

  // The button that was pressed is about to unmount. Put focus on the output
  // itself, which is focusable so it can be scrolled from the keyboard.
  function focusOutput() {
    requestAnimationFrame(() => outputRef.current?.focus());
  }

  const status = {
    running: "Running",
    "exit-0": "Exited with code 0 after 2.3 s",
    "exit-1": "Exited with code 1 after 2.3 s. 1 test failed.",
    stopped: "Stopped by you. No exit code.",
    truncated: "Exited with code 0 after 41 s",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Scroll up while it runs to stop following. In Exit 1, open a file from the stack trace."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
        <CodeBlock
          size="sm"
          role="group"
          aria-labelledby="terminal-command"
          aria-busy={state === "running" || undefined}
          data-state={state}
        >
          <CodeBlockHeader>
            <CodeBlockTitle id="terminal-command" className="font-mono">
              <span aria-hidden>$ </span>
              {command}
            </CodeBlockTitle>
            <CodeBlockActions>
              {/* One button for Stop and Run again: the element is never
                  swapped, so focus stays on it when the command ends. */}
              <Button
                size="xs"
                variant="outline"
                onClick={() =>
                  state === "running" ? setState("stopped") : pick("running")
                }
              >
                {state === "running" ? "Stop" : "Run again"}
              </Button>
              <CodeBlockCopyButton
                aria-label="Copy output"
                value={lines
                  .map((line) => line.text + (line.path ?? ""))
                  .join("\n")}
              />
            </CodeBlockActions>
          </CodeBlockHeader>

          {state === "truncated" && !expanded ? (
            <div className="flex flex-wrap items-center gap-2 px-3 pt-2 font-sans text-xs">
              <span>
                Showing the last {TAIL} of {RECONCILE.length} lines.
              </span>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  setExpanded(true);
                  setFollowing(false);
                  focusOutput();
                }}
              >
                Show all {RECONCILE.length} lines
              </Button>
            </div>
          ) : null}

          {/* A log, but with live announcements off: a command prints faster
              than speech can keep up. The exit status below is what is
              announced. */}
          <CodeBlockContent
            ref={outputRef}
            role="log"
            aria-live="off"
            aria-label={`Output of ${command}`}
            className="h-44"
            onScroll={onScroll}
          >
            {lines.map((line) => (
              <CodeBlockLine
                key={line.id}
                className={cn(line.error && "text-destructive")}
              >
                {line.path ? (
                  <>
                    {line.text}
                    <button
                      type="button"
                      className="rounded-sm underline underline-offset-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      onClick={() => setOpened(line.path ?? null)}
                    >
                      {line.path}
                    </button>
                  </>
                ) : (
                  line.text
                )}
              </CodeBlockLine>
            ))}
          </CodeBlockContent>

          <CodeBlockFooter className="flex-wrap justify-between">
            <span
              role="status"
              className={cn(
                "flex items-center gap-1.5 font-sans text-xs",
                state === "exit-1" && "text-destructive",
              )}
            >
              <StatusGlyph state={state} />
              {status}
            </span>
            {following ? null : (
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  setFollowing(true);
                  focusOutput();
                }}
              >
                <RiArrowDownLine data-icon="inline-start" aria-hidden />
                Jump to latest
              </Button>
            )}
          </CodeBlockFooter>
        </CodeBlock>

        <p role="status" className="min-h-5 text-sm">
          {opened ? `Opened ${opened} in the editor.` : ""}
        </p>
      </div>
    </DemoFrame>
  );
}
