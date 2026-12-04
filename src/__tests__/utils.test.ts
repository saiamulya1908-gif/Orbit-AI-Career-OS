import { describe, expect, it } from "vitest";
import {
  cn,
  createClientId,
  daysUntil,
  formatShortDate,
  safeJsonParse,
} from "@/lib/utils";

describe("Utility functions", () => {
  describe("safeJsonParse", () => {
    it("parses valid raw JSON", () => {
      expect(safeJsonParse<{ a: number }>('{"a": 42}', { a: 0 })).toEqual({
        a: 42,
      });
    });

    it("parses JSON wrapped in ```json markdown fences", () => {
      const fenced = '```json\n{"reply": "hello", "score": 95}\n```';
      expect(
        safeJsonParse<{ reply: string; score: number }>(fenced, {
          reply: "",
          score: 0,
        })
      ).toEqual({ reply: "hello", score: 95 });
    });

    it("parses JSON wrapped in generic ``` fences", () => {
      const fenced = '```\n[1, 2, 3]\n```';
      expect(safeJsonParse<number[]>(fenced, [])).toEqual([1, 2, 3]);
    });

    it("returns fallback for malformed JSON", () => {
      expect(safeJsonParse("{bad json", { ok: false })).toEqual({ ok: false });
    });
  });

  describe("formatShortDate", () => {
    it("formats valid ISO date strings", () => {
      const formatted = formatShortDate("2027-01-15");
      expect(formatted).toContain("2027");
      expect(formatted).toContain("Jan");
    });

    it("returns the original string for invalid dates", () => {
      expect(formatShortDate("not-a-date")).toBe("not-a-date");
    });
  });

  describe("daysUntil", () => {
    it("returns positive days for a future date and negative for a past date", () => {
      const future = new Date(Date.now() + 5 * 86_400_000).toISOString();
      const past = new Date(Date.now() - 5 * 86_400_000).toISOString();
      expect(daysUntil(future)).toBeGreaterThanOrEqual(4);
      expect(daysUntil(past)).toBeLessThanOrEqual(-4);
    });

    it("returns null for invalid date strings", () => {
      expect(daysUntil("invalid-date")).toBeNull();
    });
  });

  describe("createClientId", () => {
    it("uses the provided prefix and generates unique IDs", () => {
      const id1 = createClientId("proj");
      const id2 = createClientId("proj");
      expect(id1.startsWith("proj-")).toBe(true);
      expect(id2.startsWith("proj-")).toBe(true);
      expect(id1).not.toBe(id2);
    });
  });

  describe("cn", () => {
    it("merges conditional Tailwind classes cleanly", () => {
      expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    });
  });
});
