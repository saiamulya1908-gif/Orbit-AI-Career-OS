import type { SupabaseClient, User } from "@supabase/supabase-js";
import { ASSESSMENT_DISCLAIMER, RIASEC_LABELS } from "@/data/assessment-questions";
import { getCareerById } from "@/data/career-catalog";
import {
  ApplicationEntry,
  AssessmentResult,
  ChatMessage,
  LearningTask,
  OrbitNotification,
  OrbitWorkspaceState,
  ResumeData,
  RiasecKey,
  RiasecScores,
  StudentProfile,
  StudentProject,
  StudentSkill,
  StudyNote,
} from "@/types/orbit";

const VALID_UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return VALID_UUID_RE.test(value);
}

export function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createStarterUserState(
  userId: string,
  email: string,
  fullName: string
): OrbitWorkspaceState {
  const defaultConvId = createUuid();
  return {
    profile: {
      id: userId,
      fullName: fullName || "Student",
      email,
      ageRange: "15-17",
      educationLevel: "Class 10",
      currentClassOrDegree: "Class 10 (SSC)",
      academicStream: "General / Foundation",
      location: "Telangana, India",
      interests: [],
      favoriteSubjects: [],
      existingSkills: [],
      careerAspirations: "",
      primaryCareerGoalId: "artificial-intelligence",
      weeklyStudyHours: 10,
      learningStreakDays: 0,
      onboardingCompleted: false,
      isDemoMode: false,
    },
    assessment: null,
    skills: [],
    roadmapTasks: [],
    savedResourceIds: [],
    studyNotes: [],
    projects: [],
    bookmarkedOpportunityIds: [],
    opportunityReminders: {},
    applications: [],
    resume: {
      template: "editorial",
      headline: `${fullName || "Student"} · Aspiring Technologist`,
      summary: "",
      education: [],
      experience: [],
      achievements: [],
      introPitch: "",
      linkedinSuggestions: [],
    },
    conversations: [
      {
        id: defaultConvId,
        title: "Career Strategy Session",
        messages: [
          {
            id: createUuid(),
            role: "assistant",
            content: `Welcome to ORBIT AI, **${fullName || "Student"}**. Your personal Career OS workspace is connected. Complete Onboarding or Career DNA to personalize your roadmap, skill gaps, and project studio.`,
            createdAt: new Date().toISOString(),
            provider: "fallback",
          },
        ],
      },
    ],
    activeConversationId: defaultConvId,
    weeklyReport: {
      id: "wr-live",
      weekLabel: "Current Week",
      hoursCompleted: 0,
      tasksCompleted: 0,
      readinessScore: 20,
      highlights: ["Workspace connected to Supabase."],
      nextFocus: ["Complete Career DNA assessment", "Set your primary career goal"],
      guardianSummary:
        "Live student workspace initialized. Progress updates automatically as milestones are completed.",
      isSampleData: false,
    },
    notifications: [],
  };
}

