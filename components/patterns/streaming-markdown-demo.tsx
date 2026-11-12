"use client";

import { RiRefreshLine, RiStopLine } from "@remixicon/react";
import { type ComponentProps, useState } from "react";
import { Streamdown } from "streamdown";
import { DemoFrame } from "@/components/demo-frame";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Marker, MarkerContent } from "@/components/ui/marker";
import {
  Message,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message";
import { messageLook, useScriptedChat } from "@/lib/use-scripted-chat";

const STATES = [
  { id: "streaming", label: "Streaming" },
  { id: "complete", label: "Complete" },
  { id: "stopped", label: "Stopped" },
  { id: "error", label: "Error" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const PROMPT = "List the open claims on the Riverside account.";

const REPLY = `**Three claims** are open on the Riverside account.

- **CL-20418**: kitchen water damage, waiting on a second estimate
- **CL-20455**: basement water damage, with the adjuster
- **CL-20502**: liability, waiting on photos

| Claim | Opened | Estimate |
| --- | --- | --- |
| CL-20418 | 4 March | $8,400 |
| CL-20455 | 4 March | $3,150 |
| CL-20502 | 11 March | Not yet |

To pull the same list from the claims API:

\`\`\`bash
claims list \\
  --account riverside \\
  --status open
\`\`\`

The two water claims share one $5,000 deductible.`;

// Cut inside the table: the header and one and a half rows have arrived.
const STOPPED_AT = REPLY.indexOf("| CL-20455") + 14;
// Cut inside the code fence, before its closing line.
const FAILED_AT = REPLY.indexOf("--account") + 9;

const ANNOUNCEMENT: Record<DemoState, string> = {
  streaming: "Writing reply",
  complete: "Reply complete",
  stopped: "Reply stopped",
  error: "",
};

// Streamdown's own table wrapper scrolls but cannot take focus. This one can,
// so a wide table is reachable from the keyboard.
function ScrollingTable({
  node: _node,
  ...props
}: ComponentProps<"table"> & { node?: unknown }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a labeled scroll container, not a page section
    <div
      role="region"
      aria-label="Open claims table"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be focusable to be scrolled from the keyboard
      tabIndex={0}
      className="overflow-x-auto rounded-md border outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <table className="w-full text-sm" {...props} />
    </div>
  );
}

const COMPONENTS = { table: ScrollingTable };

export function StreamingMarkdownDemo() {
  const [picked, setPicked] = useState<DemoState>("complete");
  const chat = useScriptedChat(() => ({ text: REPLY }), { delayMs: 30 });

  // Streaming plays a real turn, so the look follows useChat from there on.
  // This demo has no thinking indicator: the wait before the first word is
  // drawn as an empty streaming reply.
  const live = picked === "streaming";
  const look = messageLook(chat);
  const state: DemoState = !live
    ? picked
    : look === "submitted"
      ? "streaming"
      : look;

  function pick(next: DemoState) {
    setPicked(next);
    if (next === "streaming") chat.restart(PROMPT);
    else chat.reset();
  }

  const text = live
    ? chat.text
    : {
        complete: REPLY,
        stopped: REPLY.slice(0, STOPPED_AT),
        error: REPLY.slice(0, FAILED_AT),
      }[picked];
  const streaming = state === "streaming";

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Press Streaming and watch the table and the code block: both are drawn as blocks before they are finished. Stop keeps what has arrived."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>{PROMPT}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said" data-state={state}>
          <MessageContent>
            {/* The rendered markdown is not live. This region is. */}
            <span role="status" className="sr-only">
              {ANNOUNCEMENT[state]}
            </span>

            <Bubble variant="ghost" className="w-full">
              <BubbleContent className="w-full">
                <Streamdown
                  // Closes open bold, fences and table rows on every frame.
                  parseIncompleteMarkdown
                  isAnimating={streaming}
                  caret="block"
                  // Line numbers are drawn at half strength and fail contrast.
                  lineNumbers={false}
                  controls={{
                    code: { copy: true, download: false },
                    table: false,
                  }}
                  components={COMPONENTS}
                  // Long code lines wrap, so the block never scrolls sideways
                  // inside a container that cannot take focus.
                  className="[&_pre]:wrap-break-word [&_pre]:whitespace-pre-wrap"
                >
                  {text}
                </Streamdown>
              </BubbleContent>
            </Bubble>

            {state === "stopped" ? (
              <Marker>
                <MarkerContent>Stopped</MarkerContent>
              </Marker>
            ) : null}

            {state === "error" ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>The connection dropped</AlertTitle>
                <AlertDescription>
                  The reply above is incomplete.
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-fit"
                    onClick={() => pick("streaming")}
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}

            <MessageFooter className="px-0">
              {/* One button that changes job, so focus stays put when the stream ends. */}
              {streaming ? (
                <Button
                  key="action"
                  variant="outline"
                  size="sm"
                  onClick={() => void chat.stop()}
                >
                  <RiStopLine data-icon="inline-start" />
                  Stop
                </Button>
              ) : (
                <Button
                  key="action"
                  variant="outline"
                  size="sm"
                  onClick={() => pick("streaming")}
                >
                  <RiRefreshLine data-icon="inline-start" />
                  Regenerate
                </Button>
              )}
            </MessageFooter>
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
