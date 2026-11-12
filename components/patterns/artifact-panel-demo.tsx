"use client";

import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCloseLine,
  RiFileTextLine,
} from "@remixicon/react";
import { type KeyboardEvent, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "streaming", label: "Streaming" },
  { id: "complete", label: "Complete" },
  { id: "earlier", label: "Earlier version" },
  { id: "closed", label: "Closed" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const TITLE = "Decision letter · CL-20418";

const letter = (payment: string) => `# Decision on claim CL-20418

Dear Ms Alvarez,

We have approved your claim for storm water damage at 14 Riverside Close. The adjuster's visit on 9 March confirmed damage to the basement flooring and drywall.

${payment}

Payment will reach your account within 5 working days.

Dana Whitfield, Claims adjuster`;

const VERSIONS = [
  letter("We will pay $8,400, the amount of the contractor estimate."),
  letter(
    "We will pay $7,900. This is the contractor estimate of $8,400 less your $500 policy deductible.",
  ),
];
const LATEST = VERSIONS.length;

// Focus follows the panel: to its title when it opens, back to the card in
// the conversation when it closes.
const focusLater = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.focus());

function LetterPreview({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed">
      {source.split("\n\n").map((block) =>
        block.startsWith("# ") ? (
          <h4 key={block} className="text-base font-medium">
            {block.slice(2)}
          </h4>
        ) : (
          <p key={block}>{block}</p>
        ),
      )}
    </div>
  );
}

export function ArtifactPanelDemo() {
  const [picked, setPicked] = useState<DemoState>("complete");
  const [tab, setTab] = useState("preview");
  const chat = useScriptedChat(() => ({ text: VERSIONS[LATEST - 1] }), {
    delayMs: 30,
    latencyMs: 300,
  });

  // Streaming plays a real turn: the panel is streaming until useChat is done.
  const look = messageLook(chat);
  const state: DemoState =
    picked === "streaming" && look !== "submitted" && look !== "streaming"
      ? "complete"
      : picked;

  function pick(next: DemoState) {
    setPicked(next);
    if (next === "streaming") chat.restart("Draft the decision letter.");
    else chat.reset();
  }

  const open = state !== "closed";
  const streaming = state === "streaming";
  const version = state === "earlier" ? 1 : LATEST;
  const source = streaming ? chat.text : VERSIONS[version - 1];

  function openPanel() {
    if (!open) pick("complete");
    focusLater("artifact-title");
  }

  function closePanel() {
    pick("closed");
    focusLater("artifact-card");
  }

  function show(next: number) {
    pick(next === LATEST ? "complete" : "earlier");
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") closePanel();
  }

  const announcement = {
    streaming: "Writing the decision letter",
    complete: `Decision letter ready. Version ${LATEST} of ${LATEST}.`,
    earlier: `Showing version 1 of ${LATEST}`,
    closed: "",
  }[state];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Close the panel and reopen it from the card in the conversation. Step back a version."
    >
      <div
        className={cn(
          "mx-auto grid w-full max-w-4xl items-start gap-6",
          open && "md:grid-cols-[2fr_3fr]",
        )}
      >
        <span role="status" className="sr-only">
          {announcement}
        </span>

        <section
          aria-labelledby="artifact-chat-title"
          className="flex flex-col gap-3"
        >
          <h3 id="artifact-chat-title" className="sr-only">
            Conversation
          </h3>
          <Bubble align="end">
            <BubbleContent>
              Draft the decision letter for CL-20418. Remember the deductible.
            </BubbleContent>
          </Bubble>
          <Bubble variant="ghost">
            <BubbleContent>
              {streaming
                ? "Writing the letter now."
                : "The letter is ready. The payment is the estimate less the $500 deductible."}
            </BubbleContent>
          </Bubble>
          <Button
            id="artifact-card"
            variant="outline"
            className="h-auto justify-start gap-3 px-3 py-2 text-left whitespace-normal"
            aria-expanded={open}
            aria-controls={open ? "artifact-panel" : undefined}
            onClick={openPanel}
          >
            <RiFileTextLine />
            <span className="flex min-w-0 flex-col">
              <span>{TITLE}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {streaming
                  ? "Writing…"
                  : `Version ${LATEST} · ${open ? "Open in panel" : "Open"}`}
              </span>
            </span>
          </Button>
        </section>

        {open ? (
          <Card
            id="artifact-panel"
            role="region"
            aria-labelledby="artifact-title"
            onKeyDown={onKeyDown}
          >
            <CardHeader>
              <CardTitle>
                <h3
                  id="artifact-title"
                  tabIndex={-1}
                  className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {TITLE}
                </h3>
              </CardTitle>
              <CardDescription>
                {streaming
                  ? `Writing version ${LATEST}…`
                  : `Version ${version} of ${LATEST} · ${
                      version === LATEST
                        ? "Updated 1 minute ago"
                        : "Written 6 minutes ago"
                    }`}
              </CardDescription>
              <CardAction className="flex items-center gap-1">
                {/* Disabled at either end but still focusable, so stepping to
                    the first or last version does not drop focus. */}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Previous version"
                  focusableWhenDisabled
                  disabled={streaming || version === 1}
                  onClick={() => show(version - 1)}
                >
                  <RiArrowLeftSLine />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Next version"
                  focusableWhenDisabled
                  disabled={streaming || version === LATEST}
                  onClick={() => show(version + 1)}
                >
                  <RiArrowRightSLine />
                </Button>
                <CodeBlockCopyButton
                  size="icon-sm"
                  value={source}
                  focusableWhenDisabled
                  disabled={streaming}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close panel"
                  onClick={closePanel}
                >
                  <RiCloseLine />
                </Button>
              </CardAction>
            </CardHeader>

            <CardContent>
              {state === "earlier" ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed p-3 text-sm">
                  <p>This is version 1. It was replaced by version {LATEST}.</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      show(LATEST);
                      focusLater("artifact-title");
                    }}
                  >
                    Back to latest
                  </Button>
                </div>
              ) : null}

              <Tabs value={tab} onValueChange={(next) => setTab(String(next))}>
                <TabsList>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                  <TabsTrigger value="source">Source</TabsTrigger>
                </TabsList>
                {/* The minimum height is reserved so the panel does not grow
                    line by line while the letter streams in. */}
                <TabsContent
                  value="preview"
                  className="min-h-88"
                  aria-busy={streaming || undefined}
                >
                  <LetterPreview source={source} />
                </TabsContent>
                <TabsContent
                  value="source"
                  className="min-h-88"
                  aria-busy={streaming || undefined}
                >
                  <CodeBlock size="sm">
                    <CodeBlockContent wrap>{source}</CodeBlockContent>
                  </CodeBlock>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </DemoFrame>
  );
}