export async function loadWorkspaceFromSupabase(
  supabase: SupabaseClient,
  user: User
): Promise<OrbitWorkspaceState | null> {
  const metaName =
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Student";

  const starter = createStarterUserState(user.id, user.email ?? "", metaName);

  // Ensure profile row exists
  const { data: existingProfile, error: profileErr } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileErr) {
    // Tables may not be migrated yet (e.g., PGRST205)
    return null;
  }

  let profileRow = existingProfile;
  if (!profileRow) {
    const { data: inserted } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: metaName,
        email: user.email ?? "",
      })
      .select("*")
      .maybeSingle();
    profileRow = inserted;
  }

  const [
    assessmentsRes,
    skillsRes,
    roadmapsRes,
    tasksRes,
    projectsRes,
    savedOppsRes,
    appsRes,
    resumesRes,
    convsRes,
    msgsRes,
    notesRes,
    notifsRes,
  ] = await Promise.all([
    supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase.from("student_skills").select("*").eq("user_id", user.id),
    supabase
      .from("learning_roadmaps")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("learning_tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("week_number", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("saved_opportunities").select("*").eq("user_id", user.id),
    supabase
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("resumes")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1),
    supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("messages")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("study_notes")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const profile: StudentProfile = profileRow
    ? {
        id: profileRow.id,
        fullName: profileRow.full_name || metaName,
        email: profileRow.email || user.email || "",
        ageRange: profileRow.age_range || "15-17",
        educationLevel: (profileRow.education_level ||
          "Class 10") as StudentProfile["educationLevel"],
        currentClassOrDegree: profileRow.current_class_or_degree || "Class 10 (SSC)",
        academicStream: profileRow.academic_stream || "General / Foundation",
        location: profileRow.location || "Telangana, India",
        interests: Array.isArray(profileRow.interests) ? profileRow.interests : [],
        favoriteSubjects: Array.isArray(profileRow.favorite_subjects)
          ? profileRow.favorite_subjects
          : [],
        existingSkills: Array.isArray(profileRow.existing_skills)
          ? profileRow.existing_skills
          : [],
        careerAspirations: profileRow.career_aspirations || "",
        primaryCareerGoalId:
          profileRow.primary_career_goal_id || "artificial-intelligence",
        weeklyStudyHours: Number(profileRow.weekly_study_hours) || 10,
        learningStreakDays: Number(profileRow.learning_streak_days) || 0,
        onboardingCompleted: Boolean(profileRow.onboarding_completed),
        isDemoMode: false,
      }
    : starter.profile;

  let assessment: AssessmentResult | null = null;
  const latestAssmt = assessmentsRes.data?.[0];
  if (latestAssmt) {
    const scores = (latestAssmt.riasec_scores ?? {
      R: 50,
      I: 50,
      A: 50,
      S: 50,
      E: 50,
      C: 50,
    }) as RiasecScores;
    const topTraits = (Object.keys(scores) as RiasecKey[])
      .sort((a, b) => scores[b] - scores[a])
      .slice(0, 3)
      .map((key) => ({
        key,
        label: RIASEC_LABELS[key].name,
        score: scores[key],
      }));

    assessment = {
      id: latestAssmt.id,
      completedAt: latestAssmt.created_at,
      disclaimer: ASSESSMENT_DISCLAIMER,
      riasecScores: scores,
      topTraits,
      strengths: Array.isArray(latestAssmt.strengths) ? latestAssmt.strengths : [],
      suggestedCareerFamilies: Array.isArray(latestAssmt.compatibility_summary)
        ? latestAssmt.compatibility_summary
        : [],
      skillRecommendations: Array.isArray(latestAssmt.skill_recommendations)
        ? latestAssmt.skill_recommendations
        : [],
      explanation: latestAssmt.explanation || "",
      nextSteps: [
        "Compare your top career matches in Career Explorer",
        "Follow your personalized weekly tasks in My Roadmap",
      ],
    };
  }

  const skills: StudentSkill[] = (skillsRes.data ?? []).map((s) => ({
    id: s.id,
    name: s.skill_name,
    category: s.category,
    proficiency: s.proficiency,
    targetProficiency: s.target_proficiency,
    source: s.source,
  }));

  const roadmapTasks: LearningTask[] = (tasksRes.data ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description ?? "",
    phase: (t.phase || "Foundation") as LearningTask["phase"],
    weekNumber: t.week_number ?? 1,
    estimatedHours: Number(t.estimated_hours) || 2,
    taskType: (t.task_type || "concept") as LearningTask["taskType"],
    resourceTitle: t.resource_title ?? undefined,
    resourceUrl: t.resource_url ?? undefined,
    completed: Boolean(t.completed),
    dueDate: t.due_date || new Date().toISOString().slice(0, 10),
  }));

  const projects: StudentProject[] = (projectsRes.data ?? []).map((p) => ({
    id: p.id,
    title: p.title,
    problemStatement: p.problem_statement,
    description: p.description,
    techStack: Array.isArray(p.tech_stack) ? p.tech_stack : [],
    requiredSkills: Array.isArray(p.required_skills) ? p.required_skills : [],
    developmentStages: Array.isArray(p.development_stages)
      ? p.development_stages
      : [],
    difficulty: (p.difficulty || "Beginner") as StudentProject["difficulty"],
    estimatedDuration: p.estimated_duration || "2 weeks",
    expectedResult: p.expected_result || "",
    status: (p.status || "planned") as StudentProject["status"],
    progressPercentage: p.progress_percentage ?? 0,
    githubUrl: p.github_url || "",
    liveUrl: p.live_url || "",
    featuredInPortfolio: Boolean(p.featured_in_portfolio),
  }));

  const bookmarkedOpportunityIds = (savedOppsRes.data ?? []).map(
    (o) => o.opportunity_id as string
  );
  const opportunityReminders: Record<string, string> = {};
  for (const row of savedOppsRes.data ?? []) {
    if (row.reminder_date) {
      opportunityReminders[row.opportunity_id] = row.reminder_date;
    }
  }

  const applications: ApplicationEntry[] = (appsRes.data ?? []).map((a) => ({
    id: a.id,
    opportunityId: a.opportunity_id ?? undefined,
    title: a.title,
    organization: a.organization,
    roleType: a.role_type,
    status: (a.status || "researching") as ApplicationEntry["status"],
    deadline: a.deadline || new Date().toISOString().slice(0, 10),
    officialUrl: a.official_url || "",
    notes: a.notes || "",
  }));

  const resumeRow = resumesRes.data?.[0];
  const resume: ResumeData = resumeRow
    ? {
        template: (resumeRow.template || "editorial") as ResumeData["template"],
        headline: resumeRow.headline || starter.resume.headline,
        summary: resumeRow.summary || "",
        education: Array.isArray(resumeRow.education) ? resumeRow.education : [],
        experience: Array.isArray(resumeRow.experience) ? resumeRow.experience : [],
        achievements: Array.isArray(resumeRow.achievements)
          ? resumeRow.achievements
          : [],
        introPitch: resumeRow.intro_pitch || "",
        linkedinSuggestions: Array.isArray(resumeRow.linkedin_suggestions)
          ? resumeRow.linkedin_suggestions
          : [],
      }
    : starter.resume;

  const messagesByConv = new Map<string, ChatMessage[]>();
  for (const m of msgsRes.data ?? []) {
    const list = messagesByConv.get(m.conversation_id) ?? [];
    list.push({
      id: m.id,
      role: m.role === "user" ? "user" : "assistant",
      content: m.content,
      createdAt: m.created_at,
      structuredCard: m.structured_payload ?? undefined,
    });
    messagesByConv.set(m.conversation_id, list);
  }

  const conversations =
    (convsRes.data ?? []).length > 0
      ? (convsRes.data ?? []).map((c) => ({
          id: c.id,
          title: c.title,
          messages: messagesByConv.get(c.id) ?? [],
        }))
      : starter.conversations;

  const studyNotes: StudyNote[] =
    !notesRes.error && Array.isArray(notesRes.data)
      ? notesRes.data.map((n) => ({
          id: n.id,
          title: n.title,
          topic: n.topic,
          content: n.content,
          updatedAt: String(n.updated_at).slice(0, 10),
        }))
      : [];

  const notifications: OrbitNotification[] = (notifsRes.data ?? []).map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    category: n.category,
    read: Boolean(n.read),
    actionHref: n.action_href ?? undefined,
    createdAt: n.created_at,
  }));

  // Ensure a learning_roadmaps row exists if needed later
  void roadmapsRes;

  return {
    profile,
    assessment,
    skills,
    roadmapTasks,
    savedResourceIds: Array.isArray(profileRow?.saved_resource_ids)
      ? profileRow.saved_resource_ids
      : [],
    studyNotes,
    projects,
    bookmarkedOpportunityIds,
    opportunityReminders,
    applications,
    resume,
    conversations,
    activeConversationId: conversations[0].id,
    weeklyReport: {
      ...starter.weeklyReport,
      tasksCompleted: roadmapTasks.filter((t) => t.completed).length,
      hoursCompleted: roadmapTasks
        .filter((t) => t.completed)
        .reduce((acc, t) => acc + t.estimatedHours, 0),
    },
    notifications,
  };
}

