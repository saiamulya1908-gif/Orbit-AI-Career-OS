"use client";

import * as React from "react";
import { CalendarSync, CheckCircle2, ExternalLink, Plus, Network, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { getCareerById } from "@/data/career-catalog";
import { buildAgentContext } from "@/lib/ai/context-builder";
import { formatShortDate } from "@/lib/utils";
import { LearningTask } from "@/types/orbit";

export default function RoadmapPage() {
  const {
    state,
    toggleRoadmapTask,
    recalculateSchedule,
    addRoadmapTask,
    addRoadmapTasksBatch,
    updateSkillProficiency,
  } = useOrbit();

  const activeCareer = getCareerById(state.profile.primaryCareerGoalId);
  const [recalcNotice, setRecalcNotice] = React.useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = React.useState(false);
  const [aiError, setAiError] = React.useState<string | null>(null);
  const [sprintPlan, setSprintPlan] = React.useState<{
    summary: string;
    provider: "gemini" | "fallback";
    quotaExhausted?: boolean;
    tasks: {
      title: string;
      description: string;
      phase: LearningTask["phase"];
      priority: "High" | "Medium" | "Normal";
      weekNumber: number;
      estimatedHours: number;
      dueDate: string;
    }[];
  } | null>(null);
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState("");
  const [newHours, setNewHours] = React.useState(2);
  const [newPhase, setNewPhase] =
    React.useState<LearningTask["phase"]>("Core Mastery");

  const missedCount = state.roadmapTasks.filter(
    (t) => t.missed && !t.completed
  ).length;
  const completedCount = state.roadmapTasks.filter((t) => t.completed).length;

  const handleRecalculate = () => {
    const moved = recalculateSchedule();
    setRecalcNotice(
      `Balanced ${moved > 0 ? moved + " missed and " : ""}upcoming tasks cleanly into your ${state.profile.weeklyStudyHours} hrs/week pace.`
    );
  };

  const handleAiGenerateRoadmap = async () => {
    setAiGenerating(true);
    setRecalcNotice(null);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: state.profile.primaryCareerGoalId || "artificial-intelligence",
          context: buildAgentContext(state),
        }),
      });

      const rawText = await res.text();
      let data: {
        summary?: string;
        provider?: "gemini" | "fallback";
        quotaExhausted?: boolean;
        error?: string;
        tasks?: {
          title: string;
          description?: string;
          phase?: string;
          priority?: "High" | "Medium" | "Normal";
          weekNumber?: number;
          estimatedHours?: number;
          taskType?: LearningTask["taskType"];
        }[];
      } = {};

      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("Received an unexpected response from the roadmap service.");
      }

      if (!res.ok || !Array.isArray(data.tasks) || data.tasks.length === 0) {
        setAiError(data.error || "Unable to generate AI Sprint Plan right now.");
        return;
      }

      const validPhases: LearningTask["phase"][] = [
        "Foundation",
        "Core Mastery",
        "Applied Projects",
        "Launch Readiness",
      ];

      const preparedTasks = data.tasks.map((t, idx) => {
        const weekNumber = Math.max(1, Number(t.weekNumber) || idx + 1);
        const estimatedHours = Math.max(1, Number(t.estimatedHours) || 3);
        const phase: LearningTask["phase"] = validPhases.includes(
          t.phase as LearningTask["phase"]
        )
          ? (t.phase as LearningTask["phase"])
          : "Core Mastery";
        const dueDate = new Date(Date.now() + weekNumber * 7 * 86400000)
          .toISOString()
          .slice(0, 10);

        return {
          title: t.title,
          description: t.description ?? "",
          phase,
          priority: (t.priority ?? (idx === 0 ? "High" : "Medium")) as
            | "High"
            | "Medium"
            | "Normal",
          weekNumber,
          estimatedHours,
          taskType: t.taskType ?? "concept",
          dueDate,
        };
      });

      addRoadmapTasksBatch(
        preparedTasks.map((t) => ({
          title: t.title,
          description: t.description,
          phase: t.phase,
          weekNumber: t.weekNumber,
          estimatedHours: t.estimatedHours,
          taskType: t.taskType,
          dueDate: t.dueDate,
        }))
      );

      setSprintPlan({
        summary: data.summary || "Added personalized sprint tasks to your queue.",
        provider: data.provider ?? "fallback",
        quotaExhausted: data.quotaExhausted,
        tasks: preparedTasks,
      });

      setRecalcNotice(
        `Added ${preparedTasks.length} personalized sprint tasks to your Weekly Goals queue (${
          data.provider === "gemini"
            ? "Generated by Gemini AI"
            : data.quotaExhausted
            ? "Offline Fallback — Gemini quota exhausted"
            : "Structured Fallback"
        }).`
      );
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Network error while generating AI Sprint Plan."
      );
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addRoadmapTask({
      title: newTitle.trim(),
      description: "Custom learning goal added to adaptive roadmap.",
      phase: newPhase,
      weekNumber: 2,
      estimatedHours: newHours,
      taskType: "practice",
      dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    });
    setNewTitle("");
    setShowAddForm(false);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            AI Learning Architect · {state.profile.weeklyStudyHours} hrs/week Capacity
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            My Adaptive Roadmap — {activeCareer.title}
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Structured phases, dependency map, and automatic schedule rebalancing when weeks get busy.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAiGenerateRoadmap}
            disabled={aiGenerating}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#A99B83]" />
            {aiGenerating ? "Generating Sprint..." : "AI Sprint Plan"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAddForm((v) => !v)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Task
          </Button>
          <Button variant="bronze" size="sm" onClick={handleRecalculate}>
            <CalendarSync className="h-3.5 w-3.5" />
            Recalculate Missed Tasks ({missedCount})
          </Button>
        </div>
      </div>

      {recalcNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#87958B]/40 bg-[#87958B]/12 p-3.5 text-xs text-[#F5F4F0]"
        >
          {recalcNotice}
        </div>
      )}

      {aiError && (
        <div
          role="alert"
          className="rounded-xl border border-[#A99B83]/45 bg-[#242424] p-3.5 text-xs text-[#F5F4F0]"
        >
          {aiError}
        </div>
      )}

      {sprintPlan && (
        <Card tone="charcoal">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Generated AI Sprint Plan</CardTitle>
              <p className="mt-1 text-xs text-[#B8B6B0]">{sprintPlan.summary}</p>
            </div>
            <Badge variant={sprintPlan.provider === "gemini" ? "sage" : "bronze"}>
              {sprintPlan.provider === "gemini"
                ? "Gemini AI"
                : sprintPlan.quotaExhausted
                ? "Fallback (Quota)"
                : "Structured Fallback"}
            </Badge>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {sprintPlan.tasks.map((t, idx) => (
              <div
                key={`${t.title}-${idx}`}
                className="rounded-xl border border-white/10 bg-[#101010] p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant={
                      t.priority === "High"
                        ? "bronze"
                        : t.priority === "Medium"
                        ? "sage"
                        : "darkMuted"
                    }
                  >
                    {t.priority} Priority
                  </Badge>
                  <span className="font-mono-num text-[11px] text-[#85837E]">
                    Wk {t.weekNumber} · {t.estimatedHours}h · {formatShortDate(t.dueDate)}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#F5F4F0]">{t.title}</div>
                <p className="text-xs text-[#B8B6B0]">{t.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {showAddForm && (
        <Card tone="charcoal">
          <CardContent className="pt-5">
            <form
              onSubmit={handleAddTask}
              className="grid gap-3 sm:grid-cols-12 items-end"
            >
              <div className="sm:col-span-6">
                <label htmlFor="roadmap-task-title" className="mb-1 block text-xs text-[#B8B6B0]">
                  Task Title
                </label>
                <Input
                  id="roadmap-task-title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Practice 10 probability word problems"
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="roadmap-task-phase" className="mb-1 block text-xs text-[#B8B6B0]">
                  Phase
                </label>
                <Select
                  id="roadmap-task-phase"
                  value={newPhase}
                  onChange={(e) =>
                    setNewPhase(e.target.value as LearningTask["phase"])
                  }
                >
                  <option value="Foundation">Foundation</option>
                  <option value="Core Mastery">Core Mastery</option>
                  <option value="Applied Projects">Applied Projects</option>
                </Select>
              </div>
              <div className="sm:col-span-1">
                <label htmlFor="roadmap-task-hours" className="mb-1 block text-xs text-[#B8B6B0]">
                  Hrs
                </label>
                <Input
                  id="roadmap-task-hours"
                  type="number"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={newHours}
                  onChange={(e) => setNewHours(Number(e.target.value))}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full">
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Skill Dependency Map (Unique Feature #3) + Skill Gap Sliders */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card tone="charcoal" className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-4 w-4 text-[#A99B83]" />
                Skill Dependency Map
              </CardTitle>
              <p className="mt-1 text-xs text-[#85837E]">
                How foundational skills unlock advanced capabilities for {activeCareer.title}
              </p>
            </div>
            <Badge variant="darkMuted">
              {completedCount}/{state.roadmapTasks.length} Tasks Complete
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {activeCareer.requiredSkills.map((req) => {
                const studentSkill = state.skills.find(
                  (s) => s.name.toLowerCase() === req.name.toLowerCase()
                );
                const currentVal = studentSkill?.proficiency ?? 20;
                const unlocked = req.prerequisites.length === 0 || req.prerequisites.every((pid) => {
                  const parentReq = activeCareer.requiredSkills.find((r) => r.id === pid);
                  const parentOwned = state.skills.find(
                    (s) => s.name.toLowerCase() === parentReq?.name.toLowerCase()
                  );
                  return (parentOwned?.proficiency ?? 0) >= 40;
                });

                return (
                  <div
                    key={req.id}
                    className={`rounded-xl border p-4 ${
                      unlocked
                        ? "border-white/14 bg-[#101010]"
                        : "border-white/5 bg-[#191919] opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono-num text-[#85837E]">
                        {req.category}
                      </span>
                      <Badge variant={unlocked ? "sage" : "darkMuted"}>
                        {unlocked ? "Unlocked" : "Needs Prereq"}
                      </Badge>
                    </div>
                    <div className="mt-1.5 font-heading text-sm font-semibold">
                      {req.name}
                    </div>
                    {req.prerequisites.length > 0 && (
                      <div className="mt-1 text-[11px] text-[#85837E]">
                        Requires:{" "}
                        {req.prerequisites
                          .map(
                            (id) =>
                              activeCareer.requiredSkills.find((r) => r.id === id)
                                ?.name ?? id
                          )
                          .join(", ")}
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-[#B8B6B0]">Current vs Target</span>
                      <span className="font-mono-num">
                        {currentVal}% / {req.targetLevel}%
                      </span>
                    </div>
                    <Progress
                      value={(currentVal / req.targetLevel) * 100}
                      className="mt-1.5"
                      accent={currentVal >= req.targetLevel ? "sage" : "bronze"}
                      label={req.name}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Skill Gap Self-Calibration */}
        <Card tone="ivory" className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-[#171717]">
              Skill Gap Calibration
            </CardTitle>
            <p className="mt-1 text-xs text-[#62615D]">
              Update your honest current mastery to keep AI recommendations &amp; Launchpad readiness accurate.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#171717]">
                  <span>{skill.name}</span>
                  <span className="font-mono-num">
                    {skill.proficiency}% / {skill.targetProficiency}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={skill.proficiency}
                  aria-label={`Proficiency for ${skill.name}`}
                  onChange={(e) =>
                    updateSkillProficiency(skill.name, Number(e.target.value))
                  }
                  className="mt-2 w-full accent-[#171717] cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Adaptive Weekly Tasks List */}
      <Card tone="charcoal">
        <CardHeader>
          <CardTitle>Weekly Goals &amp; Daily Execution Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {state.roadmapTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#242424] p-4 sm:flex-row sm:items-center"
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleRoadmapTask(task.id)}
                  className="mt-1 h-4 w-4 accent-[#A99B83] cursor-pointer"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        task.completed
                          ? "line-through text-[#85837E]"
                          : "text-[#F5F4F0]"
                      }`}
                    >
                      {task.title}
                    </span>
                    <Badge variant="darkMuted">{task.phase}</Badge>
                    {task.missed && !task.completed && (
                      <Badge variant="bronze">Missed</Badge>
                    )}
                    {task.completed && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#87958B]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#B8B6B0]">{task.description}</p>
                </div>
              </label>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#85837E] shrink-0">
                <span className="font-mono-num">
                  Wk {task.weekNumber} · {task.estimatedHours}h
                </span>
                <span className="font-mono-num">{formatShortDate(task.dueDate)}</span>
                {task.resourceUrl && (
                  <a
                    href={task.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A99B83] hover:underline"
                  >
                    Resource <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
