import { GoogleGenAI } from "@google/genai";
import { safeJsonParse } from "@/lib/utils";
import { getCareerById } from "@/data/career-catalog";

export interface AgentStudentContext {
  fullName: string;
  educationLevel: string;
  currentClassOrDegree: string;
  location: string;
  primaryCareerGoalId: string;
  weeklyStudyHours: number;
  learningStreakDays: number;
  interests: string[];
  skills: { name: string; proficiency: number; targetProficiency: number }[];
  projects: { title: string; status: string; techStack: string[] }[];
  roadmapPendingCount: number;
  roadmapCompletedCount: number;
  topTraits?: string[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes("your_gemini_api_key") || apiKey.trim().length < 10) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const MODEL_CANDIDATES = Array.from(
  new Set([PRIMARY_MODEL, "gemini-3.1-flash-lite", "gemini-3.5-flash"])
);

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("429") ||
    msg.toLowerCase().includes("quota") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

async function callGeminiWithTimeout(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction?: string;
    temperature?: number;
    responseMimeType?: string;
  },
  timeoutMs = 20_000
): Promise<{ text: string | null; quotaExhausted: boolean }> {
  let quotaExhausted = false;

  for (const model of MODEL_CANDIDATES) {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const callPromise = ai.models.generateContent({
        model,
        contents: params.contents,
        config: {
          ...(params.systemInstruction
            ? { systemInstruction: params.systemInstruction }
            : {}),
          ...(params.responseMimeType
            ? { responseMimeType: params.responseMimeType }
            : {}),
          temperature: params.temperature ?? 0.4,
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("Gemini request timed out")),
          timeoutMs
        );
      });

      const response = await Promise.race([callPromise, timeoutPromise]);
      if (response.text) {
        return { text: response.text, quotaExhausted: false };
      }
    } catch (err) {
      if (isQuotaError(err)) {
        quotaExhausted = true;
        break;
      }
      // Try next candidate model on 404/503/transient failure
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }
  }

  return { text: null, quotaExhausted };
}

