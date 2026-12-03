import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generateIdentityEvaluation } from "@/lib/ai/gemini-service";

const identitySchema = z.object({
  headline: z.string(),
  summary: z.string(),
  achievements: z.array(z.string()),
  skills: z.array(z.string()),
  projects: z.array(z.string()),
  context: z.object({
    fullName: z.string(),
    educationLevel: z.string(),
    currentClassOrDegree: z.string(),
    location: z.string(),
    primaryCareerGoalId: z.string(),
    weeklyStudyHours: z.number(),
    learningStreakDays: z.number(),
    interests: z.array(z.string()),
    skills: z.array(
      z.object({
        name: z.string(),
        proficiency: z.number(),
        targetProficiency: z.number(),
      })
    ),
    projects: z.array(
      z.object({
        title: z.string(),
        status: z.string(),
        techStack: z.array(z.string()),
      })
    ),
    roadmapPendingCount: z.number(),
    roadmapCompletedCount: z.number(),
  }),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`id:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = identitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid resume payload." }, { status: 400 });
    }

    const evaluation = await generateIdentityEvaluation(
      {
        headline: parsed.data.headline,
        summary: parsed.data.summary,
        achievements: parsed.data.achievements,
        skills: parsed.data.skills,
        projects: parsed.data.projects,
      },
      parsed.data.context
    );
    return NextResponse.json(evaluation);
  } catch {
    return NextResponse.json({ error: "Evaluation failed." }, { status: 500 });
  }
}
