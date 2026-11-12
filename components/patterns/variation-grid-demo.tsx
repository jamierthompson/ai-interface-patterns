"use client";

import {
  RiCheckLine,
  RiErrorWarningLine,
  RiFileCopy2Line,
  RiRefreshLine,
} from "@remixicon/react";
import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "generating", label: "Generating" },
  { id: "complete", label: "Complete" },
  { id: "selected", label: "Selected" },
  { id: "partial", label: "Partial failure" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Cell = "loading" | "ready" | "failed";

const PROMPT =
  "Cover page for the Riverside Q3 claims report: one chart, one summary.";

// Neutral stand-ins for generated layouts. Each is a 3×3 grid of blocks.
const VARIATIONS = [
  {
    id: "v1",
    description: "Chart on top, summary below",
    blocks: ["col-span-3 row-span-2", "col-span-3"],
  },
  {
    id: "v2",
    description: "Chart left, summary right",
    blocks: ["col-span-2 row-span-3", "row-span-3"],
  },
  {
    id: "v3",
    description: "Summary on top, chart below",
    blocks: ["col-span-3", "col-span-3 row-span-2"],
  },
  {
    id: "v4",
    description: "Summary left, chart right",
    blocks: ["row-span-3", "col-span-2 row-span-3"],
  },
] as const;

const PRESETS: Record<DemoState, { cells: Cell[]; selected: string }> = {
  generating: {
    cells: ["loading", "loading", "loading", "loading"],
    selected: "",
  },
  complete: { cells: ["ready", "ready", "ready", "ready"], selected: "" },
  selected: { cells: ["ready", "ready", "ready", "ready"], selected: "v2" },
  partial: { cells: ["ready", "ready", "failed", "ready"], selected: "" },
};

const focusLater = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.focus());

