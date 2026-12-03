import { z } from "zod";

export const agentContextSchema = z.object({
  fullName: z.string(),
  educationLevel: z.string(),
  currentClassOrDegree: z.string(),
  location: z.string(),
  primaryCareerGoalId: z.string(),
  weeklyStudyHours: z.number(),
  learningStreakDays: z.number(),
  interests: z.array(z.string()),
  skills: z.array(
    z.object({
      name: z.string(),
      proficiency: z.number(),
      targetProficiency: z.number(),
    })
  ),
  projects: z.array(
    z.object({
      title: z.string(),
      status: z.string(),
      techStack: z.array(z.string()),
    })
  ),
  roadmapPendingCount: z.number(),
  roadmapCompletedCount: z.number(),
  topTraits: z.array(z.string()).optional(),
});
