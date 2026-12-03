"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  BookOpenCheck,
  Check,
  ExternalLink,
  GitCompare,
  GraduationCap,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import {
  CAREER_CATALOG,
  KNOWLEDGE_HUB_ARTICLES,
  getCareerById,
} from "@/data/career-catalog";
import { calculateSkillTransfer } from "@/data/demo-student";
import { IndianStageKey } from "@/types/orbit";

const STAGE_FILTERS: ("All" | IndianStageKey)[] = [
  "All",
  "Class 10",
  "Intermediate",
  "Polytechnic",
  "ITI",
  "Diploma",
  "B.Tech",
];

export default function CareerExplorerPage() {
  const { state, confirmGoalChange } = useOrbit();
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState(
    state.profile.primaryCareerGoalId || "artificial-intelligence"
  );
  const [stageFilter, setStageFilter] = React.useState<"All" | IndianStageKey>("All");
  const [compareIds, setCompareIds] = React.useState<string[]>([
    "artificial-intelligence",
    "software-engineering",
  ]);
  const [showCompare, setShowCompare] = React.useState(false);
  const [whatIfTargetId, setWhatIfTargetId] = React.useState<string | null>(null);
  const [knowledgeOpen, setKnowledgeOpen] = React.useState(false);

  const filteredCareers = CAREER_CATALOG.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.domain.toLowerCase().includes(search.toLowerCase()) ||
      c.summary.toLowerCase().includes(search.toLowerCase())
  );

  const activeCareer = getCareerById(selectedId);
  const isCurrentGoal = state.profile.primaryCareerGoalId === activeCareer.id;

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const whatIfAnalysis = whatIfTargetId
    ? calculateSkillTransfer(
        state.skills,
        state.profile.primaryCareerGoalId,
        whatIfTargetId
      )
    : null;

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            Smart Career Navigator · 13 Fields · Telangana &amp; India Routes
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Career Explorer &amp; Route Comparison
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Compare up to 3 careers side by side, inspect Class 10 → B.Tech / Polytechnic / ITI routes, and simulate goal shifts before committing.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setKnowledgeOpen(true)}
          >
            <BookOpenCheck className="h-3.5 w-3.5 text-[#A99B83]" />
            Career Knowledge Hub
          </Button>
          <Button
            variant={showCompare ? "primary" : "bronze"}
            size="sm"
            onClick={() => setShowCompare((v) => !v)}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Compare ({compareIds.length}/3)
          </Button>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix (up to 3 careers) */}
      {showCompare && (
        <Card tone="ivory">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-[#171717]">
                Side-by-Side Career Route Comparison ({compareIds.length}/3)
              </CardTitle>
              <p className="mt-1 text-xs text-[#62615D]">
                Select up to 3 careers below using the Compare toggle. Official cutoffs &amp; dates must always be checked on board portals.
              </p>
            </div>
            <Button
              variant="outlineLight"
              size="sm"
              onClick={() => setShowCompare(false)}
            >
              Close Comparison
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {compareIds.length === 0 ? (
              <p className="text-sm text-[#62615D]">
                Pick up to 3 careers from the directory to compare.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-3 min-w-[640px]">
                {compareIds.map((cid) => {
                  const career = getCareerById(cid);
                  return (
                    <div
                      key={cid}
                      className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] text-[#888780]">
                            {career.domain}
                          </div>
                          <h3 className="font-heading text-base font-semibold text-[#171717]">
                            {career.title}
                          </h3>
                        </div>
                        <Badge variant="light">
                          {career.primaryTraits.join("·")}
                        </Badge>
                      </div>
                      <div className="text-xs text-[#62615D]">
                        <strong>Telangana Inter/Poly:</strong>{" "}
                        {career.telanganaPathways[1]?.telanganaOption}
                      </div>
                      <div className="text-xs text-[#62615D]">
                        <strong>Key Exams:</strong>{" "}
                        {career.entranceExams.map((e) => e.name).join(", ")}
                      </div>
                      <div className="text-xs text-[#62615D]">
                        <strong>Top Skills:</strong>{" "}
                        {career.requiredSkills
                          .slice(0, 3)
                          .map((s) => s.name)
                          .join(", ")}
                      </div>
                      <div className="text-[11px] font-mono-num text-[#888780]">
                        Last verified: {career.lastVerified}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Search & Directory + Detail Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List of All 13 Domains */}
        <div className="space-y-3 lg:col-span-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 13 career fields (e.g. AI, Electronics, Finance)..."
          />
          <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredCareers.map((c) => {
              const selected = c.id === activeCareer.id;
              const inCompare = compareIds.includes(c.id);
              const isGoal = state.profile.primaryCareerGoalId === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                    selected
                      ? "border-[#F5F4F0] bg-[#242424]"
                      : "border-white/10 bg-[#191919] hover:border-white/25"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-[#85837E]">{c.domain}</div>
                      <div className="font-heading text-sm font-semibold text-[#F5F4F0]">
                        {c.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isGoal && <Badge variant="bronze">Active Goal</Badge>}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(c.id);
                        }}
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-ui cursor-pointer ${
                          inCompare
                            ? "border-[#A99B83] bg-[#A99B83]/20 text-[#F5F4F0]"
                            : "border-white/15 text-[#85837E] hover:text-[#F5F4F0]"
                        }`}
                      >
                        {inCompare ? "Compared" : "+ Compare"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail View */}
        <div className="space-y-6 lg:col-span-8">
          <Card tone="charcoal">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="darkMuted">{activeCareer.domain}</Badge>
                  <Badge variant="sage">
                    Last verified: {activeCareer.lastVerified}
                  </Badge>
                </div>
                <h2 className="mt-3 font-heading text-2xl font-semibold">
                  {activeCareer.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#B8B6B0]">
                  {activeCareer.summary}
                </p>
              </div>

              {!isCurrentGoal ? (
                <Button
                  variant="bronze"
                  size="sm"
                  onClick={() => setWhatIfTargetId(activeCareer.id)}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  What-If Switch Simulator
                </Button>
              ) : (
                <Badge variant="bronze">
                  <Check className="h-3 w-3" /> Current Active Goal
                </Badge>
              )}
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Verification Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#101010] p-3.5 text-xs text-[#85837E]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#A99B83]" />
                <span>
                  {activeCareer.sourceAttribution} Official cutoffs, fee rules, and exam dates are never fabricated—always confirm on the official board portals linked below.
                </span>
              </div>

              {/* Telangana & India Educational Pathways */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-heading text-base font-semibold">
                    <GraduationCap className="h-4 w-4 text-[#A99B83]" />
                    Telangana &amp; Indian Educational Pathways
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {STAGE_FILTERS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStageFilter(st)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-ui transition-colors cursor-pointer ${
                          stageFilter === st
                            ? "bg-[#F5F4F0] text-[#171717] font-medium"
                            : "bg-[#242424] text-[#B8B6B0] hover:text-[#F5F4F0]"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {activeCareer.telanganaPathways
                    .filter((p) => stageFilter === "All" || p.stage === stageFilter)
                    .map((pathway) => (
                      <div
                        key={pathway.stage}
                        className="rounded-xl border border-white/10 bg-[#101010] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant="bronze">{pathway.stage}</Badge>
                        </div>
                        <div className="mt-2.5 text-sm font-medium text-[#F5F4F0]">
                          {pathway.telanganaOption}
                        </div>
                        <p className="mt-1.5 text-xs text-[#B8B6B0]">
                          {pathway.nationalContext}
                        </p>
                        <div className="mt-2.5 text-[11px] text-[#85837E]">
                          <strong>Focus:</strong> {pathway.subjectsOrFocus}
                        </div>
                        <div className="mt-1 text-[11px] text-[#87958B]">
                          {pathway.notes}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Entrance Exams, Possibilities, Alternative Routes */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#D5D3CD] bg-[#F5F4F0] p-4 text-[#171717]">
                  <h4 className="font-heading text-sm font-semibold">
                    Relevant Entrance Examinations
                  </h4>
                  <div className="mt-3 space-y-3">
                    {activeCareer.entranceExams.map((exam) => (
                      <div
                        key={exam.name}
                        className="rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold">
                          <span>{exam.name}</span>
                          <a
                            href={exam.officialPortal}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#5D523E] hover:underline"
                          >
                            Official Portal
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <div className="mt-1 text-[#62615D]">
                          {exam.conductingBody} · {exam.level}
                        </div>
                        <div className="mt-1 text-[11px] text-[#888780]">
                          {exam.verificationNote}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#242424] p-4 space-y-4">
                  <div>
                    <h4 className="font-heading text-sm font-semibold">
                      Prerequisites &amp; Career Possibilities
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-[#B8B6B0]">
                      {activeCareer.careerPossibilities.map((role) => (
                        <li key={role}>• {role}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <h4 className="font-heading text-sm font-semibold">
                      Alternative Routes
                    </h4>
                    <ul className="mt-2 space-y-1 text-xs text-[#B8B6B0]">
                      {activeCareer.alternativeRoutes.map((route) => (
                        <li key={route}>→ {route}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Interactive Career Timeline (Unique Feature #1) */}
              <div>
                <h3 className="font-heading text-base font-semibold">
                  Interactive Career Timeline
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {activeCareer.timelineMilestones.map((m, idx) => (
                    <div
                      key={m.horizon}
                      className="rounded-xl border border-white/10 bg-[#101010] p-4"
                    >
                      <div className="font-mono-num text-[11px] text-[#A99B83]">
                        0{idx + 1} · {m.horizon}
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-[#F5F4F0]">
                        {m.milestone}
                      </div>
                      <p className="mt-1.5 text-xs text-[#85837E]">{m.focus}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* What-If Career Simulator Modal (Unique Feature #2 + Explicit Approval) */}
      <Dialog
        open={Boolean(whatIfAnalysis)}
        onOpenChange={(open) => !open && setWhatIfTargetId(null)}
        title="What-If Career Direction Simulator"
        description="See how your current skills transfer before approving any major goal change."
        surface="light"
      >
        {whatIfAnalysis && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm">
                  <span className="text-[#62615D]">Simulating shift: </span>
                  <strong>{whatIfAnalysis.fromCareer.title}</strong> →{" "}
                  <strong>{whatIfAnalysis.toCareer.title}</strong>
                </div>
                <Badge variant="bronzeLight">
                  <Sparkles className="h-3 w-3" />
                  {whatIfAnalysis.transferPercent}% Skill Overlap
                </Badge>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold text-[#414E45]">
                    Skills That Transfer Directly
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#171717]">
                    {whatIfAnalysis.transferable.length > 0 ? (
                      whatIfAnalysis.transferable.map((t) => (
                        <li key={t}>✓ {t}</li>
                      ))
                    ) : (
                      <li className="text-[#62615D]">
                        Core study habits &amp; logical discipline still carry over.
                      </li>
                    )}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#5D523E]">
                    New Skill Gaps to Bridge
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#62615D]">
                    {whatIfAnalysis.newGaps.map((g) => (
                      <li key={g}>+ {g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button
                variant="outlineLight"
                size="sm"
                onClick={() => setWhatIfTargetId(null)}
              >
                Keep {whatIfAnalysis.fromCareer.title}
              </Button>
              <Button
                variant="dark"
                size="sm"
                onClick={() => {
                  confirmGoalChange(whatIfAnalysis.toCareer.id);
                  setWhatIfTargetId(null);
                }}
              >
                Approve &amp; Switch Goal to {whatIfAnalysis.toCareer.title}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Career Knowledge Hub Modal (Unique Feature #9) */}
      <Dialog
        open={knowledgeOpen}
        onOpenChange={setKnowledgeOpen}
        title="ORBIT Career Knowledge Hub"
        description="Verified guides on Telangana pathways, skill proof, and exam verification."
        surface="light"
      >
        <div className="space-y-4">
          {KNOWLEDGE_HUB_ARTICLES.map((art) => (
            <div
              key={art.id}
              className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-4"
            >
              <div className="flex items-center justify-between text-xs text-[#62615D]">
                <Badge variant="light">{art.category}</Badge>
                <span>
                  {art.readTime} · Verified {art.lastVerified}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-base font-semibold text-[#171717]">
                {art.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#62615D]">
                {art.summary}
              </p>
              <ul className="mt-3 space-y-1 border-t border-[#E5E3DD] pt-2.5 text-xs text-[#171717]">
                {art.keyTakeaways.map((k) => (
                  <li key={k}>• {k}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Dialog>
    </PageTransition>
  );
}
