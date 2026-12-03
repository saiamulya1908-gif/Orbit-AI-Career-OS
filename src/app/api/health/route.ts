import { NextResponse } from "next/server";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "orbit-ai",
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        !process.env.GEMINI_API_KEY.includes("your_gemini_api_key")
    ),
    supabaseConfigured: isSupabaseServerConfigured(),
    timestamp: new Date().toISOString(),
  });
}