export async function generateOrbitChatResponse(
  prompt: string,
  history: { role: "user" | "assistant"; content: string }[],
  ctx: AgentStudentContext
): Promise<{
  reply: string;
  provider: "gemini" | "fallback";
  quotaExhausted?: boolean;
  structuredCard?: {
    title: string;
    type: "guidance" | "skill-gap" | "roadmap" | "resume" | "interview" | "weekly-report";
    bullets: string[];
    recommendedAction?: { label: string; href: string };
  };
}> {
  const career = getCareerById(ctx.primaryCareerGoalId);
  const ai = getGeminiClient();
  let quotaExhausted = false;

  const skillGaps = ctx.skills
    .filter((s) => s.proficiency < s.targetProficiency)
    .sort(
      (a, b) =>
        b.targetProficiency - b.proficiency - (a.targetProficiency - a.proficiency)
    )
    .slice(0, 3);

  if (ai) {
    const systemInstruction = `You are ORBIT AI, an elite, calm, accurate Personal Career Operating System Mentor for students.
Rules:
1. Ground every response in the student's actual profile, skills, projects, and weekly hours.
2. NEVER invent official cutoff marks, exam dates, fees, or guaranteed salary figures. Advise checking official portals (TSBIE, SBTET Telangana, TGCHE, NTA).
3. Never invent achievements or projects the student hasn't built.
4. Return strict JSON matching:
{
  "reply": "Clear, structured markdown response (concise, warm, practical)",
  "structuredCard": {
    "title": "Short card title",
    "type": "guidance" | "skill-gap" | "roadmap" | "resume" | "interview" | "weekly-report",
    "bullets": ["3 concise action items"],
    "recommendedAction": { "label": "Short CTA label", "href": "/dashboard/roadmap" }
  }
}
Valid href values: /dashboard/career-dna, /dashboard/explorer, /dashboard/roadmap, /dashboard/learning, /dashboard/projects, /dashboard/opportunities, /dashboard/identity, /dashboard/launchpad.`;

    const contextBlock = `Student Context:
- Name: ${ctx.fullName}
- Stage: ${ctx.educationLevel} (${ctx.currentClassOrDegree}) in ${ctx.location}
- Target Career: ${career.title} (${career.domain})
- Weekly Budget: ${ctx.weeklyStudyHours} hrs/week | Streak: ${ctx.learningStreakDays} days
- Interests: ${ctx.interests.join(", ")}
- Top Traits: ${(ctx.topTraits ?? []).join(", ") || "Not assessed yet"}
- Skills: ${ctx.skills.map((s) => `${s.name} (${s.proficiency}/${s.targetProficiency}%)`).join("; ")}
- Projects: ${ctx.projects.map((p) => `${p.title} [${p.status}]`).join("; ") || "None yet"}
- Roadmap Tasks: ${ctx.roadmapCompletedCount} done, ${ctx.roadmapPendingCount} pending

Recent Conversation:
${history
  .slice(-4)
  .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
  .join("\n")}

Student Question: ${prompt}`;

    const res = await callGeminiWithTimeout(ai, {
      contents: contextBlock,
      systemInstruction,
      responseMimeType: "application/json",
      temperature: 0.45,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        reply?: string;
        structuredCard?: {
          title: string;
          type:
            | "guidance"
            | "skill-gap"
            | "roadmap"
            | "resume"
            | "interview"
            | "weekly-report";
          bullets: string[];
          recommendedAction?: { label: string; href: string };
        };
      }>(res.text, {});

      if (parsed.reply) {
        return {
          reply: parsed.reply,
          provider: "gemini",
          structuredCard: parsed.structuredCard,
        };
      }
    }
  }

  const fallbackSuffix = quotaExhausted
    ? "\n\n*Gemini API quota is currently exhausted. Showing structured offline guidance so your workflow continues uninterrupted.*"
    : "\n\n*Running in transparent offline intelligence fallback.*";

  const lower = prompt.toLowerCase();

  if (lower.includes("skill") || lower.includes("gap") || lower.includes("learn")) {
    return {
      provider: "fallback",
      quotaExhausted,
      reply: `Based on your current profile for **${career.title}** (${ctx.weeklyStudyHours} hrs/week available), your highest-leverage gaps are **${
        skillGaps.map((g) => `${g.name} (${g.proficiency}% → ${g.targetProficiency}%)`).join(", ") || "core technical depth"
      }**.${fallbackSuffix}`,
      structuredCard: {
        title: `Skill Gap Action Plan · ${career.title}`,
        type: "skill-gap",
        bullets: [
          skillGaps[0]
            ? `Dedicate ${Math.max(3, Math.round(ctx.weeklyStudyHours * 0.4))}h/week to ${skillGaps[0].name}`
            : `Review ${career.requiredSkills[0]?.name} fundamentals`,
          `Complete ${ctx.roadmapPendingCount} pending tasks in My Roadmap`,
          "Turn your next skill milestone into a small documented project",
        ],
        recommendedAction: { label: "Open My Roadmap", href: "/dashboard/roadmap" },
      },
    };
  }

  if (lower.includes("project") || lower.includes("build") || lower.includes("portfolio")) {
    return {
      provider: "fallback",
      quotaExhausted,
      reply: `With your background in **${ctx.skills.slice(0, 2).map((s) => s.name).join(" & ") || "foundations"}**, focus on shipping one complete, well-documented build aligned with **${career.title}** rather than starting multiple unfinished demos.${fallbackSuffix}`,
      structuredCard: {
        title: "Recommended Project Move",
        type: "roadmap",
        bullets: [
          `Finish your active build: ${ctx.projects[0]?.title ?? "Starter Capstone"}`,
          "Write a clear Problem Statement + Architecture README",
          "Link the repository in Identity Builder once deployed",
        ],
        recommendedAction: { label: "Open Project Studio", href: "/dashboard/projects" },
      },
    };
  }

  if (lower.includes("resume") || lower.includes("interview") || lower.includes("cv")) {
    return {
      provider: "fallback",
      quotaExhausted,
      reply: `For a **${ctx.currentClassOrDegree}** learner targeting **${career.title}**, authenticity wins over buzzwords. Highlight your real coursework (${ctx.skills.slice(0, 3).map((s) => s.name).join(", ")}) and verified projects without inflating claims.${fallbackSuffix}`,
      structuredCard: {
        title: "Identity & Interview Checklist",
        type: "resume",
        bullets: [
          "Lead summary with current education stage & core curiosity",
          "Describe projects using Problem → Action → Measured Result",
          "Practice 2 technical + 2 HR prompts in Career Launchpad",
        ],
        recommendedAction: { label: "Open Identity Builder", href: "/dashboard/identity" },
      },
    };
  }

  if (lower.includes("report") || lower.includes("week") || lower.includes("progress")) {
    return {
      provider: "fallback",
      quotaExhausted,
      reply: `Weekly Snapshot for **${ctx.fullName}**: You have completed **${ctx.roadmapCompletedCount}** roadmap milestones with a **${ctx.learningStreakDays}-day streak** across a **${ctx.weeklyStudyHours} hr/week** budget toward **${career.title}**.${fallbackSuffix}`,
      structuredCard: {
        title: "Weekly Orbit Progress Summary",
        type: "weekly-report",
        bullets: [
          `${ctx.roadmapCompletedCount} milestones complete · ${ctx.roadmapPendingCount} remaining`,
          `${ctx.projects.length} projects tracked in Project Studio`,
          "Use Adaptive Recalculation anytime school exams shift your week",
        ],
        recommendedAction: { label: "View Roadmap", href: "/dashboard/roadmap" },
      },
    };
  }

  return {
    provider: "fallback",
    quotaExhausted,
    reply: `Here is a grounded direction check for **${ctx.fullName}** (${ctx.currentClassOrDegree}, ${ctx.location}) targeting **${career.title}**:\n\n1. Compare your regional route options (**Intermediate vs Polytechnic/Diploma vs B.Tech**) inside Career Explorer and verify official notices on TSBIE/TGCHE portals.\n2. Keep your **${ctx.weeklyStudyHours} hrs/week** cadence realistic—finish **${ctx.roadmapPendingCount} pending tasks** before adding new topics.\n3. Document every completed build cleanly in Project Studio.${fallbackSuffix}`,
    structuredCard: {
      title: `Direction Check · ${career.title}`,
      type: "guidance",
      bullets: [
        `Priority gap: ${skillGaps[0]?.name ?? career.requiredSkills[0]?.name}`,
        "Verify Telangana pathway requirements in Career Explorer",
        "Keep building verifiable proof in Project Studio",
      ],
      recommendedAction: { label: "Explore Telangana Routes", href: "/dashboard/explorer" },
    },
  };
}

