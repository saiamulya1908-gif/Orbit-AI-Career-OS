"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Supabase credentials are not configured.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase unavailable.");
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) throw updateErr;
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update password.");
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
        <h1 className="font-heading text-2xl font-semibold">Set New Password</h1>
        <p className="mt-1.5 text-sm text-[#B8B6B0]">
          Choose a new password for your student account.
        </p>

        <form onSubmit={handleUpdate} className="mt-6 space-y-4">
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-xs text-[#B8B6B0]">
              New Password
            </label>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-xs text-[#B8B6B0]">
              Confirm Password
            </label>
            <Input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          {error && (
            <div className="rounded-lg border border-white/15 bg-[#242424] p-3 text-xs">
              {error}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Saving..." : "Update Password"}
          </Button>
        </form>
      </div>
      <div />
    </div>
  );
}
