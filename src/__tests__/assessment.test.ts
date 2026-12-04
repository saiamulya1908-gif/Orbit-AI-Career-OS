import { describe, expect, it } from "vitest";
import {
  ASSESSMENT_QUESTIONS,
  scoreAssessmentAnswers,
} from "@/data/assessment-questions";
import { CAREER_CATALOG } from "@/data/career-catalog";

describe("Career Assessment (RIASEC & Compatibility)", () => {
  it("contains 13 career domains in CAREER_CATALOG", () => {
    expect(CAREER_CATALOG.length).toBe(13);
  });

  it("orders topTraits descending by RIASEC score", () => {
    const answers: Record<string, number> = {};
    for (const q of ASSESSMENT_QUESTIONS) {
      // Strongly favor Investigative (I)
      answers[q.id] = (q.riasecWeights.I ?? 0) >= 0.7 ? 5 : 1;
    }

    const result = scoreAssessmentAnswers(answers);
    expect(result.topTraits).toHaveLength(3);
    expect(result.topTraits[0].score).toBeGreaterThanOrEqual(
      result.topTraits[1].score
    );
    expect(result.topTraits[1].score).toBeGreaterThanOrEqual(
      result.topTraits[2].score
    );
    expect(result.topTraits[0].key).toBe("I");
  });

  it("produces bounded career compatibility scores (42-97)", () => {
    const answers: Record<string, number> = {};
    for (const q of ASSESSMENT_QUESTIONS) {
      answers[q.id] = 4;
    }
    const result = scoreAssessmentAnswers(answers);
    expect(result.suggestedCareerFamilies.length).toBeGreaterThan(0);
    for (const family of result.suggestedCareerFamilies) {
      expect(family.compatibility).toBeGreaterThanOrEqual(42);
      expect(family.compatibility).toBeLessThanOrEqual(97);
    }
  });

  it("handles empty or incomplete answers gracefully without NaN", () => {
    const result = scoreAssessmentAnswers({});
    expect(result.riasecScores.R).toBe(60); // default neutral 3 * 20
    expect(result.topTraits).toHaveLength(3);
    expect(result.strengths.length).toBeGreaterThanOrEqual(2);
    expect(result.explanation.length).toBeGreaterThan(10);
  });

  it("clamps out-of-range answer values safely", () => {
    const answers: Record<string, number> = {
      [ASSESSMENT_QUESTIONS[0].id]: 999,
      [ASSESSMENT_QUESTIONS[1].id]: -5,
    };
    const result = scoreAssessmentAnswers(answers);
    for (const val of Object.values(result.riasecScores)) {
      expect(val).toBeGreaterThanOrEqual(20);
      expect(val).toBeLessThanOrEqual(100);
    }
  });
});
