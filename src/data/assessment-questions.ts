import { AssessmentResult, RiasecKey, RiasecScores } from "@/types/orbit";
import { CAREER_CATALOG } from "@/data/career-catalog";

export interface AssessmentQuestion {
  id: string;
  dimension: string;
  prompt: string;
  riasecWeights: Partial<Record<RiasecKey, number>>;
  learningTag?: string;
}

export const RIASEC_LABELS: Record<RiasecKey, { name: string; description: string }> = {
  R: {
    name: "Realistic (Builder)",
    description: "Hands-on engineering, hardware, physical systems, and practical execution.",
  },
  I: {
    name: "Investigative (Analyst)",
    description: "Deep curiosity, mathematical reasoning, research, and technical problem-solving.",
  },
  A: {
    name: "Artistic (Creator)",
    description: "Visual expression, original synthesis, design craft, and unconventional thinking.",
  },
  S: {
    name: "Social (Catalyst)",
    description: "Teaching, healthcare empathy, collaboration, and strengthening communities.",
  },
  E: {
    name: "Enterprising (Initiator)",
    description: "Leadership, venture creation, strategic persuasion, and mobilizing teams.",
  },
  C: {
    name: "Conventional (Architect)",
    description: "Structured systems, financial clarity, reliability, and methodical operations.",
  },
};

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    dimension: "Technical Curiosity",
    prompt: "I enjoy taking apart how software, sensors, or everyday machines work underneath the surface.",
    riasecWeights: { R: 0.9, I: 0.8 },
  },
  {
    id: "q2",
    dimension: "Analytical Thinking",
    prompt: "When given a complex puzzle or data table, I like breaking it down step by step until a pattern appears.",
    riasecWeights: { I: 1.0, C: 0.5 },
  },
  {
    id: "q3",
    dimension: "Creativity",
    prompt: "I feel energized when designing new visuals, interfaces, stories, or original product concepts from scratch.",
    riasecWeights: { A: 1.0, E: 0.3 },
  },
  {
    id: "q4",
    dimension: "Problem-Solving",
    prompt: "When a technical plan breaks unexpectedly, I stay calm and systematically test hypotheses to fix it.",
    riasecWeights: { I: 0.8, R: 0.7 },
  },
  {
    id: "q5",
    dimension: "Communication",
    prompt: "I enjoy explaining difficult ideas clearly so classmates, teachers, or teammates immediately understand them.",
    riasecWeights: { S: 0.9, E: 0.6 },
  },
  {
    id: "q6",
    dimension: "Leadership",
    prompt: "In group projects, I naturally organize timelines, align people around a goal, and take ownership of outcomes.",
    riasecWeights: { E: 1.0, C: 0.4 },
  },
  {
    id: "q7",
    dimension: "Hands-On Interests",
    prompt: "I learn best when I can build a real prototype, circuit, or working tool rather than only reading theory.",
    riasecWeights: { R: 1.0, A: 0.4 },
  },
  {
    id: "q8",
    dimension: "Academic Preferences",
    prompt: "Subjects involving quantitative logic, mathematics, or scientific experimentation feel rewarding to me.",
    riasecWeights: { I: 0.9, C: 0.5 },
  },
  {
    id: "q9",
    dimension: "Human & Community Impact",
    prompt: "I feel deeply motivated when my work directly improves someone's health, learning, or daily wellbeing.",
    riasecWeights: { S: 1.0, A: 0.3 },
  },
  {
    id: "q10",
    dimension: "Systems & Precision",
    prompt: "I appreciate neat checklists, financial accuracy, reliable workflows, and verifying every edge case.",
    riasecWeights: { C: 1.0, I: 0.3 },
  },
  {
    id: "q11",
    dimension: "Entrepreneurial Drive",
    prompt: "When I spot an inefficient school or local process, I immediately brainstorm how to turn a fix into a venture.",
    riasecWeights: { E: 0.95, A: 0.4 },
  },
  {
    id: "q12",
    dimension: "Learning Preferences",
    prompt: "I prefer structured weekly study sprints with measurable outputs over open-ended, unstructured exploration.",
    riasecWeights: { C: 0.85, R: 0.35 },
    learningTag: "Structured Sprints",
  },
  {
    id: "q13",
    dimension: "Design & Aesthetics",
    prompt: "I notice details in typography, layout balance, ergonomics, and clarity that most people overlook.",
    riasecWeights: { A: 0.95, I: 0.25 },
  },
  {
    id: "q14",
    dimension: "Research Depth",
    prompt: "I enjoy diving deep into a single topic for hours—reading documentation, papers, or technical articles.",
    riasecWeights: { I: 0.95, C: 0.3 },
    learningTag: "Deep Research",
  },
  {
    id: "q15",
    dimension: "Collaborative Facilitation",
    prompt: "People often come to me to mediate disagreements, mentor peers, or coordinate team presentations.",
    riasecWeights: { S: 0.85, E: 0.75 },
  },
];

