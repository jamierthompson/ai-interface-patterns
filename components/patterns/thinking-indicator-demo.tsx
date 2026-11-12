"use client";

import { useEffect, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";

const STATES = [
  { id: "generic", label: "Generic" },
  { id: "specific", label: "Specific" },
  { id: "long", label: "Long wait" },
  { id: "hidden", label: "Hidden" },
] as const;
type DemoState = (typeof STATES)[number]["id"];

const ACTIVITIES = [
  "Searching policy documents",
  "Reading 4 files",
  "Comparing coverage limits",
];

function ThinkingIndicator({
  children,
  elapsed,
}: {
  children: string;
  /** Seconds since submit. Shown once it passes five. */
  elapsed?: number;
}) {
  return (
    <Marker data-slot="thinking-indicator">
      <MarkerIcon>
        <span className="block size-2 animate-pulse rounded-full bg-current motion-reduce:animate-none" />
      </MarkerIcon>
      <MarkerContent className="shimmer motion-reduce:shimmer-none">
        {children}
      </MarkerContent>
      {elapsed !== undefined && elapsed >= 5 ? (
        // Outside any live region: a counter must never be read aloud.
        <span className="text-xs tabular-nums">{elapsed}s</span>
      ) : null}
    </Marker>
  );
}

export function ThinkingIndicatorDemo() {
  const [state, setState] = useState<DemoState>("generic");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (state !== "specific" && state !== "long") return;
    const timer = setInterval(
      () => setTick((current) => current + 1),
      state === "long" ? 1000 : 1800,
    );
    return () => clearInterval(timer);
  }, [state]);

  function pick(next: DemoState) {
    setTick(0);
    setState(next);
  }

  return (
    <DemoFrame
      states={STATES}
      value={state}
      onValueChange={pick}
      hint="With reduced motion on, the shimmer and pulse stop and the words stay."
    >
      <div className="mx-auto w-full max-w-xl">
        {state === "generic" ? (
          <ThinkingIndicator>Thinking</ThinkingIndicator>
        ) : null}
        {state === "specific" ? (
          <ThinkingIndicator>
            {ACTIVITIES[tick % ACTIVITIES.length]}
          </ThinkingIndicator>
        ) : null}
        {state === "long" ? (
          <ThinkingIndicator elapsed={6 + tick}>
            Searching policy documents
          </ThinkingIndicator>
        ) : null}
        {state === "hidden" ? (
          <Bubble variant="ghost">
            <BubbleContent>The policy covers water damage from</BubbleContent>
          </Bubble>
        ) : null}
      </div>
    </DemoFrame>
  );
}
