"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useOrbit } from "@/components/providers/orbit-provider";

export default function SignUpPage() {
  const router = useRouter();
  const { enterDemoMode, exitDemoMode, updateProfile } = useOrbit();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const supabaseConfigured = isSupabaseConfigured();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!supabaseConfigured) {
      setError(
        "Supabase Auth requires NEXT_PUBLIC_SUPABASE_URL & ANON_KEY. Use Demo Mode or Onboarding locally."
      );
      return;
    }

    if (password.length < 8) {
      setError("Please choose a password with at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase client unavailable.");

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });
      if (signUpError) throw signUpError;

      if (data.user) {
        await exitDemoMode();
        updateProfile({
          id: data.user.id,
          fullName,
          email,
          isDemoMode: false,
          onboardingCompleted: false,
        });
      }

      if (data.session) {
        router.push("/onboarding");
      } else {
        setMessage(
          "Account created. Please check your inbox for the verification link before onboarding."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartLocalOnboarding = async () => {
    await enterDemoMode();
    updateProfile({
      fullName: fullName.trim() || "New Student",
      email: email.trim() || "student@orbitai.app",
      onboardingCompleted: false,
    });
    router.push("/onboarding");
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
        <Link href="/auth/login" className="text-xs text-[#B8B6B0] hover:text-[#F5F4F0]">
          Already registered? Sign In
        </Link>
      </div>

      <div className="mx-auto my-10 w-full max-w-md rounded-2xl border border-white/12 bg-[#191919] p-7">
        <Badge variant="bronze" className="mb-4">
          New Student Account
        </Badge>
        <h1 className="font-heading text-2xl font-semibold">
          Create your Career OS
        </h1>
        <p className="mt-1.5 text-sm text-[#B8B6B0]">
          Start with a calm 4-step profile so ORBIT adapts to your exact stage.
        </p>

        <form onSubmit={handleSignUp} className="mt-6 space-y-4">
          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-[#B8B6B0]">
              Full Name
            </label>
            <Input
              id="signup-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Reddy"
            />
          </div>
          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-xs font-medium text-[#B8B6B0]">
              Email Address
            </label>
            <Input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@domain.com"
            />
          </div>
          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-[#B8B6B0]">
              Password (8+ characters)
            </label>
            <Input
              id="signup-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-white/15 bg-[#242424] p-3 text-xs text-[#F5F4F0]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-lg border border-[#87958B]/40 bg-[#87958B]/12 p-3 text-xs text-[#F5F4F0]">
              {message}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up & Continue"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-[#85837E]">
          <div className="h-px flex-1 bg-white/10" />
          <span>NO KEYS? TRY ONBOARDING IN DEMO</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleStartLocalOnboarding}
        >
          Preview Onboarding Flow in Demo Mode
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <p className="text-center text-xs text-[#85837E]">
        Protected by Supabase Row Level Security when connected.
      </p>
    </div>
  );
}
