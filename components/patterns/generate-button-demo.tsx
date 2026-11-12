"use client";

import {
  RiArrowDownSLine,
  RiSparkling2Line,
  RiStopFill,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "idle", label: "Idle" },
  { id: "generating", label: "Generating" },
  { id: "done", label: "Done" },
  { id: "error", label: "Error" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PRESETS = [
  {
    id: "standard",
    label: "Standard letter",
    script:
      "Dear Ms Okafor,\n\nWe have reviewed claim CL-20418 for storm water damage at 14 Riverside Close on 3 March 2026. The claim is approved under policy HO-4471-2291 for $8,400, less the $500 excess.\n\nPayment will reach the account on file within five working days. Your adjuster, Dana Whitfield, can answer any questions.",
  },
  {
    id: "shorter",
    label: "Shorter",
    script:
      "Dear Ms Okafor,\n\nClaim CL-20418 is approved for $8,400, less the $500 excess. Payment will arrive within five working days.",
  },
  {
    id: "plain",
    label: "Plain language",
    script:
      "Dear Ms Okafor,\n\nGood news: we will pay your claim for the storm damage on 3 March. The amount is $8,400. Your policy has a $500 excess, so you will receive $7,900.\n\nThe money should be in your account within five working days.",
  },
] as const;
type PresetId = (typeof PRESETS)[number]["id"];

const scriptFor = (id: PresetId) =>
  PRESETS.find((preset) => preset.id === id)?.script ?? "";

export function GenerateButtonDemo() {
  const [state, setState] = useState<DemoState>("idle");
  const [preset, setPreset] = useState<PresetId>("standard");
  const [length, setLength] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [letter, setLetter] = useState("");
  const [note, setNote] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const letterRef = useRef<HTMLTextAreaElement>(null);

  const script = scriptFor(preset);
  const draft = script.slice(0, length);
  const generating = state === "generating";

  // The mock stream. No network: a canned letter is revealed on a timer.
  useEffect(() => {
    if (state !== "generating") return;
    const timer = setInterval(() => setLength((current) => current + 4), 30);
    return () => clearInterval(timer);
  }, [state]);

  useEffect(() => {
    if (state === "generating" && length >= script.length) {
      setState("done");
      setNote("Draft ready. Review it before inserting.");
    }
  }, [state, length, script]);

  function run(next: PresetId = preset) {
    setPreset(next);
    setLength(0);
    setStopped(false);
    setState("generating");
    setNote("Drafting letter…");
  }

  function stop() {
    setStopped(true);
    setState("done");
    setNote("Stopped. The partial draft is kept.");
  }

  function pick(next: DemoState) {
    setStopped(false);
    setState(next);
    setLength(next === "done" ? script.length : 0);
    setNote(next === "generating" ? "Drafting letter…" : "");
  }

  function insert() {
    setLetter(draft);
    setState("idle");
    setLength(0);
    setNote("Draft inserted into the letter.");
    // Insert and Discard are about to unmount, so focus goes to where the text went.
    requestAnimationFrame(() => letterRef.current?.focus());
  }

  function discard() {
    setState("idle");
    setLength(0);
    setNote("Draft discarded.");
    requestAnimationFrame(() => buttonRef.current?.focus());
  }

  const label = {
    idle: "Draft letter",
    generating: "Stop",
    done: "Draft again",
    error: "Try again",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Press Draft letter, stop it part way, then insert or discard the draft. The arrow opens presets."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="generate-letter" className="text-sm font-medium">
            Decision letter for CL-20418
          </label>
          <Textarea
            ref={letterRef}
            id="generate-letter"
            rows={3}
            placeholder="Write the letter, or draft one below."
            value={letter}
            onChange={(event) => setLetter(event.target.value)}
          />
        </div>

        <ButtonGroup>
          {/* One button for start and stop, so focus survives the swap. */}
          <Button
            ref={buttonRef}
            variant="outline"
            data-action={generating ? "stop" : "generate"}
            onClick={() => (generating ? stop() : run())}
          >
            {generating ? (
              <RiStopFill data-icon="inline-start" aria-hidden />
            ) : (
              <RiSparkling2Line data-icon="inline-start" aria-hidden />
            )}
            {label}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Draft options"
                  disabled={generating}
                />
              }
            >
              <RiArrowDownSLine aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Draft as</DropdownMenuLabel>
                {PRESETS.map((option) => (
                  <DropdownMenuItem
                    key={option.id}
                    onClick={() => run(option.id)}
                  >
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>

        {/* Announced once per change. The streaming text itself is not live. */}
        <p role="status" className="sr-only">
          {note}
        </p>

        {generating || state === "done" ? (
          <section
            aria-label="AI draft"
            aria-busy={generating || undefined}
            className="flex flex-col gap-3 rounded-lg border border-dashed bg-muted p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">AI draft</Badge>
              <span className="text-xs text-muted-foreground">
                {generating
                  ? "Drafting…"
                  : stopped
                    ? "Stopped early. Not inserted."
                    : "Not inserted yet."}
              </span>
            </div>
            <p className="min-h-10 text-sm leading-relaxed whitespace-pre-wrap">
              {draft}
            </p>
            {state === "done" ? (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={insert}>
                  Insert
                </Button>
                <Button size="sm" variant="outline" onClick={discard}>
                  Discard
                </Button>
              </div>
            ) : null}
          </section>
        ) : null}

        {state === "error" ? (
          <Alert variant="destructive">
            <AlertTitle>The letter could not be drafted</AlertTitle>
            <AlertDescription>
              The drafting service did not respond. Nothing in the letter was
              changed.
            </AlertDescription>
          </Alert>
        ) : null}
      </div>
    </DemoFrame>
  );
}
