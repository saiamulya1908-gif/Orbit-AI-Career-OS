import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generatePersonalizedRoadmap } from "@/lib/ai/gemini-service";
import { agentContextSchema } from "@/lib/ai/schemas";

const roadmapSchema = z.object({
  goalId: z.string().min(1),
  context: agentContextSchema,
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`roadmap:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached. Please pause briefly before regenerating." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = roadmapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid roadmap request payload." },
        { status: 400 }
      );
    }

    const result = await generatePersonalizedRoadmap(
      parsed.data.goalId,
      parsed.data.context
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to generate personalized roadmap." },
      { status: 500 }
    );
  }
}
