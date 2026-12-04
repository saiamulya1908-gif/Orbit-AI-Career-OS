"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Dna,
  Compass,
  Route,
  BookOpen,
  FolderKanban,
  Radar,
  FileBadge2,
  Rocket,
  Sparkles,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Menu,
  X,
  LogOut,
  IdCard,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OrbitMark } from "@/components/ui/orbit-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useOrbit } from "@/components/providers/orbit-provider";
import { getCareerById } from "@/data/career-catalog";
import { calculateEmployabilityReadiness } from "@/data/demo-student";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Career DNA", href: "/dashboard/career-dna", icon: Dna },
  { label: "Career Explorer", href: "/dashboard/explorer", icon: Compass },
  { label: "My Roadmap", href: "/dashboard/roadmap", icon: Route },
  { label: "Learning Hub", href: "/dashboard/learning", icon: BookOpen },
  { label: "Project Studio", href: "/dashboard/projects", icon: FolderKanban },
  { label: "Opportunities", href: "/dashboard/opportunities", icon: Radar },
  { label: "Identity Builder", href: "/dashboard/identity", icon: FileBadge2 },
  { label: "Career Launchpad", href: "/dashboard/launchpad", icon: Rocket },
  { label: "ORBIT AI", href: "/dashboard/orbit-ai", icon: Sparkles },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    exitDemoMode,
    resetDemoWorkspace,
    markNotificationsRead,
  } = useOrbit();

  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [passportOpen, setPassportOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const activeCareer = getCareerById(state.profile.primaryCareerGoalId);
  const readiness = calculateEmployabilityReadiness(state);

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) await supabase.auth.signOut();
    }
    await exitDemoMode();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F4F0] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Dashboard Navigation"
        className={cn(
          "hidden lg:flex flex-col border-r border-white/10 bg-[#191919] transition-all duration-300 sticky top-0 h-screen shrink-0",
          collapsed ? "w-[74px]" : "w-[248px]"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <OrbitMark className="h-6 w-6 shrink-0" tone="light" />
            {!collapsed && (
              <span className="font-heading text-sm font-semibold tracking-[0.14em] truncate">
                ORBIT AI
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-md p-1.5 text-[#85837E] hover:bg-white/5 hover:text-[#F5F4F0] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "font-ui flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all",
                  active
                    ? "bg-[#F5F4F0] text-[#171717]"
                    : "text-[#B8B6B0] hover:bg-white/5 hover:text-[#F5F4F0]",
                  collapsed && "justify-center px-2"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#171717]" : "text-[#85837E]"
                  )}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          {!collapsed && (
            <div className="rounded-lg border border-white/10 bg-[#101010] p-3">
              <div className="flex items-center justify-between text-[11px] text-[#85837E]">
                <span>{state.profile.educationLevel}</span>
                <span className="font-mono-num text-[#A99B83]">
                  {state.profile.learningStreakDays}d streak
                </span>
              </div>
              <div className="mt-1 truncate text-xs font-medium text-[#F5F4F0]">
                {state.profile.fullName}
              </div>
              <div className="truncate text-[11px] text-[#85837E]">
                Goal: {activeCareer.title}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              "font-ui flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[#85837E] hover:bg-white/5 hover:text-[#F5F4F0] cursor-pointer",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{state.profile.isDemoMode ? "Exit Demo" : "Sign Out"}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#191919] border-r border-white/10 h-full p-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <OrbitMark className="h-5 w-5" tone="light" />
                <span className="font-heading text-sm font-semibold tracking-[0.12em]">
                  ORBIT AI
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-[#B8B6B0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#F5F4F0] text-[#171717]"
                        : "text-[#B8B6B0] hover:bg-white/5"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <Button variant="outline" size="sm" onClick={handleLogout} className="mt-3">
              <LogOut className="h-3.5 w-3.5" />
              {state.profile.isDemoMode ? "Exit Demo" : "Sign Out"}
            </Button>
          </aside>
        </div>
      )}

      {/* Main Content Region */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#101010]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="rounded-lg border border-white/10 p-2 text-[#B8B6B0] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            {state.profile.isDemoMode ? (
              <div className="flex items-center gap-2">
                <Badge variant="bronze">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A99B83]" />
                  Demo Mode · Sample Data ({state.profile.fullName})
                </Badge>
                <button
                  type="button"
                  onClick={resetDemoWorkspace}
                  title="Reset Demo Data"
                  className="hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-[#85837E] hover:bg-white/5 hover:text-[#F5F4F0] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Demo
                </button>
              </div>
            ) : (
              <Badge variant="sage">Authenticated Workspace</Badge>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPassportOpen(true)}
            >
              <IdCard className="h-3.5 w-3.5 text-[#A99B83]" />
              <span className="hidden sm:inline">Career Passport</span>
            </Button>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen(true);
                markNotificationsRead();
              }}
              className="relative rounded-lg border border-white/12 bg-[#191919] p-2 text-[#B8B6B0] hover:text-[#F5F4F0] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#A99B83] text-[10px] font-semibold text-[#101010]">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Career Passport Modal (Unique Feature #5) */}
      <Dialog
        open={passportOpen}
        onOpenChange={setPassportOpen}
        title="ORBIT Personalized Career Passport"
        description="Portable, verified summary of direction, Career DNA traits, readiness, and portfolio proof."
        surface="light"
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-[#D5D3CD] bg-[#FFFFFF] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-mono-num text-[11px] uppercase tracking-widest text-[#888780]">
                  CAREER OPERATING IDENTITY
                </div>
                <h3 className="mt-1 font-heading text-xl font-semibold text-[#171717]">
                  {state.profile.fullName}
                </h3>
                <p className="text-xs text-[#62615D]">
                  {state.profile.currentClassOrDegree} · {state.profile.location}
                </p>
              </div>
              <div className="text-right">
                <div className="font-mono-num text-2xl font-semibold text-[#171717]">
                  {readiness.overall}%
                </div>
                <div className="text-[11px] text-[#62615D]">Readiness Score</div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 border-t border-[#E5E3DD] pt-4 sm:grid-cols-2 text-xs">
              <div>
                <span className="text-[#888780]">Target Direction:</span>
                <div className="font-medium text-[#171717] mt-0.5">
                  {activeCareer.title}
                </div>
              </div>
              <div>
                <span className="text-[#888780]">Top Career DNA Traits:</span>
                <div className="font-medium text-[#171717] mt-0.5">
                  {state.assessment?.topTraits
                    .map((t) => `${t.key} (${t.score}%)`)
                    .join(" · ") ?? "Complete Career DNA"}
                </div>
              </div>
              <div>
                <span className="text-[#888780]">Active Projects:</span>
                <div className="font-medium text-[#171717] mt-0.5">
                  {state.projects.length} documented builds
                </div>
              </div>
              <div>
                <span className="text-[#888780]">Weekly Pace:</span>
                <div className="font-medium text-[#171717] mt-0.5">
                  {state.profile.weeklyStudyHours} hrs/week · {state.profile.learningStreakDays}-day streak
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Link href="/dashboard/identity" onClick={() => setPassportOpen(false)}>
              <Button variant="dark" size="sm">
                Open Resume &amp; PDF Export
              </Button>
            </Link>
          </div>
        </div>
      </Dialog>

      {/* Notifications Drawer Modal */}
      <Dialog
        open={notifOpen}
        onOpenChange={setNotifOpen}
        title="ORBIT Intelligence Alerts"
        description="Schedule updates, goal approvals, and upcoming opportunity windows."
      >
        <div className="space-y-3">
          {state.notifications.map((n) => (
            <div
              key={n.id}
              className="rounded-xl border border-white/10 bg-[#242424] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-sm font-semibold text-[#F5F4F0]">
                  {n.title}
                </span>
                <span className="font-mono-num text-[11px] text-[#85837E]">
                  {n.category}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#B8B6B0]">
                {n.body}
              </p>
              {n.actionHref && (
                <Link
                  href={n.actionHref}
                  onClick={() => setNotifOpen(false)}
                  className="mt-2 inline-block text-xs text-[#A99B83] hover:underline"
                >
                  Open Module →
                </Link>
              )}
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
