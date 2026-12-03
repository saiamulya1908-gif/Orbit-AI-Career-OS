"use client";

import * as React from "react";
import { Building2, CheckCircle2, MessageSquareCode, Plus, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { getCareerById } from "@/data/career-catalog";
import { calculateEmployabilityReadiness } from "@/data/demo-student";
import { buildAgentContext } from "@/lib/ai/context-builder";
import { ApplicationEntry } from "@/types/orbit";

const TECHNICAL_QUESTIONS = [
  "Explain a technical project you built and one bug or limitation you encountered while building it.",
  "How do you decide which features or variables actually matter when solving a problem?",
  "If a script or algorithm fails on unexpected input, how do you systematically isolate the root cause?",
];

const HR_QUESTIONS = [
  "Tell me about a time you balanced competing school deadlines with a personal learning goal.",
  "Why does your chosen career direction interest you, and how do you test whether you enjoy it?",
  "Describe a moment when feedback changed how you approached a task or team project.",
];

export default function LaunchpadPage() {
  const { state, addApplication, updateApplicationStatus } = useOrbit();
  const activeCareer = getCareerById(state.profile.primaryCareerGoalId);
  const readiness = calculateEmployabilityReadiness(state);

  const [mode, setMode] = React.useState<"Technical" | "HR">("Technical");
  const [questionIdx, setQuestionIdx] = React.useState(0);
  const [answer, setAnswer] = React.useState("");
  const [coaching, setCoaching] = React.useState<{
    clarityScore: number;
    strengths: string[];
    improvements: string[];
    modelOutline: string;
    provider: "gemini" | "fallback";
  } | null>(null);
  const [coachingLoading, setCoachingLoading] = React.useState(false);

  const [newTitle, setNewTitle] = React.useState("");
  const [newOrg, setNewOrg] = React.useState("");
  const [newRoleType, setNewRoleType] = React.useState("Internship");
  const [newDeadline, setNewDeadline] = React.useState("2027-03-01");

  const [companyFocus, setCompanyFocus] = React.useState(
    "Researching an organization's core product, recent open-source/engineering blog, and beginner role skills before applying."
  );

  const questions = mode === "Technical" ? TECHNICAL_QUESTIONS : HR_QUESTIONS;
  const currentQuestion = questions[questionIdx % questions.length];

  const handleInterviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setCoachingLoading(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion,
          answer,
          mode,
          context: buildAgentContext(state),
        }),
      });
      const data = await res.json();
      if (res.ok && typeof data.clarityScore === "number") {
        setCoaching(data);
      }
    } finally {
      setCoachingLoading(false);
    }
  };

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOrg.trim()) return;
    addApplication({
      title: newTitle.trim(),
      organization: newOrg.trim(),
      roleType: newRoleType,
      status: "researching",
      deadline: newDeadline,
      officialUrl: "",
      notes: "",
    });
    setNewTitle("");
    setNewOrg("");
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
          Readiness Index · Role Fit · Interview Practice · Applications
        </span>
        <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
          Career Launchpad
        </h1>
        <p className="mt-1 text-sm text-[#B8B6B0]">
          Transparent employability readiness criteria, internship &amp; job tracking, company research, and structured interview practice.
        </p>
      </div>

      {/* Employability Readiness + Role Matching */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card tone="ivory" className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[#171717]">
                Employability Readiness
              </CardTitle>
              <p className="mt-1 text-xs text-[#62615D]">
                Transparent weighted formula (never opaque scoring)
              </p>
            </div>
            <div className="font-mono-num text-3xl font-semibold text-[#171717]">
              {readiness.overall}%
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {readiness.breakdown.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] p-3"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#171717]">
                  <span>
                    {item.label}{" "}
                    <span className="text-[#888780]">({item.weight})</span>
                  </span>
                  <span className="font-mono-num">{item.score}%</span>
                </div>
                <Progress
                  value={item.score}
                  surface="light"
                  accent="obsidian"
                  className="mt-2"
                  label={item.label}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card tone="charcoal" className="lg:col-span-7">
          <CardHeader>
            <CardTitle>
              Career Role Matching — {activeCareer.title}
            </CardTitle>
            <p className="mt-1 text-xs text-[#85837E]">
              Target roles in your direction compared against your current skill baseline
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {activeCareer.careerPossibilities.map((role, idx) => {
                const matchScore = Math.max(42, Math.min(92, readiness.overall + 8 - idx * 5));
                return (
                  <div
                    key={role}
                    className="rounded-xl border border-white/10 bg-[#101010] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#F5F4F0]">
                        {role}
                      </span>
                      <Badge variant="bronze">{matchScore}% fit</Badge>
                    </div>
                    <Progress
                      value={matchScore}
                      className="mt-3"
                      accent="sage"
                      label={role}
                    />
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-[#242424] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F4F0]">
                <Building2 className="h-4 w-4 text-[#A99B83]" />
                Company &amp; Organization Research Notes
              </div>
              <Textarea
                value={companyFocus}
                onChange={(e) => setCompanyFocus(e.target.value)}
                className="mt-2.5 min-h-[68px] text-xs"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Application Tracker + Interview Simulator */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Internship & Job Application Tracker */}
        <Card tone="charcoal" className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Internship &amp; Opportunity Tracker</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddApplication} className="grid gap-2.5 sm:grid-cols-12">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Role or program title"
                className="sm:col-span-5"
              />
              <Input
                value={newOrg}
                onChange={(e) => setNewOrg(e.target.value)}
                placeholder="Organization"
                className="sm:col-span-4"
              />
              <Select
                value={newRoleType}
                onChange={(e) => setNewRoleType(e.target.value)}
                className="sm:col-span-3"
              >
                <option value="Internship">Internship</option>
                <option value="Job">Entry Job</option>
                <option value="Fellowship">Fellowship</option>
                <option value="Competition">Competition</option>
              </Select>
              <Input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="sm:col-span-5"
              />
              <Button type="submit" variant="secondary" size="sm" className="sm:col-span-7">
                <Plus className="h-3.5 w-3.5" />
                Add to Tracker
              </Button>
            </form>

            <div className="space-y-2.5">
              {state.applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#101010] p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="darkMuted">{app.roleType}</Badge>
                      <span className="font-mono-num text-[11px] text-[#85837E]">
                        {app.deadline}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-[#F5F4F0]">
                      {app.title}
                    </div>
                    <div className="text-xs text-[#85837E]">{app.organization}</div>
                  </div>

                  <Select
                    aria-label={`Status for ${app.title}`}
                    value={app.status}
                    onChange={(e) =>
                      updateApplicationStatus(
                        app.id,
                        e.target.value as ApplicationEntry["status"]
                      )
                    }
                    className="w-full sm:w-36 h-8 text-xs"
                  >
                    <option value="researching">Researching</option>
                    <option value="preparing">Preparing</option>
                    <option value="applied">Applied</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="offer">Offer</option>
                    <option value="closed">Closed</option>
                  </Select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Interview Practice */}
        <Card tone="charcoal" className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquareCode className="h-4 w-4 text-[#A99B83]" />
              Interview Practice
            </CardTitle>
            <div className="flex gap-1.5">
              {(["Technical", "HR"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setCoaching(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-ui cursor-pointer ${
                    mode === m
                      ? "bg-[#F5F4F0] text-[#171717] font-medium"
                      : "bg-[#242424] text-[#B8B6B0]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
              <div className="flex items-center justify-between text-[11px] text-[#85837E]">
                <span>
                  {mode} Prompt {(questionIdx % questions.length) + 1} of {questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuestionIdx((i) => i + 1);
                    setAnswer("");
                    setCoaching(null);
                  }}
                  className="text-[#A99B83] hover:underline cursor-pointer"
                >
                  Next Prompt →
                </button>
              </div>
              <p className="mt-2 font-heading text-sm font-medium text-[#F5F4F0]">
                {currentQuestion}
              </p>
            </div>

            <form onSubmit={handleInterviewSubmit} className="space-y-3">
              <Textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Draft your spoken response cleanly here (Situation, technical choices, trade-offs)..."
              />
              <Button type="submit" disabled={coachingLoading || !answer.trim()}>
                <Sparkles className="h-3.5 w-3.5" />
                {coachingLoading ? "Evaluating Answer..." : "Get Interview Coaching"}
              </Button>
            </form>

            {coaching && (
              <div className="rounded-xl border border-[#D5D3CD] bg-[#F5F4F0] p-4 text-xs text-[#171717] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    Coaching Breakdown ({coaching.provider === "gemini" ? "Gemini AI" : "Structured Rubric"})
                  </span>
                  <Badge variant="bronzeLight">
                    Clarity: {coaching.clarityScore}%
                  </Badge>
                </div>
                {coaching.strengths.map((s) => (
                  <div key={s} className="flex items-center gap-1.5 text-[#414E45]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{s}</span>
                  </div>
                ))}
                <div className="border-t border-[#D5D3CD] pt-2">
                  <div className="font-semibold">Improvements:</div>
                  <ul className="mt-1 space-y-1 text-[#62615D]">
                    {coaching.improvements.map((imp) => (
                      <li key={imp}>• {imp}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-[#FFFFFF] p-2.5 text-[#171717]">
                  <strong>Recommended Structure:</strong> {coaching.modelOutline}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
