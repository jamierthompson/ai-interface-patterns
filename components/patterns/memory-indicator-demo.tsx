"use client";

import { RiBrainLine, RiGhostLine, RiSettings3Line } from "@remixicon/react";
import { useEffect, useId, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "updated", label: "Updated" },
  { id: "used", label: "Used" },
  { id: "forgotten", label: "Forgotten" },
  { id: "temporary", label: "Temporary" },
  { id: "off", label: "Off" },
] as const;
type DemoState = (typeof STATES)[number]["id"];
type View = "updated" | "used";

const MEMORIES = [
  {
    id: "recipient",
    text: "Riverside status notes go to Dana Okafor, the account's broker.",
    saved: "Saved 12 October",
  },
  {
    id: "rounding",
    text: "Claim amounts are rounded to the nearest dollar.",
    saved: "Saved 3 November",
  },
  {
    id: "schedule",
    text: "Riverside status notes are due on Fridays.",
    saved: "Saved just now",
  },
] as const;
type MemoryId = (typeof MEMORIES)[number]["id"];

// What the chip's popover lists: the memory this turn saved, or the ones it read.
const SHOWN: Record<View, readonly MemoryId[]> = {
  updated: ["schedule"],
  used: ["recipient", "rounding"],
};

const QUESTION: Record<View, string> = {
  updated: "From now on the Riverside status note is due every Friday.",
  used: "Draft this week's status note for Riverside.",
};
const REPLY: Record<View, string> = {
  updated:
    "Noted. I'll treat Friday as the due date for the Riverside status note.",
  used: "To Dana Okafor. Riverside has three open claims this week. CL-20418 and CL-20455 are waiting on contractor estimates of $8,400 and $3,150. CL-20502 is waiting on photos from the adjuster.",
};
const PLAIN_REPLY =
  "Riverside has three open claims this week. CL-20418 and CL-20455 are waiting on contractor estimates. CL-20502 is waiting on photos from the adjuster. Who should the note be addressed to?";

