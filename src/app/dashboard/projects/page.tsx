"use client";

import * as React from "react";
import { ExternalLink, FolderGit2, Globe, Sparkles, CheckSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { CAREER_CATALOG } from "@/data/career-catalog";
import { buildAgentContext } from "@/lib/ai/context-builder";

export default function ProjectStudioPage() {
  const { state, addProject, updateProject, toggleProjectStage } = useOrbit();

  const [goalId, setGoalId] = React.useState(state.profile.primaryCareerGoalId);
  const [preferredTech, setPreferredTech] = React.useState("Python, Next.js");
  const [difficulty, setDifficulty] = React.useState<
    "Beginner" | "Intermediate" | "Advanced"
  >("Beginner");
  const [availableHours, setAvailableHours] = React.useState(12);
  const [generating, setGenerating] = React.useState(false);
  const [genMessage, setGenMessage] = React.useState<string | null>(null);

  const handleGenerateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGenMessage(null);
    try {
      const res = await fetch("/api/ai/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId,
          preferredTech,
          difficulty,
          availableHours,
          context: buildAgentContext(state),
        }),
      });
      const data = await res.json();
      if (res.ok && data.title) {
        addProject({
          title: data.title,
          problemStatement: data.problemStatement,
          description: data.description,
          techStack: data.techStack ?? [],
          requiredSkills: data.requiredSkills ?? [],
          developmentStages: data.developmentStages ?? [],
          difficulty,
          estimatedDuration: data.estimatedDuration ?? `${availableHours} hrs`,
          expectedResult: data.expectedResult ?? "",
          status: "planned",
          progressPercentage: 0,
          githubUrl: "",
          liveUrl: "",
          featuredInPortfolio: true,
        });
        setGenMessage(
          `Added "${data.title}" (${data.provider === "gemini" ? "Gemini AI" : "Offline Structured Fallback"}).`
        );
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
          AI Project Architect &amp; Portfolio Tracker
        </span>
        <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
          Project Studio
        </h1>
        <p className="mt-1 text-sm text-[#B8B6B0]">
          Generate scoped builds calibrated to your skills, time budget, and career goal—then track stages, GitHub links, and portfolio status.
        </p>
      </div>

      {/* Generator Panel */}
      <Card tone="ivory">
        <CardHeader>
          <CardTitle className="text-[#171717] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#5D523E]" />
            Generate Tailored Project Proposal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleGenerateProject}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
          >
            <div>
              <label className="mb-1 block text-xs text-[#62615D]">
                Career Target
              </label>
              <Select
                surface="light"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
              >
                {CAREER_CATALOG.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#62615D]">
                Preferred Tech
              </label>
              <Input
                surface="light"
                value={preferredTech}
                onChange={(e) => setPreferredTech(e.target.value)}
                placeholder="Python, FastAPI, React"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#62615D]">
                Difficulty
              </label>
              <Select
                surface="light"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(
                    e.target.value as "Beginner" | "Intermediate" | "Advanced"
                  )
                }
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#62615D]">
                Time Budget (hrs)
              </label>
              <Input
                surface="light"
                type="number"
                min={4}
                max={120}
                value={availableHours}
                onChange={(e) => setAvailableHours(Number(e.target.value))}
              />
            </div>
            <Button type="submit" variant="dark" disabled={generating}>
              {generating ? "Generating..." : "Generate Project"}
            </Button>
          </form>

          {genMessage && (
            <div className="mt-4 rounded-lg border border-[#87958B]/40 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#171717]">
              {genMessage}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active & Planned Projects */}
      <div className="grid gap-6 lg:grid-cols-2">
        {state.projects.map((proj) => (
          <Card key={proj.id} tone="charcoal" className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="bronze">{proj.difficulty}</Badge>
                  <Badge variant="darkMuted">{proj.estimatedDuration}</Badge>
                </div>
                <span className="font-mono-num text-xs text-[#A99B83]">
                  {proj.progressPercentage}% Complete
                </span>
              </div>
              <CardTitle className="mt-3 text-lg">{proj.title}</CardTitle>
              <Progress
                value={proj.progressPercentage}
                className="mt-2.5"
                label={`${proj.title} progress`}
              />
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#101010] p-3.5 text-xs">
                <div className="font-semibold text-[#A99B83]">
                  Problem Statement
                </div>
                <p className="mt-1 leading-relaxed text-[#B8B6B0]">
                  {proj.problemStatement}
                </p>
              </div>

              <p className="text-xs leading-relaxed text-[#B8B6B0]">
                {proj.description}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {proj.techStack.map((tech) => (
                  <Badge key={tech} variant="dark">
                    {tech}
                  </Badge>
                ))}
                {proj.requiredSkills.map((sk) => (
                  <Badge key={sk} variant="sage">
                    {sk}
                  </Badge>
                ))}
              </div>

              {/* Interactive Stages */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#F5F4F0]">
                  <CheckSquare className="h-3.5 w-3.5 text-[#A99B83]" />
                  Development Stages
                </div>
                {proj.developmentStages.map((st, idx) => (
                  <label
                    key={st.stage}
                    className="flex items-start gap-2.5 rounded-lg bg-[#242424] px-3 py-2 text-xs cursor-pointer hover:bg-[#2B2B2B]"
                  >
                    <input
                      type="checkbox"
                      checked={st.done}
                      onChange={() => toggleProjectStage(proj.id, idx)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#A99B83] cursor-pointer"
                    />
                    <div>
                      <div
                        className={`font-medium ${
                          st.done ? "line-through text-[#85837E]" : "text-[#F5F4F0]"
                        }`}
                      >
                        {st.stage}
                      </div>
                      <div className="text-[#85837E]">{st.deliverable}</div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="rounded-lg border border-white/10 bg-[#101010] p-3 text-xs text-[#85837E]">
                <strong className="text-[#F5F4F0]">Expected Result:</strong>{" "}
                {proj.expectedResult}
              </div>

              {/* GitHub + Portfolio Integration */}
              <div className="grid gap-2.5 sm:grid-cols-2 border-t border-white/10 pt-3">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[11px] text-[#85837E]">
                    <FolderGit2 className="h-3 w-3" /> GitHub Repository URL
                  </label>
                  <Input
                    value={proj.githubUrl}
                    onChange={(e) =>
                      updateProject(proj.id, { githubUrl: e.target.value })
                    }
                    placeholder="https://github.com/username/repo"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs text-[#B8B6B0] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={proj.featuredInPortfolio}
                        onChange={(e) =>
                          updateProject(proj.id, {
                            featuredInPortfolio: e.target.checked,
                          })
                        }
                        className="accent-[#A99B83]"
                      />
                      Include in Portfolio &amp; Resume
                    </label>
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#A99B83] hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageTransition>
  );
}
