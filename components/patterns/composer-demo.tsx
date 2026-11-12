"use client";

import { RiAddLine, RiArrowUpLine, RiStopFill } from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

const STATES = [
  { id: "empty", label: "Empty" },
  { id: "filled", label: "Filled" },
  { id: "pending", label: "Pending" },
  { id: "error", label: "Error" },
  { id: "disabled", label: "Disabled" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const SAMPLE = "Summarize the open claims for the Riverside account.";

interface ComposerProps {
  value: string;
  onValueChange: (value: string) => void;
  /** A turn is in flight: the primary control is Stop. */
  pending: boolean;
  disabled?: boolean;
  onSubmit: (draft: string) => void;
  onStop: () => void;
}

function Composer({
  value,
  onValueChange,
  pending,
  disabled = false,
  onSubmit,
  onStop,
}: ComposerProps) {
  const empty = value.trim() === "";
  const canSend = !pending && !empty && !disabled;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (canSend) onSubmit(value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter while an IME is composing confirms the composition; it is not a send.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
    if (event.key === "Escape" && pending) onStop();
  }

  return (
    <form
      aria-label="Message"
      aria-disabled={disabled || undefined}
      onSubmit={submit}
      className="w-full"
    >
      <InputGroup className="h-auto">
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Ask about a claim…"
          rows={1}
          className="max-h-40 min-h-10"
          value={value}
          disabled={disabled}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            size="icon-sm"
            aria-label="Attach a file"
            disabled={disabled}
          >
            <RiAddLine />
          </InputGroupButton>
          {/* One button for both actions, so focus survives the swap. */}
          <InputGroupButton
            type={pending ? "button" : "submit"}
            variant="default"
            size="icon-sm"
            className="ml-auto rounded-full"
            data-action={pending ? "stop" : "send"}
            aria-label={pending ? "Stop generating" : "Send message"}
            aria-disabled={!pending && !canSend ? true : undefined}
            disabled={disabled}
            onClick={pending ? onStop : undefined}
          >
            {pending ? <RiStopFill /> : <RiArrowUpLine />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}

export function ComposerDemo() {
  const [state, setState] = useState<DemoState>("empty");
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  // The mock turn finishes on its own after a few seconds.
  useEffect(() => {
    if (state !== "pending") return;
    const timer = setTimeout(
      () => setState(draft.trim() ? "filled" : "empty"),
      6000,
    );
    return () => clearTimeout(timer);
  }, [state, draft]);

  function pick(next: DemoState) {
    setState(next);
    if (next === "empty") setDraft("");
    if (next === "filled" || next === "error") setDraft(SAMPLE);
    if (next === "pending") setSent(SAMPLE);
  }

  function onValueChange(value: string) {
    setDraft(value);
    if (state === "empty" || state === "filled" || state === "error") {
      setState(value.trim() ? "filled" : "empty");
    }
  }

  const note = {
    empty: "Nothing to send yet. Send is soft-disabled but still focusable.",
    filled: "Press Enter to send, Shift + Enter for a new line.",
    pending: `Sent: “${sent ?? SAMPLE}” Press Esc or Stop. You can keep typing.`,
    error: "The request failed. The draft is still here.",
    disabled: "No thread to send to.",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Type in the field, send with Enter, then stop with Esc."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <Composer
          value={draft}
          onValueChange={onValueChange}
          pending={state === "pending"}
          disabled={state === "disabled"}
          onSubmit={(text) => {
            setSent(text);
            setDraft("");
            setState("pending");
          }}
          onStop={() => setState(draft.trim() ? "filled" : "empty")}
        />
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
    </DemoFrame>
  );
}
