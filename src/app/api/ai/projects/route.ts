import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generateCustomProjectProposal } from "@/lib/ai/gemini-service";

const projectSchema = z.object({
  goalId: z.string().min(1),
  preferredTech: z.string().min(1),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  availableHours: z.number().min(4).max(160),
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
  const rl = checkRateLimit(`proj:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid project parameters." }, { status: 400 });
    }

    const proposal = await generateCustomProjectProposal(
      {
        goalId: parsed.data.goalId,
        preferredTech: parsed.data.preferredTech,
        difficulty: parsed.data.difficulty,
        availableHours: parsed.data.availableHours,
      },
      parsed.data.context
    );
    return NextResponse.json(proposal);
  } catch {
    return NextResponse.json({ error: "Project generation failed." }, { status: 500 });
  }
}