export async function generateCustomProjectProposal(
  params: {
    goalId: string;
    preferredTech: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    availableHours: number;
  },
  ctx: AgentStudentContext
) {
  const career = getCareerById(params.goalId || ctx.primaryCareerGoalId);
  const ai = getGeminiClient();
  let quotaExhausted = false;

  if (ai) {
    const res = await callGeminiWithTimeout(ai, {
      contents: `Design one original, realistic student project for:
- Student Stage: ${ctx.currentClassOrDegree} (${ctx.location})
- Target Career: ${career.title}
- Preferred Technology: ${params.preferredTech}
- Difficulty: ${params.difficulty}
- Available Time: ${params.availableHours} total hours
- Existing Skills: ${ctx.skills.map((s) => s.name).join(", ")}

Return strict JSON:
{
  "title": "Concise project title",
  "problemStatement": "Clear 1-2 sentence real-world problem",
  "description": "2-3 sentence practical implementation summary",
  "techStack": ["3-5 realistic technologies"],
  "requiredSkills": ["2-4 skills from career"],
  "developmentStages": [
    {"stage": "1. ...", "deliverable": "...", "done": false},
    {"stage": "2. ...", "deliverable": "...", "done": false},
    {"stage": "3. ...", "deliverable": "...", "done": false},
    {"stage": "4. ...", "deliverable": "...", "done": false}
  ],
  "estimatedDuration": "e.g. 2 weeks",
  "expectedResult": "Clear verifiable outcome"
}`,
      responseMimeType: "application/json",
      temperature: 0.5,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        title?: string;
        problemStatement?: string;
        description?: string;
        techStack?: string[];
        requiredSkills?: string[];
        developmentStages?: { stage: string; deliverable: string; done: boolean }[];
        estimatedDuration?: string;
        expectedResult?: string;
      }>(res.text, {});

      if (parsed.title && parsed.problemStatement && parsed.developmentStages?.length) {
        return { ...parsed, provider: "gemini" as const, quotaExhausted: false };
      }
    }
  }

  const stack = params.preferredTech
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const finalStack = stack.length > 0 ? stack : ["Python", "Next.js", "SQLite"];
  const weeks = Math.max(1, Math.ceil(params.availableHours / Math.max(4, ctx.weeklyStudyHours)));

  return {
    provider: "fallback" as const,
    quotaExhausted,
    title: `${career.title} ${params.difficulty} Capstone: Local Campus Helper`,
    problemStatement: `Students exploring ${career.title} in ${ctx.location} lack an interactive sandbox that connects ${finalStack[0]} fundamentals to real regional workflows.`,
    description: `Build a focused ${params.difficulty.toLowerCase()} application using ${finalStack.join(", ")} scoped strictly to ${params.availableHours} hours of work, emphasizing clean architecture, test data, and thorough README documentation.`,
    techStack: finalStack,
    requiredSkills: career.requiredSkills.slice(0, 3).map((s) => s.name),
    developmentStages: [
      {
        stage: "1. Problem Framing & Schema",
        deliverable: "Define input constraints, test cases, and simple data schema",
        done: false,
      },
      {
        stage: "2. Core Engine",
        deliverable: `Implement primary ${finalStack[0]} logic with clean error handling`,
        done: false,
      },
      {
        stage: "3. Interface & Usability",
        deliverable: "Create accessible monochrome dashboard or CLI output",
        done: false,
      },
      {
        stage: "4. Verification & Portfolio Brief",
        deliverable: "Write setup steps, edge cases tested, and GitHub README",
        done: false,
      },
    ],
    estimatedDuration: `${weeks} week${weeks > 1 ? "s" : ""} (~${params.availableHours} hrs)`,
    expectedResult:
      "Public GitHub repository with reproducible setup, sample inputs, and clear engineering reflection.",
  };
}

