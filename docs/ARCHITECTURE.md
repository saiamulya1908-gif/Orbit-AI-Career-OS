# ORBIT AI Architecture

## Folder Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── ai/
│   │   │   ├── chat/route.ts        # ORBIT Personal Career Agent (Gemini + fallback)
│   │   │   ├── identity/route.ts    # ATS & personal pitch analysis
│   │   │   ├── interview/route.ts   # Technical & HR interview evaluation
│   │   │   └── projects/route.ts    # Scoped project proposal generator
│   │   ├── demo/route.ts            # Demo cookie session handler
│   │   └── health/route.ts          # Service readiness diagnostic
│   ├── auth/                        # Login, Sign up, Forgot/Reset password, PKCE callback
│   ├── dashboard/                   # 11 authenticated/demo Career OS modules
│   ├── onboarding/                  # 4-step Zod-validated student intake
│   └── page.tsx                     # 11-section monochrome landing page
├── components/
│   ├── dashboard/dashboard-shell.tsx
│   ├── landing/
│   ├── providers/orbit-provider.tsx # Unified stateful store & mutations
│   └── ui/                          # Monochrome design system primitives
├── data/
│   ├── assessment-questions.ts      # 15-question RIASEC framework & scorer
│   ├── career-catalog.ts            # 13 careers + Telangana pathways + Knowledge Hub
│   ├── demo-student.ts              # Aarav sample data + adaptive schedule & transfer logic
│   └── opportunities-data.ts        # Verified & Sample opportunity entries
├── lib/
│   ├── ai/                          # Server-side Gemini wrapper & rate limiter
│   ├── pdf/resume-pdf.ts            # Vector ATS-friendly PDF exporter
│   └── supabase/                    # SSR & Browser Supabase clients
├── proxy.ts                         # Next.js 16 route protection (Supabase or orbit_demo cookie)
└── types/orbit.ts                   # Strict TypeScript domain contracts
supabase/
├── migrations/001_initial_schema.sql # 18 tables + indexes + Row Level Security
└── seed.sql                         # Public catalog seed data
```

## Security & Trust Principles

1. **Server-Side AI Secrets**: `GEMINI_API_KEY` is read strictly inside server route handlers (`src/lib/ai/gemini-service.ts`), protected by Zod schema validation and IP-keyed sliding-window rate limiting.
2. **Row Level Security**: All 15 private student tables enforce `auth.uid() = user_id` (or `id`) in PostgreSQL RLS policies.
3. **Educational Integrity**: ORBIT AI never invents official cutoffs, examination schedules, or guaranteed salaries, and always links official portals (`TGCHE`, `TSBIE`, `SBTET`, `NTA`, `ICAI`, `UCEED`).
4. **Honest Identity & Assessment Disclaimers**: Career DNA is explicitly marked non-clinical, and resume tools never fabricate unbuilt projects or achievements.
