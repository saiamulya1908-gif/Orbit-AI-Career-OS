import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const action = body?.action === "exit" ? "exit" : "enter";

  const response = NextResponse.json({
    ok: true,
    mode: action === "enter" ? "demo" : "standard",
  });

  if (action === "enter") {
    response.cookies.set("orbit_demo", "1", {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  } else {
    response.cookies.delete("orbit_demo");
  }

  return response;
}
