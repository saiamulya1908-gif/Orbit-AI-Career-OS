import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { generateIdentityEvaluation } from "@/lib/ai/gemini-service";
import { agentContextSchema } from "@/lib/ai/schemas";

const identitySchema = z.object({
  headline: z.string(),
  summary: z.string(),
  achievements: z.array(z.string()),
  skills: z.array(z.string()),
  projects: z.array(z.string()),
  context: agentContextSchema,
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
