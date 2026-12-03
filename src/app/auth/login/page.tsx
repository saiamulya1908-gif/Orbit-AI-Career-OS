"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useOrbit } from "@/components/providers/orbit-provider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { enterDemoMode, exitDemoMode, updateProfile } = useOrbit();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [demoLoading, setDemoLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const supabaseConfigured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!supabaseConfigured) {
      setError(
        "Supabase credentials are not configured in this environment. Use Demo Mode below to explore every ORBIT AI feature."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase client unavailable.");
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) throw authError;

      if (data.user) {
        await exitDemoMode();
        updateProfile({
          id: data.user.id,
          email: data.user.email ?? email,
          fullName: (data.user.user_metadata?.full_name as string) || "Student",
          isDemoMode: false,
        });
      }
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await enterDemoMode();
      router.push(nextPath.startsWith("/onboarding") ? "/dashboard" : nextPath);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F4F0] flex flex-col justify-between p-6">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <OrbitMark className="h-6 w-6" tone="light" />
          <span className="font-heading text-sm font-semibold tracking-[0.14em]">
            ORBIT AI
          </span>
        </Link>
        <Link href="/auth/signup" className="text-xs text-[#B8B6B0] hover:text-[#F5F4F0]">
          Create Account
        </Link>
      </div>

      <div className="mx-auto my-10 w-full max-w-md rounded-2xl border border-white/12 bg-[#191919] p-7">
        <Badge variant="bronze" className="mb-4">
          Student Workspace Access
        </Badge>
        <h1 className="font-heading text-2xl font-semibold">
          Sign in to ORBIT AI
        </h1>
        <p className="mt-1.5 text-sm text-[#B8B6B0]">
          Continue your personalized roadmap, projects, and Career DNA.
        </p>

        {!supabaseConfigured && (
          <div className="mt-5 rounded-xl border border-[#A99B83]/35 bg-[#A99B83]/10 p-3.5 text-xs leading-relaxed text-[#F5F4F0]">
            Running without Supabase environment keys? Launch{" "}
            <strong>Demo Mode</strong> below to explore Aarav&rsquo;s complete
            Class 10 Telangana AI workspace immediately.
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-[#B8B6B0]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#85837E]" />
              <Input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@domain.com"
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-medium text-[#B8B6B0]">
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-[#A99B83] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#85837E]" />
              <Input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-white/15 bg-[#242424] p-3 text-xs text-[#F5F4F0]">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-[#85837E]">
          <div className="h-px flex-1 bg-white/10" />
          <span>OR FOR JUDGES &amp; EVALUATION</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          type="button"
          variant="bronze"
          className="w-full"
          onClick={handleDemo}
          disabled={demoLoading}
        >
          {demoLoading ? "Initializing Demo Workspace..." : "Enter Demo Mode as Aarav (No Account Needed)"}
          <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="mt-5 text-center text-xs text-[#85837E]">
          New student?{" "}
          <Link href="/auth/signup" className="text-[#F5F4F0] underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>

      <p className="text-center text-xs text-[#85837E]">
        ORBIT AI · Clarity for your future. Intelligence for every next step.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#101010] flex items-center justify-center text-sm text-[#85837E]">
          Loading sign-in...
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