export async function generateIdentityEvaluation(
  input: {
    headline: string;
    summary: string;
    achievements: string[];
    skills: string[];
    projects: string[];
  },
  ctx: AgentStudentContext
) {
  const ai = getGeminiClient();
  const career = getCareerById(ctx.primaryCareerGoalId);
  let quotaExhausted = false;

  if (ai) {
    const res = await callGeminiWithTimeout(ai, {
      contents: `Evaluate this student's resume content honestly for ATS clarity and relevance to ${career.title}.
CRITICAL RULE: NEVER invent achievements, awards, metrics, or work history the student did not state.
Headline: ${input.headline}
Summary: ${input.summary}
Skills: ${input.skills.join(", ")}
Projects: ${input.projects.join(", ")}
Achievements: ${input.achievements.join(", ")}

Return strict JSON:
{
  "atsScore": 0-100,
  "feedback": ["3-4 specific constructive bullets strictly based on provided text"],
  "linkedinSuggestions": ["3 ethical, realistic LinkedIn/GitHub identity improvements"],
  "introPitch": "Concise 60-word honest self-introduction grounded strictly in the provided data"
}`,
      responseMimeType: "application/json",
      temperature: 0.3,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        atsScore?: number;
        feedback?: string[];
        linkedinSuggestions?: string[];
        introPitch?: string;
      }>(res.text, {});

      if (typeof parsed.atsScore === "number" && parsed.feedback?.length) {
        return { ...parsed, provider: "gemini" as const, quotaExhausted: false };
      }
    }
  }

  const checks: string[] = [];
  let score = 48;

  if (input.headline.length >= 20) {
    score += 12;
  } else {
    checks.push("Expand your headline to state your current education stage and target field clearly.");
  }

  if (input.summary.split(/\s+/).length >= 18) {
    score += 14;
  } else {
    checks.push("Strengthen your summary with 2–3 focused sentences naming your core subjects and real projects.");
  }

  if (input.skills.length >= 4) {
    score += 12;
  } else {
    checks.push("List at least 4 verified technical or foundational skills matching your roadmap.");
  }

  if (input.projects.length >= 1) {
    score += 14;
  } else {
    checks.push("Add at least one documented project from Project Studio to prove applied capability.");
  }

  if (checks.length === 0) {
    checks.push(
      "Structure is clean, scannable, and grounded in real skills without inflated claims.",
      "Consider adding GitHub repository links to each featured project entry."
    );
  }

  return {
    provider: "fallback" as const,
    quotaExhausted,
    atsScore: Math.min(96, score),
    feedback: checks,
    linkedinSuggestions: [
      "Align your headline with your real academic level and target domain (e.g., 'Class 10 Student · Exploring AI & Python').",
      "Keep every project bullet structured as Problem → Tooling Used → Real Outcome.",
      "Pin 1–2 reproducible GitHub repositories rather than listing unfinished tutorials.",
    ],
    introPitch: `Hello, I am ${ctx.fullName}, a ${ctx.currentClassOrDegree} learner based in ${ctx.location} building foundations toward ${career.title}. I focus on ${input.skills.slice(0, 3).join(", ") || "analytical problem-solving"} and have worked on ${input.projects[0] || "structured learning builds"} while maintaining steady weekly progress.`,
  };
}

