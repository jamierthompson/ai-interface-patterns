"use client";

import type { ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

interface DemoFrameProps<T extends string> {
  /** The states the demo can be forced into, in display order. */
  states: readonly { id: T; label: string }[];
  value: T;
  onValueChange: (value: T) => void;
  /** One line under the switcher about what to try. */
  hint?: string;
  className?: string;
  children: ReactNode;
}

/**
 * The frame every demo sits in: a switcher that forces the pattern into each
 * of its states, and the live pattern underneath.
 */
export function DemoFrame<T extends string>({
  states,
  value,
  onValueChange,
  hint,
  className,
  children,
}: DemoFrameProps<T>) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="flex flex-col gap-2 border-b bg-muted/40 p-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span id="demo-state-label" className="text-xs font-medium">
            State
          </span>
          <ToggleGroup
            aria-labelledby="demo-state-label"
            variant="outline"
            size="sm"
            spacing={1}
            className="flex-wrap"
            value={[value]}
            onValueChange={(next) => {
              // Pressing the current state again re-applies it, which resets the demo.
              onValueChange((next[0] as T | undefined) ?? value);
            }}
          >
            {states.map((state) => (
              <ToggleGroupItem key={state.id} value={state.id}>
                {state.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      <div
        data-slot="demo-stage"
        className={cn(
          "flex min-h-64 flex-col justify-center p-4 sm:p-8",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
