"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  Layers,
  Map,
  Sparkles,
  FolderKanban,
  Radar,
  ShieldCheck,
  CheckCircle2,
  GitBranch,
  Terminal,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { Reveal } from "@/components/ui/motion-primitives";
import { OrbitHeroVisual } from "@/components/landing/orbit-hero-visual";
import { useOrbit } from "@/components/providers/orbit-provider";

export function LandingPage() {
  const router = useRouter();
  const { enterDemoMode } = useOrbit();
  const [enteringDemo, setEnteringDemo] = React.useState(false);

  const handleEnterDemo = async (destination = "/dashboard") => {
    setEnteringDemo(true);
    try {
      await enterDemoMode();
      router.push(destination);
    } finally {
      setEnteringDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F4F0]">
      {/* Minimal Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101010]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <OrbitMark className="h-6 w-6" tone="light" />
            <span className="font-heading text-sm font-semibold tracking-[0.14em]">
              ORBIT AI
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-xs font-medium text-[#B8B6B0] md:flex font-ui"
          >
            <a href="#problem" className="hover:text-[#F5F4F0] transition-colors">
              The Problem
            </a>
            <a href="#how-it-works" className="hover:text-[#F5F4F0] transition-colors">
              How It Works
            </a>
            <a href="#roadmaps" className="hover:text-[#F5F4F0] transition-colors">
              Pathways
            </a>
            <a href="#assistant" className="hover:text-[#F5F4F0] transition-colors">
              Assistant
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Button
              size="sm"
              onClick={() => handleEnterDemo("/dashboard")}
              disabled={enteringDemo}
            >
              {enteringDemo ? "Loading Demo..." : "Live Demo"}
            </Button>
          </div>
        </div>
      </header>

      {/* 1. HERO (Obsidian) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#101010] pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <Badge variant="bronze" className="mb-6">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A99B83]" />
                  Career Operating System · PromptWars × Google for Developers
                </Badge>

                <h1 className="font-heading text-4xl font-semibold leading-[1.08] tracking-tight text-[#F5F4F0] sm:text-5xl lg:text-6xl whitespace-pre-line">
                  {"Your future deserves\na better direction."}
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-[#B8B6B0] sm:text-lg">
                  Discover your potential. Explore your possibilities. Build the
                  skills that move your future forward.
                </p>

                <p className="mt-3 text-xs tracking-wide text-[#85837E] font-ui">
                  &ldquo;Clarity for your future. Intelligence for every next step.&rdquo;
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <Button
                    size="lg"
                    onClick={() => handleEnterDemo("/dashboard/explorer")}
                    disabled={enteringDemo}
                  >
                    Explore Your Career
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <a href="#how-it-works">
                    <Button variant="outline" size="lg">
                      Discover ORBIT AI
                    </Button>
                  </a>
                  <Link href="/auth/signup">
                    <Button variant="ghost" size="lg">
                      Create Account
                    </Button>
                  </Link>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-7 max-w-lg">
                  <div>
                    <div className="font-mono-num text-xl font-semibold text-[#F5F4F0]">
                      13
                    </div>
                    <div className="mt-1 text-xs text-[#85837E]">
                      Career Domains
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num text-xl font-semibold text-[#F5F4F0]">
                      6 Stages
                    </div>
                    <div className="mt-1 text-xs text-[#85837E]">
                      Telangana Routes
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num text-xl font-semibold text-[#A99B83]">
                      15-Q
                    </div>
                    <div className="mt-1 text-xs text-[#85837E]">
                      RIASEC Compass
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.12}>
                <OrbitHeroVisual />
              </Reveal>
            </div>
          </div>

          {/* Premium Monochrome Dashboard Preview */}
          <Reveal delay={0.18}>
            <div className="mt-16 rounded-2xl border border-white/12 bg-[#191919] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#2B2B2B]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#2B2B2B]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#A99B83]" />
                  </div>
                  <span className="font-mono-num text-xs text-[#85837E]">
                    orbit.ai/dashboard — Demo Workspace: Aarav · Class 10 · Telangana
                  </span>
                </div>
                <Badge variant="sage">Sample Student Workspace</Badge>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-12">
                <div className="rounded-xl border border-white/10 bg-[#242424] p-5 md:col-span-5">
                  <div className="text-xs font-medium text-[#85837E] font-ui">
                    ACTIVE DIRECTION
                  </div>
                  <div className="mt-2 font-heading text-xl font-semibold text-[#F5F4F0]">
                    Artificial Intelligence
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8B6B0]">
                    TS SSC → Comparing TSBIE Intermediate MPC &amp; TS POLYCET CSE lateral entry.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#B8B6B0]">Employability Readiness</span>
                      <span className="font-mono-num text-[#F5F4F0]">54%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#101010]">
                      <div className="h-full w-[54%] rounded-full bg-[#A99B83]" />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#D5D3CD] bg-[#F5F4F0] p-5 text-[#171717] md:col-span-4">
                  <div className="text-xs font-medium text-[#62615D] font-ui">
                    ADAPTIVE WEEKLY PLANNER
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-semibold">
                    10 hrs / week
                  </div>
                  <p className="mt-1 text-xs text-[#62615D]">
                    9-day learning streak · 1 missed task auto-balanced
                  </p>
                  <div className="mt-4 space-y-2 border-t border-[#D5D3CD] pt-3 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#414E45]" />
                      <span>Python Control Flow &amp; Functions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#A99B83]" />
                      <span>Study Telemetry CSV Challenge</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#101010] p-5 md:col-span-3 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-medium text-[#85837E] font-ui">
                      CAREER DNA TOP TRAITS
                    </div>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#B8B6B0]">Investigative</span>
                        <span className="font-mono-num text-[#F5F4F0]">92</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B8B6B0]">Realistic</span>
                        <span className="font-mono-num text-[#F5F4F0]">81</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B8B6B0]">Conventional</span>
                        <span className="font-mono-num text-[#F5F4F0]">78</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => handleEnterDemo("/dashboard")}
                  >
                    Open Workspace
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. THE PROBLEM STUDENTS FACE (Warm Ivory) */}
      <section
        id="problem"
        className="border-b border-[#D5D3CD] bg-[#F5F4F0] py-20 text-[#171717] sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#62615D]">
                01 · The Problem Students Face
              </span>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                Ambition is everywhere. Clear direction is rare.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#62615D]">
                Most students make critical Class 10, Intermediate, Diploma, and
                degree decisions from disconnected rumors rather than structured
                intelligence.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Fragmented Guidance",
                body: "Entrance exams, polytechnic lateral routes, and real skill demands live in dozens of disconnected PDFs and hearsay.",
              },
              {
                title: "Certificates Without Proof",
                body: "Students collect passive video badges instead of building documented projects and measurable capabilities.",
              },
              {
                title: "Rigid Plans That Break",
                body: "When school exams collide with a busy week, static schedules collapse instead of intelligently adapting.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06}>
                <div className="h-full rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-6">
                  <div className="font-mono-num text-xs text-[#888780]">
                    0{idx + 1}
                  </div>
                  <h3 className="mt-3 font-heading text-lg font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#62615D]">
                    {item.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW ORBIT AI WORKS (Obsidian) */}
      <section
        id="how-it-works"
        className="border-b border-white/10 bg-[#101010] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#A99B83]">
                  02 · How ORBIT AI Works
                </span>
                <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                  One calm operating system from first curiosity to launch.
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#B8B6B0]">
                Every module reads from the same student context—your strengths,
                hours, projects, and goals.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: Compass,
                title: "Understand",
                desc: "Capture education stage, weekly capacity, and your 15-question Career DNA interest profile.",
              },
              {
                step: "02",
                icon: Map,
                title: "Explore",
                desc: "Compare up to 3 career paths side by side across Class 10, Intermediate, Polytechnic, ITI & B.Tech.",
              },
              {
                step: "03",
                icon: Layers,
                title: "Build",
                desc: "Follow adaptive weekly roadmaps, resolve skill dependencies, and ship portfolio-grade projects.",
              },
              {
                step: "04",
                icon: Sparkles,
                title: "Launch",
                desc: "Track opportunities, generate grounded ATS-ready resumes, and rehearse interviews with ORBIT AI.",
              },
            ].map((stage, i) => {
              const Icon = stage.icon;
              return (
                <Reveal key={stage.step} delay={i * 0.05}>
                  <div className="h-full rounded-xl border border-white/10 bg-[#191919] p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs text-[#A99B83]">
                        {stage.step}
                      </span>
                      <Icon className="h-4 w-4 text-[#B8B6B0]" />
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-semibold">
                      {stage.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8B6B0]">
                      {stage.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CAREER DISCOVERY (Warm Ivory) */}
      <section className="border-b border-[#D5D3CD] bg-[#F5F4F0] py-20 text-[#171717] sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#62615D]">
                03 · Career Discovery &amp; DNA
              </span>
              <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                Clarity without{" "}
                <span className="font-editorial italic font-normal">
                  guesswork
                </span>
                .
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#62615D]">
                Our 15-question RIASEC-inspired Career DNA maps analytical
                thinking, hands-on curiosity, creativity, communication, and
                leadership into transparent career family alignments.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-[#171717]">
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#5D523E]" />
                  Explicitly non-clinical—built to widen horizons, never box you in
                </li>
                <li className="flex items-center gap-2.5">
                  <GitBranch className="h-4 w-4 text-[#5D523E]" />
                  What-If Career Simulator calculates exact skill transfer before switching
                </li>
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-[#D5D3CD] bg-[#FFFFFF] p-6">
                <div className="flex items-center justify-between border-b border-[#E5E3DD] pb-4">
                  <span className="font-heading text-sm font-semibold">
                    Sample RIASEC Signal Breakdown
                  </span>
                  <Badge variant="light">Non-Clinical Compass</Badge>
                </div>
                <div className="mt-5 space-y-3.5">
                  {[
                    { label: "Investigative · Analytical", score: 92 },
                    { label: "Realistic · Hands-On Builder", score: 81 },
                    { label: "Conventional · Structured Systems", score: 78 },
                    { label: "Artistic · Design & Synthesis", score: 66 },
                    { label: "Enterprising · Initiative", score: 64 },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs font-medium">
                        <span>{row.label}</span>
                        <span className="font-mono-num">{row.score}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E5E3DD]">
                        <div
                          className="h-full rounded-full bg-[#171717]"
                          style={{ width: `${row.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. INTELLIGENT CAREER ROADMAPS (Obsidian) */}
      <section
        id="roadmaps"
        className="border-b border-white/10 bg-[#101010] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#A99B83]">
              04 · Intelligent Career Roadmaps
            </span>
            <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl max-w-2xl">
              Built for Indian &amp; Telangana educational pathways.
            </h2>
            <p className="mt-4 max-w-2xl text-base text-[#B8B6B0]">
              Compare Class 10, Intermediate (TSBIE), Polytechnic (TS POLYCET),
              ITI trades, Diploma lateral entry (TG ECET), and B.Tech routes
              side by side—with verified official portals and zero fabricated
              cutoff claims.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                stage: "Class 10 · TS SSC / CBSE",
                desc: "Build core math, science, and first Python / CAD habits while every stream stays open.",
              },
              {
                stage: "Intermediate · TSBIE MPC / BiPC / MEC",
                desc: "Map subject combinations cleanly to TG EAPCET, JEE, NEET, UCEED, CA, or DOST degrees.",
              },
              {
                stage: "Polytechnic & ITI · SBTET Telangana",
                desc: "Explore hands-on 3-year diplomas, practical trades, and lateral-entry university bridges.",
              },
            ].map((route, i) => (
              <Reveal key={route.stage} delay={i * 0.06}>
                <div className="rounded-xl border border-white/10 bg-[#191919] p-6">
                  <div className="font-mono-num text-xs text-[#87958B]">
                    VERIFIED ROUTE FRAMEWORK
                  </div>
                  <h3 className="mt-3 font-heading text-base font-semibold">
                    {route.stage}
                  </h3>
                  <p className="mt-2 text-sm text-[#B8B6B0] leading-relaxed">
                    {route.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. LEARNING & SKILL DEVELOPMENT (Warm Ivory) */}
      <section className="border-b border-[#D5D3CD] bg-[#F5F4F0] py-20 text-[#171717] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <Reveal>
                <div className="rounded-2xl border border-[#D5D3CD] bg-[#FFFFFF] p-6">
                  <div className="flex items-center justify-between text-xs text-[#62615D]">
                    <span className="font-mono-num">SKILL DEPENDENCY &amp; PLANNER</span>
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="mt-4 space-y-3">
                    <div className="rounded-lg border border-[#E5E3DD] bg-[#F5F4F0] p-3.5 text-sm">
                      <div className="flex items-center justify-between font-medium">
                        <span>Linear Algebra &amp; Probability</span>
                        <span className="font-mono-num text-xs text-[#62615D]">
                          46 / 80%
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#E5E3DD] bg-[#F5F4F0] p-3.5 text-sm">
                      <div className="flex items-center justify-between font-medium">
                        <span>Python Programming</span>
                        <span className="font-mono-num text-xs text-[#414E45]">
                          58 / 85%
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#171717] bg-[#171717] p-3.5 text-sm text-[#F5F4F0]">
                      <div className="flex items-center justify-between font-medium">
                        <span>Missed Task Auto-Recalculation</span>
                        <span className="font-mono-num text-xs text-[#A99B83]">
                          10h/wk Budget
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-6">
              <Reveal delay={0.08}>
                <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#62615D]">
                  05 · Learning &amp; Skill Development
                </span>
                <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                  Realistic weekly plans that respect your school hours.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#62615D]">
                  Visual skill dependency maps show what unlocks what. Miss a
                  study sprint during exams? One click recalculates upcoming
                  weeks around your real available hours without guilt.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PROJECT STUDIO (Obsidian) */}
      <section className="border-b border-white/10 bg-[#101010] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <Reveal>
                <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#A99B83]">
                  06 · Project Studio
                </span>
                <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                  Turn skills into verifiable proof of work.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8B6B0]">
                  Generate project scopes calibrated to your exact skill level,
                  preferred stack, and available weekends—complete with problem
                  statements, development stages, and portfolio tracking.
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-6">
              <Reveal delay={0.1}>
                <div className="rounded-2xl border border-white/10 bg-[#191919] p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#A99B83] font-mono-num">
                      <FolderKanban className="h-4 w-4" />
                      PROJECT BLUEPRINT
                    </div>
                    <Badge variant="dark">Beginner · 2 Weeks</Badge>
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-semibold">
                    TS Exam &amp; Study Cadence Assistant
                  </h3>
                  <p className="mt-2 text-sm text-[#B8B6B0]">
                    Balances Class 10 board revision with Python practice
                    without burnout.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["Python", "TypeScript", "Next.js", "JSON Schema"].map((t) => (
                      <Badge key={t} variant="darkMuted">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OPPORTUNITY DISCOVERY (Warm Ivory) */}
      <section className="border-b border-[#D5D3CD] bg-[#F5F4F0] py-20 text-[#171717] sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#62615D]">
                  07 · Opportunity Radar
                </span>
                <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                  Discover real hackathons, scholarships, and fellowships.
                </h2>
              </div>
              <Badge variant="light">
                <Radar className="h-3.5 w-3.5" />
                Verified &amp; Clearly Labeled Entries
              </Badge>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { cat: "Hackathons", title: "Smart India Hackathon", tag: "Verified Program" },
              { cat: "Competitions", title: "INSPIRE Awards – MANAK", tag: "Verified Program" },
              { cat: "Scholarships", title: "National Scholarship Portal", tag: "Verified Program" },
              { cat: "Open-source", title: "Google Summer of Code Prep", tag: "Verified Program" },
            ].map((opp, idx) => (
              <Reveal key={opp.title} delay={idx * 0.05}>
                <div className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-5">
                  <div className="text-xs font-medium text-[#888780]">{opp.cat}</div>
                  <h3 className="mt-2 font-heading text-base font-semibold">
                    {opp.title}
                  </h3>
                  <div className="mt-4">
                    <Badge variant="sageLight">{opp.tag}</Badge>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. AI CAREER ASSISTANT (Obsidian) */}
      <section
        id="assistant"
        className="border-b border-white/10 bg-[#101010] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <Reveal>
                <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#A99B83]">
                  08 · ORBIT Personal AI Agent
                </span>
                <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                  Context-aware guidance powered by Gemini.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8B6B0]">
                  Unlike generic chat boxes, ORBIT AI already understands your
                  profile, Career DNA scores, completed projects, skill gaps,
                  and saved opportunities—returning structured, honest advice
                  with transparent fallback reliability.
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <div className="rounded-2xl border border-white/12 bg-[#191919] p-6">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3 text-xs text-[#85837E] font-mono-num">
                    <Terminal className="h-3.5 w-3.5 text-[#A99B83]" />
                    ORBIT AI AGENT · CONTEXT LINKED
                  </div>
                  <div className="mt-4 space-y-4 text-sm">
                    <div className="rounded-xl bg-[#242424] p-4 text-[#F5F4F0]">
                      &ldquo;I missed two Python tasks during school tests. Should I
                      switch away from Artificial Intelligence?&rdquo;
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 text-[#B8B6B0] leading-relaxed">
                      <div className="mb-2 text-xs font-medium text-[#A99B83]">
                        ORBIT AI · ADAPTIVE RESPONSE
                      </div>
                      Missing two sprint tasks during exams is a scheduling
                      collision—not a capability mismatch. Your Investigative
                      score (92) aligns strongly with AI. Keep your goal, trigger
                      Schedule Recalculation for your 10h/week pace, and shift
                      the CSV challenge into Saturday&rsquo;s sprint.
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FINAL CALL TO ACTION (Warm Ivory) */}
      <section className="border-b border-[#D5D3CD] bg-[#F5F4F0] py-24 text-[#171717]">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Reveal>
            <span className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#62615D]">
              Begin Your Direction
            </span>
            <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
              Step out of confusion into{" "}
              <span className="font-editorial italic font-normal">
                deliberate momentum
              </span>
              .
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-[#62615D]">
              Explore ORBIT AI immediately in Demo Mode as Aarav (Class 10 ·
              Telangana) or create your own personal Career Operating System.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button
                variant="dark"
                size="lg"
                onClick={() => handleEnterDemo("/dashboard")}
                disabled={enteringDemo}
              >
                {enteringDemo ? "Opening Demo..." : "Enter Demo Mode as Aarav"}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link href="/auth/signup">
                <Button variant="outlineLight" size="lg">
                  Create Student Account
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 11. FOOTER (Obsidian) */}
      <footer className="bg-[#101010] py-12 text-[#85837E]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5 text-[#F5F4F0]">
              <OrbitMark className="h-5 w-5" tone="light" />
              <span className="font-heading text-sm font-semibold tracking-[0.12em]">
                ORBIT AI
              </span>
            </div>
            <p className="mt-2 text-xs">
              Your Career. Your Direction. — Clarity for your future.
              Intelligence for every next step.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs">
            <Link href="/auth/login" className="hover:text-[#F5F4F0]">
              Sign In
            </Link>
            <Link href="/auth/signup" className="hover:text-[#F5F4F0]">
              Sign Up
            </Link>
            <button
              type="button"
              onClick={() => handleEnterDemo("/dashboard")}
              className="hover:text-[#F5F4F0] cursor-pointer"
            >
              Demo Mode
            </button>
            <span className="text-[#595854]">
              PromptWars × Google for Developers × Hack2Skill
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
