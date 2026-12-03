"use client";

import * as React from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from "recharts";
import { ArrowRight, CheckCircle2, Info, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import {
  ASSESSMENT_DISCLAIMER,
  ASSESSMENT_QUESTIONS,
  RIASEC_LABELS,
} from "@/data/assessment-questions";
import { RiasecKey } from "@/types/orbit";

const LIKERT_OPTIONS = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

export default function CareerDnaPage() {
  const { state, saveAssessment } = useOrbit();
  const [takingQuiz, setTakingQuiz] = React.useState(!state.assessment);
  const [currentIdx, setCurrentIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const q of ASSESSMENT_QUESTIONS) init[q.id] = 3;
    return init;
  });

  const result = state.assessment;

  const radarData = React.useMemo(() => {
    if (!result) return [];
    return (Object.keys(result.riasecScores) as RiasecKey[]).map((key) => ({
      trait: RIASEC_LABELS[key].name.split(" ")[0],
      fullLabel: RIASEC_LABELS[key].name,
      score: result.riasecScores[key],
      baseline: 60,
    }));
  }, [result]);

  const activeQuestion = ASSESSMENT_QUESTIONS[currentIdx];

  const handleSelectOption = (val: number) => {
    setAnswers((prev) => ({ ...prev, [activeQuestion.id]: val }));
  };

  const handleFinish = () => {
    saveAssessment(answers);
    setTakingQuiz(false);
    setCurrentIdx(0);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            RIASEC-Inspired Compass · 15 Questions
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Career DNA Assessment
          </h1>
          <p className="mt-1 text-sm text-[#B8B6B0]">
            Maps interests, analytical thinking, creativity, communication, technical curiosity, and learning preferences.
          </p>
        </div>

        <Button
          variant={takingQuiz ? "outline" : "primary"}
          size="sm"
          onClick={() => {
            setCurrentIdx(0);
            setTakingQuiz((v) => !v);
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {takingQuiz && result ? "View Latest Results" : "Retake 15-Question Assessment"}
        </Button>
      </div>

      {/* Mandatory Non-Clinical Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-white/12 bg-[#191919] p-4 text-xs text-[#B8B6B0]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A99B83]" />
        <span>{ASSESSMENT_DISCLAIMER}</span>
      </div>

      {takingQuiz ? (
        <Card tone="charcoal" className="max-w-3xl">
          <CardHeader>
            <div className="flex items-center justify-between text-xs text-[#85837E]">
              <span className="font-mono-num">
                Question {currentIdx + 1} of {ASSESSMENT_QUESTIONS.length}
              </span>
              <Badge variant="bronze">{activeQuestion.dimension}</Badge>
            </div>
            <Progress
              value={((currentIdx + 1) / ASSESSMENT_QUESTIONS.length) * 100}
              className="mt-3"
              label="Assessment progress"
            />
          </CardHeader>
          <CardContent className="space-y-6">
            <h2 className="font-heading text-xl font-medium text-[#F5F4F0] leading-snug">
              {activeQuestion.prompt}
            </h2>

            <div className="grid gap-2.5">
              {LIKERT_OPTIONS.map((opt) => {
                const selected = answers[activeQuestion.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all cursor-pointer ${
                      selected
                        ? "border-[#F5F4F0] bg-[#F5F4F0] text-[#171717] font-medium"
                        : "border-white/10 bg-[#242424] text-[#F5F4F0] hover:border-white/25"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono-num text-xs opacity-70">
                      {opt.value} / 5
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <Button
                variant="ghost"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                Previous
              </Button>
              {currentIdx < ASSESSMENT_QUESTIONS.length - 1 ? (
                <Button onClick={() => setCurrentIdx((i) => i + 1)}>
                  Next Question
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleFinish}>
                  Compute Career DNA Profile
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        result && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Radar Chart */}
            <Card tone="charcoal" className="lg:col-span-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Interest &amp; Aptitude Radar</CardTitle>
                  <Badge variant="darkMuted">Updated {result.completedAt}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(245,244,240,0.14)" />
                      <PolarAngleAxis
                        dataKey="trait"
                        tick={{ fill: "#B8B6B0", fontSize: 12 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={{ fill: "#85837E", fontSize: 10 }}
                      />
                      <Radar
                        name="Student Profile"
                        dataKey="score"
                        stroke="#F5F4F0"
                        fill="#A99B83"
                        fillOpacity={0.34}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Balanced Reference"
                        dataKey="baseline"
                        stroke="#87958B"
                        fill="#87958B"
                        fillOpacity={0.08}
                        strokeDasharray="4 4"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#191919",
                          border: "1px solid rgba(255,255,255,0.14)",
                          borderRadius: "8px",
                          color: "#F5F4F0",
                          fontSize: "12px",
                        }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(Object.keys(result.riasecScores) as RiasecKey[]).map((k) => (
                    <div
                      key={k}
                      className="rounded-lg border border-white/10 bg-[#101010] p-3"
                    >
                      <div className="text-[11px] text-[#85837E]">
                        {RIASEC_LABELS[k].name}
                      </div>
                      <div className="mt-1 font-mono-num text-lg font-semibold text-[#F5F4F0]">
                        {result.riasecScores[k]}%
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Explanation, Strengths, Compatibility & Next Steps */}
            <div className="space-y-6 lg:col-span-6">
              <Card tone="ivory">
                <CardHeader>
                  <CardTitle className="text-[#171717]">
                    Profile Synthesis &amp; Core Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-[#62615D]">
                    {result.explanation}
                  </p>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#62615D]">
                      Highlighted Strengths
                    </div>
                    {result.strengths.map((s) => (
                      <div
                        key={s}
                        className="flex items-center gap-2 rounded-lg border border-[#E5E3DD] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#171717]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#414E45]" />
                        {s}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card tone="charcoal">
                <CardHeader>
                  <CardTitle>Career Compatibility Indicators</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.suggestedCareerFamilies.map((fam) => (
                    <div
                      key={fam.careerId}
                      className="rounded-xl border border-white/10 bg-[#242424] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-sm font-semibold">
                          {fam.title}
                        </span>
                        <Badge variant="bronze">
                          {fam.compatibility}% compatibility
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-[#B8B6B0]">{fam.reason}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card tone="charcoal">
                <CardHeader>
                  <CardTitle>Skill Recommendations &amp; Next Steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {result.skillRecommendations.map((sk) => (
                      <Badge key={sk} variant="sage">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                  <ul className="space-y-2 text-xs text-[#B8B6B0]">
                    {result.nextSteps.map((step, i) => (
                      <li key={step} className="flex gap-2">
                        <span className="font-mono-num text-[#A99B83]">0{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/dashboard/explorer">
                    <Button size="sm" className="mt-2">
                      Compare Suggested Careers in Explorer
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        )
      )}
    </PageTransition>
  );
}
