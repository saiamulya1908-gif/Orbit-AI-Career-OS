"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Flame,
  FolderGit2,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog } from "@/components/ui/dialog";
import { AnimatedCounter, PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { getCareerById } from "@/data/career-catalog";
import { OPPORTUNITIES_CATALOG } from "@/data/opportunities-data";
import { calculateEmployabilityReadiness } from "@/data/demo-student";
import { formatShortDate } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const { state, toggleRoadmapTask } = useOrbit();
  const [guardianOpen, setGuardianOpen] = React.useState(false);

  const activeCareer = getCareerById(state.profile.primaryCareerGoalId);
  const completedTasks = state.roadmapTasks.filter((t) => t.completed).length;
  const totalTasks = Math.max(1, state.roadmapTasks.length);
  const roadmapPct = Math.round((completedTasks / totalTasks) * 100);
  const missedCount = state.roadmapTasks.filter((t) => t.missed && !t.completed).length;
  const readiness = calculateEmployabilityReadiness(state);

  const skillChartData = state.skills.slice(0, 6).map((s) => ({
    name: s.name.split(" ")[0],
    current: s.proficiency,
    target: s.targetProficiency,
  }));

  const upcomingOpportunities = OPPORTUNITIES_CATALOG.slice(0, 3);

  return (
    <PageTransition className="space-y-6">
      {/* Personalized Greeting & Active Direction */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            {state.profile.location} · {state.profile.currentClassOrDegree}
          </div>
          <h1 className="mt-1.5 font-heading text-2xl font-semibold sm:text-3xl">
            Welcome back, {state.profile.fullName.split(" ")[0]}.
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Active Direction:{" "}
            <span className="font-medium text-[#F5F4F0]">{activeCareer.title}</span>{" "}
            — {activeCareer.tagline}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setGuardianOpen(true)}
          >
            <Users className="h-3.5 w-3.5 text-[#A99B83]" />
            Guardian Progress Summary
          </Button>
          <Link href="/dashboard/orbit-ai">
            <Button size="sm">
              <Sparkles className="h-3.5 w-3.5" />
              Ask ORBIT AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Top KPI Row: Mixed Charcoal & Warm Ivory Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card tone="ivory">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#62615D]">
              <span>Weekly Progress</span>
              <CalendarClock className="h-4 w-4" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-[#171717]">
              <AnimatedCounter value={roadmapPct} suffix="%" />
            </div>
            <Progress
              value={roadmapPct}
              surface="light"
              accent="obsidian"
              className="mt-3"
              label="Weekly roadmap completion"
            />
            <p className="mt-2 text-xs text-[#62615D]">
              {completedTasks} of {state.roadmapTasks.length} roadmap tasks done
            </p>
          </CardContent>
        </Card>

        <Card tone="charcoal">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#85837E]">
              <span>Learning Streak</span>
              <Flame className="h-4 w-4 text-[#A99B83]" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-[#F5F4F0]">
              <AnimatedCounter value={state.profile.learningStreakDays} suffix="d" />
            </div>
            <p className="mt-3 text-xs text-[#B8B6B0]">
              Budgeted pace: {state.profile.weeklyStudyHours} hrs/week
            </p>
            {missedCount > 0 && (
              <Link
                href="/dashboard/roadmap"
                className="mt-1 inline-block text-xs text-[#A99B83] hover:underline"
              >
                {missedCount} missed task — rebalance plan →
              </Link>
            )}
          </CardContent>
        </Card>

        <Card tone="charcoal">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#85837E]">
              <span>Readiness Index</span>
              <Compass className="h-4 w-4 text-[#87958B]" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-[#F5F4F0]">
              <AnimatedCounter value={readiness.overall} suffix="%" />
            </div>
            <Progress
              value={readiness.overall}
              surface="dark"
              accent="sage"
              className="mt-3"
              label="Employability readiness"
            />
            <p className="mt-2 text-xs text-[#B8B6B0]">
              Skills, roadmap, projects &amp; identity
            </p>
          </CardContent>
        </Card>

        <Card tone="offwhite">
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-[#62615D]">
              <span>Active Projects</span>
              <FolderGit2 className="h-4 w-4" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-[#171717]">
              <AnimatedCounter value={state.projects.length} />
            </div>
            <p className="mt-3 text-xs text-[#62615D]">
              {state.projects.filter((p) => p.featuredInPortfolio).length} featured in portfolio
            </p>
            <Link
              href="/dashboard/projects"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#171717] hover:underline"
            >
              Open Project Studio <ArrowUpRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Split: Skills Analytics + AI Weekly Insights */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card tone="charcoal" className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Career Progress &amp; Skill Gap Overview</CardTitle>
              <p className="mt-1 text-xs text-[#85837E]">
                Current proficiency vs {activeCareer.title} target baseline
              </p>
            </div>
            <Link href="/dashboard/roadmap">
              <Button variant="outline" size="sm">
                Skill Map
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData} barGap={6}>
                  <XAxis
                    dataKey="name"
                    stroke="#85837E"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#85837E"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#191919",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#F5F4F0",
                    }}
                  />
                  <Bar dataKey="current" name="Current" fill="#F5F4F0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="target" name="Target" fill="#3B3B3B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card tone="ivory" className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[#171717]">
                AI-Generated Weekly Insights
              </CardTitle>
              <p className="mt-1 text-xs text-[#62615D]">
                {state.weeklyReport.weekLabel}
              </p>
            </div>
            {state.weeklyReport.isSampleData && (
              <Badge variant="bronzeLight">Sample Report</Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {state.weeklyReport.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-start gap-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] p-2.5 text-xs text-[#171717]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#414E45]" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#D5D3CD] pt-3">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#62615D]">
                Next Priority Focus
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#62615D]">
                {state.weeklyReport.nextFocus.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Career Roadmap Tasks, Active Projects, Opportunities */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Roadmap Snapshot */}
        <Card tone="charcoal" className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>This Week&rsquo;s Roadmap</CardTitle>
            <Link href="/dashboard/roadmap" className="text-xs text-[#A99B83] hover:underline">
              View Full Plan
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {state.roadmapTasks.slice(0, 4).map((task) => (
              <label
                key={task.id}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#242424] p-3 cursor-pointer hover:border-[#A99B83]/45 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleRoadmapTask(task.id)}
                  className="mt-1 h-4 w-4 accent-[#A99B83] cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-medium ${
                      task.completed ? "line-through text-[#85837E]" : "text-[#F5F4F0]"
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#85837E]">
                    <span>Week {task.weekNumber}</span>
                    <span>·</span>
                    <span className="font-mono-num">{task.estimatedHours}h</span>
                    {task.missed && !task.completed && (
                      <Badge variant="bronze">Missed · Rebalance</Badge>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card tone="charcoal" className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Projects</CardTitle>
            <Link href="/dashboard/projects" className="text-xs text-[#A99B83] hover:underline">
              Studio
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.projects.slice(0, 2).map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-white/10 bg-[#101010] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#F5F4F0]">
                    {proj.title}
                  </span>
                  <span className="font-mono-num text-xs text-[#A99B83]">
                    {proj.progressPercentage}%
                  </span>
                </div>
                <Progress
                  value={proj.progressPercentage}
                  className="mt-2.5"
                  label={proj.title}
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {proj.techStack.slice(0, 3).map((tech) => (
                    <Badge key={tech} variant="darkMuted">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Deadlines & Recommended Opportunities */}
        <Card tone="white" className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-[#171717]">Deadlines &amp; Radar</CardTitle>
            <Link href="/dashboard/opportunities" className="text-xs text-[#5D523E] hover:underline">
              All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingOpportunities.map((opp) => (
              <div
                key={opp.id}
                className="rounded-xl border border-[#E5E3DD] bg-[#F5F4F0] p-3"
              >
                <div className="flex items-center justify-between text-[11px] text-[#62615D]">
                  <span>{opp.category}</span>
                  <span className="font-mono-num">{formatShortDate(opp.deadline)}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-[#171717]">
                  {opp.title}
                </div>
                <div className="mt-2">
                  <Badge
                    variant={
                      opp.sourceType === "Verified Program"
                        ? "sageLight"
                        : "bronzeLight"
                    }
                  >
                    {opp.sourceType}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Guardian Progress Summary Modal (Unique Feature #8) */}
      <Dialog
        open={guardianOpen}
        onOpenChange={setGuardianOpen}
        title="Optional Guardian Progress Summary"
        description="Transparent, calm summary designed to help parents & mentors support your educational pathway."
        surface="light"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-5 text-sm text-[#171717]">
            <div className="flex items-center justify-between border-b border-[#E5E3DD] pb-3">
              <div>
                <div className="font-semibold">{state.profile.fullName}</div>
                <div className="text-xs text-[#62615D]">
                  {state.profile.currentClassOrDegree} · {state.profile.location}
                </div>
              </div>
              <Badge variant="bronzeLight">Guardian Brief</Badge>
            </div>
            <p className="mt-4 leading-relaxed text-[#62615D]">
              {state.weeklyReport.guardianSummary}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3 border-t border-[#E5E3DD] pt-4 text-xs">
              <div>
                <span className="text-[#888780]">Career Focus</span>
                <div className="font-medium mt-0.5">{activeCareer.title}</div>
              </div>
              <div>
                <span className="text-[#888780]">Study Hours Target</span>
                <div className="font-medium mt-0.5 font-mono-num">
                  {state.profile.weeklyStudyHours} hrs/week
                </div>
              </div>
              <div>
                <span className="text-[#888780]">Consistency Streak</span>
                <div className="font-medium mt-0.5 font-mono-num">
                  {state.profile.learningStreakDays} days
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#62615D]">
            Note: Guardian sharing is optional and student-controlled. No private chat transcripts are exposed here.
          </p>
        </div>
      </Dialog>
    </PageTransition>
  );
}