export const ASSESSMENT_DISCLAIMER =
  "Exploratory Framework Notice: ORBIT Career DNA is inspired by the RIASEC interest model to help students reflect on interests and learning habits. It is not a clinically validated psychological or diagnostic test.";

export function scoreAssessmentAnswers(
  answers: Record<string, number>
): AssessmentResult {
  const totals: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const maxes: RiasecScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const q of ASSESSMENT_QUESTIONS) {
    const val = Math.max(1, Math.min(5, answers[q.id] ?? 3));
    (Object.keys(q.riasecWeights) as RiasecKey[]).forEach((key) => {
      const weight = q.riasecWeights[key] ?? 0;
      totals[key] += val * weight;
      maxes[key] += 5 * weight;
    });
  }

  const riasecScores: RiasecScores = {
    R: Math.round((totals.R / (maxes.R || 1)) * 100),
    I: Math.round((totals.I / (maxes.I || 1)) * 100),
    A: Math.round((totals.A / (maxes.A || 1)) * 100),
    S: Math.round((totals.S / (maxes.S || 1)) * 100),
    E: Math.round((totals.E / (maxes.E || 1)) * 100),
    C: Math.round((totals.C / (maxes.C || 1)) * 100),
  };

  const sortedTraits = (Object.keys(riasecScores) as RiasecKey[])
    .map((key) => ({
      key,
      label: RIASEC_LABELS[key].name,
      score: riasecScores[key],
    }))
    .sort((a, b) => b.score - a.score);

  const topTraits = sortedTraits.slice(0, 3);

  const careerCompatibility = CAREER_CATALOG.map((career) => {
    const keys: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];
    const distance =
      keys.reduce(
        (acc, k) => acc + Math.abs(riasecScores[k] - career.riasecProfile[k]),
        0
      ) / keys.length;
    const compatibility = Math.max(42, Math.min(97, Math.round(100 - distance * 0.85)));
    return {
      careerId: career.id,
      title: career.title,
      compatibility,
      reason: `Aligned with ${career.primaryTraits
        .map((t) => RIASEC_LABELS[t].name.split(" ")[0])
        .join(" + ")} strengths (${compatibility}% profile fit).`,
    };
  }).sort((a, b) => b.compatibility - a.compatibility);

  const top3Careers = careerCompatibility.slice(0, 4);
  const topCareerObj = CAREER_CATALOG.find((c) => c.id === top3Careers[0]?.careerId) ?? CAREER_CATALOG[0];

  const strengths: string[] = [];
  if (riasecScores.I >= 70) strengths.push("Analytical decomposition and systematic inquiry");
  if (riasecScores.R >= 65) strengths.push("Hands-on technical building and prototyping");
  if (riasecScores.A >= 65) strengths.push("Creative synthesis and visual-conceptual framing");
  if (riasecScores.S >= 65) strengths.push("Empathetic communication and peer mentorship");
  if (riasecScores.E >= 65) strengths.push("Initiative, team leadership, and venture framing");
  if (riasecScores.C >= 65) strengths.push("Structured planning, precision, and reliability");
  if (strengths.length < 3) {
    strengths.push("Balanced curiosity across analytical and practical tasks");
    strengths.push("Adaptability across technical and collaborative workflows");
  }

  return {
    id: `assess-${Date.now()}`,
    completedAt: new Date().toISOString().slice(0, 10),
    disclaimer: ASSESSMENT_DISCLAIMER,
    riasecScores,
    topTraits,
    strengths: strengths.slice(0, 4),
    suggestedCareerFamilies: top3Careers,
    skillRecommendations: topCareerObj.requiredSkills.slice(0, 4).map((s) => s.name),
    explanation: `Your strongest signals cluster around ${topTraits[0].label} (${topTraits[0].score}%) and ${topTraits[1].label} (${topTraits[1].score}%). This combination thrives in environments where ${topCareerObj.title.toLowerCase()} problems require structured curiosity and measurable execution.`,
    nextSteps: [
      `Explore the Telangana educational pathways for ${top3Careers[0]?.title} in Career Explorer.`,
      "Compare your top 2 career matches side by side before locking in long-term stream choices.",
      "Start a 2-week beginner project in Project Studio to test genuine day-to-day enjoyment.",
    ],
  };
}
