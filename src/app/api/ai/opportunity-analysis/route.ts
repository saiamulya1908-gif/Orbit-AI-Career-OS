import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { analyzeJobOrOpportunity } from "@/lib/ai/gemini-service";
import { agentContextSchema } from "@/lib/ai/schemas";

const oppAnalysisSchema = z.object({
  title: z.string().max(200).optional(),
  description: z.string().min(10).max(5000),
  context: agentContextSchema,
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`opp:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached. Please pause briefly before analyzing again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = oppAnalysisSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide at least 10 characters of job or opportunity description." },
        { status: 400 }
      );
    }

    const result = await analyzeJobOrOpportunity(
      { title: parsed.data.title, description: parsed.data.description },
      parsed.data.context
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to analyze opportunity description." },
      { status: 500 }
    );
  }
}
