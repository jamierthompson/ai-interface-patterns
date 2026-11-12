"use client";

import {
  RiArrowRightUpLine,
  RiFileList2Line,
  RiFlagFill,
  RiFlagLine,
} from "@remixicon/react";
import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const STATES = [
  { id: "searching", label: "Searching" },
  { id: "collapsed", label: "Collapsed" },
  { id: "expanded", label: "Expanded" },
  { id: "none", label: "No sources" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const SOURCES = [
  {
    id: "notes",
    title: "Adjuster notes, CL-20418",
    origin: "Claim file · 12 March 2026",
    passage:
      "Requested a second estimate from Harlow Restoration. First estimate of $8,400 is on file.",
    href: "https://example.com/claims/CL-20418/notes",
  },
  {
    id: "policy",
    title: "Policy HO-4471-2291, section 6.2",
    origin: "Policy document · effective 1 September 2025",
    passage:
      "Repairs estimated above $5,000 require two independent contractor estimates before approval.",
    href: "https://example.com/policies/HO-4471-2291#section-6-2",
  },
  {
    id: "estimate",
    title: "Contractor estimate, Dunmore Builders",
    origin: "Attachment · 9 March 2026",
    passage:
      "Kitchen floor and cabinet replacement following water ingress. Total $8,400.",
    href: "https://example.com/claims/CL-20418/attachments/estimate-1",
  },
  {
    id: "letter",
    title: "Status letter to policyholder",
    origin: "Correspondence · 14 March 2026",
    passage:
      "We expect to reach a decision on your claim by 28 March, once a second estimate has been received.",
    href: "https://example.com/claims/CL-20418/correspondence/status-letter",
  },
];

const GROUNDED =
  "CL-20418 is waiting on a second contractor estimate. The first came in at $8,400 and the policy requires two estimates for any repair over $5,000. The adjuster requested the second on 12 March, and the policyholder has been told to expect a decision by 28 March.";
const UNGROUNDED =
  "A deductible is the amount the policyholder pays toward a claim before the insurer pays the rest. It is set in the policy and applied once per claim or once per event, depending on the wording.";

export function SourcesPanelDemo() {
  const [phase, setPhase] = useState<"searching" | "ready" | "none">("ready");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState(0);
  const [reported, setReported] = useState<string[]>([]);
  const [note, setNote] = useState("");

  // Mock retrieval: one source is found at a time, then the answer is ready.
  useEffect(() => {
    if (phase !== "searching") return;
    const timer = setTimeout(
      () => {
        if (found < SOURCES.length) setFound(found + 1);
        else setPhase("ready");
      },
      found < SOURCES.length ? 600 : 400,
    );
    return () => clearTimeout(timer);
  }, [phase, found]);

  const state: DemoState =
    phase === "ready" ? (open ? "expanded" : "collapsed") : phase;

  function pick(next: DemoState) {
    setNote("");
    setReported([]);
    setFound(0);
    setOpen(next === "expanded");
    setPhase(
      next === "searching" ? "searching" : next === "none" ? "none" : "ready",
    );
  }

  function toggleReport(id: string, title: string) {
    const isReported = reported.includes(id);
    setReported((current) =>
      isReported ? current.filter((item) => item !== id) : [...current, id],
    );
    setNote(isReported ? `Report removed: ${title}` : `Reported: ${title}`);
  }

  const summary = `Used ${SOURCES.length} sources`;
  const announcement =
    note ||
    {
      searching: "Searching claim records",
      ready: summary,
      none: "No sources used",
    }[phase];

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="Click the row to open the list. Each source is a link, and each can be reported as wrong."
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <Message align="end" role="article" aria-label="You said">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>
                {phase === "none"
                  ? "What is a deductible?"
                  : "What is CL-20418 waiting on?"}
              </BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>

        <Message role="article" aria-label="Assistant said" data-state={state}>
          <MessageContent>
            <span role="status" className="sr-only">
              {announcement}
            </span>

            {phase === "searching" ? null : (
              <Bubble variant="ghost">
                <BubbleContent>
                  {phase === "none" ? UNGROUNDED : GROUNDED}
                </BubbleContent>
              </Bubble>
            )}

            <Trace>
              {/* A row with nothing to open is a plain line, not a disabled button. */}
              {phase === "searching" ? (
                <TraceLine status="running">
                  <TraceIcon>
                    <RiFileList2Line />
                  </TraceIcon>
                  <TraceTitle>Searching claim records</TraceTitle>
                  {/* Full-strength muted text: the default 70% tint fails AA contrast. */}
                  <TraceDescription className="text-muted-foreground">
                    {found} found
                  </TraceDescription>
                </TraceLine>
              ) : null}

              {phase === "none" ? (
                <TraceLine>
                  <TraceIcon>
                    <RiFileList2Line />
                  </TraceIcon>
                  <TraceTitle>No sources used</TraceTitle>
                </TraceLine>
              ) : null}

              {phase === "ready" ? (
                <TraceCollapsible open={open} onOpenChange={setOpen}>
                  <TraceCollapsibleTrigger>
                    <TraceLine>
                      <TraceIcon>
                        <RiFileList2Line />
                      </TraceIcon>
                      <TraceTitle>{summary}</TraceTitle>
                    </TraceLine>
                  </TraceCollapsibleTrigger>
                  <TraceCollapsibleContent>
                    <ol className="flex list-decimal flex-col gap-4 pl-5 text-sm">
                      {SOURCES.map((source) => {
                        const isReported = reported.includes(source.id);
                        return (
                          <li key={source.id} className="pl-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 flex-col gap-1">
                                <a
                                  href={source.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-fit rounded-sm font-medium text-foreground underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                                >
                                  {source.title}
                                  <RiArrowRightUpLine
                                    aria-hidden="true"
                                    className="ml-0.5 inline size-3.5"
                                  />
                                  <span className="sr-only">
                                    {" "}
                                    (opens in a new tab)
                                  </span>
                                </a>
                                <span className="text-xs">{source.origin}</span>
                                <q className="text-sm">{source.passage}</q>
                                {isReported ? (
                                  <Badge variant="outline">Reported</Badge>
                                ) : null}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-pressed={isReported}
                                aria-label={`Report as wrong: ${source.title}`}
                                onClick={() =>
                                  toggleReport(source.id, source.title)
                                }
                              >
                                {isReported ? <RiFlagFill /> : <RiFlagLine />}
                              </Button>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              ) : null}
            </Trace>
          </MessageContent>
        </Message>
      </div>
    </DemoFrame>
  );
}
