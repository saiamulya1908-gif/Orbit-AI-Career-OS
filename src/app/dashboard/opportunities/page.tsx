"use client";

import * as React from "react";
import { Bookmark, BellPlus, CheckCircle2, ExternalLink, Search, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { OPPORTUNITIES_CATALOG } from "@/data/opportunities-data";
import { buildAgentContext } from "@/lib/ai/context-builder";
import { OpportunityCategory } from "@/types/orbit";
import { daysUntil, formatShortDate } from "@/lib/utils";

const CATEGORIES: ("All" | OpportunityCategory | "Bookmarked")[] = [
  "All",
  "Hackathons",
  "Internships",
  "Scholarships",
  "Fellowships",
  "Competitions",
  "Workshops",
  "Conferences",
  "Open-source",
  "Bookmarked",
];

export default function OpportunitiesPage() {
  const {
    state,
    toggleBookmarkOpportunity,
    setOpportunityReminder,
    addApplication,
  } = useOrbit();

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<
    "All" | OpportunityCategory | "Bookmarked"
  >("All");
  const [sourceFilter, setSourceFilter] = React.useState<
    "All" | "Verified Program" | "Sample Entry"
  >("All");
  const [jdTitle, setJdTitle] = React.useState("");
  const [jdDescription, setJdDescription] = React.useState("");
  const [analyzingJd, setAnalyzingJd] = React.useState(false);
  const [jdResult, setJdResult] = React.useState<{
    fitScore: number;
    matchingSkills: string[];
    missingGaps: string[];
    preparationSteps: string[];
    provider: "gemini" | "fallback";
    quotaExhausted?: boolean;
  } | null>(null);
  const [jdError, setJdError] = React.useState<string | null>(null);

  const handleAnalyzeJd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jdDescription.trim().length < 10) {
      setJdError("Please enter at least 10 characters of a job or opportunity description.");
      return;
    }
    setAnalyzingJd(true);
    setJdError(null);
    try {
      const res = await fetch("/api/ai/opportunity-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: jdTitle.trim() || undefined,
          description: jdDescription.trim(),
          context: buildAgentContext(state),
        }),
      });
      const data = await res.json();
      if (res.ok && typeof data.fitScore === "number") {
        setJdResult(data);
      } else {
        setJdError(data.error || "Unable to analyze description right now.");
      }
    } catch {
      setJdError("Network error while analyzing description.");
    } finally {
      setAnalyzingJd(false);
    }
  };

  const filtered = OPPORTUNITIES_CATALOG.filter((opp) => {
    const matchesQuery =
      opp.title.toLowerCase().includes(query.toLowerCase()) ||
      opp.organizer.toLowerCase().includes(query.toLowerCase()) ||
      opp.eligibility.toLowerCase().includes(query.toLowerCase()) ||
      opp.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));

    const matchesCategory =
      category === "All"
        ? true
        : category === "Bookmarked"
        ? state.bookmarkedOpportunityIds.includes(opp.id)
        : opp.category === category;

    const matchesSource =
      sourceFilter === "All" ? true : opp.sourceType === sourceFilter;

    return matchesQuery && matchesCategory && matchesSource;
  });

  const isTrackedInApplications = (oppId: string) =>
    state.applications.some((a) => a.opportunityId === oppId);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            Opportunity Radar · Verified &amp; Sample Listings
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Opportunities &amp; Deadlines
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Search hackathons, internships, scholarships, fellowships, competitions, workshops, conferences, and open-source tracks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["All", "Verified Program", "Sample Entry"] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`rounded-lg px-3 py-1.5 text-xs font-ui cursor-pointer ${
                sourceFilter === src
                  ? "bg-[#F5F4F0] text-[#171717] font-medium"
                  : "border border-white/10 bg-[#191919] text-[#B8B6B0]"
              }`}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Category Tabs */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#85837E]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, eligibility, Telangana, AI, open-source..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-ui cursor-pointer transition-colors ${
                category === cat
                  ? "bg-[#A99B83] text-[#101010] font-medium"
                  : "border border-white/10 bg-[#191919] text-[#B8B6B0] hover:text-[#F5F4F0]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((opp) => {
          const bookmarked = state.bookmarkedOpportunityIds.includes(opp.id);
          const tracked = isTrackedInApplications(opp.id);
          const reminder = state.opportunityReminders[opp.id] || "";
          const remainingDays = daysUntil(opp.deadline);

          return (
            <Card key={opp.id} tone="charcoal" interactive className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="bronze">{opp.category}</Badge>
                    <Badge
                      variant={
                        opp.sourceType === "Verified Program" ? "sage" : "darkMuted"
                      }
                    >
                      {opp.sourceType}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    aria-label={`Bookmark ${opp.title}`}
                    onClick={() => toggleBookmarkOpportunity(opp.id)}
                    className={`rounded-lg p-1.5 cursor-pointer ${
                      bookmarked
                        ? "text-[#A99B83]"
                        : "text-[#85837E] hover:text-[#F5F4F0]"
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={bookmarked ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div>
                  <div className="text-xs text-[#85837E]">{opp.organizer}</div>
                  <h2 className="mt-1 font-heading text-lg font-semibold text-[#F5F4F0]">
                    {opp.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8B6B0]">
                    {opp.summary}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#101010] p-3 text-xs space-y-1.5">
                  <div>
                    <span className="text-[#85837E]">Eligibility: </span>
                    <span className="text-[#F5F4F0]">{opp.eligibility}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[#85837E]">Deadline: </span>
                      <span className="font-mono-num text-[#F5F4F0]">
                        {formatShortDate(opp.deadline)}
                      </span>
                      {remainingDays !== null && remainingDays > 0 && (
                        <span className="ml-1.5 text-[#A99B83] font-mono-num">
                          ({remainingDays}d left)
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#85837E]">
                      Verified {opp.lastVerified}
                    </span>
                  </div>
                </div>

                {/* Actions: Official Link, Application Tracker, Reminder */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="outline" size="sm">
                        Official Portal
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </a>

                    <Button
                      variant={tracked ? "secondary" : "primary"}
                      size="sm"
                      disabled={tracked}
                      onClick={() =>
                        addApplication({
                          opportunityId: opp.id,
                          title: opp.title,
                          organization: opp.organizer,
                          roleType: opp.category,
                          status: "preparing",
                          deadline: opp.deadline,
                          officialUrl: opp.officialUrl,
                          notes: `Eligibility verified: ${opp.eligibility}`,
                        })
                      }
                    >
                      {tracked ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#87958B]" />
                          In Tracker
                        </>
                      ) : (
                        "Track Application"
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <BellPlus className="h-3.5 w-3.5 text-[#85837E]" />
                    <input
                      type="date"
                      aria-label={`Set reminder for ${opp.title}`}
                      value={reminder}
                      onChange={(e) =>
                        setOpportunityReminder(opp.id, e.target.value)
                      }
                      className="rounded-md border border-white/15 bg-[#191919] px-2 py-1 text-[11px] font-mono-num text-[#F5F4F0]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Job Description & Opportunity Fit Analyzer */}
      <Card tone="ivory">
        <CardHeader>
          <CardTitle className="text-[#171717] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#5D523E]" />
            Job Description &amp; Opportunity Fit Analyzer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAnalyzeJd} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                surface="light"
                value={jdTitle}
                onChange={(e) => setJdTitle(e.target.value)}
                placeholder="Role or Program Title (optional)"
              />
              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" size="sm" disabled={analyzingJd}>
                  {analyzingJd ? "Analyzing Fit..." : "Analyze Against My Profile"}
                </Button>
              </div>
            </div>
            <Textarea
              surface="light"
              rows={3}
              value={jdDescription}
              onChange={(e) => setJdDescription(e.target.value)}
              placeholder="Paste any internship, hackathon, scholarship, or job description here to inspect your skill fit, gaps, and prep steps..."
            />
          </form>

          {jdError && (
            <div className="rounded-lg border border-[#171717]/15 bg-[#EFECE5] p-3 text-xs text-[#171717]">
              {jdError}
            </div>
          )}

          {jdResult && (
            <div className="rounded-xl border border-[#171717]/15 bg-[#FFFFFF] p-4 space-y-3 text-xs text-[#171717]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading text-sm font-semibold">
                  Profile Alignment Score: {jdResult.fitScore}%
                </span>
                <Badge variant={jdResult.provider === "gemini" ? "sage" : "bronze"}>
                  {jdResult.provider === "gemini"
                    ? "Gemini AI Analysis"
                    : jdResult.quotaExhausted
                    ? "Offline Fallback (Quota Exhausted)"
                    : "Structured Fallback"}
                </Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <div className="font-medium text-[#62615D] mb-1">Matching Skills</div>
                  <ul className="space-y-1">
                    {jdResult.matchingSkills.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-medium text-[#62615D] mb-1">Gaps to Bridge</div>
                  <ul className="space-y-1">
                    {jdResult.missingGaps.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-medium text-[#62615D] mb-1">Preparation Steps</div>
                  <ul className="space-y-1">
                    {jdResult.preparationSteps.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
