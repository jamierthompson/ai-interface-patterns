"use client";

import {
  RiComputerLine,
  RiRefreshLine,
  RiSendPlaneLine,
  RiSmartphoneLine,
} from "@remixicon/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import { Input } from "@/components/ui/input";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

const STATES = [
  { id: "building", label: "Building" },
  { id: "ready", label: "Preview ready" },
  { id: "code", label: "Code view" },
  { id: "error", label: "Build error" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

type Phase = "building" | "ready" | "error";
type Message = { id: number; from: "user" | "assistant"; text: string };

const FIRST: Message[] = [
  {
    id: 1,
    from: "user",
    text: "Build a claim intake form for the Riverside account.",
  },
  {
    id: 2,
    from: "assistant",
    text: "Build 1 is ready: policy number, date of loss and cause of loss.",
  },
];
const REQUEST: Message = {
  id: 3,
  from: "user",
  text: "Add a field for the estimated amount.",
};
const FAILED: Message = {
  id: 4,
  from: "assistant",
  text: "Build 2 failed. The preview still shows build 1.",
};

const FIELDS = [
  { name: "policy", label: "Policy number", type: "text" },
  { name: "date", label: "Date of loss", type: "date" },
  { name: "cause", label: "Cause of loss", type: "text" },
];
const AMOUNT = { name: "amount", label: "Estimated amount", type: "text" };

const fieldsFor = (build: number) => (build > 1 ? [...FIELDS, AMOUNT] : FIELDS);

// The generated page. System colors only, so it follows light and dark
// without the host's stylesheet, which a sandboxed frame cannot see.
const previewDoc = (build: number) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New claim: Riverside</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; padding: 20px; font: 14px/1.5 system-ui, sans-serif; background: Canvas; color: CanvasText; }
  h1 { margin: 0 0 16px; font-size: 18px; }
  label { display: block; margin-bottom: 12px; }
  input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 8px; font: inherit; }
  button { padding: 8px 14px; font: inherit; }
</style>
</head>
<body>
<main aria-labelledby="title">
<h1 id="title">New claim: Riverside</h1>
<form onsubmit="return false">
${fieldsFor(build)
  .map(
    (field) =>
      `<label>${field.label}<input name="${field.name}" type="${field.type}"></label>`,
  )
  .join("\n")}
