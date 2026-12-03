"use client";

import * as React from "react";
import { Download, Plus, Sparkles, CheckCircle2, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { exportResumeToPdf } from "@/lib/pdf/resume-pdf";
import { buildAgentContext } from "@/lib/ai/context-builder";

export default function IdentityBuilderPage() {
  const { state, updateResume } = useOrbit();
  const [evaluating, setEvaluating] = React.useState(false);
  const [atsResult, setAtsResult] = React.useState<{
    atsScore: number;
    feedback: string[];
    linkedinSuggestions: string[];
    introPitch: string;
    provider: "gemini" | "fallback";
  } | null>(null);

  const [newAch, setNewAch] = React.useState("");

  const handleEvaluate = async () => {
    setEvaluating(true);
    try {
      const res = await fetch("/api/ai/identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: state.resume.headline,
          summary: state.resume.summary,
          achievements: state.resume.achievements,
          skills: state.skills.map((s) => s.name),
          projects: state.projects
            .filter((p) => p.featuredInPortfolio)
            .map((p) => p.title),
          context: buildAgentContext(state),
        }),
      });
      const data = await res.json();
      if (res.ok && typeof data.atsScore === "number") {
        setAtsResult(data);
        if (data.linkedinSuggestions?.length || data.introPitch) {
          updateResume({
            linkedinSuggestions:
              data.linkedinSuggestions ?? state.resume.linkedinSuggestions,
            introPitch: data.introPitch ?? state.resume.introPitch,
          });
        }
      }
    } finally {
      setEvaluating(false);
    }
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAch.trim()) return;
    updateResume({
      achievements: [...state.resume.achievements, newAch.trim()],
    });
    setNewAch("");
  };

  const featuredProjects = state.projects.filter((p) => p.featuredInPortfolio);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            AI Resume, ATS Feedback, Portfolio &amp; PDF Export
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Professional Identity Builder
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Craft an authentic student resume, get transparent ATS feedback, generate a personal introduction, and export clean PDF—without ever fabricating credentials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="bronze"
            size="sm"
            onClick={handleEvaluate}
            disabled={evaluating}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {evaluating ? "Evaluating..." : "Run ATS & Intro Analysis"}
          </Button>
          <Button size="sm" onClick={() => exportResumeToPdf(state)}>
            <Download className="h-3.5 w-3.5" />
            Export Resume PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Editor */}
        <div className="space-y-5 lg:col-span-6">
          <Card tone="charcoal">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Resume Content &amp; Template</CardTitle>
              <div className="flex gap-1.5">
                {(["editorial", "technical"] as const).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => updateResume({ template: tpl })}
                    className={`rounded-md px-2.5 py-1 text-xs capitalize font-ui cursor-pointer ${
                      state.resume.template === tpl
                        ? "bg-[#F5F4F0] text-[#171717] font-medium"
                        : "bg-[#242424] text-[#B8B6B0]"
                    }`}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#B8B6B0]">
                  Headline
                </label>
                <Input
                  value={state.resume.headline}
                  onChange={(e) => updateResume({ headline: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#B8B6B0]">
                  Summary (Grounded in real study &amp; projects)
                </label>
                <Textarea
                  value={state.resume.summary}
                  onChange={(e) => updateResume({ summary: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#B8B6B0]">
                  Personal Introduction Pitch
                </label>
                <Textarea
                  value={state.resume.introPitch}
                  onChange={(e) => updateResume({ introPitch: e.target.value })}
                />
              </div>

              <div className="border-t border-white/10 pt-3">
                <label className="mb-2 block text-xs text-[#B8B6B0]">
                  Verified Achievements / Milestones
                </label>
                <ul className="space-y-1.5 text-xs text-[#F5F4F0] mb-3">
                  {state.resume.achievements.map((a, i) => (
                    <li
                      key={`${a}-${i}`}
                      className="flex items-center justify-between rounded-lg bg-[#101010] px-3 py-2"
                    >
                      <span>• {a}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateResume({
                            achievements: state.resume.achievements.filter(
                              (_, idx) => idx !== i
                            ),
                          })
                        }
                        className="text-[#85837E] hover:text-[#F5F4F0] cursor-pointer"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
                <form onSubmit={handleAddAchievement} className="flex gap-2">
                  <Input
                    value={newAch}
                    onChange={(e) => setNewAch(e.target.value)}
                    placeholder="Add a verified school competition or project milestone..."
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* ATS Feedback & LinkedIn Suggestions */}
          <Card tone="charcoal">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>ATS Feedback &amp; LinkedIn / GitHub Polish</CardTitle>
              {atsResult && (
                <Badge variant="bronze">
                  ATS Readiness: {atsResult.atsScore}%
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {atsResult ? (
                <>
                  <div className="space-y-2">
                    <div className="font-semibold text-[#F5F4F0]">
                      ATS Observations ({atsResult.provider === "gemini" ? "Gemini AI" : "Rule Engine"})
                    </div>
                    {atsResult.feedback.map((f) => (
                      <div
                        key={f}
                        className="flex items-start gap-2 rounded-lg bg-[#101010] p-2.5 text-[#B8B6B0]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A99B83]" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-[#85837E]">
                  Click &ldquo;Run ATS &amp; Intro Analysis&rdquo; above for live feedback on structure, keywords, and honest clarity.
                </p>
              )}

              <div className="border-t border-white/10 pt-3 space-y-2">
                <div className="font-semibold text-[#F5F4F0]">
                  LinkedIn &amp; Portfolio Guidance
                </div>
                {state.resume.linkedinSuggestions.map((s) => (
                  <p key={s} className="text-[#B8B6B0]">
                    • {s}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Live Monochrome Document Preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#D5D3CD] bg-[#FFFFFF] p-7 text-[#171717] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5E3DD] pb-4">
              <div>
                <h2
                  className={`text-2xl font-semibold ${
                    state.resume.template === "editorial"
                      ? "font-editorial"
                      : "font-heading tracking-tight"
                  }`}
                >
                  {state.profile.fullName}
                </h2>
                <p className="mt-1 text-xs text-[#62615D]">
                  {state.resume.headline}
                </p>
                <p className="mt-1 font-mono-num text-[11px] text-[#888780]">
                  {state.profile.location} · {state.profile.email}
                </p>
              </div>
              <Badge variant="lightOutline">
                <FileText className="h-3 w-3" />
                {state.resume.template}
              </Badge>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <section>
                <h3 className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888780]">
                  Summary
                </h3>
                <p className="mt-1.5 leading-relaxed text-[#171717]">
                  {state.resume.summary}
                </p>
              </section>

              <section>
                <h3 className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888780]">
                  Education
                </h3>
                <div className="mt-2 space-y-2">
                  {state.resume.education.map((ed) => (
                    <div key={ed.institution}>
                      <div className="flex justify-between font-semibold">
                        <span>{ed.institution}</span>
                        <span className="font-mono-num text-[#62615D]">
                          {ed.period}
                        </span>
                      </div>
                      <div className="text-[#62615D]">
                        {ed.qualification} — {ed.highlights}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888780]">
                  Skills
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {state.skills.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-md border border-[#E5E3DD] bg-[#F5F4F0] px-2 py-0.5 text-[11px]"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888780]">
                  Featured Portfolio Projects
                </h3>
                <div className="mt-2 space-y-2.5">
                  {featuredProjects.map((p) => (
                    <div key={p.id}>
                      <div className="flex justify-between font-semibold">
                        <span>{p.title}</span>
                        <span className="font-mono-num text-[#62615D]">
                          {p.techStack.slice(0, 3).join(", ")}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#62615D]">{p.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#888780]">
                  Verified Highlights
                </h3>
                <ul className="mt-1.5 space-y-1 text-[#171717]">
                  {state.resume.achievements.map((a, idx) => (
                    <li key={`${a}-${idx}`}>• {a}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
