"use client";

import {
  type ChangeEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "hidden", label: "No suggestion" },
  { id: "suggesting", label: "Suggesting" },
  { id: "partial", label: "Partially accepted" },
  { id: "dismissed", label: "Dismissed" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const FULL =
  "Spoke with the policyholder on 3 March. Water entered through the garage door during the storm and damaged the flooring and drywall. Contractor estimate of $8,400 received. Recommend approving up to the policy limit.";
const FALLBACK = "Next step: confirm cover under policy HO-4471-2291.";

const START = "Spoke with the policyholder on 3 March.";
const BASE = `${START} Water entered `;
const REST =
  "through the garage door during the storm and damaged the flooring and drywall.";
const PARTIAL = "through the garage door ";

const PRESETS: Record<DemoState, { value: string; ghost: string | null }> = {
  hidden: { value: START, ghost: null },
  suggesting: { value: BASE, ghost: REST },
  partial: { value: BASE + PARTIAL, ghost: REST.slice(PARTIAL.length) },
  dismissed: { value: BASE, ghost: null },
};

// A stand-in for the model: the next sentence of a canned note, or one generic
// line when the text has gone somewhere else.
function suggestFor(value: string): string | null {
  if (value.trim().length < 3) return null;
  if (FULL.startsWith(value) && value.length < FULL.length) {
    return FULL.slice(value.length).match(/^[^.]*\./)?.[0] ?? null;
  }
  if (value.includes(FALLBACK) || !/[.!?]\s*$/.test(value)) return null;
  return /\s$/.test(value) ? FALLBACK : ` ${FALLBACK}`;
}

export function GhostTextCompletionDemo() {
  const [state, setState] = useState<DemoState>("suggesting");
  const [value, setValue] = useState(PRESETS.suggesting.value);
  const [ghost, setGhost] = useState<string | null>(PRESETS.suggesting.ghost);
  const [note, setNote] = useState("");
  // Counts edits since the last reset. Zero means "do not ask for a suggestion".
  const [edits, setEdits] = useState(0);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  // A suggestion is requested only after a pause in typing, with the caret at
  // the end. Ghost text in the middle of a line would push real text around.
  useEffect(() => {
    if (edits === 0 || ghost) return;
    const timer = setTimeout(() => {
      const field = fieldRef.current;
      if (!field || field.selectionStart !== value.length) return;
      const next = suggestFor(value);
      if (!next) return;
      setGhost(next);
      setState("suggesting");
      setNote(`Suggestion: ${next.trim()} Press Tab to accept.`);
    }, 450);
    return () => clearTimeout(timer);
  }, [edits, ghost, value]);

  function pick(next: DemoState) {
    setState(next);
    setValue(PRESETS[next].value);
    setGhost(PRESETS[next].ghost);
    setEdits(0);
    setNote(next === "dismissed" ? "Suggestion dismissed." : "");
  }

  function acceptAll() {
    if (!ghost) return;
    setValue(value + ghost);
    setGhost(null);
    setState("hidden");
    setNote("Suggestion accepted.");
    setEdits((count) => count + 1);
  }

  function acceptWord() {
    const word = ghost?.match(/^\s*\S+\s?/)?.[0];
    if (!ghost || !word) return;
    const rest = ghost.slice(word.length);
    setValue(value + word);
    setGhost(rest || null);
    setState(rest ? "partial" : "hidden");
    setNote(rest ? `Accepted “${word.trim()}”.` : "Suggestion accepted.");
    setEdits(0);
  }

  function dismiss(announce: boolean) {
    setGhost(null);
    setEdits(0);
    setState(announce ? "dismissed" : "hidden");
    setNote(announce ? "Suggestion dismissed." : "");
  }

  function onChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value;
    const typed = next.startsWith(value) ? next.slice(value.length) : null;
    setValue(next);
    setEdits((count) => count + 1);
    // Typing the same characters as the suggestion keeps the rest of it.
    if (ghost && typed && ghost.startsWith(typed)) {
      setGhost(ghost.slice(typed.length) || null);
      return;
    }
    setGhost(null);
    setState("hidden");
    setNote("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Tab is only taken while a suggestion is showing. Esc gives it back, so
    // the field is never a keyboard trap.
    if (!ghost || event.nativeEvent.isComposing) return;
    if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      acceptAll();
    } else if (event.key === "Escape") {
      dismiss(true);
    } else if (event.key === "ArrowRight" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      acceptWord();
    }
  }

  function onSelect() {
    const field = fieldRef.current;
    if (ghost && field && field.selectionStart !== value.length) dismiss(false);
  }

  const refocus = () => requestAnimationFrame(() => fieldRef.current?.focus());

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Type at the end of the note and pause. Tab accepts, Ctrl or Cmd + → accepts one word, Esc dismisses."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
        <label htmlFor="ghost-note" className="text-sm font-medium">
          Adjuster note for CL-20418
        </label>
        <div className="relative">
          {/* A copy of the field's text sits behind it, so the suggestion
              lines up after the caret. It is hidden from assistive technology:
              the status region below is how the suggestion is read. */}
          <div
            aria-hidden="true"
            data-ghost={ghost ? "visible" : "hidden"}
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-md border border-transparent px-2.5 py-2 text-base break-words whitespace-pre-wrap md:text-sm"
          >
            <span className="invisible">{value}</span>
            {ghost ? (
              <span className="text-muted-foreground italic">{ghost}</span>
            ) : null}
          </div>
          <Textarea
            ref={fieldRef}
            id="ghost-note"
            aria-describedby="ghost-note-hint"
            className="relative min-h-36 resize-none"
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            onSelect={onSelect}
          />
        </div>

        <p role="status" className="sr-only">
          {note}
        </p>

        <div className="flex min-h-8 flex-wrap items-center gap-2">
          {ghost ? (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  acceptAll();
                  refocus();
                }}
              >
                Accept <Kbd>Tab</Kbd>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  acceptWord();
                  refocus();
                }}
              >
                Accept word
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  dismiss(true);
                  refocus();
                }}
              >
                Dismiss <Kbd>Esc</Kbd>
              </Button>
            </>
          ) : null}
          <p id="ghost-note-hint" className="text-xs text-muted-foreground">
            {ghost
              ? "AI suggestion shown in gray italics. It is not part of the note until accepted."
              : state === "dismissed"
                ? "Suggestion dismissed. Keep typing to get another."
                : "Suggestions appear after a pause in typing."}
          </p>
        </div>
      </div>
    </DemoFrame>
  );
}