<button type="submit">Submit claim</button>
</form>
</main>
</body>
</html>`;

const sourceFor = (build: number) => `export function ClaimForm() {
  return (
    <form action={submitClaim}>
      <h1>New claim: Riverside</h1>
${fieldsFor(build)
  .map(
    (field) =>
      `      <Field name="${field.name}" label="${field.label}" type="${field.type}" />`,
  )
  .join("\n")}
      <button type="submit">Submit claim</button>
    </form>
  );
}`;

const PRESETS: Record<
  DemoState,
  { phase: Phase; tab: string; messages: Message[] }
> = {
  building: {
    phase: "building",
    tab: "preview",
    messages: [...FIRST, REQUEST],
  },
  ready: { phase: "ready", tab: "preview", messages: FIRST },
  code: { phase: "ready", tab: "code", messages: FIRST },
  error: {
    phase: "error",
    tab: "preview",
    messages: [...FIRST, REQUEST, FAILED],
  },
};

export function PreviewChatSplitDemo() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [tab, setTab] = useState("preview");
  const [messages, setMessages] = useState<Message[]>(FIRST);
  const [build, setBuild] = useState(1);
  const [draft, setDraft] = useState("");
  const [device, setDevice] = useState("desktop");
  const [reloads, setReloads] = useState(0);
  const [pane, setPane] = useState("preview");
  // Two panes need room. The layout is chosen from the demo's own width, not
  // the viewport's, and starts as one pane so a phone never gets the split.
  const [narrow, setNarrow] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) =>
      setNarrow(entry.contentRect.width < 640),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  // The mock build finishes on its own.
  useEffect(() => {
    if (phase !== "building") return;
    const timer = setTimeout(() => {
      setPhase("ready");
      setBuild((current) => current + 1);
      setMessages((current) => [
        ...current,
        {
          id: current.length + 1,
          from: "assistant",
          text: "Done. The preview shows the new build.",
        },
      ]);
    }, 2500);
    return () => clearTimeout(timer);
  }, [phase]);

  // Keep the newest message in view by scrolling the list, never the page.
  const messageCount = messages.length;
  useEffect(() => {
    const viewport = listRef.current?.closest<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    if (viewport && messageCount > 0)
      viewport.scrollTop = viewport.scrollHeight;
  }, [messageCount]);

  const state: DemoState =
    phase === "building"
      ? "building"
      : phase === "error"
        ? "error"
        : tab === "code"
          ? "code"
          : "ready";

  function pick(next: DemoState) {
    const preset = PRESETS[next];
    setPhase(preset.phase);
    setTab(preset.tab);
    setMessages(preset.messages);
    setBuild(1);
    setDraft("");
    if (next === "code" || next === "error") setPane("preview");
  }

  function request(text: string) {
    setMessages((current) => [
      ...current,
      { id: current.length + 1, from: "user", text },
    ]);
    setPhase("building");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || phase === "building") return;
    setDraft("");
    request(text);
  }

  const chat = (
    <section
      aria-labelledby="split-chat-title"
      className="flex h-full min-h-0 flex-col"
    >
      <h3 id="split-chat-title" className="sr-only">
        Chat
      </h3>
      <ScrollArea className="min-h-0 flex-1">
        <ol ref={listRef} className="flex flex-col gap-3 p-3">
          {messages.map((message) => (
            <li key={message.id} className="flex flex-col">
              <span className="sr-only">
                {message.from === "user" ? "You said:" : "Assistant said:"}
              </span>
              {message.from === "user" ? (
                <Bubble align="end">
                  <BubbleContent>{message.text}</BubbleContent>
                </Bubble>
              ) : (
                <Bubble variant="ghost">
                  <BubbleContent>{message.text}</BubbleContent>
                </Bubble>
              )}
            </li>
          ))}
        </ol>
      </ScrollArea>
      <form onSubmit={onSubmit} className="flex gap-2 border-t p-2">
        <label htmlFor="split-request" className="sr-only">
          Describe a change
        </label>
        <Input
          id="split-request"
          value={draft}
          placeholder="Describe a change"
          autoComplete="off"
          onChange={(event) => setDraft(event.target.value)}
        />
        {/* Stays focusable while a build runs, so a mouse click on Send does
            not leave focus on a control that has gone inert. */}
        <Button
          type="submit"
          size="icon"
          aria-label="Send request"
          focusableWhenDisabled
          disabled={phase === "building"}
        >
          <RiSendPlaneLine />
        </Button>
      </form>
    </section>
  );

  const preview = (
    <section
      aria-labelledby="split-preview-title"
      className="flex h-full min-h-0 flex-col"
    >
      <h3 id="split-preview-title" className="sr-only">
        Preview
      </h3>
      <Tabs
        value={tab}
        onValueChange={(next) => setTab(String(next))}
        className="min-h-0 flex-1 gap-0"
      >
        <div className="flex flex-wrap items-center gap-2 border-b p-2">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <span className="text-xs text-muted-foreground">Build {build}</span>
          <div className="ms-auto flex items-center gap-1">
            <ToggleGroup
              aria-label="Preview width"
              size="sm"
              spacing={1}
              value={[device]}
              onValueChange={(next) => setDevice(next[0] ?? device)}
            >
              <ToggleGroupItem value="desktop" aria-label="Full width">
                <RiComputerLine />
              </ToggleGroupItem>
              <ToggleGroupItem value="phone" aria-label="Phone width">
                <RiSmartphoneLine />
              </ToggleGroupItem>
            </ToggleGroup>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reload preview"
              onClick={() => setReloads((current) => current + 1)}
            >
              <RiRefreshLine />
            </Button>
          </div>
        </div>

        {phase === "building" ? (
          <p className="flex items-center gap-2 border-b px-3 py-2 text-sm">
            {/* Decorative: the sentence beside it says the same thing. */}
            <Spinner
              role="presentation"
              aria-label={undefined}
              aria-hidden
              className="motion-reduce:animate-none"
            />
            Building. The preview shows build {build} until the next one is
            ready.
          </p>
        ) : null}

        {phase === "error" ? (
          <div className="flex flex-col items-start gap-2 border-b px-3 py-2 text-sm">
            <div role="alert">
              <p className="font-medium text-destructive">Build 2 failed</p>
              <p>
                <code className="font-mono text-xs">ClaimForm.tsx</code>, line
                9: “estimatedAmount” is not defined. The preview shows build 1,
                the last one that worked.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => request("Fix the build error in ClaimForm.tsx.")}
            >
              Ask the assistant to fix it
            </Button>
          </div>
        ) : null}

        <TabsContent value="preview" className="flex min-h-0 bg-muted p-2">
          <iframe
            key={reloads}
            title="Preview: claim intake form"
            srcDoc={previewDoc(build)}
            sandbox="allow-scripts"
            className={cn(
              "mx-auto block min-w-0 flex-1 rounded-md border bg-background",
              device === "phone" && "max-w-80",
            )}
          />
        </TabsContent>
        <TabsContent value="code" className="flex min-h-0 flex-col p-2">
          <CodeBlock size="sm" className="min-h-0 flex-1">
            <CodeBlockContent>{sourceFor(build)}</CodeBlockContent>
          </CodeBlock>
        </TabsContent>
      </Tabs>
    </section>
  );

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Ask for a change and watch the build. Drag the divider, or focus it and use the arrow keys."
    >
      <div
        ref={frameRef}
        className="mx-auto flex w-full max-w-4xl flex-col gap-2"
      >
        <span role="status" className="sr-only">
          {phase === "building"
            ? "Building the preview"
            : phase === "ready"
              ? `Build ${build} is ready`
              : ""}
        </span>

        {narrow ? (
          <>
            <ToggleGroup
              aria-label="Pane"
              variant="outline"
              size="sm"
              spacing={1}
              value={[pane]}
              onValueChange={(next) => setPane(next[0] ?? pane)}
            >
              <ToggleGroupItem value="chat">Chat</ToggleGroupItem>
              <ToggleGroupItem value="preview">Preview</ToggleGroupItem>
            </ToggleGroup>
            <div className="h-104 overflow-hidden rounded-lg border">
              {pane === "chat" ? chat : preview}
            </div>
          </>
        ) : (
          <ResizablePanelGroup
            orientation="horizontal"
            className="h-112 overflow-hidden rounded-lg border"
          >
            <ResizablePanel defaultSize="38%" minSize="28%">
              {chat}
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize chat and preview" />
            <ResizablePanel defaultSize="62%" minSize="40%">
              {preview}
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>
    </DemoFrame>
  );
}
