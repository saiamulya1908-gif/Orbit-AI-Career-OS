export type RiasecKey = "R" | "I" | "A" | "S" | "E" | "C";

export interface RiasecScores {
  R: number; // Realistic / Hands-on Engineering
  I: number; // Investigative / Analytical & Research
  A: number; // Artistic / Design & Creative Synthesis
  S: number; // Social / Mentorship, Healthcare & Communication
  E: number; // Enterprising / Leadership & Entrepreneurship
  C: number; // Conventional / Systems, Finance & Structured Ops
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  ageRange: string;
  educationLevel: "Class 10" | "Intermediate" | "Polytechnic" | "ITI" | "Diploma" | "B.Tech" | "Undergraduate" | "Graduate";
  currentClassOrDegree: string;
  academicStream: string;
  location: string;
  interests: string[];
  favoriteSubjects: string[];
  existingSkills: string[];
  careerAspirations: string;
  primaryCareerGoalId: string;
  weeklyStudyHours: number;
  learningStreakDays: number;
  onboardingCompleted: boolean;
  isDemoMode: boolean;
}

export interface AssessmentResult {
  id: string;
  completedAt: string;
  disclaimer: string;
  riasecScores: RiasecScores;
  topTraits: { key: RiasecKey; label: string; score: number }[];
  strengths: string[];
  suggestedCareerFamilies: { careerId: string; title: string; compatibility: number; reason: string }[];
  skillRecommendations: string[];
  explanation: string;
  nextSteps: string[];
}

export type IndianStageKey =
  | "Class 10"
  | "Intermediate"
  | "Polytechnic"
  | "ITI"
  | "Diploma"
  | "B.Tech";

export interface EducationalRouteStage {
  stage: IndianStageKey;
  telanganaOption: string;
  nationalContext: string;
  subjectsOrFocus: string;
  notes: string;
}

export interface CareerEntranceExam {
  name: string;
  conductingBody: string;
  level: string;
  officialPortal: string;
  verificationNote: string;
}

export interface CareerSkillRequirement {
  id: string;
  name: string;
  category: "Foundation" | "Core Technical" | "Applied Systems" | "Professional";
  targetLevel: number;
  prerequisites: string[];
  importance: "Core" | "Recommended" | "Differentiator";
}

export interface CareerPath {
  id: string;
  title: string;
  domain: string;
  tagline: string;
  summary: string;
  riasecProfile: RiasecScores;
  primaryTraits: RiasecKey[];
  telanganaPathways: EducationalRouteStage[];
  entranceExams: CareerEntranceExam[];
  prerequisites: string[];
  careerPossibilities: string[];
  alternativeRoutes: string[];
  requiredSkills: CareerSkillRequirement[];
  timelineMilestones: {
    horizon: string;
    milestone: string;
    focus: string;
  }[];
  lastVerified: string;
  sourceAttribution: string;
}

export interface StudentSkill {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 0-100
  targetProficiency: number; // 0-100
  source: string;
}

export interface LearningTask {
  id: string;
  title: string;
  description: string;
  phase: "Foundation" | "Core Mastery" | "Applied Projects" | "Launch Readiness";
  weekNumber: number;
  estimatedHours: number;
  taskType: "concept" | "practice" | "challenge" | "project" | "reading";
  resourceTitle?: string;
  resourceUrl?: string;
  completed: boolean;
  missed?: boolean;
  dueDate: string;
}

export interface StudyNote {
  id: string;
  title: string;
  topic: string;
  content: string;
  updatedAt: string;
}

export interface StudentProject {
  id: string;
  title: string;
  problemStatement: string;
  description: string;
  techStack: string[];
  requiredSkills: string[];
  developmentStages: { stage: string; deliverable: string; done: boolean }[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedDuration: string;
  expectedResult: string;
  status: "planned" | "in_progress" | "completed";
  progressPercentage: number;
  githubUrl: string;
  liveUrl: string;
  featuredInPortfolio: boolean;
}

export type OpportunityCategory =
  | "Hackathons"
  | "Internships"
  | "Scholarships"
  | "Fellowships"
  | "Competitions"
  | "Workshops"
  | "Conferences"
  | "Open-source";

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibility: string;
  location: string;
  deadline: string;
  officialUrl: string;
  summary: string;
  tags: string[];
  sourceType: "Verified Program" | "Sample Entry";
  lastVerified: string;
}

export interface ApplicationEntry {
  id: string;
  opportunityId?: string;
  title: string;
  organization: string;
  roleType: string;
  status: "researching" | "preparing" | "applied" | "interviewing" | "offer" | "closed";
  deadline: string;
  officialUrl: string;
  notes: string;
}

export interface ResumeData {
  template: "editorial" | "technical";
  headline: string;
  summary: string;
  education: { institution: string; qualification: string; period: string; highlights: string }[];
  experience: { role: string; organization: string; period: string; impact: string }[];
  achievements: string[];
  introPitch: string;
  linkedinSuggestions: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  provider?: "gemini" | "fallback";
  structuredCard?: {
    title: string;
    type: "guidance" | "skill-gap" | "roadmap" | "resume" | "interview" | "weekly-report";
    bullets: string[];
    recommendedAction?: { label: string; href: string };
  };
}

export interface WeeklyReport {
  id: string;
  weekLabel: string;
  hoursCompleted: number;
  tasksCompleted: number;
  readinessScore: number;
  highlights: string[];
  nextFocus: string[];
  guardianSummary: string;
  isSampleData: boolean;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: "Telangana Pathways" | "Skill Strategy" | "Portfolio Craft" | "Admissions & Exams";
  readTime: string;
  summary: string;
  keyTakeaways: string[];
  lastVerified: string;
}

export interface OrbitNotification {
  id: string;
  title: string;
  body: string;
  category: string;
  read: boolean;
  actionHref?: string;
  createdAt: string;
}

export interface OrbitWorkspaceState {
  profile: StudentProfile;
  assessment: AssessmentResult | null;
  skills: StudentSkill[];
  roadmapTasks: LearningTask[];
  savedResourceIds: string[];
  studyNotes: StudyNote[];
  projects: StudentProject[];
  bookmarkedOpportunityIds: string[];
  opportunityReminders: Record<string, string>;
  applications: ApplicationEntry[];
  resume: ResumeData;
  conversations: {
    id: string;
    title: string;
    messages: ChatMessage[];
  }[];
  activeConversationId: string;
  weeklyReport: WeeklyReport;
  notifications: OrbitNotification[];
}
