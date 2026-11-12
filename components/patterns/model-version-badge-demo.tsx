"use client";

import { RiArrowRightLine, RiTimeLine } from "@remixicon/react";
import { useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATES = [
  { id: "default", label: "Default" },
  { id: "details", label: "Details open" },
  { id: "changed", label: "Changed mid-thread" },
  { id: "deprecated", label: "Deprecated" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const MODELS = {
  "4.2": {
    name: "Claims model 4.2",
    released: "14 October 2026",
    note: "Reads handwritten estimates. Policy wording up to September 2026.",
    retires: null,
  },
  "4.1": {
    name: "Claims model 4.1",
    released: "3 June 2026",
    note: "Typed documents only. Policy wording up to May 2026.",
    retires: null,
  },
  "3.5": {
    name: "Claims model 3.5",
    released: "20 January 2026",
    note: "Typed documents only. Policy wording up to December 2025.",
    retires: "30 November 2026",
  },
} as const;
type ModelId = keyof typeof MODELS;

const MODEL_ITEMS: { label: string; value: ModelId }[] = [
  { label: "Claims model 4.2 (default)", value: "4.2" },
  { label: "Claims model 4.1", value: "4.1" },
  { label: "Claims model 3.5 (retiring)", value: "3.5" },
];

type Entry =
  | { kind: "turn"; id: string; question: string; answer: string; by: ModelId }
  | { kind: "change"; id: string; from: ModelId; to: ModelId };

const FIRST = {
  question: "What is the excess on CL-20418?",
  answer: "$500, from the schedule of policy HO-4471-2291.",
};
const SECOND = {
  question: "Who is the adjuster?",
  answer: "Dana Okafor, assigned on 4 March 2026.",
};
const FOLLOW_UPS = [
  {
    question: "Is storm water covered?",
    answer: "Yes, under section 4.2 of the policy.",
  },
  {
    question: "How many open claims does Riverside have?",
    answer: "Riverside has 12 open claims. 2 mention water damage.",
  },
  {
    question: "When was the last note added?",
    answer: "On 6 March 2026, by Dana Okafor.",
  },
];

const thread = (first: ModelId, second: ModelId): Entry[] => [
  { kind: "turn", id: "t1", ...FIRST, by: first },
  ...(first === second
    ? []
    : [{ kind: "change" as const, id: "c1", from: first, to: second }]),
  { kind: "turn", id: "t2", ...SECOND, by: second },
];

const PRESETS: Record<DemoState, { model: ModelId; entries: Entry[] }> = {
  default: { model: "4.2", entries: thread("4.2", "4.2") },
  details: { model: "4.2", entries: thread("4.2", "4.2") },
  changed: { model: "4.2", entries: thread("4.1", "4.2") },
  deprecated: { model: "3.5", entries: thread("3.5", "3.5") },
};

export function ModelVersionBadgeDemo() {
  const [state, setState] = useState<DemoState>("default");
  const [model, setModel] = useState<ModelId>("4.2");
  const [entries, setEntries] = useState<Entry[]>(PRESETS.default.entries);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const selectRef = useRef<HTMLButtonElement>(null);
  const nextId = useRef(0);

  function pick(next: DemoState) {
    setState(next);
    setModel(PRESETS[next].model);
    setEntries(PRESETS[next].entries);
    setOpenFor(next === "details" ? "t1" : null);
    setMessage("");
  }

  function changeModel(to: ModelId) {
    if (to === model) return;
    nextId.current += 1;
    setEntries((current) => [
      ...current,
      { kind: "change", id: `c-${nextId.current}`, from: model, to },
    ]);
    setModel(to);
    setOpenFor(null);
    setState(MODELS[to].retires ? "deprecated" : "changed");
    setMessage(
      `Model changed to ${MODELS[to].name}. Earlier answers keep their labels.`,
    );
  }

  function askFollowUp() {
    nextId.current += 1;
    const turn = FOLLOW_UPS[nextId.current % FOLLOW_UPS.length];
    setEntries((current) => [
      ...current,
      { kind: "turn", id: `t-${nextId.current}`, ...turn, by: model },
    ]);
    setMessage(`${MODELS[model].name} answered.`);
  }

  function toggleDetails(id: string, open: boolean) {
    setOpenFor(open ? id : null);
    setState((current) => {
      if (open) return current === "default" ? "details" : current;
      return current === "details" ? "default" : current;
    });
  }

  // Used when the control that was clicked is about to disappear.
  function focusSelect() {
    requestAnimationFrame(() => selectRef.current?.focus());
  }

  const retires = MODELS[model].retires;

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Change the model, then ask a follow-up. Earlier answers keep the label of the model that wrote them."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span id="model-select-label" className="text-sm font-medium">
            Model for new answers
          </span>
          <Select
            items={MODEL_ITEMS}
            value={model}
            onValueChange={(value) => changeModel(value as ModelId)}
          >
            <SelectTrigger
              ref={selectRef}
              size="sm"
              aria-labelledby="model-select-label"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {MODEL_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {retires ? <Badge variant="outline">Retiring</Badge> : null}
        </div>

        {/* A note, not an alert: the model still works until the date. */}
        {retires ? (
          <Alert role="note">
            <RiTimeLine aria-hidden />
            <AlertTitle>
              {MODELS[model].name} retires on {retires}
            </AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <p>After that date this thread continues on Claims model 4.2.</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  changeModel("4.2");
                  focusSelect();
                }}
              >
                Switch to 4.2 now
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <span role="status" className="sr-only">
          {message}
        </span>

        <ol className="flex flex-col gap-3">
          {entries.map((entry) =>
            entry.kind === "change" ? (
              // The lasting record of the change. The status region above
              // announces it once; this line is not live.
              <li
                key={entry.id}
                className="flex items-start gap-1.5 border-y py-2 text-xs"
              >
                <RiArrowRightLine
                  aria-hidden
                  className="mt-0.5 size-3.5 shrink-0"
                />
                Model changed from {MODELS[entry.from].name} to{" "}
                {MODELS[entry.to].name}. Answers below were written by{" "}
                {entry.to}.
              </li>
            ) : (
              <li
                key={entry.id}
                className="flex flex-col items-start gap-1.5 text-sm"
              >
                <p>
                  <span className="font-medium">You: </span>
                  {entry.question}
                </p>
                <p>{entry.answer}</p>
                <Popover
                  open={openFor === entry.id}
                  onOpenChange={(open) => toggleDetails(entry.id, open)}
                >
                  <PopoverTrigger
                    render={
                      <Button
                        variant="outline"
                        size="xs"
                        aria-label={`Written by ${MODELS[entry.by].name}, show details`}
                      />
                    }
                  >
                    {MODELS[entry.by].name}
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-72">
                    <PopoverHeader>
                      <PopoverTitle>{MODELS[entry.by].name}</PopoverTitle>
                    </PopoverHeader>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                      <dt className="text-muted-foreground">Released</dt>
                      <dd>{MODELS[entry.by].released}</dd>
                      <dt className="text-muted-foreground">Scope</dt>
                      <dd>{MODELS[entry.by].note}</dd>
                      {MODELS[entry.by].retires ? (
                        <>
                          <dt className="text-muted-foreground">Retires</dt>
                          <dd>{MODELS[entry.by].retires}</dd>
                        </>
                      ) : null}
                    </dl>
                    <Button
                      variant="outline"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        toggleDetails(entry.id, false);
                        focusSelect();
                      }}
                    >
                      Change model
                    </Button>
                  </PopoverContent>
                </Popover>
              </li>
            ),
          )}
        </ol>

        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={askFollowUp}
        >
          Ask a follow-up
        </Button>
      </div>
    </DemoFrame>
  );
}
