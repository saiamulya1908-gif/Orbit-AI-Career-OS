import { OrbitWorkspaceState } from "@/types/orbit";
import { AgentStudentContext } from "@/lib/ai/gemini-service";

export function buildAgentContext(state: OrbitWorkspaceState): AgentStudentContext {
  return {
    fullName: state.profile.fullName,
    educationLevel: state.profile.educationLevel,
    currentClassOrDegree: state.profile.currentClassOrDegree,
    location: state.profile.location,
    primaryCareerGoalId: state.profile.primaryCareerGoalId,
    weeklyStudyHours: state.profile.weeklyStudyHours,
    learningStreakDays: state.profile.learningStreakDays,
    interests: state.profile.interests,
    skills: state.skills.map((s) => ({
      name: s.name,
      proficiency: s.proficiency,
      targetProficiency: s.targetProficiency,
    })),
    projects: state.projects.map((p) => ({
      title: p.title,
      status: p.status,
      techStack: p.techStack,
    })),
    roadmapPendingCount: state.roadmapTasks.filter((t) => !t.completed).length,
    roadmapCompletedCount: state.roadmapTasks.filter((t) => t.completed).length,
    topTraits: state.assessment?.topTraits.map((t) => `${t.label} (${t.score}%)`),
  };
}
