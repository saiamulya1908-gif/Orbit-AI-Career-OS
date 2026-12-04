import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "@/components/ui/dialog";
import { OrbitProvider, useOrbit } from "@/components/providers/orbit-provider";

function DialogHarness() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open Passport
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Test Career Passport"
        description="Accessible modal description"
      >
        <p>Modal Body Content</p>
      </Dialog>
    </div>
  );
}

function JourneyHarness() {
  const {
    state,
    toggleRoadmapTask,
    saveAssessment,
    confirmGoalChange,
    addProject,
    toggleBookmarkOpportunity,
    updateResume,
  } = useOrbit();

  const firstTask = state.roadmapTasks[0];
  return (
    <div>
      <span data-testid="goal-id">{state.profile.primaryCareerGoalId}</span>
      <span data-testid="first-task-done">{String(firstTask?.completed)}</span>
      <span data-testid="project-count">{state.projects.length}</span>
      <span data-testid="bookmark-count">
        {state.bookmarkedOpportunityIds.length}
      </span>
      <span data-testid="resume-headline">{state.resume.headline}</span>
      <span data-testid="assessment-id">{state.assessment?.id ?? "none"}</span>

      <button
        type="button"
        onClick={() => firstTask && toggleRoadmapTask(firstTask.id)}
      >
        Toggle Task
      </button>
      <button type="button" onClick={() => saveAssessment({ q1: 5, q2: 4 })}>
        Save Assessment
      </button>
      <button type="button" onClick={() => confirmGoalChange("data-science")}>
        Switch Goal
      </button>
      <button
        type="button"
        onClick={() =>
          addProject({
            title: "Test Build",
            problemStatement: "Test problem",
            description: "Test desc",
            techStack: ["Python"],
            requiredSkills: ["Python"],
            developmentStages: [],
            difficulty: "Beginner",
            estimatedDuration: "1 week",
            expectedResult: "Repo",
            status: "planned",
            progressPercentage: 0,
            githubUrl: "",
            liveUrl: "",
            featuredInPortfolio: true,
          })
        }
      >
        Add Project
      </button>
      <button
        type="button"
        onClick={() => toggleBookmarkOpportunity("opp-devfest-hyd")}
      >
        Toggle Bookmark
      </button>
      <button
        type="button"
        onClick={() => updateResume({ headline: "Updated Student Headline" })}
      >
        Update Resume
      </button>
    </div>
  );
}

describe("UI Accessibility & OrbitProvider User Journeys", () => {
  it("Dialog sets aria-modal, unique aria-labelledby, closes on Escape, and restores focus", async () => {
    render(<DialogHarness />);
    const trigger = screen.getByRole("button", { name: "Open Passport" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    const labelledBy = dialog.getAttribute("aria-labelledby");
    expect(labelledBy).toBeTruthy();
    expect(screen.getByText("Test Career Passport")).toHaveAttribute(
      "id",
      labelledBy!
    );

    const closeBtn = screen.getByRole("button", { name: "Close modal" });
    await waitFor(() => {
      expect(document.activeElement).toBe(closeBtn);
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it("OrbitProvider supports Career DNA, Goal Switch, Roadmap, Project Studio, Opportunity Radar, and Resume journeys", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");

    render(
      <OrbitProvider>
        <JourneyHarness />
      </OrbitProvider>
    );

    const initialDone = screen.getByTestId("first-task-done").textContent;
    fireEvent.click(screen.getByRole("button", { name: "Toggle Task" }));
    expect(screen.getByTestId("first-task-done").textContent).not.toBe(
      initialDone
    );

    fireEvent.click(screen.getByRole("button", { name: "Save Assessment" }));
    expect(screen.getByTestId("assessment-id").textContent).not.toBe("none");

    fireEvent.click(screen.getByRole("button", { name: "Switch Goal" }));
    expect(screen.getByTestId("goal-id").textContent).toBe("data-science");

    const beforeProjects = Number(
      screen.getByTestId("project-count").textContent
    );
    fireEvent.click(screen.getByRole("button", { name: "Add Project" }));
    expect(Number(screen.getByTestId("project-count").textContent)).toBe(
      beforeProjects + 1
    );

    const beforeBookmarks = Number(
      screen.getByTestId("bookmark-count").textContent
    );
    fireEvent.click(screen.getByRole("button", { name: "Toggle Bookmark" }));
    expect(Number(screen.getByTestId("bookmark-count").textContent)).toBe(
      beforeBookmarks + 1
    );

    fireEvent.click(screen.getByRole("button", { name: "Update Resume" }));
    expect(screen.getByTestId("resume-headline").textContent).toBe(
      "Updated Student Headline"
    );

    vi.unstubAllEnvs();
  });
});
