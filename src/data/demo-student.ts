import { OrbitWorkspaceState, LearningTask } from "@/types/orbit";
import { CAREER_CATALOG, getCareerById } from "@/data/career-catalog";
import { scoreAssessmentAnswers } from "@/data/assessment-questions";

export interface LearningResourceItem {
  id: string;
  title: string;
  provider: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  type: "Course" | "Challenge" | "Documentation";
  careerTags: string[];
  url: string;
  summary: string;
}

export const LEARNING_RESOURCES: LearningResourceItem[] = [
  {
    id: "res-py-cs50",
    title: "CS50P: Introduction to Programming with Python",
    provider: "Harvard OpenCourseWare",
    level: "Beginner",
    duration: "10 modules",
    type: "Course",
    careerTags: ["artificial-intelligence", "data-science", "software-engineering", "cybersecurity"],
    url: "https://cs50.harvard.edu/python/",
    summary: "Clear foundations in functions, loops, exceptions, unit tests, and file I/O.",
  },
  {
    id: "res-ncert-prob",
    title: "Linear Equations, Matrices & Probability Foundations",
    provider: "NCERT / Khan Academy Open Curriculum",
    level: "Beginner",
    duration: "Self-paced",
    type: "Course",
    careerTags: ["artificial-intelligence", "data-science", "finance", "research"],
    url: "https://www.khanacademy.org/math",
    summary: "Essential algebra and probability intuition supporting Class 10 → Intermediate MPC transitions.",
  },
  {
    id: "res-google-ml",
    title: "Machine Learning Crash Course",
    provider: "Google for Developers",
    level: "Intermediate",
    duration: "15 hours",
    type: "Course",
    careerTags: ["artificial-intelligence", "data-science"],
    url: "https://developers.google.com/machine-learning/crash-course",
    summary: "Visual, interactive introduction to loss functions, gradient descent, classification, and neural nets.",
  },
  {
    id: "res-gemini-docs",
    title: "Gemini API Quickstart & Structured Outputs",
    provider: "Google AI for Developers",
    level: "Intermediate",
    duration: "2 hours",
    type: "Documentation",
    careerTags: ["artificial-intelligence", "software-engineering"],
    url: "https://ai.google.dev/gemini-api/docs",
    summary: "Official documentation for building grounded AI applications with strict JSON schemas.",
  },
  {
    id: "res-challenge-1",
    title: "Challenge: Build a Study-Time Telemetry CSV Analyzer",
    provider: "ORBIT Practice Studio",
    level: "Beginner",
    duration: "90 mins",
    type: "Challenge",
    careerTags: ["artificial-intelligence", "data-science", "software-engineering"],
    url: "https://docs.python.org/3/library/csv.html",
    summary: "Write a clean Python script that reads weekly study logs, handles missing rows, and calculates streak averages.",
  },
  {
    id: "res-challenge-2",
    title: "Challenge: Design an Accessible Telangana Exam Comparison Table",
    provider: "ORBIT Practice Studio",
    level: "Beginner",
    duration: "2 hours",
    type: "Challenge",
    careerTags: ["design", "software-engineering", "business"],
    url: "https://www.w3.org/WAI/WCAG21/quickref/",
    summary: "Create a monochrome responsive layout comparing Intermediate MPC vs Polytechnic routes with WCAG AA contrast.",
  },
];