export async function generateInterviewFeedback(
  input: { question: string; answer: string; mode: "Technical" | "HR" },
  ctx: AgentStudentContext
) {
  const ai = getGeminiClient();
  const career = getCareerById(ctx.primaryCareerGoalId);
  let quotaExhausted = false;

  if (ai) {
    const res = await callGeminiWithTimeout(ai, {
      contents: `Evaluate a student's practice interview response for a ${career.title} (${input.mode} round).
Student stage: ${ctx.currentClassOrDegree}
Question: ${input.question}
Student Answer: ${input.answer}

Return strict JSON:
{
  "clarityScore": 0-100,
  "strengths": ["2 short points"],
  "improvements": ["2 actionable improvements"],
  "modelOutline": "Short bullet-style structure for answering even better"
}`,
      responseMimeType: "application/json",
      temperature: 0.35,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        clarityScore?: number;
        strengths?: string[];
        improvements?: string[];
        modelOutline?: string;
      }>(res.text, {});

      if (typeof parsed.clarityScore === "number") {
        return { ...parsed, provider: "gemini" as const, quotaExhausted: false };
      }
    }
  }

  const wordCount = input.answer.trim().split(/\s+/).filter(Boolean).length;
  const clarityScore = Math.min(92, Math.max(45, 42 + Math.min(45, wordCount)));

  return {
    provider: "fallback" as const,
    quotaExhausted,
    clarityScore,
    strengths: [
      wordCount >= 25
        ? "Provided sufficient context to evaluate reasoning."
        : "Concise response—good starting focus.",
      `Relevant framing for ${input.mode.toLowerCase()} communication.`,
    ],
    improvements: [
      "Ground your explanation in one concrete example from a project or class assignment.",
      input.mode === "Technical"
        ? "State edge cases or trade-offs explicitly (e.g., time/data limits or failure modes)."
        : "Use Situation → Action → Reflection so the interviewer follows your thought process clearly.",
    ],
    modelOutline:
      input.mode === "Technical"
        ? "1) Define core concept simply → 2) Walk through a real project example → 3) Mention one trade-off or test case."
        : "1) Situation context → 2) Decision you took → 3) What you learned and applied next.",
  };
}

