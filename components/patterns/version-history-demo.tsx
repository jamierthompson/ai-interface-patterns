"use client";

import {
  RiArrowGoBackLine,
  RiEyeLine,
  RiHistoryLine,
  RiLockLine,
} from "@remixicon/react";
import { type KeyboardEvent, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "current", label: "Current" },
  { id: "previewing", label: "Previewing" },
  { id: "restored", label: "Restored" },
  { id: "unrestorable", label: "Unrestorable" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

interface Version {
  number: number;
  change: string;
  when: string;
  text: string;
  /** Why it cannot be restored, if it cannot. */
  locked?: string;
}

const BASE: Version[] = [
  {
    number: 1,
    change: "First draft",
    when: "1:55 pm",
    text: "We have approved your claim CL-20418 and will pay $9,150 for storm water damage.",
    locked:
      "The reserve on CL-20418 was changed by J. Okafor at 1:58 pm, outside this conversation. This draft quotes the old figure, so it can be read and copied but not restored.",
  },
  {
    number: 2,
    change: "Corrected the payment amount",
    when: "2:02 pm",
    text: "We have approved your claim CL-20418 and will pay $8,400, the amount of the contractor estimate, for storm water damage.",
  },
  {
    number: 3,
    change: "Subtracted the deductible",
    when: "2:09 pm",
    text: "We have approved your claim CL-20418 for storm water damage. We will pay $7,900: the contractor estimate of $8,400 less your $500 deductible.",
  },
  {
    number: 4,
    change: "Added the payment date",
    when: "2:14 pm",
    text: "We have approved your claim CL-20418 for storm water damage. We will pay $7,900: the contractor estimate of $8,400 less your $500 deductible. Payment will reach your account within 5 working days.",
  },
];

const restoredFrom = (source: Version): Version => ({
  number: BASE.length + 1,
  change: `Restored from version ${source.number}`,
  when: "2:20 pm",
  text: source.text,
});

const NOT_UNDONE =
  "Not undone: the email sent to Ms Alvarez at 2:15 pm, and any changes to the claim record.";

const PRESETS: Record<DemoState, { versions: Version[]; viewing: number }> = {
  current: { versions: BASE, viewing: 4 },
  previewing: { versions: BASE, viewing: 2 },
  restored: { versions: [...BASE, restoredFrom(BASE[1])], viewing: 5 },
  unrestorable: { versions: BASE, viewing: 1 },
};

const focusLater = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.focus());