export function createInitialDemoState(): OrbitWorkspaceState {
  const initialAnswers: Record<string, number> = {
    q1: 5,
    q2: 5,
    q3: 4,
    q4: 5,
    q5: 4,
    q6: 4,
    q7: 4,
    q8: 5,
    q9: 3,
    q10: 4,
    q11: 4,
    q12: 4,
    q13: 4,
    q14: 5,
    q15: 3,
  };

  const assessment = scoreAssessmentAnswers(initialAnswers);

  const roadmapTasks: LearningTask[] = [
    {
      id: "task-1",
      title: "Python Control Flow & Clean Functions",
      description: "Master loops, dictionaries, and modular functions with 5 small logic exercises.",
      phase: "Foundation",
      weekNumber: 1,
      estimatedHours: 3.5,
      taskType: "concept",
      resourceTitle: "CS50P Python Functions",
      resourceUrl: "https://cs50.harvard.edu/python/",
      completed: true,
      dueDate: "2026-12-06",
    },
    {
      id: "task-2",
      title: "Vectors, Coordinate Geometry & Probability Basics",
      description: "Connect Class 10 coordinate geometry directly to 2D vector intuition used in AI.",
      phase: "Foundation",
      weekNumber: 1,
      estimatedHours: 3.0,
      taskType: "reading",
      resourceTitle: "Khan Academy Vectors & Probability",
      resourceUrl: "https://www.khanacademy.org/math",
      completed: true,
      dueDate: "2026-12-08",
    },
    {
      id: "task-3",
      title: "Coding Challenge: Study Telemetry CSV Parser",
      description: "Parse CSV rows, catch malformed values, and summarize weekly study hours.",
      phase: "Foundation",
      weekNumber: 2,
      estimatedHours: 2.5,
      taskType: "challenge",
      resourceTitle: "Python CSV Standard Library",
      resourceUrl: "https://docs.python.org/3/library/csv.html",
      completed: false,
      missed: true,
      dueDate: "2026-12-02",
    },
    {
      id: "task-4",
      title: "Git Version Control & Structured READMEs",
      description: "Initialize a repository, commit cleanly, and document your first project problem statement.",
      phase: "Core Mastery",
      weekNumber: 2,
      estimatedHours: 2.0,
      taskType: "practice",
      completed: false,
      dueDate: "2026-12-10",
    },
    {
      id: "task-5",
      title: "Supervised Learning Intuition (Linear Regression)",
      description: "Explore how loss functions shrink prediction error using Google ML Crash Course.",
      phase: "Core Mastery",
      weekNumber: 3,
      estimatedHours: 4.0,
      taskType: "concept",
      resourceTitle: "Google ML Crash Course",
      resourceUrl: "https://developers.google.com/machine-learning/crash-course",
      completed: false,
      dueDate: "2026-12-14",
    },
    {
      id: "task-6",
      title: "Ship Milestone 1 of Telangana Study Planner AI Helper",
      description: "Build a clean CLI or web prototype that schedules revision topics around exam weeks.",
      phase: "Applied Projects",
      weekNumber: 4,
      estimatedHours: 5.0,
      taskType: "project",
      completed: false,
      dueDate: "2026-12-21",
    },
  ];

  return {
    profile: {
      id: "demo-aarav-01",
      fullName: "Aarav Reddy",
      email: "aarav.demo@orbitai.app",
      ageRange: "15-17",
      educationLevel: "Class 10",
      currentClassOrDegree: "Class 10 (TS SSC)",
      academicStream: "Foundation — Science & Mathematics",
      location: "Hyderabad, Telangana",
      interests: ["Technology", "Artificial Intelligence", "Problem Solving", "Product Design"],
      favoriteSubjects: ["Mathematics", "Physics", "Computer Applications"],
      existingSkills: ["Python Programming", "HTML & CSS", "Algebra & Logic"],
      careerAspirations:
        "Build practical AI systems in India while deciding cleanly between Intermediate MPC and Polytechnic CSE after Class 10.",
      primaryCareerGoalId: "artificial-intelligence",
      weeklyStudyHours: 10,
      learningStreakDays: 9,
      onboardingCompleted: true,
      isDemoMode: true,
    },
    assessment,
    skills: [
      { id: "sk-1", name: "Python Programming", category: "Foundation", proficiency: 58, targetProficiency: 85, source: "Project & Practice" },
      { id: "sk-2", name: "Linear Algebra & Probability", category: "Foundation", proficiency: 46, targetProficiency: 80, source: "Class 10 Math + Khan" },
      { id: "sk-3", name: "Data Structures & Algorithms", category: "Core Technical", proficiency: 30, targetProficiency: 75, source: "Roadmap Target" },
      { id: "sk-4", name: "Supervised & Unsupervised ML", category: "Core Technical", proficiency: 22, targetProficiency: 80, source: "Roadmap Target" },
      { id: "sk-5", name: "Git & Version Control", category: "Foundation", proficiency: 62, targetProficiency: 85, source: "Self-Taught" },
      { id: "sk-6", name: "Technical Documentation", category: "Professional", proficiency: 65, targetProficiency: 75, source: "School Projects" },
    ],
    roadmapTasks,
    savedResourceIds: ["res-py-cs50", "res-google-ml"],
    studyNotes: [
      {
        id: "note-1",
        title: "Why Gradient Descent Feels Like Walking Downhill",
        topic: "Machine Learning Foundations",
        content:
          "Learning rate controls step size. Too large overshoots the minimum; too small stalls progress. Connects directly to slope in coordinate geometry.",
        updatedAt: "2026-12-01",
      },
      {
        id: "note-2",
        title: "Telangana Post-Class 10 Decision Checklist",
        topic: "Pathway Planning",
        content:
          "Compare TSBIE Intermediate MPC (keeps JEE/EAPCET/IISER open) vs TS POLYCET CSE (3-year applied labs + ECET lateral entry).",
        updatedAt: "2026-11-28",
      },
    ],
    projects: [
      {
        id: "proj-1",
        title: "TS Exam & Study Cadence Assistant",
        problemStatement:
          "Class 10 students struggle to balance daily board revision with long-term coding practice without burning out.",
        description:
          "A lightweight Python + web dashboard that allocates weekly study blocks across Mathematics, Science, and Python fundamentals based on upcoming test dates.",
        techStack: ["Python", "TypeScript", "Next.js", "JSON Schema"],
        requiredSkills: ["Python Programming", "Technical Documentation"],
        developmentStages: [
          { stage: "1. Problem & Data Model", deliverable: "Define subject priority weights and time-slot rules", done: true },
          { stage: "2. Scheduling Algorithm", deliverable: "Implement balanced weekly timetable generator", done: true },
          { stage: "3. Clean Monochrome UI", deliverable: "Render daily focus view and missed-task shift", done: false },
          { stage: "4. Public Documentation", deliverable: "Write setup README and reflection notes", done: false },
        ],
        difficulty: "Beginner",
        estimatedDuration: "2 weeks",
        expectedResult: "Working planner deployed with clear GitHub documentation and sample student scenarios.",
        status: "in_progress",
        progressPercentage: 50,
        githubUrl: "https://github.com/orbit-demo/ts-study-cadence",
        liveUrl: "",
        featuredInPortfolio: true,
      },
      {
        id: "proj-2",
        title: "Clean Water Quality Anomaly Notebook",
        problemStatement:
          "Municipal water sensor tables often contain noisy readings that mask early contamination spikes.",
        description:
          "Exploratory Python notebook analyzing sample pH and turbidity metrics with transparent threshold alerts and plain-language summaries.",
        techStack: ["Python", "Pandas", "Matplotlib", "Statistics"],
        requiredSkills: ["Python Programming", "Linear Algebra & Probability"],
        developmentStages: [
          { stage: "1. Dataset Hygiene", deliverable: "Handle missing timestamps and units", done: false },
          { stage: "2. Baseline Thresholds", deliverable: "Compare rolling medians vs raw readings", done: false },
          { stage: "3. Summary Brief", deliverable: "Export clear civic findings card", done: false },
        ],
        difficulty: "Intermediate",
        estimatedDuration: "3 weeks",
        expectedResult: "Reproducible data notebook ready for school science competitions like INSPIRE MANAK.",
        status: "planned",
        progressPercentage: 0,
        githubUrl: "",
        liveUrl: "",
        featuredInPortfolio: true,
      },
    ],
    bookmarkedOpportunityIds: ["opp-inspire-manak", "opp-sih-junior", "opp-gsoc-prep"],
    opportunityReminders: {
      "opp-inspire-manak": "2027-01-10",
    },
    applications: [
      {
        id: "app-1",
        opportunityId: "opp-inspire-manak",
        title: "INSPIRE Awards – MANAK Science & Tech Innovation",
        organization: "DST Govt. of India (School Nomination)",
        roleType: "Competition",
        status: "preparing",
        deadline: "2027-01-31",
        officialUrl: "https://www.inspireawards-dst.gov.in",
        notes: "Drafting 1-page problem brief on low-cost water turbidity sensor calibration.",
      },
      {
        id: "app-2",
        opportunityId: "opp-fintech-intern",
        title: "Sample: Summer Product & Data Analytics Micro-Internship",
        organization: "Demo Startup Cohort (Sample)",
        roleType: "Internship",
        status: "researching",
        deadline: "2027-03-10",
        officialUrl: "https://internship.aicte-india.org",
        notes: "Build SQL + Python fundamentals first before applying.",
      },
    ],
    resume: {
      template: "editorial",
      headline: "Class 10 Student · Aspiring AI & Computing Builder · Hyderabad, Telangana",
      summary:
        "Curious Class 10 learner in Telangana building strong foundations in Mathematics, Python programming, and structured problem-solving. Exploring Intermediate MPC and Polytechnic CSE pathways toward Artificial Intelligence engineering.",
      education: [
        {
          institution: "Secondary School (TS SSC), Hyderabad, Telangana",
          qualification: "Class 10 (In Progress)",
          period: "2026 – 2027",
          highlights: "Focus subjects: Mathematics, Physical Sciences, Computer Applications",
        },
      ],
      experience: [
        {
          role: "Student Builder (Independent Project)",
          organization: "TS Exam & Study Cadence Assistant",
          period: "2026",
          impact: "Designed scheduling logic balancing board exam revision with 10 hrs/week of Python practice.",
        },
      ],
      achievements: [
        "Maintained a 9-day structured learning streak on ORBIT AI (Sample Demo Record)",
        "Completed Python Functions & Vector Geometry foundational modules",
      ],
      introPitch:
        "Hello, I am Aarav, a Class 10 student from Hyderabad focused on Artificial Intelligence and applied mathematics. I enjoy turning everyday student challenges into simple, testable software tools—most recently building a study cadence planner in Python while mapping my post-Class 10 path across Telangana.",
      linkedinSuggestions: [
        "Wait until you turn 16+ or meet LinkedIn's minimum age policy; meanwhile, document all projects cleanly on GitHub and a personal portfolio page.",
        "Lead project descriptions with the problem solved and tools actually used, never inflated metrics.",
        "Keep a consistent monochrome README structure: Problem, Architecture, What I Learned, Next Step.",
      ],
    },
    conversations: [
      {
        id: "conv-1",
        title: "Post-Class 10 AI Roadmap in Telangana",
        messages: [
          {
            id: "msg-1",
            role: "user",
            content:
              "I'm in Class 10 in Telangana and excited about AI. Should I look at Intermediate MPC or Polytechnic CSE, and what should I focus on this month?",
            createdAt: "2026-12-03T10:15:00.000Z",
          },
          {
            id: "msg-2",
            role: "assistant",
            content:
              "Both pathways can lead to Artificial Intelligence in Telangana—the right fit depends on how you prefer to learn.\n\n1. **Intermediate MPC (TSBIE)** keeps the widest university options open: B.Tech CSE (AI & ML) via TG EAPCET or JEE Main, plus IISER/Research tracks.\n2. **Polytechnic CSE (TS POLYCET / SBTET)** immerses you in hands-on coding labs immediately after Class 10, with lateral entry into B.Tech 2nd year via TG ECET.\n\nThis month, prioritize finishing your Study Telemetry CSV challenge and keeping Class 10 Algebra & Probability sharp—those exact concepts power machine learning later.",
            createdAt: "2026-12-03T10:15:05.000Z",
            provider: "fallback",
            structuredCard: {
              title: "Recommended Next Steps (Aarav · Class 10)",
              type: "guidance",
              bullets: [
                "Compare Intermediate MPC vs Polytechnic CSE in Career Explorer",
                "Clear the 1 missed Python CSV task using Adaptive Recalculation",
                "Prepare a 1-page problem note for INSPIRE Awards – MANAK",
              ],
              recommendedAction: {
                label: "Compare Telangana Pathways",
                href: "/dashboard/explorer",
              },
            },
          },
        ],
      },
    ],
    activeConversationId: "conv-1",
    weeklyReport: {
      id: "rep-demo-1",
      weekLabel: "Week of Nov 28 – Dec 4, 2026 (Sample Demo Report)",
      hoursCompleted: 6.5,
      tasksCompleted: 2,
      readinessScore: 54,
      highlights: [
        "Completed Python Control Flow & Functions ahead of target pace",
        "Connected Class 10 Coordinate Geometry to AI Vector Intuition",
        "Shipped Stage 2 of TS Exam & Study Cadence Assistant",
      ],
      nextFocus: [
        "Rebalance 1 missed CSV coding challenge into Weekend Sprint",
        "Begin Linear Regression intuition module (Google ML Crash Course)",
        "Review Intermediate MPC vs TS POLYCET options with parent/guardian",
      ],
      guardianSummary:
        "Aarav maintained a 9-day study streak and completed 6.5 of 10 planned weekly hours across Mathematics and Python foundations. One coding challenge was deferred and can be smoothly reallocated without impacting school exam preparation.",
      isSampleData: true,
    },
    notifications: [
      {
        id: "notif-1",
        title: "Adaptive Schedule Ready",
        body: "1 task from Week 2 was missed. Recalculate your 10h/week plan in My Roadmap.",
        category: "roadmap",
        read: false,
        actionHref: "/dashboard/roadmap",
        createdAt: "2026-12-03T09:00:00.000Z",
      },
      {
        id: "notif-2",
        title: "INSPIRE MANAK Window Planning",
        body: "Sample deadline reminder set for Jan 10, 2027. Review project brief in Opportunities.",
        category: "opportunity",
        read: false,
        actionHref: "/dashboard/opportunities",
        createdAt: "2026-12-02T14:30:00.000Z",
      },
    ],
  };
}

