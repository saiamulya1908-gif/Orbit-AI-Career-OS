import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  clearRateLimitBuckets,
  getRateLimitBucketCount,
} from "@/lib/ai/rate-limit";
import {
  analyzeJobOrOpportunity,
  generateCustomProjectProposal,
  generateIdentityEvaluation,
  generateInterviewFeedback,
  generateOrbitChatResponse,
  generatePersonalizedRoadmap,
} from "@/lib/ai/gemini-service";

const sampleContext = {
  fullName: "Test Student",
  educationLevel: "Class 10",
  currentClassOrDegree: "Class 10 (SSC)",
  location: "Hyderabad, Telangana",
  primaryCareerGoalId: "artificial-intelligence",
  weeklyStudyHours: 10,
  learningStreakDays: 4,
  interests: ["AI", "Python"],
  skills: [{ name: "Python", proficiency: 45, targetProficiency: 80 }],
  projects: [{ title: "CLI Quiz", status: "in_progress", techStack: ["Python"] }],
  roadmapPendingCount: 3,
  roadmapCompletedCount: 2,
};

describe("Rate Limiter & Gemini Service Fallbacks", () => {
  beforeEach(() => {
    clearRateLimitBuckets();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("allows requests up to limit and blocks when exhausted", () => {
    const r1 = checkRateLimit("ip-1", 2, 60_000);
    const r2 = checkRateLimit("ip-1", 2, 60_000);
    const r3 = checkRateLimit("ip-1", 2, 60_000);

    expect(r1).toEqual({ allowed: true, remaining: 1 });
    expect(r2).toEqual({ allowed: true, remaining: 0 });
    expect(r3).toEqual({ allowed: false, remaining: 0 });
  });

  it("resets allowance after window expires", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));

    checkRateLimit("ip-reset", 1, 1000);
    expect(checkRateLimit("ip-reset", 1, 1000).allowed).toBe(false);

    vi.advanceTimersByTime(1500);
    expect(checkRateLimit("ip-reset", 1, 1000)).toEqual({
      allowed: true,
      remaining: 0,
    });
  });

  it("evicts expired buckets when map reaches 500+ entries", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T00:00:00Z"));

    for (let i = 0; i < 505; i++) {
      checkRateLimit(`stale-${i}`, 5, 1000);
    }
    expect(getRateLimitBucketCount()).toBe(505);

    vi.advanceTimersByTime(2000);
    checkRateLimit("fresh-key", 5, 60_000);
    expect(getRateLimitBucketCount()).toBe(1);
  });

  it("falls back cleanly across all AI functions when GEMINI_API_KEY is absent", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");

    const chat = await generateOrbitChatResponse(
      "Analyze my skill gap",
      [],
      sampleContext
    );
    expect(chat.provider).toBe("fallback");
    expect(chat.reply.length).toBeGreaterThan(20);

    const project = await generateCustomProjectProposal(
      {
        goalId: "artificial-intelligence",
        preferredTech: "Python, FastAPI",
        difficulty: "Beginner",
        availableHours: 12,
      },
      sampleContext
    );
    expect(project.provider).toBe("fallback");
    expect(project.developmentStages?.length ?? 0).toBeGreaterThan(0);

    const identity = await generateIdentityEvaluation(
      {
        headline: "Class 10 Student exploring AI & Python",
        summary: "Building foundational Python scripts and math models.",
        achievements: ["School Science Fair"],
        skills: ["Python", "Math", "Git", "SQL"],
        projects: ["CLI Quiz"],
      },
      sampleContext
    );
    expect(identity.provider).toBe("fallback");
    expect(identity.atsScore).toBeGreaterThan(0);

    const interview = await generateInterviewFeedback(
      {
        question: "Describe a bug you fixed.",
        answer: "I isolated the null input case and added unit tests.",
        mode: "Technical",
      },
      sampleContext
    );
    expect(interview.provider).toBe("fallback");
    expect(interview.clarityScore).toBeGreaterThan(0);

    const roadmap = await generatePersonalizedRoadmap(
      "artificial-intelligence",
      sampleContext
    );
    expect(roadmap.provider).toBe("fallback");
    expect(roadmap.tasks.length).toBeGreaterThan(0);

    const opp = await analyzeJobOrOpportunity(
      {
        title: "AI Summer Camp",
        description: "Looking for Python learners interested in data.",
      },
      sampleContext
    );
    expect(opp.provider).toBe("fallback");
    expect(opp.fitScore).toBeGreaterThan(0);
  });
});
