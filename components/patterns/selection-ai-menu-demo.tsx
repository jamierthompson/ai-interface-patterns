"use client";

import { RiArrowGoBackLine, RiArrowUpLine } from "@remixicon/react";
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
import { Kbd } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

const STATES = [
  { id: "hidden", label: "No selection" },
  { id: "menu", label: "Menu open" },
  { id: "generating", label: "Generating" },
  { id: "preview", label: "Preview" },
  { id: "applied", label: "Applied" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const VERBS = [
  { id: "fix", label: "Fix spelling and grammar" },
  { id: "shorten", label: "Shorten" },
  { id: "formal", label: "Make formal" },
] as const;
type VerbId = (typeof VERBS)[number]["id"] | "custom";

const SENTENCE =
  "Water got in through the garage door during the storm and the flooring and drywall is ruined, she says its about 40 square meters.";
const ORIGINAL = `Spoke to the policyholder on 3 March. ${SENTENCE} Contractor estimate recieved for $8,400. I think we should just pay it since the policy covers storm water and theres no sign of prior damage.`;

interface Range {
  start: number;
  end: number;
}
const DEFAULT_RANGE: Range = {
  start: ORIGINAL.indexOf(SENTENCE),
  end: ORIGINAL.indexOf(SENTENCE) + SENTENCE.length,
};

const FIXES: [RegExp, string][] = [
  [/\brecieved\b/g, "received"],
  [/\bits about\b/g, "it's about"],
  [/\btheres\b/g, "there's"],
  [/\bdrywall is ruined\b/g, "drywall are ruined"],
];
const FORMAL: [RegExp, string][] = [
  [/\bgot in\b/g, "entered"],
  [/\bare ruined\b/g, "were damaged"],
  [/, she says it's about\b/g, ". The policyholder reports approximately"],
  [
    /\bI think we should just pay it since\b/g,
    "Payment is recommended because",
  ],
  [/\bthere's\b/g, "there is"],
  [/\bSpoke to\b/g, "Spoke with"],
];

const applyAll = (input: string, rules: [RegExp, string][]) =>
  rules.reduce((out, [from, to]) => out.replace(from, to), input);

// A stand-in for the model: fixed rewrites, so the demo is repeatable.
function rewrite(verb: VerbId, input: string) {
  const fixed = applyAll(input, FIXES);
  if (verb === "fix") return fixed;
  if (verb === "shorten") {
    const sentences = fixed.split(/(?<=[.!?])\s+/);
    if (sentences.length > 1)
      return sentences.slice(0, Math.ceil(sentences.length / 2)).join(" ");
    const comma = fixed.indexOf(",");
    return comma > 0 ? `${fixed.slice(0, comma)}.` : fixed;
  }
  return applyAll(fixed, FORMAL);
}

const splice = (text: string, range: Range, insert: string) =>
  text.slice(0, range.start) + insert + text.slice(range.end);

const APPLIED = splice(ORIGINAL, DEFAULT_RANGE, rewrite("shorten", SENTENCE));

const focusNext = (ref: RefObject<HTMLElement | null>) =>
  requestAnimationFrame(() => ref.current?.focus());

export function SelectionAiMenuDemo() {
  const [state, setState] = useState<DemoState>("menu");
  const [text, setText] = useState(ORIGINAL);
  const [range, setRange] = useState<Range | null>(DEFAULT_RANGE);
  const [verb, setVerb] = useState<VerbId>("shorten");
  const [prompt, setPrompt] = useState("");
  const [undo, setUndo] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const firstVerbRef = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);

  const selected = range ? text.slice(range.start, range.end) : "";
  const suggestion = rewrite(verb, selected);
  const unchanged = suggestion === selected;
  const verbLabel =
    verb === "custom"
      ? prompt.trim() || "Custom edit"
      : (VERBS.find((option) => option.id === verb)?.label ?? "");
  const locked = state === "generating" || state === "preview";

  // The mock rewrite finishes on its own.
  useEffect(() => {
    if (state !== "generating") return;
    const timer = setTimeout(() => {
      setState("preview");
      setNote("Suggestion ready. The note has not been changed.");
    }, 1400);
    return () => clearTimeout(timer);
  }, [state]);

  function pick(next: DemoState) {
    setState(next);
    setVerb("shorten");
    setPrompt("");
    setNote("");
    setText(next === "applied" ? APPLIED : ORIGINAL);
    setUndo(next === "applied" ? ORIGINAL : null);
    setRange(next === "hidden" || next === "applied" ? null : DEFAULT_RANGE);
  }

  function onSelect() {
    const field = noteRef.current;
    if (!field || locked) return;
    const { selectionStart: start, selectionEnd: end } = field;
    if (start === end) {
      if (state === "menu") {
        setState("hidden");
        setRange(null);
      }
      return;
    }
    setRange({ start, end });
    if (state !== "menu") {
      setState("menu");
      setNote("AI actions available for the selection.");
    }
  }

  function generate(next: VerbId) {
    setVerb(next);
    setState("generating");
    setNote("Rewriting the selection…");
    // The verb buttons are about to unmount. Focus moves to the preview region
    // that replaces them, and stays there while the result arrives.
    focusNext(previewRef);
  }

  function close() {
    const end = range?.end ?? 0;
    setState("hidden");
    setRange(null);
    setPrompt("");
    setNote("Discarded. The note has not been changed.");
    requestAnimationFrame(() => {
      noteRef.current?.focus();
      // A collapsed caret, so returning focus does not reopen the menu.
      noteRef.current?.setSelectionRange(end, end);
    });
  }

  function apply(mode: "replace" | "below") {
    if (!range) return;
    setUndo(text);
    setText(
      mode === "replace"
        ? splice(text, range, suggestion)
        : splice(text, { start: range.end, end: range.end }, ` ${suggestion}`),
    );
    setRange(null);
    setState("applied");
    setNote(
      mode === "replace"
        ? "Selection replaced. Undo is available."
        : "Suggestion inserted after the selection. Undo is available.",
    );
    focusNext(undoRef);
  }

  function restore() {
    if (undo !== null) setText(undo);
    setUndo(null);
    setState("hidden");
    setNote("Change undone. The original text is back.");
    focusNext(noteRef);
  }

  function onFieldKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      state === "menu" &&
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === "j"
    ) {
      event.preventDefault();
      firstVerbRef.current?.focus();
    }
  }

  function onPanelKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") close();
  }

  function onPromptSubmit(event: FormEvent) {
    event.preventDefault();
    if (prompt.trim()) generate("custom");
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Select some of the note, pick an action, then replace, insert or discard. Ctrl or Cmd + J jumps from the selection to the actions."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <div className="flex flex-col gap-2">
          <label htmlFor="selection-note" className="text-sm font-medium">
            Adjuster note for CL-20418
          </label>
          <Textarea
            ref={noteRef}
            id="selection-note"
            rows={5}
            aria-describedby="selection-note-hint"
            readOnly={locked}
            value={text}
            onSelect={onSelect}
            onKeyDown={onFieldKeyDown}
            onChange={(event) => {
              setText(event.target.value);
              if (state === "applied") {
                setUndo(null);
                setState("hidden");
              }
            }}
          />
          <p id="selection-note-hint" className="text-xs text-muted-foreground">
            Select text to edit it with AI. <Kbd>Ctrl</Kbd> <Kbd>J</Kbd> moves
            to the actions.
          </p>
        </div>

        <p role="status" className="sr-only">
          {note}
        </p>

        {state === "menu" ? (
          <form
            aria-label="AI actions for the selected text"
            onSubmit={onPromptSubmit}
            onKeyDown={onPanelKeyDown}
            className="flex flex-col gap-3 rounded-lg border p-3 shadow-sm"
          >
            <p className="line-clamp-2 border-l-2 pl-2 text-xs text-muted-foreground">
              <span className="sr-only">Selected: </span>
              {selected}
            </p>
            <div className="flex flex-wrap gap-2">
              {VERBS.map((option, index) => (
                <Button
                  key={option.id}
                  ref={index === 0 ? firstVerbRef : undefined}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => generate(option.id)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <InputGroup>
              <InputGroupInput
                aria-label="Tell AI how to edit the selection"
                placeholder="Or say how to edit it…"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="submit"
                  size="icon-xs"
                  variant="default"
                  aria-label="Edit the selection"
                  aria-disabled={prompt.trim() === "" || undefined}
                >
                  <RiArrowUpLine aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        ) : null}

        {locked ? (
          <section
            ref={previewRef}
            tabIndex={-1}
            aria-labelledby="selection-preview-title"
            aria-busy={state === "generating" || undefined}
            onKeyDown={onPanelKeyDown}
            className="flex flex-col gap-3 rounded-lg border p-3 shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h3 id="selection-preview-title" className="text-sm font-medium">
                {verbLabel}
              </h3>
              <Badge variant="outline">AI suggestion</Badge>
            </div>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Original
                </dt>
                <dd>{selected}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Suggestion
                </dt>
                <dd className="min-h-10 rounded-md bg-muted p-2">
                  {state === "generating" ? (
                    <span className="flex items-center gap-2 text-muted-foreground">
                      {/* Decorative: the status region announces the wait. */}
                      <Spinner
                        role="presentation"
                        aria-label={undefined}
                        aria-hidden
                        className="motion-reduce:animate-none"
                      />
                      Rewriting…
                    </span>
                  ) : unchanged ? (
                    "No changes suggested for this selection."
                  ) : (
                    suggestion
                  )}
                </dd>
              </div>
            </dl>
            {state === "preview" ? (
              <div className="flex flex-wrap gap-2">
                {unchanged ? null : (
                  <>
                    <Button size="sm" onClick={() => apply("replace")}>
                      Replace
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => apply("below")}
                    >
                      Insert after
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generate(verb)}
                >
                  Try again
                </Button>
                <Button size="sm" variant="ghost" onClick={close}>
                  Discard
                </Button>
              </div>
            ) : null}
          </section>
        ) : null}

        {state === "applied" ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>The note was changed by an AI edit.</span>
            <Button ref={undoRef} size="sm" variant="outline" onClick={restore}>
              <RiArrowGoBackLine data-icon="inline-start" aria-hidden />
              Undo
            </Button>
          </div>
        ) : null}
      </div>
    </DemoFrame>
  );
}
