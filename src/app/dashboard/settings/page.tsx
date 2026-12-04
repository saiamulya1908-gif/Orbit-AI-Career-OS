"use client";

import * as React from "react";
import { Check, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PageTransition } from "@/components/ui/motion-primitives";
import { useOrbit } from "@/components/providers/orbit-provider";
import { StudentProfile } from "@/types/orbit";

export default function SettingsPage() {
  const { state, updateProfile, resetDemoWorkspace } = useOrbit();
  const [draft, setDraft] = React.useState<{
    fullName?: string;
    educationLevel?: StudentProfile["educationLevel"];
    currentClassOrDegree?: string;
    academicStream?: string;
    location?: string;
    weeklyStudyHours?: number;
    interests?: string;
    careerAspirations?: string;
  }>({});
  const [savedNotice, setSavedNotice] = React.useState(false);

  const fullName = draft.fullName ?? state.profile.fullName;
  const educationLevel = draft.educationLevel ?? state.profile.educationLevel;
  const currentClassOrDegree =
    draft.currentClassOrDegree ?? state.profile.currentClassOrDegree;
  const academicStream = draft.academicStream ?? state.profile.academicStream;
  const location = draft.location ?? state.profile.location;
  const weeklyStudyHours =
    draft.weeklyStudyHours ?? state.profile.weeklyStudyHours;
  const interests = draft.interests ?? state.profile.interests.join(", ");
  const careerAspirations =
    draft.careerAspirations ?? state.profile.careerAspirations;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || state.profile.fullName,
      educationLevel: educationLevel as StudentProfile["educationLevel"],
      currentClassOrDegree,
      academicStream,
      location,
      weeklyStudyHours: Math.max(2, Math.min(60, weeklyStudyHours)),
      interests: interests
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      careerAspirations,
    });
    setDraft({});
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <PageTransition className="space-y-6 max-w-4xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono-num text-xs uppercase tracking-[0.14em] text-[#A99B83]">
            Profile &amp; Workspace Preferences
          </span>
          <h1 className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">
            Settings
          </h1>
        </div>
        {state.profile.isDemoMode && (
          <Button variant="outline" size="sm" onClick={resetDemoWorkspace}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Aarav Demo Data
          </Button>
        )}
      </div>

      <Card tone="charcoal">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Student Profile Details</CardTitle>
          <Badge variant={state.profile.isDemoMode ? "bronze" : "sage"}>
            {state.profile.isDemoMode ? "Demo Workspace" : "Supabase Linked"}
          </Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, fullName: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Location
                </label>
                <Input
                  value={location}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, location: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Education Level
                </label>
                <Select
                  value={educationLevel}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      educationLevel: e.target.value as StudentProfile["educationLevel"],
                    }))
                  }
                >
                  <option value="Class 10">Class 10</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Polytechnic">Polytechnic</option>
                  <option value="ITI">ITI</option>
                  <option value="Diploma">Diploma</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate">Graduate</option>
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Current Class or Degree
                </label>
                <Input
                  value={currentClassOrDegree}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      currentClassOrDegree: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Academic Stream
                </label>
                <Input
                  value={academicStream}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, academicStream: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Weekly Study Budget (Hours)
                </label>
                <Input
                  type="number"
                  min={2}
                  max={60}
                  value={weeklyStudyHours}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      weeklyStudyHours: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                Interests (comma-separated)
              </label>
              <Input
                value={interests}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, interests: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-[#B8B6B0]">
                Career Aspirations
              </label>
              <Textarea
                value={careerAspirations}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, careerAspirations: e.target.value }))
                }
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit">Save Profile Changes</Button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#87958B]">
                  <Check className="h-3.5 w-3.5" />
                  Profile updated across ORBIT AI.
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
