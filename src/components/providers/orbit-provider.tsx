"use client";

import * as React from "react";
import {
  ApplicationEntry,
  AssessmentResult,
  ChatMessage,
  LearningTask,
  OrbitWorkspaceState,
  ResumeData,
  StudentProfile,
  StudentProject,
  StudyNote,
} from "@/types/orbit";
import {
  createInitialDemoState,
  recalculateMissedSchedule,
} from "@/data/demo-student";
import { scoreAssessmentAnswers } from "@/data/assessment-questions";
import { getCareerById } from "@/data/career-catalog";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  createStarterUserState,
  createUuid,
  ensureRoadmapId,
  loadWorkspaceFromSupabase,
  syncApplicationToSupabase,
  syncAssessmentToSupabase,
  syncProfileToSupabase,
  syncProjectToSupabase,
  syncResumeToSupabase,
  syncRoadmapTaskInsert,
  syncRoadmapTasksBatchToSupabase,
  syncSkillsToSupabase,
} from "@/lib/supabase/sync";

const STORAGE_KEY = "orbit_ai_workspace_v1";

interface OrbitContextValue {
  state: OrbitWorkspaceState;
  hydrated: boolean;
  isDemoActive: boolean;
  enterDemoMode: () => Promise<void>;
  exitDemoMode: () => Promise<void>;
  resetDemoWorkspace: () => void;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  saveAssessment: (answers: Record<string, number>) => AssessmentResult;
  confirmGoalChange: (newCareerId: string) => void;
  toggleRoadmapTask: (taskId: string) => void;
  recalculateSchedule: () => number;
  addRoadmapTask: (task: Omit<LearningTask, "id" | "completed">) => void;
  addRoadmapTasksBatch: (tasks: Omit<LearningTask, "id" | "completed">[]) => void;
  updateSkillProficiency: (skillName: string, proficiency: number) => void;
  toggleSavedResource: (resourceId: string) => void;
  addStudyNote: (note: Omit<StudyNote, "id" | "updatedAt">) => void;
  deleteStudyNote: (id: string) => void;
  addProject: (project: Omit<StudentProject, "id">) => void;
  updateProject: (id: string, patch: Partial<StudentProject>) => void;
  toggleProjectStage: (projectId: string, stageIndex: number) => void;
  toggleBookmarkOpportunity: (opportunityId: string) => void;
  setOpportunityReminder: (opportunityId: string, reminderDate: string) => void;
  addApplication: (entry: Omit<ApplicationEntry, "id">) => void;
  updateApplicationStatus: (id: string, status: ApplicationEntry["status"]) => void;
  updateResume: (patch: Partial<ResumeData>) => void;
  appendChatMessages: (conversationId: string, messages: ChatMessage[]) => void;
  createConversation: (title?: string) => string;
  setActiveConversation: (id: string) => void;
  markNotificationsRead: () => void;
}

const OrbitContext = React.createContext<OrbitContextValue | null>(null);