export async function generatePersonalizedRoadmap(
  goalId: string,
  ctx: AgentStudentContext
) {
  const career = getCareerById(goalId || ctx.primaryCareerGoalId);
  const ai = getGeminiClient();
  let quotaExhausted = false;

  const skillGaps = ctx.skills
    .filter((s) => s.proficiency < s.targetProficiency)
    .sort(
      (a, b) =>
        b.targetProficiency - b.proficiency - (a.targetProficiency - a.proficiency)
    );

  const prereqSummary = career.requiredSkills
    .map((req) => {
      const prereqNames = req.prerequisites
        .map((pid) => career.requiredSkills.find((r) => r.id === pid)?.name ?? pid)
        .join(", ");
      return prereqNames
        ? `${req.name} (requires: ${prereqNames})`
        : req.name;
    })
    .join("; ");

  if (ai) {
    const res = await callGeminiWithTimeout(ai, {
      contents: `Create a personalized 4-task learning sprint for:
- Student: ${ctx.fullName}, ${ctx.currentClassOrDegree} (${ctx.location})
- Target Career: ${career.title}
- Weekly Study Budget: ${ctx.weeklyStudyHours} hrs/week (do NOT exceed this weekly budget per weekNumber)
- Existing Progress: ${ctx.roadmapCompletedCount} completed, ${ctx.roadmapPendingCount} pending tasks
- Top Skill Gaps: ${
        skillGaps.length > 0
          ? skillGaps
              .map(
                (s) =>
                  `${s.name} (${s.proficiency}% -> ${s.targetProficiency}%, gap ${
                    s.targetProficiency - s.proficiency
                  }%)`
              )
              .join("; ")
          : "No recorded skill deficits yet — focus on core prerequisites"
      }
- Roadmap Prerequisites: ${prereqSummary}

Return strict JSON:
{
  "summary": "1-2 sentence rationale explaining how this sprint bridges their top skill gaps and prerequisites within ${ctx.weeklyStudyHours} hrs/week",
  "tasks": [
    {
      "title": "Concise actionable task title",
      "description": "1-2 sentence practical instruction",
      "phase": "Foundation" | "Core Mastery" | "Applied Projects" | "Launch Readiness",
      "priority": "High" | "Medium" | "Normal",
      "weekNumber": 1,
      "estimatedHours": 3,
      "taskType": "concept" | "practice" | "challenge" | "project" | "reading"
    }
  ]
}`,
      responseMimeType: "application/json",
      temperature: 0.4,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        summary?: string;
        tasks?: {
          title: string;
          description: string;
          phase: "Foundation" | "Core Mastery" | "Applied Projects" | "Launch Readiness";
          priority?: "High" | "Medium" | "Normal";
          weekNumber: number;
          estimatedHours: number;
          taskType: "concept" | "practice" | "challenge" | "project" | "reading";
        }[];
      }>(res.text, {});

      if (parsed.tasks && parsed.tasks.length > 0) {
        return {
          provider: "gemini" as const,
          quotaExhausted: false,
          summary: parsed.summary ?? `Personalized sprint for ${career.title}.`,
          tasks: parsed.tasks.slice(0, 6).map((t, idx) => ({
            ...t,
            priority: t.priority ?? (idx === 0 ? "High" : idx < 3 ? "Medium" : "Normal"),
            weekNumber: Math.max(1, Number(t.weekNumber) || idx + 1),
            estimatedHours: Math.max(
              1,
              Math.min(ctx.weeklyStudyHours, Number(t.estimatedHours) || 2)
            ),
          })),
        };
      }
    }
  }

  const topGap = skillGaps[0];
  const hoursPerTask = Math.min(
    6,
    Math.max(2, Math.round(ctx.weeklyStudyHours * 0.4))
  );

  return {
    provider: "fallback" as const,
    quotaExhausted,
    summary: topGap
      ? `Calibrated ${ctx.weeklyStudyHours} hrs/week sprint prioritizing your largest gap (${topGap.name}: ${topGap.proficiency}% → ${topGap.targetProficiency}%) and ${career.title} prerequisites.`
      : `Structured 4-stage learning sprint calibrated to ${ctx.weeklyStudyHours} hrs/week for ${career.title}.`,
    tasks: career.timelineMilestones.map((m, idx) => ({
      title:
        idx === 0 && topGap
          ? `Bridge ${topGap.name} Gap (${topGap.proficiency}% → ${topGap.targetProficiency}%)`
          : `${career.title}: ${m.milestone}`,
      description:
        idx === 0 && topGap
          ? `Close your ${topGap.targetProficiency - topGap.proficiency}% gap in ${topGap.name} before advancing to dependent milestones. ${m.focus}`
          : m.focus,
      phase: (idx === 0
        ? "Foundation"
        : idx === 1
        ? "Core Mastery"
        : "Applied Projects") as
        | "Foundation"
        | "Core Mastery"
        | "Applied Projects"
        | "Launch Readiness",
      priority: (idx === 0 ? "High" : idx === 1 ? "Medium" : "Normal") as
        | "High"
        | "Medium"
        | "Normal",
      weekNumber: idx + 1,
      estimatedHours: hoursPerTask,
      taskType: (idx === 2 ? "project" : "concept") as
        | "concept"
        | "practice"
        | "challenge"
        | "project"
        | "reading",
    })),
  };
}

