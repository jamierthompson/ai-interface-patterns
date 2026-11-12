"use client";

import {
  type RemixiconComponentType,
  RiAddLine,
  RiArrowUpLine,
  RiBuildingLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiFileList3Line,
  RiFileTextLine,
  RiFolderZipLine,
  RiShieldCheckLine,
} from "@remixicon/react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { DemoFrame } from "@/components/demo-frame";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

const STATES = [
  { id: "attached", label: "Attached" },
  { id: "loading", label: "Loading" },
  { id: "too-large", label: "Too large" },
  { id: "unavailable", label: "Unavailable" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Status = "ready" | "loading" | "too-large" | "unavailable";

interface Source {
  id: string;
  name: string;
  icon: RemixiconComponentType;
  /** Shown under the name once it has been read. */
  detail: string;
  /** What reading it ends in. Most things are fine. */
  resolves?: Exclude<Status, "loading">;
}

const SOURCES: Source[] = [
  {
    id: "claim",
    name: "Claim CL-20418",
    icon: RiFileList3Line,
    detail: "This page",
  },
  {
    id: "policy",
    name: "Policy HO-4471-2291",
    icon: RiShieldCheckLine,
    detail: "12 pages",
  },
  {
    id: "estimate",
    name: "contractor-estimate.pdf",
    icon: RiFileTextLine,
    detail: "2 pages · 180 KB",
  },
  {
    id: "account",
    name: "Riverside account",
    icon: RiBuildingLine,
    detail: "14 open claims",
  },
  {
    id: "photos",
    name: "site-photos.zip",
    icon: RiFolderZipLine,
    detail: "Too large: 48 MB, limit 20 MB. Not sent.",
    resolves: "too-large",
  },
  {
    id: "master",
    name: "Riverside master policy",
    icon: RiShieldCheckLine,
    detail: "No access. Not sent.",
    resolves: "unavailable",
  },
];

interface Chip {
  id: string;
  status: Status;
}

const ready = (...ids: string[]): Chip[] =>
  ids.map((id) => ({ id, status: "ready" }));

const PRESETS: Record<DemoState, Chip[]> = {
  attached: ready("claim", "policy", "estimate"),
  loading: [...ready("claim", "policy"), { id: "account", status: "loading" }],
  "too-large": [
    ...ready("claim", "policy"),
    { id: "photos", status: "too-large" },
  ],
  unavailable: [
    ...ready("claim", "policy"),
    { id: "master", status: "unavailable" },
  ],
};

const sourceOf = (id: string) =>
  SOURCES.find((source) => source.id === id) ?? SOURCES[0];

// The switcher shows whichever condition needs attention first.
function stateOf(chips: Chip[]): DemoState {
  for (const status of ["loading", "too-large", "unavailable"] as const) {
    if (chips.some((chip) => chip.status === status)) return status;
  }
  return "attached";
}

export function ContextChipsDemo() {
  const [chips, setChips] = useState<Chip[]>(PRESETS.attached);
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState("");
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const removeRefs = useRef(new Map<string, HTMLButtonElement>());
  // Whether the picker was opened by typing @, so focus can go back to the field.
  const openedFromField = useRef(false);

  const state = stateOf(chips);
  const loading = state === "loading";
  const sendable = chips.filter((chip) => chip.status === "ready");
  const problems = chips.filter(
    (chip) => chip.status === "too-large" || chip.status === "unavailable",
  );
  const available = SOURCES.filter(
    (source) => !chips.some((chip) => chip.id === source.id),
  );
  const canSend = draft.trim() !== "" && !loading;

  // Reading a new item is mocked with a timer.
  useEffect(() => {
    if (!chips.some((chip) => chip.status === "loading")) return;
    const timer = setTimeout(() => {
      const done = chips.filter((chip) => chip.status === "loading");
      setChips((current) =>
        current.map((chip) =>
          chip.status === "loading"
            ? { ...chip, status: sourceOf(chip.id).resolves ?? "ready" }
            : chip,
        ),
      );
      // Problems are announced by the alert below, not twice.
      setNote(
        done
          .filter((chip) => !sourceOf(chip.id).resolves)
          .map((chip) => `${sourceOf(chip.id).name} is ready.`)
          .join(" "),
      );
    }, 1500);
    return () => clearTimeout(timer);
  }, [chips]);

  function pick(next: DemoState) {
    setChips(PRESETS[next]);
    setNote("");
    setSent("");
  }

  function add(source: Source) {
    setChips((current) => [...current, { id: source.id, status: "loading" }]);
    setNote(`${source.name} added. Reading it…`);
  }

  function remove(id: string) {
    const index = chips.findIndex((chip) => chip.id === id);
    const neighbor = chips[index + 1] ?? chips[index - 1];
    setChips(chips.filter((chip) => chip.id !== id));
    setNote(`${sourceOf(id).name} removed.`);
    // The button that was pressed is gone. Focus moves to the next chip's
    // Remove button, or to Add context when the list is empty.
    requestAnimationFrame(() => {
      const target = neighbor
        ? removeRefs.current.get(neighbor.id)
        : addRef.current;
      target?.focus();
    });
  }

  function onFieldKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "@") {
      event.preventDefault();
      openedFromField.current = true;
      setMenuOpen(true);
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
    // With an empty field, Backspace removes the last chip, as in a tag input.
    if (event.key === "Backspace" && draft === "" && chips.length > 0) {
      const last = chips[chips.length - 1];
      setChips(chips.slice(0, -1));
      setNote(`${sourceOf(last.id).name} removed.`);
    }
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSend) return;
    const names = sendable.map((chip) => sourceOf(chip.id).name);
    const summary =
      names.length > 0
        ? `Sent with ${names.join(", ")}.`
        : "Sent with no context.";
    setSent(summary);
    setNote(summary);
    setDraft("");
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Remove a chip, add one from Add context or by typing @ in the field, then send. Try adding site-photos.zip."
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <form aria-label="Message with context" onSubmit={submit}>
          <InputGroup className="h-auto">
            <InputGroupAddon
              align="block-start"
              className="flex-col items-start gap-2"
            >
              <span id="context-chips-label" className="text-xs">
                Context sent with this message
              </span>
              {chips.length > 0 ? (
                <ul
                  aria-labelledby="context-chips-label"
                  aria-busy={loading || undefined}
                  className="flex w-full flex-wrap gap-2"
                >
                  {chips.map((chip) => {
                    const source = sourceOf(chip.id);
                    const Icon = source.icon;
                    const problem =
                      chip.status === "too-large" ||
                      chip.status === "unavailable";
                    return (
                      <li key={chip.id} className="max-w-full min-w-0">
                        <Attachment
                          size="xs"
                          data-status={chip.status}
                          className={problem ? "border-dashed" : undefined}
                        >
                          <AttachmentMedia>
                            {chip.status === "loading" ? (
                              // Decorative: the text beside it says "Reading".
                              <Spinner
                                role="presentation"
                                aria-label={undefined}
                                aria-hidden
                                className="motion-reduce:animate-none"
                              />
                            ) : problem ? (
                              <RiErrorWarningLine aria-hidden />
                            ) : (
                              <Icon aria-hidden />
                            )}
                          </AttachmentMedia>
                          <AttachmentContent>
                            <AttachmentTitle>{source.name}</AttachmentTitle>
                            <AttachmentDescription>
                              {chip.status === "loading"
                                ? "Reading…"
                                : source.detail}
                            </AttachmentDescription>
                          </AttachmentContent>
                          <AttachmentActions>
                            <AttachmentAction
                              ref={(node) => {
                                if (node) removeRefs.current.set(chip.id, node);
                                else removeRefs.current.delete(chip.id);
                              }}
                              aria-label={`Remove ${source.name}`}
                              onClick={() => remove(chip.id)}
                            >
                              <RiCloseLine aria-hidden />
                            </AttachmentAction>
                          </AttachmentActions>
                        </Attachment>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <span className="text-xs font-normal">
                  Nothing attached. Only the message text will be sent.
                </span>
              )}
            </InputGroupAddon>

            <InputGroupTextarea
              ref={fieldRef}
              aria-label="Message"
              aria-describedby="context-chips-hint"
              placeholder="Ask about this claim. Type @ to add context…"
              rows={1}
              className="max-h-40 min-h-10"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onFieldKeyDown}
            />

            <InputGroupAddon align="block-end">
              <DropdownMenu
                open={menuOpen}
                onOpenChange={(open) => {
                  if (open) openedFromField.current = false;
                  setMenuOpen(open);
                }}
              >
                <DropdownMenuTrigger
                  render={
                    <Button
                      ref={addRef}
                      type="button"
                      variant="ghost"
                      size="xs"
                    />
                  }
                >
                  <RiAddLine data-icon="inline-start" aria-hidden />
                  Add context
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-64"
                  // Opened with @, the picker hands focus back to the field.
                  // Opened from its button, it returns there as usual.
                  finalFocus={() =>
                    openedFromField.current ? fieldRef.current : true
                  }
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Add to context</DropdownMenuLabel>
                    {available.length === 0 ? (
                      <DropdownMenuItem disabled>
                        Nothing else to add
                      </DropdownMenuItem>
                    ) : null}
                    {available.map((source) => {
                      const Icon = source.icon;
                      return (
                        <DropdownMenuItem
                          key={source.id}
                          onClick={() => add(source)}
                        >
                          <Icon aria-hidden />
                          {source.name}
                        </DropdownMenuItem>
                      );
                    })}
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
                <RiArrowUpLine aria-hidden />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>

        <p id="context-chips-hint" className="text-xs text-muted-foreground">
          {loading
            ? "Wait for reading to finish before sending."
            : `${sendable.length} of ${chips.length} ${chips.length === 1 ? "item" : "items"} will be sent. If it is not a chip, the model does not get it.`}
        </p>

        {problems.map((chip) => (
          <p key={chip.id} role="alert" className="text-sm">
            {sourceOf(chip.id).name}: {sourceOf(chip.id).detail} Remove it or
            send without it.
          </p>
        ))}

        {sent ? <p className="text-sm">{sent}</p> : null}

        <p role="status" className="sr-only">
          {note}
        </p>
      </div>
    </DemoFrame>
  );
}