export function VersionHistoryDemo() {
  const [versions, setVersions] = useState(BASE);
  const [viewing, setViewing] = useState(4);
  const [copied, setCopied] = useState(false);

  const latest = versions[versions.length - 1];
  const shown = versions.find((v) => v.number === viewing) ?? latest;
  const restored = versions.length > BASE.length;
  const source = restored ? latest.change.replace("Restored from v", "v") : "";

  const state: DemoState =
    shown.number !== latest.number
      ? shown.locked
        ? "unrestorable"
        : "previewing"
      : restored
        ? "restored"
        : "current";

  function pick(next: DemoState) {
    setVersions(PRESETS[next].versions);
    setViewing(PRESETS[next].viewing);
    setCopied(false);
  }

  function view(number: number) {
    setViewing(number);
    setCopied(false);
  }

  function restore() {
    // Added on top as a new version. Nothing after the source is deleted,
    // which is why this needs no confirmation and can be undone.
    const next = restoredFrom(shown);
    setVersions([...BASE, next]);
    setViewing(next.number);
    // Restore is about to unmount; the result line takes focus.
    focusLater("history-result");
  }

  function undo() {
    setVersions(BASE);
    setViewing(BASE.length);
    focusLater("history-preview-title");
  }

  function backToCurrent() {
    view(latest.number);
    focusLater("history-preview-title");
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && shown.number !== latest.number) {
      backToCurrent();
    }
  }

  function copy() {
    navigator.clipboard
      .writeText(shown.text)
      .then(() => setCopied(true))
      .catch(() => {});
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open an earlier version, restore it, then undo. Escape leaves a preview."
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the handler only catches Escape bubbling up from the buttons inside; the wrapper is not a control. */}
      <div
        className="mx-auto grid w-full max-w-3xl items-start gap-6 md:grid-cols-[2fr_3fr]"
        onKeyDown={onKeyDown}
      >
        <span role="status" className="sr-only">
          {state === "previewing" || state === "unrestorable"
            ? `Showing version ${shown.number}. Nothing has changed.`
            : state === "current"
              ? `Showing the current version, ${shown.number}.`
              : ""}
        </span>

        <section
          aria-labelledby="history-list-title"
          className="flex flex-col gap-2"
        >
          <h3
            id="history-list-title"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <RiHistoryLine aria-hidden className="size-4" />
            Versions of the decision letter
          </h3>
          {/* Newest first in the DOM as well as on screen, so the tab order
              matches what is seen. */}
          <ol reversed className="flex flex-col gap-1">
            {versions.toReversed().map((version) => {
              const active = version.number === shown.number;
              return (
                <li key={version.number}>
                  <Button
                    variant="ghost"
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "h-auto w-full justify-start gap-3 px-2 py-2 text-left whitespace-normal",
                      active && "bg-muted",
                    )}
                    onClick={() => view(version.number)}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        Version {version.number}
                        {version.number === latest.number ? (
                          <Badge variant="secondary">Current</Badge>
                        ) : null}
                        {version.locked ? (
                          <Badge variant="outline">
                            <RiLockLine />
                            Read only
                          </Badge>
                        ) : null}
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {version.change} · {version.when}
                      </span>
                    </span>
                    {active ? (
                      <span className="flex items-center gap-1 text-xs font-normal">
                        <RiEyeLine />
                        Viewing
                      </span>
                    ) : null}
                  </Button>
                </li>
              );
            })}
          </ol>
        </section>

        <Card role="region" aria-labelledby="history-preview-title">
          <CardHeader>
            <CardTitle>
              <h3
                id="history-preview-title"
                tabIndex={-1}
                className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Version {shown.number}
                {shown.number === latest.number ? " (current)" : " (preview)"}
              </h3>
            </CardTitle>
            <CardDescription>
              {shown.change} · {shown.when}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="rounded-md border p-3 leading-relaxed">
              {shown.text}
            </p>

            {state === "previewing" ? (
              <p>
                Nothing has changed yet. Restoring adds this text as a new
                version on top; the later versions stay in the list. It will not
                recall the email sent to Ms Alvarez at 2:15 pm.
              </p>
            ) : null}

            {state === "unrestorable" ? (
              <p className="flex gap-2">
                <RiLockLine aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{shown.locked}</span>
              </p>
            ) : null}

            {state === "restored" ? (
              <p
                id="history-result"
                role="status"
                tabIndex={-1}
                className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Restored {source} as version {latest.number}. {NOT_UNDONE}
              </p>
            ) : null}
          </CardContent>

          {state === "current" ? null : (
            <CardFooter className="flex-wrap gap-2">
              {state === "previewing" ? (
                <Button size="sm" onClick={restore}>
                  Restore version {shown.number}
                </Button>
              ) : null}
              {state === "unrestorable" ? (
                <>
                  <Button size="sm" variant="outline" onClick={copy}>
                    Copy text
                  </Button>
                  <span role="status" className="text-sm">
                    {copied ? "Copied" : ""}
                  </span>
                </>
              ) : null}
              {state === "restored" ? (
                <Button size="sm" variant="outline" onClick={undo}>
                  <RiArrowGoBackLine data-icon="inline-start" />
                  Undo restore
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={backToCurrent}>
                  Back to current
                </Button>
              )}
            </CardFooter>
          )}
        </Card>
      </div>
    </DemoFrame>
  );
}
