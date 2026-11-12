"use client";

import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiArrowRightUpLine,
  RiErrorWarningLine,
} from "@remixicon/react";
import { type ReactNode, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const STATES = [
  { id: "resting", label: "Resting" },
  { id: "open", label: "Open" },
  { id: "multiple", label: "Multiple" },
  { id: "missing", label: "Missing" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

interface Source {
  title: string;
  origin: string;
  passage: string;
  href: string;
}

const POLICY: Source = {
  title: "Policy HO-4471-2291, section 6.2",
  origin: "Policy document · effective 1 September 2025",
  passage:
    "Repairs estimated above $5,000 require two independent contractor estimates before approval.",
  href: "https://example.com/policies/HO-4471-2291#section-6-2",
};

const ESTIMATE_SOURCES: Source[] = [
  {
    title: "Adjuster notes, CL-20418",
    origin: "Claim file · 12 March 2026",
    passage:
      "First estimate of $8,400 is on file. Requested a second from Harlow Restoration.",
    href: "https://example.com/claims/CL-20418/notes",
  },
  {
    title: "Contractor estimate, Dunmore Builders",
    origin: "Attachment · 9 March 2026",
    passage:
      "Kitchen floor and cabinet replacement following water ingress. Total $8,400.",
    href: "https://example.com/claims/CL-20418/attachments/estimate-1",
  },
  {
    title: "Status letter to policyholder",
    origin: "Correspondence · 14 March 2026",
    passage:
      "We have received one estimate and are waiting for a second before we can decide your claim.",
    href: "https://example.com/claims/CL-20418/correspondence/status-letter",
  },
];

// Which card each switcher state opens. Resting opens none.
const CARD_FOR: Record<DemoState, string | null> = {
  resting: null,
  open: "policy",
  multiple: "estimates",
  missing: "call",
};

function SourceBody({ source }: { source: Source }) {
  return (
    <>
      <PopoverHeader>
        <PopoverTitle render={(props) => <h3 {...props} />}>
          {source.title}
        </PopoverTitle>
        <PopoverDescription>{source.origin}</PopoverDescription>
      </PopoverHeader>
      <blockquote className="border-l-2 pl-3">{source.passage}</blockquote>
      <a
        href={source.href}
        target="_blank"
        rel="noreferrer"
        className="w-fit rounded-sm font-medium underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Open source
        <RiArrowRightUpLine
          aria-hidden="true"
          className="ml-0.5 inline size-3.5"
        />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </>
  );
}

function Citation({
  open,
  onOpenChange,
  marker,
  variant = "secondary",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marker: ReactNode;
  variant?: "secondary" | "outline";
  children: ReactNode;
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {/* A button that opens on click, tap, Enter and Space. Hover is an
          extra for pointer users, never the only way in. */}
      <PopoverTrigger
        openOnHover
        delay={200}
        render={
          <Button
            variant={variant}
            size="xs"
            className="mx-0.5 align-baseline"
          />
        }
      >
        {marker}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-80 max-w-[calc(100vw-2rem)] gap-3"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

export function InlineCitationDemo() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const state: DemoState =
    STATES.find((item) => CARD_FOR[item.id] === openId)?.id ?? "resting";

  function pick(next: DemoState) {
    setPage(0);
    setOpenId(CARD_FOR[next]);
  }

  // Only one card is open at a time. Closing only clears the id if this card
  // still owns it, so opening a second marker is not undone by the first closing.
  const bind = (id: string) => ({
    open: openId === id,
    onOpenChange: (open: boolean) =>
      setOpenId((current) => (open ? id : current === id ? null : current)),
  });

  const total = ESTIMATE_SOURCES.length;
  const turn = (step: number) =>
    setPage((current) => (current + step + total) % total);

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Open a marker with a click, a tap, Enter or hover. Esc closes the card and returns focus to the marker."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>Why hasn't CL-20418 been approved?</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said">
          <MessageContent>
            <Bubble variant="ghost">
              <BubbleContent className="flex flex-col gap-3">
                <p>
                  The policy requires two contractor estimates for any repair
                  over $5,000.
                  <Citation
                    {...bind("policy")}
                    marker={
                      <>
                        <span className="sr-only">Source: </span>
                        Policy HO-4471-2291
                      </>
                    }
                  >
                    <SourceBody source={POLICY} />
                  </Citation>{" "}
                  Only one estimate, for $8,400, is on file.
                  <Citation
                    {...bind("estimates")}
                    marker={
                      <>
                        <span className="sr-only">Source: </span>
                        Adjuster notes
                        <span aria-hidden="true">+{total - 1}</span>
                        <span className="sr-only">, plus {total - 1} more</span>
                      </>
                    }
                  >
                    <SourceBody source={ESTIMATE_SOURCES[page]} />
                    <div className="flex items-center justify-between gap-2 border-t pt-3">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Previous source"
                        onClick={() => turn(-1)}
                      >
                        <RiArrowLeftSLine />
                      </Button>
                      {/* The one live part of the card: paging is heard. */}
                      <span role="status" className="text-xs tabular-nums">
                        Source {page + 1} of {total}
                      </span>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Next source"
                        onClick={() => turn(1)}
                      >
                        <RiArrowRightSLine />
                      </Button>
                    </div>
                  </Citation>
                </p>
                <p>
                  The adjuster asked for the second estimate by phone on 12
                  March.
                  {/* A source that failed to load is shown as missing, in
                      words. The citation is not quietly dropped. */}
                  <Citation
                    {...bind("call")}
                    variant="outline"
                    marker={
                      <>
                        <RiErrorWarningLine aria-hidden="true" />
                        Source unavailable
                      </>
                    }
                  >
                    <PopoverHeader>
                      <PopoverTitle render={(props) => <h3 {...props} />}>
                        Source unavailable
                      </PopoverTitle>
                      <PopoverDescription>
                        Call log · 12 March 2026
                      </PopoverDescription>
                    </PopoverHeader>
                    <p>
                      The call log could not be retrieved, so this sentence has
                      not been checked against it.
                    </p>
                  </Citation>
                </p>
              </BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
