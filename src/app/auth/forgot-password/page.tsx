"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase credentials are not configured in this environment.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase unavailable.");
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        }
      );
      if (resetError) throw resetError;
      setStatus("Password recovery link sent if an account exists for this email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send recovery email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F4F0] flex flex-col justify-between p-6">
      <div className="mx-auto w-full max-w-6xl">
        <Link href="/" className="flex items-center gap-2.5">
          <OrbitMark className="h-6 w-6" tone="light" />
          <span className="font-heading text-sm font-semibold tracking-[0.14em]">
            ORBIT AI
          </span>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-[#191919] p-7">
        <h1 className="font-heading text-2xl font-semibold">Reset Password</h1>
        <p className="mt-1.5 text-sm text-[#B8B6B0]">
          Enter your student email to receive a password recovery link.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="recover-email" className="mb-1.5 block text-xs text-[#B8B6B0]">
              Email Address
            </label>
            <Input
              id="recover-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@domain.com"
            />
          </div>
          {error && (
            <div className="rounded-lg border border-white/15 bg-[#242424] p-3 text-xs">
              {error}
            </div>
          )}
          {status && (
            <div className="rounded-lg border border-[#87958B]/40 bg-[#87958B]/12 p-3 text-xs">
              {status}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Send Recovery Link"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[#85837E]">
          <Link href="/auth/login" className="text-[#F5F4F0] underline underline-offset-4">
            Back to Sign In
          </Link>
        </p>
      </div>
      <div />
    </div>
  );
}