export function calculateSkillTransfer(
  currentSkills: { name: string; proficiency: number }[],
  fromCareerId: string,
  toCareerId: string
) {
  const fromCareer = getCareerById(fromCareerId);
  const toCareer = getCareerById(toCareerId);
  const ownedNames = new Set(currentSkills.filter((s) => s.proficiency >= 40).map((s) => s.name.toLowerCase()));
  const fromNames = new Set(fromCareer.requiredSkills.map((s) => s.name.toLowerCase()));

  const transferable: string[] = [];
  const newGaps: string[] = [];

  for (const req of toCareer.requiredSkills) {
    const lower = req.name.toLowerCase();
    const isDirect = ownedNames.has(lower);
    const isAdjacent =
      fromNames.has(lower) ||
      (lower.includes("python") && ownedNames.has("python programming")) ||
      (lower.includes("sql") && ownedNames.has("sql & relational modeling")) ||
      (lower.includes("documentation") && ownedNames.has("technical documentation"));

    if (isDirect || isAdjacent) {
      transferable.push(req.name);
    } else {
      newGaps.push(req.name);
    }
  }

  const transferPercent = Math.round(
    (transferable.length / Math.max(1, toCareer.requiredSkills.length)) * 100
  );

  return {
    fromCareer,
    toCareer,
    transferPercent,
    transferable,
    newGaps,
  };
}