export function VariationGridDemo() {
  const [state, setState] = useState<DemoState>("complete");
  const [cells, setCells] = useState<Cell[]>(PRESETS.complete.cells);
  const [selected, setSelected] = useState("");
  const [basedOn, setBasedOn] = useState(0);
  const [used, setUsed] = useState(0);

  // Candidates arrive one at a time, in order. Each timer reveals the next
  // pending cell and is cleared if the demo is reset first.
  useEffect(() => {
    const next = cells.indexOf("loading");
    if (next === -1) return;
    const timer = setTimeout(() => {
      const after = cells.map((cell, index) =>
        index === next ? "ready" : cell,
      );
      setCells(after);
      if (!after.includes("loading")) {
        setState(selected ? "selected" : "complete");
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [cells, selected]);

  function pick(next: DemoState) {
    setState(next);
    setCells(PRESETS[next].cells);
    setSelected(PRESETS[next].selected);
    setBasedOn(0);
    setUsed(0);
  }

  function regenerate(from = 0) {
    pick("generating");
    setBasedOn(from);
    // "More like this" is about to be replaced by a placeholder.
    if (from > 0) focusLater("variation-title");
  }

  function retry(index: number) {
    setCells((current) =>
      current.map((cell, at) => (at === index ? "loading" : cell)),
    );
    focusLater("variation-title");
  }

  function select(id: string) {
    setSelected(id);
    setUsed(0);
    if (state === "complete") setState("selected");
  }

  const ready = cells.filter((cell) => cell === "ready").length;
  const busy = cells.includes("loading");
  const selectedNumber = VARIATIONS.findIndex((v) => v.id === selected) + 1;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Pick a layout with the mouse or the arrow keys, then use it. Ask for more like one of them."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3
            id="variation-title"
            tabIndex={-1}
            className="rounded-sm text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Cover layouts
          </h3>
          <p className="text-sm text-muted-foreground">
            Prompt: {PROMPT}
            {basedOn > 0
              ? ` Based on variation ${basedOn} of the last set.`
              : ""}
          </p>
          {/* The count is plain text. Only the start and the end are
              announced, through the status below. */}
          <p className="text-xs text-muted-foreground">
            {busy
              ? `Generating… ${ready} of ${cells.length} ready`
              : `${ready} of ${cells.length} ready`}
          </p>
          <span role="status" className="sr-only">
            {busy
              ? "Generating variations"
              : state === "partial"
                ? ""
                : `${ready} variations ready`}
          </span>
        </div>

        <RadioGroup
          aria-labelledby="variation-title"
          aria-busy={busy || undefined}
          value={selected}
          onValueChange={(next) => select(String(next))}
          className="grid-cols-2"
        >
          {VARIATIONS.map((variation, index) => {
            const cell = cells[index];
            const number = index + 1;
            const labelId = `variation-label-${variation.id}`;
            const chosen = selected === variation.id;

            if (cell === "loading") {
              return (
                <div
                  key={variation.id}
                  aria-hidden
                  className="flex flex-col gap-2"
                >
                  <Skeleton className="aspect-4/3 w-full motion-reduce:animate-none" />
                  <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
                  <Skeleton className="h-8 w-full motion-reduce:animate-none" />
                </div>
              );
            }

            if (cell === "failed") {
              return (
                <div key={variation.id} className="flex flex-col gap-2">
                  <div
                    role="alert"
                    className="flex aspect-4/3 w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed p-2 text-center text-sm"
                  >
                    <RiErrorWarningLine aria-hidden className="size-4" />
                    Variation {number} could not be generated
                  </div>
                  <span className="text-sm leading-5 font-medium">
                    Variation {number}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Retry variation ${number}`}
                    onClick={() => retry(index)}
                  >
                    <RiRefreshLine data-icon="inline-start" />
                    Retry
                  </Button>
                </div>
              );
            }

            return (
              <div key={variation.id} className="flex flex-col gap-2">
                {/* The label makes the whole tile a click target. The radio
                    inside it is the only control, so nothing is nested. */}
                {/* biome-ignore lint/a11y/noLabelWithoutControl: the control is RadioGroupItem, which renders the radio and its input inside this label; the rule cannot see through the component. */}
                <label className="flex cursor-pointer flex-col gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      "grid aspect-4/3 w-full grid-cols-3 grid-rows-3 gap-1.5 rounded-md border bg-muted p-2",
                      chosen && "border-primary ring-2 ring-primary",
                    )}
                  >
                    {variation.blocks.map((block) => (
                      <span
                        key={block}
                        className={cn("rounded-sm border bg-background", block)}
                      />
                    ))}
                  </span>
                  <span className="flex items-start gap-2">
                    <RadioGroupItem
                      value={variation.id}
                      aria-labelledby={labelId}
                      className="mt-0.5"
                    />
                    <span
                      id={labelId}
                      className="flex min-w-0 flex-col text-sm"
                    >
                      <span className="flex flex-wrap items-center gap-x-2 leading-5 font-medium">
                        Variation {number}
                        {chosen ? (
                          <Badge variant="secondary" aria-hidden>
                            <RiCheckLine />
                            Selected
                          </Badge>
                        ) : null}
                      </span>
                      <span className="text-muted-foreground">
                        {variation.description}
                      </span>
                    </span>
                  </span>
                </label>
                <Button
                  size="sm"
                  variant="ghost"
                  className="justify-start"
                  aria-label={`More like this: variation ${number}`}
                  onClick={() => regenerate(number)}
                >
                  <RiFileCopy2Line data-icon="inline-start" />
                  More like this
                </Button>
              </div>
            );
          })}
        </RadioGroup>

        <div className="flex flex-wrap items-center gap-2">
          {/* Kept focusable while unavailable so its description can be
              reached; the reason is in the text beside it. */}
          <Button
            focusableWhenDisabled
            disabled={!selected}
            aria-describedby="variation-outcome"
            onClick={() => setUsed(selectedNumber)}
          >
            {selected ? `Use variation ${selectedNumber}` : "Use selected"}
          </Button>
          <Button variant="outline" onClick={() => regenerate()}>
            <RiRefreshLine data-icon="inline-start" />
            Regenerate all
          </Button>
          <p id="variation-outcome" role="status" className="text-sm">
            {used > 0
              ? `Variation ${used} added to the report.`
              : selected
                ? ""
                : "Select a variation to use it."}
          </p>
        </div>
      </div>
    </DemoFrame>
  );
}
