import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generateInterviewFeedback } from "@/lib/ai/gemini-service";

const interviewSchema = z.object({
  question: z.string().min(4),
  answer: z.string().min(4),
  mode: z.enum(["Technical", "HR"]),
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
  const rl = checkRateLimit(`iv:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = interviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid interview input." }, { status: 400 });
    }

    const result = await generateInterviewFeedback(
      {
        question: parsed.data.question,
        answer: parsed.data.answer,
        mode: parsed.data.mode,
      },
      parsed.data.context
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Interview coaching failed." }, { status: 500 });
  }
}
