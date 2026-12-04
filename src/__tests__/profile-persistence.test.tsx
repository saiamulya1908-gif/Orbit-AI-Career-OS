import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrbitProvider } from "@/components/providers/orbit-provider";
import SettingsPage from "@/app/dashboard/settings/page";

const { mockDbProfile, mockUpsert, mockGetUser } = vi.hoisted(() => {
  const profileRow = {
    id: "11111111-1111-4111-8111-111111111111",
    full_name: "Sai Amulya Reddy",
    email: "saiamulya1908@gmail.com",
    age_range: "18-20",
    education_level: "B.Tech",
    current_class_or_degree: "B.Tech 3rd Year CSE",
    academic_stream: "Computer Science & AI",
    location: "Hyderabad, Telangana",
    interests: ["AI", "Systems"],
    favorite_subjects: ["Algorithms"],
    existing_skills: ["Python", "TypeScript"],
    career_aspirations: "Build trustworthy AI systems",
    primary_career_goal_id: "artificial-intelligence",
    weekly_study_hours: 18,
    learning_streak_days: 7,
    onboarding_completed: true,
    saved_resource_ids: [],
  };

  const upsertFn = vi.fn(async (payload: Record<string, unknown>) => {
    Object.assign(profileRow, payload);
    return { error: null };
  });

  const getUserFn = vi.fn(async () => ({
    data: {
      user: {
        id: profileRow.id,
        email: profileRow.email,
        user_metadata: { full_name: profileRow.full_name },
      },
    },
  }));

  return {
    mockDbProfile: profileRow,
    mockUpsert: upsertFn,
    mockGetUser: getUserFn,
  };
});

vi.mock("@/lib/supabase/client", () => ({
  isSupabaseConfigured: () => true,
  createSupabaseBrowserClient: () => ({
    auth: {
      getUser: mockGetUser,
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
    from: (table: string) => {
      const emptyChain = {
        select: () => emptyChain,
        eq: () => emptyChain,
        order: () => emptyChain,
        limit: () => Promise.resolve({ data: [], error: null }),
        maybeSingle: () =>
          Promise.resolve({
            data: table === "profiles" ? { ...mockDbProfile } : null,
            error: null,
          }),
        then: (resolve: (val: { data: unknown[]; error: null }) => void) =>
          Promise.resolve({ data: [], error: null }).then(resolve),
      };
      return {
        select: () => emptyChain,
        upsert: mockUpsert,
      };
    },
  }),
}));

describe("Supabase Profile Save -> Refresh -> Reload Flow", () => {
  beforeEach(() => {
    const store = new Map<string, string>([
      [
        "orbit_ai_workspace_v1",
        JSON.stringify({ profile: { fullName: "Aarav Reddy", isDemoMode: true } }),
      ],
    ]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    });
    document.cookie = "orbit_demo=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    mockUpsert.mockClear();
  });

  it("loads Supabase profile into Settings, persists updates, and reloads updated data after refresh", async () => {
    // 1. Initial mount: Settings should hydrate from Supabase, NOT Aarav demo data
    const { unmount } = render(
      <OrbitProvider>
        <SettingsPage />
      </OrbitProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Supabase Linked")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Sai Amulya Reddy")).toBeInTheDocument();
    });
    expect(screen.getByDisplayValue("B.Tech 3rd Year CSE")).toBeInTheDocument();
    expect(screen.getByDisplayValue("18")).toBeInTheDocument();

    // 2. Edit profile and save
    const nameInput = screen.getByDisplayValue("Sai Amulya Reddy");
    fireEvent.change(nameInput, { target: { value: "Sai Amulya Updated" } });

    const hoursInput = screen.getByDisplayValue("18");
    fireEvent.change(hoursInput, { target: { value: "24" } });

    fireEvent.click(screen.getByRole("button", { name: "Save Profile Changes" }));

    await waitFor(() => {
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "11111111-1111-4111-8111-111111111111",
          full_name: "Sai Amulya Updated",
          weekly_study_hours: 24,
        })
      );
    });

    // 3. Simulate full page refresh (unmount + remount with fresh OrbitProvider)
    unmount();

    render(
      <OrbitProvider>
        <SettingsPage />
      </OrbitProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Supabase Linked")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Sai Amulya Updated")).toBeInTheDocument();
    });
    expect(screen.getByDisplayValue("24")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Aarav Reddy")).not.toBeInTheDocument();
  });
});