export async function syncProfileToSupabase(
  supabase: SupabaseClient,
  userId: string,
  profile: StudentProfile,
  savedResourceIds?: string[]
) {
  await supabase.from("profiles").upsert({
    id: userId,
    full_name: profile.fullName,
    email: profile.email,
    age_range: profile.ageRange,
    education_level: profile.educationLevel,
    current_class_or_degree: profile.currentClassOrDegree,
    academic_stream: profile.academicStream,
    location: profile.location,
    interests: profile.interests,
    favorite_subjects: profile.favoriteSubjects,
    existing_skills: profile.existingSkills,
    career_aspirations: profile.careerAspirations,
    primary_career_goal_id: profile.primaryCareerGoalId,
    weekly_study_hours: profile.weeklyStudyHours,
    learning_streak_days: profile.learningStreakDays,
    onboarding_completed: profile.onboardingCompleted,
    ...(savedResourceIds ? { saved_resource_ids: savedResourceIds } : {}),
  });
}

export async function syncAssessmentToSupabase(
  supabase: SupabaseClient,
  userId: string,
  result: AssessmentResult
) {
  await supabase.from("assessments").insert({
    id: isUuid(result.id) ? result.id : createUuid(),
    user_id: userId,
    riasec_scores: result.riasecScores,
    top_traits: result.topTraits.map((t) => t.label),
    strengths: result.strengths,
    suggested_career_families: result.suggestedCareerFamilies.map((f) => f.title),
    skill_recommendations: result.skillRecommendations,
    compatibility_summary: result.suggestedCareerFamilies,
    explanation: result.explanation,
  });
}