export async function analyzeJobOrOpportunity(
  input: { title?: string; description: string },
  ctx: AgentStudentContext
) {
  const career = getCareerById(ctx.primaryCareerGoalId);
  const ai = getGeminiClient();
  let quotaExhausted = false;

  if (ai) {
    const res = await callGeminiWithTimeout(ai, {
      contents: `Analyze this job description or student opportunity against the student's current profile.
Student Stage: ${ctx.currentClassOrDegree} (${ctx.location})
Target Career: ${career.title}
Student Skills: ${ctx.skills.map((s) => `${s.name} (${s.proficiency}%)`).join(", ")}
Student Projects: ${ctx.projects.map((p) => p.title).join(", ") || "None yet"}

Opportunity / Job Title: ${input.title || "Role / Opportunity"}
Description: ${input.description}

Return strict JSON:
{
  "fitScore": 0-100,
  "matchingSkills": ["up to 4 matching skills from student profile"],
  "missingGaps": ["up to 4 specific skill or experience gaps"],
  "preparationSteps": ["3 concrete preparation steps before applying"]
}`,
      responseMimeType: "application/json",
      temperature: 0.35,
    });
    quotaExhausted = res.quotaExhausted;

    if (res.text) {
      const parsed = safeJsonParse<{
        fitScore?: number;
        matchingSkills?: string[];
        missingGaps?: string[];
        preparationSteps?: string[];
      }>(res.text, {});

      if (typeof parsed.fitScore === "number") {
        return { ...parsed, provider: "gemini" as const, quotaExhausted: false };
      }
    }
  }

  const descLower = input.description.toLowerCase();
  const matching = ctx.skills
    .filter((s) => descLower.includes(s.name.toLowerCase().split(" ")[0]))
    .map((s) => s.name);

  const fitScore = Math.min(92, 48 + matching.length * 12);

  return {
    provider: "fallback" as const,
    quotaExhausted,
    fitScore,
    matchingSkills:
      matching.length > 0 ? matching : ctx.skills.slice(0, 2).map((s) => s.name),
    missingGaps: [
      "Verify exact eligibility and deadline on the official organizer portal",
      "Prepare 1 documented project proof aligned with the description",
    ],
    preparationSteps: [
      "Map 2–3 keywords from the description into your Identity Builder summary.",
      "Complete one focused mini-build or practice exercise in Project Studio.",
      "Track the deadline in Career Launchpad before submitting.",
    ],
  };
}