export function recalculateMissedSchedule(
  tasks: LearningTask[],
  weeklyHours: number
): LearningTask[] {
  const incomplete = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  let currentWeek = 1;
  let hoursUsedThisWeek = 0;
  const maxWeekHours = Math.max(4, weeklyHours);

  const rescheduled = incomplete.map((task, idx) => {
    if (hoursUsedThisWeek + task.estimatedHours > maxWeekHours && hoursUsedThisWeek > 0) {
      currentWeek += 1;
      hoursUsedThisWeek = 0;
    }
    hoursUsedThisWeek += task.estimatedHours;

    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + (currentWeek - 1) * 7 + ((idx % 3) + 1) * 2);

    return {
      ...task,
      weekNumber: currentWeek,
      missed: false,
      dueDate: baseDate.toISOString().slice(0, 10),
    };
  });

  return [...completed, ...rescheduled];
}

export function calculateEmployabilityReadiness(state: OrbitWorkspaceState) {
  const goal = getCareerById(state.profile.primaryCareerGoalId);
  const requiredCount = Math.max(1, goal.requiredSkills.length);
  const matchedSkillProgress = goal.requiredSkills.reduce((sum, req) => {
    const found = state.skills.find(
      (s) => s.name.toLowerCase() === req.name.toLowerCase()
    );
    const pct = found ? Math.min(1, found.proficiency / req.targetLevel) : 0.15;
    return sum + pct;
  }, 0);
  const skillScore = Math.round((matchedSkillProgress / requiredCount) * 100);

  const totalTasks = Math.max(1, state.roadmapTasks.length);
  const doneTasks = state.roadmapTasks.filter((t) => t.completed).length;
  const roadmapScore = Math.round((doneTasks / totalTasks) * 100);

  const projectPoints = state.projects.reduce((acc, p) => {
    if (p.status === "completed") return acc + 50;
    if (p.status === "in_progress") return acc + 30;
    return acc + 10;
  }, 0);
  const projectScore = Math.min(100, projectPoints);

  const resumeFields = [
    state.resume.headline,
    state.resume.summary,
    state.resume.education.length > 0 ? "edu" : "",
    state.resume.experience.length > 0 ? "exp" : "",
    state.resume.achievements.length > 0 ? "ach" : "",
  ].filter(Boolean).length;
  const identityScore = Math.round((resumeFields / 5) * 100);

  const overall = Math.round(
    skillScore * 0.35 +
      roadmapScore * 0.25 +
      projectScore * 0.25 +
      identityScore * 0.15
  );

  return {
    overall,
    breakdown: [
      { label: "Skill Alignment", weight: "35%", score: skillScore },
      { label: "Roadmap Execution", weight: "25%", score: roadmapScore },
      { label: "Applied Projects", weight: "25%", score: projectScore },
      { label: "Identity & Resume", weight: "15%", score: identityScore },
    ],
  };
}

export function listAllCareerIds() {
  return CAREER_CATALOG.map((c) => c.id);
}
