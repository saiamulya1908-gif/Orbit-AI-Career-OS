import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postDemo } from "@/app/api/demo/route";
import { POST as postChat } from "@/app/api/ai/chat/route";
import { POST as postProjects } from "@/app/api/ai/projects/route";
import { POST as postIdentity } from "@/app/api/ai/identity/route";
import { POST as postInterview } from "@/app/api/ai/interview/route";
import { POST as postRoadmap } from "@/app/api/ai/roadmap/route";
import { POST as postOppAnalysis } from "@/app/api/ai/opportunity-analysis/route";
import { sanitizeRedirectPath } from "@/app/auth/callback/route";
import { clearRateLimitBuckets } from "@/lib/ai/rate-limit";

const validContext = {
  fullName: "Aarav Reddy",
  educationLevel: "Class 10",
  currentClassOrDegree: "Class 10 (TS SSC)",
  location: "Hyderabad, Telangana",
  primaryCareerGoalId: "artificial-intelligence",
  weeklyStudyHours: 10,
  learningStreakDays: 6,
  interests: ["AI", "Mathematics"],
  skills: [{ name: "Python", proficiency: 50, targetProficiency: 80 }],
  projects: [{ title: "Study Planner", status: "in_progress", techStack: ["Python"] }],
  roadmapPendingCount: 3,
  roadmapCompletedCount: 2,
};

function makeJsonRequest(url: string, body: unknown, ip = "127.0.0.1") {
  return new Request(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("API Routes & Auth Redirect Security", () => {
  beforeEach(() => {
    clearRateLimitBuckets();
    vi.stubEnv("GEMINI_API_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("GET /api/health returns service status without leaking secrets", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(data.service).toBe("orbit-ai");
    expect(typeof data.geminiConfigured).toBe("boolean");
    expect(typeof data.supabaseConfigured).toBe("boolean");
  });

  it("POST /api/demo enters and exits demo mode cleanly", async () => {
    const enterRes = await postDemo(
      makeJsonRequest("http://localhost/api/demo", { action: "enter" })
    );
    expect(enterRes.status).toBe(200);
    const enterJson = await enterRes.json();
    expect(enterJson).toEqual({ ok: true, mode: "demo" });
    expect(enterRes.headers.get("set-cookie")).toContain("orbit_demo=1");

    const exitRes = await postDemo(
      makeJsonRequest("http://localhost/api/demo", { action: "exit" })
    );
    expect(exitRes.status).toBe(200);
    const exitJson = await exitRes.json();
    expect(exitJson).toEqual({ ok: true, mode: "standard" });
  });

  it("sanitizeRedirectPath blocks open redirects and allows safe relative paths", () => {
    expect(sanitizeRedirectPath(null)).toBe("/onboarding");
    expect(sanitizeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/dashboard/roadmap?tab=1")).toBe(
      "/dashboard/roadmap?tab=1"
    );
    expect(sanitizeRedirectPath("//evil.com")).toBe("/onboarding");
    expect(sanitizeRedirectPath("/\\evil.com")).toBe("/onboarding");
    expect(sanitizeRedirectPath("https://evil.com")).toBe("/onboarding");
  });

  it("POST /api/ai/chat validates input (400) and returns fallback (200)", async () => {
    const badRes = await postChat(
      makeJsonRequest("http://localhost/api/ai/chat", { message: "" })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postChat(
      makeJsonRequest("http://localhost/api/ai/chat", {
        message: "What should I learn next?",
        history: [],
        context: validContext,
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.provider).toBe("fallback");
    expect(typeof okJson.reply).toBe("string");
  });

  it("POST /api/ai/chat returns 429 when rate limit is exceeded", async () => {
    for (let i = 0; i < 25; i++) {
      await postChat(
        makeJsonRequest(
          "http://localhost/api/ai/chat",
          { message: "hi", history: [], context: validContext },
          "10.0.0.99"
        )
      );
    }
    const blocked = await postChat(
      makeJsonRequest(
        "http://localhost/api/ai/chat",
        { message: "hi", history: [], context: validContext },
        "10.0.0.99"
      )
    );
    expect(blocked.status).toBe(429);
  });

  it("POST /api/ai/projects validates input and returns structured proposal", async () => {
    const badRes = await postProjects(
      makeJsonRequest("http://localhost/api/ai/projects", { goalId: "" })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postProjects(
      makeJsonRequest("http://localhost/api/ai/projects", {
        goalId: "artificial-intelligence",
        preferredTech: "Python, Next.js",
        difficulty: "Beginner",
        availableHours: 12,
        context: validContext,
      })
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.provider).toBe("fallback");
    expect(data.developmentStages.length).toBeGreaterThan(0);
  });

  it("POST /api/ai/identity evaluates resume honestly", async () => {
    const okRes = await postIdentity(
      makeJsonRequest("http://localhost/api/ai/identity", {
        headline: "Class 10 Student · Exploring AI & Python",
        summary: "Building foundational Python scripts and civic data notebooks.",
        achievements: ["INSPIRE MANAK Nominee"],
        skills: ["Python", "Math", "Git", "SQL"],
        projects: ["Study Planner"],
        context: validContext,
      })
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.atsScore).toBeGreaterThan(0);
    expect(Array.isArray(data.feedback)).toBe(true);
  });

  it("POST /api/ai/interview validates minimum answer length and scores clarity", async () => {
    const badRes = await postInterview(
      makeJsonRequest("http://localhost/api/ai/interview", {
        question: "Why?",
        answer: "no",
        mode: "HR",
        context: validContext,
      })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postInterview(
      makeJsonRequest("http://localhost/api/ai/interview", {
        question: "Describe a project bug you resolved.",
        answer: "I traced a null pointer in our timetable generator and wrote tests.",
        mode: "Technical",
        context: validContext,
      })
    );
    expect(okRes.status).toBe(200);
    const data = await okRes.json();
    expect(data.clarityScore).toBeGreaterThan(0);
  });

  it("POST /api/ai/roadmap and /api/ai/opportunity-analysis return valid payloads", async () => {
    const roadRes = await postRoadmap(
      makeJsonRequest("http://localhost/api/ai/roadmap", {
        goalId: "artificial-intelligence",
        context: validContext,
      })
    );
    expect(roadRes.status).toBe(200);
    const roadData = await roadRes.json();
    expect(roadData.tasks.length).toBeGreaterThan(0);

    const oppBad = await postOppAnalysis(
      makeJsonRequest("http://localhost/api/ai/opportunity-analysis", {
        description: "short",
        context: validContext,
      })
    );
    expect(oppBad.status).toBe(400);

    const oppOk = await postOppAnalysis(
      makeJsonRequest("http://localhost/api/ai/opportunity-analysis", {
        title: "AI Youth Fellowship",
        description: "Open to students with Python and analytical problem solving skills.",
        context: validContext,
      })
    );
    expect(oppOk.status).toBe(200);
    const oppData = await oppOk.json();
    expect(oppData.fitScore).toBeGreaterThan(0);
  });
});