export async function syncSkillsToSupabase(
  supabase: SupabaseClient,
  userId: string,
  skills: StudentSkill[]
) {
  if (skills.length === 0) return;
  await supabase.from("student_skills").upsert(
    skills.map((s) => ({
      user_id: userId,
      skill_name: s.name,
      category: s.category,
      proficiency: s.proficiency,
      target_proficiency: s.targetProficiency,
      source: s.source,
    })),
    { onConflict: "user_id,skill_name" }
  );
}

export async function ensureRoadmapId(
  supabase: SupabaseClient,
  userId: string,
  careerPathId: string,
  weeklyHoursBudget: number
): Promise<string | null> {
  const { data: existing } = await supabase
    .from("learning_roadmaps")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const career = getCareerById(careerPathId);
  const { data: created } = await supabase
    .from("learning_roadmaps")
    .insert({
      user_id: userId,
      career_path_id: career.id,
      title: `${career.title} Roadmap`,
      weekly_hours_budget: weeklyHoursBudget,
    })
    .select("id")
    .maybeSingle();

  return created?.id ?? null;
}

export async function syncRoadmapTasksBatchToSupabase(
  supabase: SupabaseClient,
  userId: string,
  careerPathId: string,
  weeklyHours: number,
  tasks: LearningTask[]
) {
  if (tasks.length === 0) return;
  const roadmapId = await ensureRoadmapId(supabase, userId, careerPathId, weeklyHours);
  if (!roadmapId) return;

  await supabase.from("learning_tasks").upsert(
    tasks.map((task) => ({
      id: isUuid(task.id) ? task.id : createUuid(),
      roadmap_id: roadmapId,
      user_id: userId,
      title: task.title,
      description: task.description,
      phase: task.phase,
      week_number: task.weekNumber,
      estimated_hours: task.estimatedHours,
      task_type: task.taskType,
      resource_title: task.resourceTitle ?? null,
      resource_url: task.resourceUrl ?? null,
      completed: task.completed,
      due_date: task.dueDate || null,
    }))
  );
}

export async function syncRoadmapTaskInsert(
  supabase: SupabaseClient,
  userId: string,
  careerPathId: string,
  weeklyHours: number,
  task: LearningTask
) {
  await syncRoadmapTasksBatchToSupabase(
    supabase,
    userId,
    careerPathId,
    weeklyHours,
    [task]
  );
}

export async function syncProjectToSupabase(
  supabase: SupabaseClient,
  userId: string,
  project: StudentProject
) {
  await supabase.from("projects").upsert({
    id: isUuid(project.id) ? project.id : createUuid(),
    user_id: userId,
    title: project.title,
    problem_statement: project.problemStatement,
    description: project.description,
    tech_stack: project.techStack,
    required_skills: project.requiredSkills,
    development_stages: project.developmentStages,
    difficulty: project.difficulty,
    estimated_duration: project.estimatedDuration,
    expected_result: project.expectedResult,
    status: project.status,
    progress_percentage: project.progressPercentage,
    github_url: project.githubUrl,
    live_url: project.liveUrl,
    featured_in_portfolio: project.featuredInPortfolio,
  });
}

export async function syncResumeToSupabase(
  supabase: SupabaseClient,
  userId: string,
  resume: ResumeData
) {
  const { data: existing } = await supabase
    .from("resumes")
    .select("id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  await supabase.from("resumes").upsert({
    ...(existing?.id ? { id: existing.id } : {}),
    user_id: userId,
    template: resume.template,
    headline: resume.headline,
    summary: resume.summary,
    education: resume.education,
    experience: resume.experience,
    achievements: resume.achievements,
    intro_pitch: resume.introPitch,
    linkedin_suggestions: resume.linkedinSuggestions,
  });
}

export async function syncApplicationToSupabase(
  supabase: SupabaseClient,
  userId: string,
  app: ApplicationEntry
) {
  await supabase.from("applications").upsert({
    id: isUuid(app.id) ? app.id : createUuid(),
    user_id: userId,
    opportunity_id: app.opportunityId ?? null,
    title: app.title,
    organization: app.organization,
    role_type: app.roleType,
    status: app.status,
    deadline: app.deadline || null,
    official_url: app.officialUrl,
    notes: app.notes,
  });
}
