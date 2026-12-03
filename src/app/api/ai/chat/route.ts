import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generateOrbitChatResponse } from "@/lib/ai/gemini-service";

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .default([]),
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
    topTraits: z.array(z.string()).optional(),
  }),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`chat:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached. Please pause briefly before sending another prompt." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await generateOrbitChatResponse(
      parsed.data.message,
      parsed.data.history,
      parsed.data.context
    );

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to process ORBIT AI request." },
      { status: 500 }
    );
  }
}
