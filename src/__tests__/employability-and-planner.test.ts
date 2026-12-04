import { describe, expect, it } from "vitest";
import {
  calculateEmployabilityReadiness,
  createInitialDemoState,
  recalculateMissedSchedule,
} from "@/data/demo-student";
import { createStarterUserState } from "@/lib/supabase/sync";

describe("Employability Readiness & Learning Planner", () => {
  describe("calculateEmployabilityReadiness", () => {
    it("computes bounded readiness metrics for the demo student", () => {
      const demo = createInitialDemoState();
      const readiness = calculateEmployabilityReadiness(demo);

      expect(readiness.overall).toBeGreaterThan(0);
      expect(readiness.overall).toBeLessThanOrEqual(100);
      expect(readiness.breakdown).toHaveLength(4);
      for (const item of readiness.breakdown) {
        expect(item.score).toBeGreaterThanOrEqual(0);
        expect(item.score).toBeLessThanOrEqual(100);
      }
    });

    it("handles empty starter state without division by zero or NaN", () => {
      const starter = createStarterUserState(
        "00000000-0000-4000-8000-000000000001",
        "student@example.com",
        "Student"
      );
      const readiness = calculateEmployabilityReadiness(starter);

      expect(Number.isNaN(readiness.overall)).toBe(false);
      expect(readiness.overall).toBeGreaterThanOrEqual(0);
      expect(readiness.breakdown).toHaveLength(4);
      expect(readiness.breakdown[1].score).toBe(0); // Roadmap Execution
      expect(readiness.breakdown[2].score).toBe(0); // Applied Projects
    });
  });

  describe("recalculateMissedSchedule", () => {
    it("clears missed flags on pending tasks and preserves completed tasks", () => {
      const demo = createInitialDemoState();
      const missedBefore = demo.roadmapTasks.filter(
        (t) => t.missed && !t.completed
      ).length;
      expect(missedBefore).toBeGreaterThan(0);

      const recalculated = recalculateMissedSchedule(
        demo.roadmapTasks,
        demo.profile.weeklyStudyHours
      );

      const missedAfter = recalculated.filter(
        (t) => t.missed && !t.completed
      ).length;
      expect(missedAfter).toBe(0);

      const completedBefore = demo.roadmapTasks.filter((t) => t.completed).length;
      const completedAfter = recalculated.filter((t) => t.completed).length;
      expect(completedAfter).toBe(completedBefore);
    });

    it("distributes tasks across weeks respecting weekly study hour budget", () => {
      const tasks = [
        {
          id: "t1",
          title: "Task 1",
          description: "",
          phase: "Foundation" as const,
          weekNumber: 1,
          estimatedHours: 5,
          taskType: "concept" as const,
          completed: false,
          missed: true,
          dueDate: "2026-01-01",
        },
        {
          id: "t2",
          title: "Task 2",
          description: "",
          phase: "Foundation" as const,
          weekNumber: 1,
          estimatedHours: 5,
          taskType: "practice" as const,
          completed: false,
          missed: false,
          dueDate: "2026-01-02",
        },
      ];

      const result = recalculateMissedSchedule(tasks, 6);
      expect(result[0].weekNumber).toBe(1);
      expect(result[1].weekNumber).toBe(2);
      expect(result[0].missed).toBe(false);
    });
  });
});
