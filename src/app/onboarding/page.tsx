"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { useOrbit } from "@/components/providers/orbit-provider";
import { CAREER_CATALOG } from "@/data/career-catalog";

const onboardingSchema = z.object({
  fullName: z.string().min(2, "Please enter your name"),
  ageRange: z.string().min(1, "Select age range"),
  educationLevel: z.enum([
    "Class 10",
    "Intermediate",
    "Polytechnic",
    "ITI",
    "Diploma",
    "B.Tech",
    "Undergraduate",
    "Graduate",
  ]),
  currentClassOrDegree: z.string().min(2, "Enter your current class or degree"),
  academicStream: z.string().min(2, "Enter your stream or focus"),
  location: z.string().min(2, "Enter your city or state"),
  interestsText: z.string().min(2, "Enter at least one interest"),
  favoriteSubjectsText: z.string().min(2, "Enter at least one favorite subject"),
  existingSkillsText: z.string().min(1, "Enter current skills or write Beginner"),
  careerAspirations: z.string().min(5, "Share a brief career aspiration"),
  primaryCareerGoalId: z.string().min(1),
  weeklyStudyHours: z.number().min(2, "Minimum 2 hours").max(60, "Maximum 60 hours"),
});

type OnboardingValues = z.infer<typeof onboardingSchema>;