export function OrbitProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<OrbitWorkspaceState>(() =>
    createInitialDemoState()
  );
  const [hydrated, setHydrated] = React.useState(false);
  const authUserIdRef = React.useRef<string | null>(null);
  const loadedUserIdRef = React.useRef<string | null>(null);
  const stateRef = React.useRef(state);

  React.useEffect(() => {
    stateRef.current = state;
  }, [state]);

  React.useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const hasDemoCookie =
        typeof document !== "undefined" &&
        document.cookie.split("; ").some((c) => c === "orbit_demo=1");

      if (isSupabaseConfigured() && !hasDemoCookie) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();

          if (user && !cancelled) {
            authUserIdRef.current = user.id;
            loadedUserIdRef.current = user.id;
            const loaded = await loadWorkspaceFromSupabase(supabase, user);
            if (!cancelled) {
              if (loaded) {
                setState(loaded);
              } else {
                const metaName =
                  (user.user_metadata?.full_name as string | undefined) ||
                  user.email?.split("@")[0] ||
                  "Student";
                setState(createStarterUserState(user.id, user.email ?? "", metaName));
              }
              setHydrated(true);
              return;
            }
          }
        }
      }

      if (!cancelled) {
        try {
          const saved = window.localStorage.getItem(STORAGE_KEY);
          if (saved) {
            const parsed = JSON.parse(saved) as OrbitWorkspaceState;
            if (parsed && parsed.profile && parsed.roadmapTasks) {
              setState(parsed);
            }
          }
        } catch {
          // Fallback safely to initial demo state
        } finally {
          setHydrated(true);
        }
      }
    };

    void init();

    let subscription: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === "SIGNED_IN" && session?.user) {
            authUserIdRef.current = session.user.id;
            if (loadedUserIdRef.current === session.user.id) {
              return;
            }
            loadedUserIdRef.current = session.user.id;
            const loaded = await loadWorkspaceFromSupabase(supabase, session.user);
            if (loaded) {
              setState(loaded);
            } else {
              const metaName =
                (session.user.user_metadata?.full_name as string | undefined) ||
                session.user.email?.split("@")[0] ||
                "Student";
              setState(
                createStarterUserState(
                  session.user.id,
                  session.user.email ?? "",
                  metaName
                )
              );
            }
          } else if (event === "SIGNED_OUT") {
            authUserIdRef.current = null;
            loadedUserIdRef.current = null;
          }
        });
        subscription = data.subscription;
      }
    }

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    if (!state.profile.isDemoMode && authUserIdRef.current) return;

    const persistToStorage = () => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current));
      } catch {
        // Ignore storage quota errors gracefully
      }
    };

    const timer = window.setTimeout(persistToStorage, 300);
    window.addEventListener("beforeunload", persistToStorage);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeunload", persistToStorage);
    };
  }, [state, hydrated]);

  const getSupabaseSyncClient = React.useCallback(() => {
    if (stateRef.current.profile.isDemoMode || !authUserIdRef.current) return null;
    if (!isSupabaseConfigured()) return null;
    return createSupabaseBrowserClient();
  }, []);

  const enterDemoMode = React.useCallback(async () => {
    authUserIdRef.current = null;
    loadedUserIdRef.current = null;
    await fetch("/api/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enter" }),
    });
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // noop
    }
  }, []);

  const exitDemoMode = React.useCallback(async () => {
    await fetch("/api/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "exit" }),
    });
  }, []);

  const resetDemoWorkspace = React.useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
  }, []);

  const updateProfile = React.useCallback(
    (patch: Partial<StudentProfile>) => {
      const nextProfile: StudentProfile = {
        ...stateRef.current.profile,
        ...patch,
      };
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));

      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current && !nextProfile.isDemoMode) {
        void syncProfileToSupabase(
          supabase,
          authUserIdRef.current,
          nextProfile,
          stateRef.current.savedResourceIds
        );
      }
    },
    [getSupabaseSyncClient]
  );

  const saveAssessment = React.useCallback(
    (answers: Record<string, number>) => {
      const result: AssessmentResult = {
        ...scoreAssessmentAnswers(answers),
        id: createUuid(),
      };
      setState((prev) => ({
        ...prev,
        assessment: result,
        notifications: [
          {
            id: createUuid(),
            title: "Career DNA Updated",
            body: `Top alignment: ${result.suggestedCareerFamilies[0]?.title ?? "Technology"} (${result.suggestedCareerFamilies[0]?.compatibility ?? 88}% fit).`,
            category: "assessment",
            read: false,
            actionHref: "/dashboard/career-dna",
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));

      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void syncAssessmentToSupabase(supabase, authUserIdRef.current, result);
      }

      return result;
    },
    [getSupabaseSyncClient]
  );

  const confirmGoalChange = React.useCallback(
    (newCareerId: string) => {
      const target = getCareerById(newCareerId);
      setState((prev) => {
        const existingNames = new Set(prev.skills.map((s) => s.name.toLowerCase()));
        const mergedSkills = [...prev.skills];
        for (const req of target.requiredSkills) {
          if (!existingNames.has(req.name.toLowerCase())) {
            mergedSkills.push({
              id: createUuid(),
              name: req.name,
              category: req.category,
              proficiency: 20,
              targetProficiency: req.targetLevel,
              source: `${target.title} Goal Transition`,
            });
          }
        }

        const generatedTasks: LearningTask[] = target.timelineMilestones.map(
          (m, idx) => ({
            id: createUuid(),
            title: `${target.title}: ${m.milestone}`,
            description: m.focus,
            phase:
              idx === 0
                ? "Foundation"
                : idx === 1
                  ? "Core Mastery"
                  : "Applied Projects",
            weekNumber: idx + 1,
            estimatedHours: Math.min(
              6,
              Math.max(2, Math.round(prev.profile.weeklyStudyHours * 0.4))
            ),
            taskType: idx === 2 ? "project" : "concept",
            completed: false,
            dueDate: new Date(Date.now() + (idx + 1) * 7 * 86400000)
              .toISOString()
              .slice(0, 10),
          })
        );

        const nextProfile = {
          ...prev.profile,
          primaryCareerGoalId: target.id,
        };

        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          const uid = authUserIdRef.current;
          void syncProfileToSupabase(supabase, uid, nextProfile, prev.savedResourceIds);
          void syncSkillsToSupabase(supabase, uid, mergedSkills);
          void syncRoadmapTasksBatchToSupabase(
            supabase,
            uid,
            target.id,
            nextProfile.weeklyStudyHours,
            generatedTasks
          );
        }

        return {
          ...prev,
          profile: nextProfile,
          skills: mergedSkills,
          roadmapTasks: [
            ...prev.roadmapTasks.filter((t) => t.completed),
            ...generatedTasks,
          ],
          notifications: [
            {
              id: createUuid(),
              title: `Career Goal Approved: ${target.title}`,
              body: "Roadmap and required skill targets have been adapted while preserving your existing progress.",
              category: "goal",
              read: false,
              actionHref: "/dashboard/roadmap",
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [getSupabaseSyncClient]
  );

  const toggleRoadmapTask = React.useCallback(
    (taskId: string) => {
      setState((prev) => {
        let deltaStreak = 0;
        let toggledTask: LearningTask | null = null;
        const tasks = prev.roadmapTasks.map((task) => {
          if (task.id !== taskId) return task;
          const nextCompleted = !task.completed;
          deltaStreak = nextCompleted ? 1 : 0;
          toggledTask = {
            ...task,
            completed: nextCompleted,
            missed: nextCompleted ? false : task.missed,
          };
          return toggledTask;
        });

        const nextProfile = {
          ...prev.profile,
          learningStreakDays: prev.profile.learningStreakDays + deltaStreak,
        };

        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current && toggledTask) {
          const updated = toggledTask as LearningTask;
          void supabase
            .from("learning_tasks")
            .update({
              completed: updated.completed,
              completed_at: updated.completed ? new Date().toISOString() : null,
            })
            .eq("id", updated.id)
            .eq("user_id", authUserIdRef.current);
          if (deltaStreak > 0) {
            void syncProfileToSupabase(supabase, authUserIdRef.current, nextProfile);
          }
        }

        return {
          ...prev,
          profile: nextProfile,
          roadmapTasks: tasks,
        };
      });
    },
    [getSupabaseSyncClient]
  );

  const recalculateSchedule = React.useCallback(() => {
    let countRescheduled = 0;
    setState((prev) => {
      countRescheduled = prev.roadmapTasks.filter(
        (t) => t.missed && !t.completed
      ).length;
      const updated = recalculateMissedSchedule(
        prev.roadmapTasks,
        prev.profile.weeklyStudyHours
      );

      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void syncRoadmapTasksBatchToSupabase(
          supabase,
          authUserIdRef.current,
          prev.profile.primaryCareerGoalId,
          prev.profile.weeklyStudyHours,
          updated
        );
      }

      return {
        ...prev,
        roadmapTasks: updated,
        notifications: [
          {
            id: createUuid(),
            title: "Weekly Schedule Recalculated",
            body: `Balanced pending tasks across your ${prev.profile.weeklyStudyHours} hrs/week capacity.`,
            category: "roadmap",
            read: false,
            actionHref: "/dashboard/roadmap",
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      };
    });
    return countRescheduled;
  }, [getSupabaseSyncClient]);

  const addRoadmapTasksBatch = React.useCallback(
    (tasks: Omit<LearningTask, "id" | "completed">[]) => {
      if (tasks.length === 0) return;
      const created: LearningTask[] = tasks.map((t) => ({
        ...t,
        id: createUuid(),
        completed: false,
      }));
      setState((prev) => ({
        ...prev,
        roadmapTasks: [...created, ...prev.roadmapTasks],
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void syncRoadmapTasksBatchToSupabase(
          supabase,
          authUserIdRef.current,
          stateRef.current.profile.primaryCareerGoalId,
          stateRef.current.profile.weeklyStudyHours,
          created
        );
      }
    },
    [getSupabaseSyncClient]
  );

  const addRoadmapTask = React.useCallback(
    (task: Omit<LearningTask, "id" | "completed">) => {
      const newTask: LearningTask = {
        ...task,
        id: createUuid(),
        completed: false,
      };
      setState((prev) => {
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          void syncRoadmapTaskInsert(
            supabase,
            authUserIdRef.current,
            prev.profile.primaryCareerGoalId,
            prev.profile.weeklyStudyHours,
            newTask
          );
        }
        return {
          ...prev,
          roadmapTasks: [...prev.roadmapTasks, newTask],
        };
      });
    },
    [getSupabaseSyncClient]
  );

  const updateSkillProficiency = React.useCallback(
    (skillName: string, proficiency: number) => {
      const clamped = Math.max(0, Math.min(100, proficiency));
      setState((prev) => {
        const nextSkills = prev.skills.map((s) =>
          s.name.toLowerCase() === skillName.toLowerCase()
            ? { ...s, proficiency: clamped }
            : s
        );
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          void supabase
            .from("student_skills")
            .update({ proficiency: clamped })
            .eq("user_id", authUserIdRef.current)
            .ilike("skill_name", skillName);
        }
        return { ...prev, skills: nextSkills };
      });
    },
    [getSupabaseSyncClient]
  );

  const toggleSavedResource = React.useCallback(
    (resourceId: string) => {
      setState((prev) => {
        const exists = prev.savedResourceIds.includes(resourceId);
        const nextIds = exists
          ? prev.savedResourceIds.filter((id) => id !== resourceId)
          : [...prev.savedResourceIds, resourceId];
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          void syncProfileToSupabase(
            supabase,
            authUserIdRef.current,
            prev.profile,
            nextIds
          );
        }
        return { ...prev, savedResourceIds: nextIds };
      });
    },
    [getSupabaseSyncClient]
  );

  const addStudyNote = React.useCallback(
    (note: Omit<StudyNote, "id" | "updatedAt">) => {
      const newNote: StudyNote = {
        ...note,
        id: createUuid(),
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        studyNotes: [newNote, ...prev.studyNotes],
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void supabase.from("study_notes").insert({
          id: newNote.id,
          user_id: authUserIdRef.current,
          title: newNote.title,
          topic: newNote.topic,
          content: newNote.content,
        });
      }
    },
    [getSupabaseSyncClient]
  );

  const deleteStudyNote = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        studyNotes: prev.studyNotes.filter((n) => n.id !== id),
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void supabase
          .from("study_notes")
          .delete()
          .eq("id", id)
          .eq("user_id", authUserIdRef.current);
      }
    },
    [getSupabaseSyncClient]
  );

  const addProject = React.useCallback(
    (project: Omit<StudentProject, "id">) => {
      const created: StudentProject = { ...project, id: createUuid() };
      setState((prev) => ({
        ...prev,
        projects: [created, ...prev.projects],
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void syncProjectToSupabase(supabase, authUserIdRef.current, created);
      }
    },
    [getSupabaseSyncClient]
  );

  const updateProject = React.useCallback(
    (id: string, patch: Partial<StudentProject>) => {
      setState((prev) => {
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== id) return p;
          const merged = { ...p, ...patch };
          const supabase = getSupabaseSyncClient();
          if (supabase && authUserIdRef.current) {
            void syncProjectToSupabase(supabase, authUserIdRef.current, merged);
          }
          return merged;
        });
        return { ...prev, projects: nextProjects };
      });
    },
    [getSupabaseSyncClient]
  );

  const toggleProjectStage = React.useCallback(
    (projectId: string, stageIndex: number) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const stages = p.developmentStages.map((st, idx) =>
            idx === stageIndex ? { ...st, done: !st.done } : st
          );
          const doneCount = stages.filter((s) => s.done).length;
          const pct = Math.round((doneCount / Math.max(1, stages.length)) * 100);
          const status: StudentProject["status"] =
            pct === 100 ? "completed" : pct > 0 ? "in_progress" : "planned";
          const updated: StudentProject = {
            ...p,
            developmentStages: stages,
            progressPercentage: pct,
            status,
          };
          const supabase = getSupabaseSyncClient();
          if (supabase && authUserIdRef.current) {
            void syncProjectToSupabase(supabase, authUserIdRef.current, updated);
          }
          return updated;
        }),
      }));
    },
    [getSupabaseSyncClient]
  );

  const toggleBookmarkOpportunity = React.useCallback(
    (opportunityId: string) => {
      setState((prev) => {
        const exists = prev.bookmarkedOpportunityIds.includes(opportunityId);
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          if (exists) {
            void supabase
              .from("saved_opportunities")
              .delete()
              .eq("user_id", authUserIdRef.current)
              .eq("opportunity_id", opportunityId);
          } else {
            void supabase.from("saved_opportunities").upsert(
              {
                user_id: authUserIdRef.current,
                opportunity_id: opportunityId,
              },
              { onConflict: "user_id,opportunity_id" }
            );
          }
        }
        return {
          ...prev,
          bookmarkedOpportunityIds: exists
            ? prev.bookmarkedOpportunityIds.filter((id) => id !== opportunityId)
            : [...prev.bookmarkedOpportunityIds, opportunityId],
        };
      });
    },
    [getSupabaseSyncClient]
  );

  const setOpportunityReminder = React.useCallback(
    (opportunityId: string, reminderDate: string) => {
      setState((prev) => ({
        ...prev,
        opportunityReminders: {
          ...prev.opportunityReminders,
          [opportunityId]: reminderDate,
        },
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void supabase.from("saved_opportunities").upsert(
          {
            user_id: authUserIdRef.current,
            opportunity_id: opportunityId,
            reminder_date: reminderDate || null,
          },
          { onConflict: "user_id,opportunity_id" }
        );
      }
    },
    [getSupabaseSyncClient]
  );

  const addApplication = React.useCallback(
    (entry: Omit<ApplicationEntry, "id">) => {
      const created: ApplicationEntry = { ...entry, id: createUuid() };
      setState((prev) => ({
        ...prev,
        applications: [created, ...prev.applications],
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void syncApplicationToSupabase(supabase, authUserIdRef.current, created);
      }
    },
    [getSupabaseSyncClient]
  );

  const updateApplicationStatus = React.useCallback(
    (id: string, status: ApplicationEntry["status"]) => {
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === id ? { ...a, status } : a
        ),
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void supabase
          .from("applications")
          .update({ status })
          .eq("id", id)
          .eq("user_id", authUserIdRef.current);
      }
    },
    [getSupabaseSyncClient]
  );

  const updateResume = React.useCallback(
    (patch: Partial<ResumeData>) => {
      setState((prev) => {
        const nextResume = { ...prev.resume, ...patch };
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current) {
          void syncResumeToSupabase(supabase, authUserIdRef.current, nextResume);
        }
        return { ...prev, resume: nextResume };
      });
    },
    [getSupabaseSyncClient]
  );

  const appendChatMessages = React.useCallback(
    (conversationId: string, messages: ChatMessage[]) => {
      setState((prev) => {
        const conv = prev.conversations.find((c) => c.id === conversationId);
        const supabase = getSupabaseSyncClient();
        if (supabase && authUserIdRef.current && conv) {
          const uid = authUserIdRef.current;
          void (async () => {
            await supabase.from("conversations").upsert({
              id: conv.id,
              user_id: uid,
              title: conv.title,
            });
            await supabase.from("messages").insert(
              messages.map((m) => ({
                id: createUuid(),
                conversation_id: conv.id,
                user_id: uid,
                role: m.role,
                content: m.content,
                structured_payload: m.structuredCard ?? null,
              }))
            );
          })();
        }

        return {
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, ...messages] }
              : c
          ),
        };
      });
    },
    [getSupabaseSyncClient]
  );

  const createConversation = React.useCallback(
    (title = "New Career Session") => {
      const id = createUuid();
      setState((prev) => ({
        ...prev,
        activeConversationId: id,
        conversations: [{ id, title, messages: [] }, ...prev.conversations],
      }));
      const supabase = getSupabaseSyncClient();
      if (supabase && authUserIdRef.current) {
        void supabase.from("conversations").insert({
          id,
          user_id: authUserIdRef.current,
          title,
        });
      }
      return id;
    },
    [getSupabaseSyncClient]
  );

  const setActiveConversation = React.useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeConversationId: id }));
  }, []);

  const markNotificationsRead = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    const supabase = getSupabaseSyncClient();
    if (supabase && authUserIdRef.current) {
      void supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", authUserIdRef.current)
        .eq("read", false);
    }
  }, [getSupabaseSyncClient]);

  const value = React.useMemo<OrbitContextValue>(
    () => ({
      state,
      hydrated,
      isDemoActive: state.profile.isDemoMode,
      enterDemoMode,
      exitDemoMode,
      resetDemoWorkspace,
      updateProfile,
      saveAssessment,
      confirmGoalChange,
      toggleRoadmapTask,
      recalculateSchedule,
      addRoadmapTask,
      addRoadmapTasksBatch,
      updateSkillProficiency,
      toggleSavedResource,
      addStudyNote,
      deleteStudyNote,
      addProject,
      updateProject,
      toggleProjectStage,
      toggleBookmarkOpportunity,
      setOpportunityReminder,
      addApplication,
      updateApplicationStatus,
      updateResume,
      appendChatMessages,
      createConversation,
      setActiveConversation,
      markNotificationsRead,
    }),
    [
      state,
      hydrated,
      enterDemoMode,
      exitDemoMode,
      resetDemoWorkspace,
      updateProfile,
      saveAssessment,
      confirmGoalChange,
      toggleRoadmapTask,
      recalculateSchedule,
      addRoadmapTask,
      addRoadmapTasksBatch,
      updateSkillProficiency,
      toggleSavedResource,
      addStudyNote,
      deleteStudyNote,
      addProject,
      updateProject,
      toggleProjectStage,
      toggleBookmarkOpportunity,
      setOpportunityReminder,
      addApplication,
      updateApplicationStatus,
      updateResume,
      appendChatMessages,
      createConversation,
      setActiveConversation,
      markNotificationsRead,
    ]
  );

  // Keep ensureRoadmapId referenced cleanly if needed
  void ensureRoadmapId;

  return <OrbitContext.Provider value={value}>{children}</OrbitContext.Provider>;
}

export function useOrbit() {
  const ctx = React.useContext(OrbitContext);
  if (!ctx) throw new Error("useOrbit must be used inside OrbitProvider");
  return ctx;
}