function MemoryList({
  ids,
  forgotten,
  onToggle,
}: {
  ids: readonly MemoryId[];
  forgotten: ReadonlySet<MemoryId>;
  onToggle: (id: MemoryId) => void;
}) {
  const prefix = useId();

  return (
    <ul className="flex flex-col gap-3">
      {MEMORIES.filter((memory) => ids.includes(memory.id)).map((memory) => {
        const gone = forgotten.has(memory.id);
        const textId = `${prefix}-${memory.id}`;

        return (
          <li key={memory.id} className="flex items-start gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p id={textId} className={cn(gone && "line-through")}>
                {memory.text}
              </p>
              <p className="text-xs text-muted-foreground">
                {gone ? "Forgotten" : memory.saved}
              </p>
            </div>
            {/* One button for both actions, so focus survives the swap. */}
            <Button
              variant="outline"
              size="sm"
              aria-describedby={textId}
              onClick={() => onToggle(memory.id)}
            >
              {gone ? "Undo" : "Forget"}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

export function MemoryIndicatorDemo() {
  const [view, setView] = useState<View>("updated");
  const [forgotten, setForgotten] = useState<ReadonlySet<MemoryId>>(new Set());
  const [temporary, setTemporary] = useState(false);
  const [memoryOn, setMemoryOn] = useState(true);
  const [chipOpen, setChipOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const chip = useRef<HTMLButtonElement>(null);
  const focusChip = useRef(false);
  const temporaryId = useId();
  const memoryOnId = useId();

  const shown = SHOWN[view];
  const active = shown.filter((id) => !forgotten.has(id));
  const state: DemoState = temporary
    ? "temporary"
    : !memoryOn
      ? "off"
      : active.length < shown.length
        ? "forgotten"
        : view;
  const hasChip = memoryOn && !temporary;

  // Turn on removes its own button. Focus moves to the chip that replaces it.
  useEffect(() => {
    if (hasChip && focusChip.current) chip.current?.focus();
    focusChip.current = false;
  }, [hasChip]);

  function pick(next: DemoState) {
    setView(next === "updated" || next === "forgotten" ? "updated" : "used");
    setForgotten(new Set(next === "forgotten" ? ["schedule"] : []));
    setTemporary(next === "temporary");
    setMemoryOn(next !== "off");
    setChipOpen(false);
    setAnnouncement("");
  }

  function toggleMemory(id: MemoryId) {
    const restore = forgotten.has(id);
    setForgotten((current) => {
      const next = new Set(current);
      if (restore) next.delete(id);
      else next.add(id);
      return next;
    });
    setAnnouncement(restore ? "Memory restored" : "Memory forgotten");
  }

  const chipLabel =
    view === "updated"
      ? active.length === 1
        ? "Memory updated"
        : "Memory forgotten"
      : active.length === 0
        ? "No memories used"
        : `${active.length} ${active.length === 1 ? "memory" : "memories"} used`;

  // A reply that could not read the recipient memory has to ask for it.
  const personalized = hasChip && !forgotten.has("recipient");
  const reply = view === "used" && !personalized ? PLAIN_REPLY : REPLY[view];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open the chip under the reply and forget a memory, then undo it. Temporary chat and Manage memory are above the thread."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex items-center gap-2">
            <Switch
              id={temporaryId}
              aria-labelledby={`${temporaryId}-label`}
              checked={temporary}
              onCheckedChange={(checked) => {
                setTemporary(checked);
                setChipOpen(false);
                setAnnouncement(
                  checked
                    ? "Temporary chat on. Nothing from this chat is saved."
                    : "Temporary chat off",
                );
              }}
            />
            <Label id={`${temporaryId}-label`} htmlFor={temporaryId}>
              Temporary chat
            </Label>
          </div>

          <Dialog>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
              <RiSettings3Line data-icon="inline-start" />
              Manage memory
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Saved memories</DialogTitle>
                <DialogDescription>
                  Facts the assistant keeps between chats. Forgetting one
                  removes it from future replies.
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2">
                <Switch
                  id={memoryOnId}
                  aria-labelledby={`${memoryOnId}-label`}
                  checked={memoryOn}
                  onCheckedChange={(checked) => {
                    setMemoryOn(checked);
                    setAnnouncement(
                      checked ? "Memory turned on" : "Memory turned off",
                    );
                  }}
                />
                <Label id={`${memoryOnId}-label`} htmlFor={memoryOnId}>
                  Use saved memories
                </Label>
              </div>
              <MemoryList
                ids={MEMORIES.map((memory) => memory.id)}
                forgotten={forgotten}
                onToggle={toggleMemory}
              />
              <DialogFooter showCloseButton />
            </DialogContent>
          </Dialog>
        </div>

        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>{QUESTION[view]}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said" data-state={state}>
          <MessageContent>
            {/* Forget and Undo are confirmed here, once, not by moving focus. */}
            <span role="status" className="sr-only">
              {announcement}
            </span>

            <Bubble variant="ghost">
              <BubbleContent>{reply}</BubbleContent>
            </Bubble>

            {hasChip ? (
              <Popover open={chipOpen} onOpenChange={setChipOpen}>
                <PopoverTrigger
                  ref={chip}
                  render={
                    <Button variant="outline" size="sm" className="w-fit" />
                  }
                >
                  <RiBrainLine data-icon="inline-start" />
                  {chipLabel}
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 max-w-[90vw]">
                  <PopoverHeader>
                    <PopoverTitle render={(props) => <h4 {...props} />}>
                      {view === "updated"
                        ? "Saved from this message"
                        : "Memories used in this reply"}
                    </PopoverTitle>
                    <PopoverDescription>
                      {view === "updated"
                        ? "This will be used in future chats."
                        : "These saved facts shaped the reply."}
                    </PopoverDescription>
                  </PopoverHeader>
                  <MemoryList
                    ids={shown}
                    forgotten={forgotten}
                    onToggle={toggleMemory}
                  />
                </PopoverContent>
              </Popover>
            ) : null}

            {temporary ? (
              <Marker>
                <MarkerIcon>
                  <RiGhostLine />
                </MarkerIcon>
                <MarkerContent>
                  Temporary chat. Nothing from this chat is saved, and saved
                  memories are not used.
                </MarkerContent>
              </Marker>
            ) : null}

            {state === "off" ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Marker className="w-auto">
                  <MarkerContent>
                    Memory is off. Nothing was saved or used.
                  </MarkerContent>
                </Marker>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    focusChip.current = true;
                    setMemoryOn(true);
                    setAnnouncement("Memory turned on");
                  }}
                >
                  Turn on
                </Button>
              </div>
            ) : null}
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
