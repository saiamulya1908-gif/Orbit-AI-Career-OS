import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrbitProvider } from "@/components/providers/orbit-provider";
import RoadmapPage from "@/app/dashboard/roadmap/page";

describe("My Adaptive Roadmap — AI Sprint Plan Feature", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("triggers /api/ai/roadmap on click, shows loading & success states, and renders generated sprint tasks with priorities", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      text: async () =>
        JSON.stringify({
          provider: "gemini",
          quotaExhausted: false,
          summary: "Prioritizes Python & Probability gaps within 10 hrs/week.",
          tasks: [
            {
              title: "Master NumPy Array Foundations",
              description: "Build 3 vectorization drills before ML.",
              phase: "Foundation",
              priority: "High",
              weekNumber: 1,
              estimatedHours: 4,
              taskType: "practice",
            },
            {
              title: "Probability Distributions Mini-Lab",
              description: "Simulate Bayes rule on sample classroom data.",
              phase: "Core Mastery",
              priority: "Medium",
              weekNumber: 2,
              estimatedHours: 3,
              taskType: "project",
            },
          ],
        }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <OrbitProvider>
        <RoadmapPage />
      </OrbitProvider>
    );

    const btn = screen.getByRole("button", { name: /AI Sprint Plan/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/ai/roadmap",
        expect.objectContaining({ method: "POST" })
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Generated AI Sprint Plan")).toBeInTheDocument();
      expect(
        screen.getByText("Prioritizes Python & Probability gaps within 10 hrs/week.")
      ).toBeInTheDocument();
      expect(screen.getAllByText("Master NumPy Array Foundations").length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText("High Priority")).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(
        "Added 2 personalized sprint tasks"
      );
    });
  });

  it("displays an accessible error banner when /api/ai/roadmap fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        text: async () => JSON.stringify({ error: "Rate limit reached." }),
      }))
    );

    render(
      <OrbitProvider>
        <RoadmapPage />
      </OrbitProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: /AI Sprint Plan/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Rate limit reached.");
    });
  });
});