const STEPS = [
  "Identity & Stage",
  "Academic Context",
  "Interests & Skills",
  "Direction & Weekly Pace",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { state, hydrated, updateProfile, confirmGoalChange } = useOrbit();
  const [step, setStep] = React.useState(0);

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fullName: state.profile.fullName || "",
      ageRange: state.profile.ageRange || "15-17",
      educationLevel: state.profile.educationLevel || "Class 10",
      currentClassOrDegree: state.profile.currentClassOrDegree || "Class 10 (TS SSC)",
      academicStream: state.profile.academicStream || "Foundation — Science & Mathematics",
      location: state.profile.location || "Hyderabad, Telangana",
      interestsText: state.profile.interests.join(", "),
      favoriteSubjectsText: state.profile.favoriteSubjects.join(", "),
      existingSkillsText: state.profile.existingSkills.join(", "),
      careerAspirations: state.profile.careerAspirations || "",
      primaryCareerGoalId: state.profile.primaryCareerGoalId || "artificial-intelligence",
      weeklyStudyHours: state.profile.weeklyStudyHours || 10,
    },
  });

  React.useEffect(() => {
    if (!hydrated) return;
    form.reset({
      fullName: state.profile.fullName || "",
      ageRange: state.profile.ageRange || "15-17",
      educationLevel: state.profile.educationLevel || "Class 10",
      currentClassOrDegree: state.profile.currentClassOrDegree || "Class 10 (TS SSC)",
      academicStream: state.profile.academicStream || "Foundation — Science & Mathematics",
      location: state.profile.location || "Hyderabad, Telangana",
      interestsText: state.profile.interests.join(", "),
      favoriteSubjectsText: state.profile.favoriteSubjects.join(", "),
      existingSkillsText: state.profile.existingSkills.join(", "),
      careerAspirations: state.profile.careerAspirations || "",
      primaryCareerGoalId: state.profile.primaryCareerGoalId || "artificial-intelligence",
      weeklyStudyHours: state.profile.weeklyStudyHours || 10,
    });
  }, [hydrated, state.profile.id, form, state.profile]);

  const stepFields: (keyof OnboardingValues)[][] = [
    ["fullName", "ageRange", "location"],
    ["educationLevel", "currentClassOrDegree", "academicStream"],
    ["interestsText", "favoriteSubjectsText", "existingSkillsText"],
    ["primaryCareerGoalId", "careerAspirations", "weeklyStudyHours"],
  ];

  const handleNext = async () => {
    const valid = await form.trigger(stepFields[step]);
    if (valid) setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const onSubmit = (values: OnboardingValues) => {
    const splitCsv = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    updateProfile({
      fullName: values.fullName,
      ageRange: values.ageRange,
      educationLevel: values.educationLevel,
      currentClassOrDegree: values.currentClassOrDegree,
      academicStream: values.academicStream,
      location: values.location,
      interests: splitCsv(values.interestsText),
      favoriteSubjects: splitCsv(values.favoriteSubjectsText),
      existingSkills: splitCsv(values.existingSkillsText),
      careerAspirations: values.careerAspirations,
      weeklyStudyHours: values.weeklyStudyHours,
      onboardingCompleted: true,
    });
    confirmGoalChange(values.primaryCareerGoalId);
    router.push("/dashboard");
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F4F0] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <OrbitMark className="h-6 w-6" tone="light" />
            <span className="font-heading text-sm font-semibold tracking-[0.12em]">
              ORBIT AI ONBOARDING
            </span>
          </div>
          <span className="font-mono-num text-xs text-[#A99B83]">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>

        <div className="mt-5">
          <Progress value={progressPct} accent="bronze" label="Onboarding progress" />
          <div className="mt-3 grid grid-cols-4 gap-2 text-[11px] text-[#85837E]">
            {STEPS.map((label, idx) => (
              <span
                key={label}
                className={idx <= step ? "text-[#F5F4F0] font-medium" : ""}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-8 rounded-2xl border border-white/12 bg-[#191919] p-6 sm:p-8"
        >
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-semibold">
                  Tell ORBIT who you are
                </h1>
                <p className="mt-1 text-sm text-[#B8B6B0]">
                  Your profile personalizes career routes, regional options, and AI mentorship.
                </p>
              </div>
              <div>
                <label htmlFor="onb-fullname" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Student Name
                </label>
                <Input id="onb-fullname" {...form.register("fullName")} placeholder="Aarav Reddy" />
                {form.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-[#A99B83]">
                    {form.formState.errors.fullName.message}
                  </p>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onb-agerange" className="mb-1.5 block text-xs text-[#B8B6B0]">
                    Age Range
                  </label>
                  <Select id="onb-agerange" {...form.register("ageRange")}>
                    <option value="13-15">13–15</option>
                    <option value="15-17">15–17</option>
                    <option value="18-20">18–20</option>
                    <option value="21-24">21–24</option>
                    <option value="25+">25+</option>
                  </Select>
                </div>
                <div>
                  <label htmlFor="onb-location" className="mb-1.5 block text-xs text-[#B8B6B0]">
                    Location (City / State)
                  </label>
                  <Input
                    id="onb-location"
                    {...form.register("location")}
                    placeholder="Hyderabad, Telangana"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-semibold">
                  Current Academic Stage
                </h1>
                <p className="mt-1 text-sm text-[#B8B6B0]">
                  Supports Telangana and Indian routes including Class 10, Intermediate, Polytechnic, ITI, Diploma, and B.Tech.
                </p>
              </div>
              <div>
                <label htmlFor="onb-education" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Education Level
                </label>
                <Select id="onb-education" {...form.register("educationLevel")}>
                  <option value="Class 10">Class 10</option>
                  <option value="Intermediate">Intermediate (TSBIE / 10+2)</option>
                  <option value="Polytechnic">Polytechnic (TS POLYCET)</option>
                  <option value="ITI">ITI</option>
                  <option value="Diploma">Diploma</option>
                  <option value="B.Tech">B.Tech / B.E.</option>
                  <option value="Undergraduate">Undergraduate (B.Sc / B.Com / BBA / B.Des)</option>
                  <option value="Graduate">Graduate / Postgraduate</option>
                </Select>
              </div>
              <div>
                <label htmlFor="onb-class" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Current Class or Degree
                </label>
                <Input
                  id="onb-class"
                  {...form.register("currentClassOrDegree")}
                  placeholder="e.g., Class 10 (TS SSC) or B.Tech 2nd Year CSE"
                />
              </div>
              <div>
                <label htmlFor="onb-stream" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Academic Stream
                </label>
                <Input
                  id="onb-stream"
                  {...form.register("academicStream")}
                  placeholder="e.g., MPC, BiPC, MEC, Computer Science"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-semibold">
                  Interests, Subjects &amp; Current Skills
                </h1>
                <p className="mt-1 text-sm text-[#B8B6B0]">
                  Separate multiple entries with commas.
                </p>
              </div>
              <div>
                <label htmlFor="onb-interests" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Interests
                </label>
                <Input
                  id="onb-interests"
                  {...form.register("interestsText")}
                  placeholder="Technology, Artificial Intelligence, Robotics, Design"
                />
              </div>
              <div>
                <label htmlFor="onb-subjects" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Favorite Subjects
                </label>
                <Input
                  id="onb-subjects"
                  {...form.register("favoriteSubjectsText")}
                  placeholder="Mathematics, Physics, Computer Applications"
                />
              </div>
              <div>
                <label htmlFor="onb-skills" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Existing Skills
                </label>
                <Input
                  id="onb-skills"
                  {...form.register("existingSkillsText")}
                  placeholder="Python Programming, HTML & CSS, Algebra"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-semibold">
                  Direction &amp; Realistic Weekly Pace
                </h1>
                <p className="mt-1 text-sm text-[#B8B6B0]">
                  You can always adjust goals later with full skill-transfer analysis.
                </p>
              </div>
              <div>
                <label htmlFor="onb-goal" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Primary Career Direction to Explore
                </label>
                <Select id="onb-goal" {...form.register("primaryCareerGoalId")}>
                  {CAREER_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} — {c.domain}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="onb-aspirations" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Career Aspirations
                </label>
                <Textarea
                  id="onb-aspirations"
                  {...form.register("careerAspirations")}
                  placeholder="Describe what problems you want to work on or decisions you're weighing..."
                />
              </div>
              <div>
                <label htmlFor="onb-hours" className="mb-1.5 block text-xs text-[#B8B6B0]">
                  Available Weekly Study Hours (beyond school/college)
                </label>
                <Input
                  id="onb-hours"
                  type="number"
                  min={2}
                  max={60}
                  {...form.register("weeklyStudyHours", { valueAsNumber: true })}
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
            <Button
              type="button"
              variant="ghost"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit">
                Launch My Career OS
                <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
