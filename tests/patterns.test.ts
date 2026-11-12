import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { demos } from "@/components/patterns";
import { patterns } from "@/content/patterns";
import { CONTENT_FLOOR } from "@/lib/patterns";

const ids = patterns.map((pattern) => pattern.id);

describe("pattern content", () => {
  it("has unique ids", () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(patterns)("$id", (pattern) => {
    it("has a demo and the source file the page shows", () => {
      expect(demos[pattern.id]).toBeTypeOf("function");
      expect(existsSync(`components/patterns/${pattern.id}-demo.tsx`)).toBe(
        true,
      );
    });

    it("meets the content floor", () => {
      for (const [key, min] of Object.entries(CONTENT_FLOOR)) {
        const section = pattern[key as keyof typeof CONTENT_FLOOR];
        expect(section.length, key).toBeGreaterThanOrEqual(min);
      }
      expect(pattern.summary.length).toBeGreaterThan(40);
      expect(pattern.sources.length).toBeGreaterThan(0);
    });

    it("only relates to existing patterns, never itself", () => {
      for (const id of pattern.related) expect(ids).toContain(id);
      expect(pattern.related).not.toContain(pattern.id);
    });

    it("uses each keyboard row key once", () => {
      const keys = pattern.keyboard.map((row) => row.keys);
      expect(new Set(keys).size).toBe(keys.length);
    });
  });
});
