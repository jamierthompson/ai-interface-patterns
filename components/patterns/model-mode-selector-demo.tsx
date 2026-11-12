"use client";

import {
  RiArrowDownSLine,
  RiArrowUpLine,
  RiErrorWarningLine,
  RiLockLine,
} from "@remixicon/react";
import { type FormEvent, type KeyboardEvent, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const STATES = [
  { id: "default", label: "Default" },
  { id: "changed", label: "Changed mid-thread" },
  { id: "unavailable", label: "Model unavailable" },
  { id: "locked", label: "Locked" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const MODES = [
  {
    id: "ask",
    label: "Ask",
    description: "Answers from claim records. Changes nothing.",
  },
  {
    id: "draft",
    label: "Draft",
    description: "Writes letters and notes for review. Nothing is sent.",
  },
  {
    id: "act",
    label: "Act",
    description: "Can update claims. Asks before each change.",
  },
] as const;
type ModeId = (typeof MODES)[number]["id"];

const MODELS = [
  {
    id: "standard",
    label: "Standard",
    description: "Fast. Everyday questions.",
    available: true,
  },
  {
    id: "extended",
    label: "Extended",
    description: "Slower. Long files and multi-step work.",
    available: true,
  },
  {
    id: "research",
    label: "Research",
    description: "Not included in this plan.",
    available: false,
  },
  {
    id: "legacy",
    label: "Legacy",
    description: "Retired on 31 October.",
    available: false,
  },
] as const;
type ModelId = (typeof MODELS)[number]["id"];

type Entry =
  | { kind: "user" | "assistant"; text: string }
  | { kind: "marker"; text: string };

const EXCHANGE: Entry[] = [
  { kind: "user", text: "What's open on the Riverside account?" },
  {
    kind: "assistant",
    text: "Three claims are open: CL-20418, CL-20455 and CL-20502.",
  },
];

const PRESETS: Record<
  DemoState,
  { mode: ModeId; model: ModelId; thread: Entry[] }
> = {
  default: { mode: "ask", model: "standard", thread: [] },
  changed: {
    mode: "ask",
    model: "extended",
    thread: [
      ...EXCHANGE,
      { kind: "marker", text: "Model changed to Extended" },
    ],
  },
  unavailable: { mode: "ask", model: "legacy", thread: EXCHANGE },
  locked: { mode: "ask", model: "standard", thread: [] },
};

const find = <T extends { id: string }>(list: readonly T[], id: string) =>
  list.find((item) => item.id === id) ?? list[0];

export function ModelModeSelectorDemo() {
  const [state, setState] = useState<DemoState>("default");
  const [mode, setMode] = useState<ModeId>("ask");
  const [model, setModel] = useState<ModelId>("standard");
  const [thread, setThread] = useState<Entry[]>([]);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  const locked = state === "locked";
  const currentMode = find(MODES, mode);
  const currentModel = find(MODELS, model);
  const retired = !currentModel.available;

  function pick(next: DemoState) {
    setState(next);
    setMode(PRESETS[next].mode);
    setModel(PRESETS[next].model);
    setThread(PRESETS[next].thread);
    setDraft("");
    setNotice("");
  }

  /** A change in a thread that has messages leaves a marker where it happened. */
  function record(text: string) {
    setNotice(`${text}. Applies from the next message.`);
    if (thread.length === 0) return;
    setThread((entries) => [...entries, { kind: "marker", text }]);
    if (!locked) setState("changed");
  }

  function changeMode(next: ModeId | undefined) {
    // Pressing the current mode again would clear it. One mode is always set.
    if (!next || next === mode) return;
    setMode(next);
    record(`Mode changed to ${find(MODES, next).label}`);
  }

  function changeModel(next: ModelId) {
    if (next === model) return;
    setModel(next);
    if (state === "unavailable")
      setState(thread.length > 0 ? "changed" : "default");
    record(`Model changed to ${find(MODELS, next).label}`);
  }

  const canSend = draft.trim() !== "" && !retired;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    setThread((entries) => [
      ...entries,
      { kind: "user", text: draft.trim() },
      {
        kind: "assistant",
        text: `Canned reply, written by ${currentModel.label} in ${currentMode.label} mode.`,
      },
    ]);
    setDraft("");
    setNotice("");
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
      hint="Switch mode, pick a model from the menu, then send a message and change them again."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <span role="status" className="sr-only">
          {notice}
        </span>

        {thread.length > 0 ? (
          <div className="flex flex-col gap-4">
            {/* Only the tail is drawn so the demo keeps its height. */}
            {thread.slice(-5).map((entry, index) =>
              entry.kind === "marker" ? (
                <Marker
                  // biome-ignore lint/suspicious/noArrayIndexKey: entries are append-only and never reordered.
                  key={index}
                  variant="separator"
                >
                  <MarkerContent>{entry.text}</MarkerContent>
                </Marker>
              ) : (
                <Message
                  // biome-ignore lint/suspicious/noArrayIndexKey: entries are append-only and never reordered.
                  key={index}
                  align={entry.kind === "user" ? "end" : "start"}
                  role="article"
                  aria-label={
                    entry.kind === "user" ? "You said" : "Assistant said"
                  }
                >
                  <MessageContent>
                    <Bubble
                      align={entry.kind === "user" ? "end" : "start"}
                      variant={entry.kind === "user" ? "default" : "ghost"}
                    >
                      <BubbleContent>{entry.text}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              ),
            )}
          </div>
        ) : null}

        <form
          aria-label="Message"
          onSubmit={submit}
          className="flex flex-col gap-2"
        >
          {/* Locking the mode disables only the mode buttons, so the rest of the
              composer keeps its normal look instead of dimming as a whole. */}
          <InputGroup className="h-auto has-disabled:bg-transparent has-disabled:opacity-100 dark:has-disabled:bg-input/30">
            <InputGroupTextarea
              aria-label="Message"
              placeholder="Ask about a claim…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <InputGroupAddon align="block-end" className="flex-wrap">
              <ToggleGroup
                aria-label="Mode"
                aria-describedby="mode-description"
                variant="outline"
                size="sm"
                spacing={0}
                disabled={locked}
                value={[mode]}
                onValueChange={(next) =>
                  changeMode(next[0] as ModeId | undefined)
                }
              >
                {MODES.map((item) => (
                  <ToggleGroupItem
                    key={item.id}
                    value={item.id}
                    className="text-foreground"
                  >
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-foreground"
                      aria-label={`Model: ${currentModel.label}${retired ? ", retired" : ""}`}
                    />
                  }
                >
                  {retired ? <RiErrorWarningLine /> : null}
                  {currentModel.label}
                  <RiArrowDownSLine />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Model</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                      value={model}
                      onValueChange={(next) => changeModel(next as ModelId)}
                    >
                      {MODELS.filter(
                        (item) => item.id !== "legacy" || model === "legacy",
                      ).map((item) => (
                        <DropdownMenuRadioItem
                          key={item.id}
                          value={item.id}
                          disabled={!item.available}
                          // Choosing is the whole task, so the menu closes and
                          // focus returns to the trigger with its new name.
                          closeOnClick
                        >
                          <span className="flex flex-col">
                            <span>{item.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {item.description}
                            </span>
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>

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

          <p
            id="mode-description"
            className="flex items-start gap-1.5 text-xs text-muted-foreground"
          >
            {locked ? (
              <RiLockLine
                aria-hidden="true"
                className="mt-px size-3.5 shrink-0"
              />
            ) : null}
            <span>
              {currentMode.label}: {currentMode.description}
              {locked ? " Set by an administrator for this workspace." : ""}
            </span>
          </p>

          {retired ? (
            <p role="alert" className="text-sm text-destructive">
              {currentModel.label} was retired on 31 October. Choose another
              model to send.
            </p>
          ) : null}
        </form>
      </div>
    </DemoFrame>
  );
}
