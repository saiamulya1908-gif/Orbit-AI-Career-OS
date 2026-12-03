# ORBIT AI — Your Career. Your Direction.

> **"Clarity for your future. Intelligence for every next step."**

ORBIT AI is a minimalist monochrome **AI-Powered Career Operating System** built for students across India—with first-class support for Telangana educational routes (`Class 10`, `Intermediate / TSBIE`, `Polytechnic / TS POLYCET`, `ITI`, `Diploma / TG ECET`, and `B.Tech / TG EAPCET`).

Built for **PromptWars × Google for Developers × Hack2Skill**.

---

## Core Capabilities

- **Monochrome Editorial Design System**: Obsidian (`#101010`), Charcoal (`#191919`), Warm Ivory (`#F5F4F0`), Muted Bronze (`#A99B83`), and Soft Sage (`#87958B`) paired with `Manrope`, `Inter`, `Geist`, `Geist Mono`, and `Playfair Display`.
- **15-Question Career DNA Assessment**: RIASEC-inspired interest mapping with transparent non-clinical disclosure, Recharts radar visualization, strength synthesis, and career family compatibility.
- **Smart Career Navigator (13 Domains)**: Software Engineering, Artificial Intelligence, Data Science, Cybersecurity, Electronics, Mechanical Engineering, Civil Engineering, Finance, Business, Design, Healthcare, Research, and Entrepreneurship—with side-by-side comparison (up to 3 careers), Telangana pathway mapping, official board portals, and `lastVerified` timestamps.
- **What-If Career Simulator & Skill Transfer**: Calculates skill overlap and new skill gaps before asking for explicit student approval to switch career goals.
- **AI Learning Architect & Adaptive Weekly Planner**: Skill dependency map, phase tasks, coding challenges, study streaks, and one-click **Missed-Task Schedule Recalculation** calibrated to weekly study hours.
- **Project Studio**: Server-side Gemini project blueprint generator + stage tracker + GitHub URL & portfolio toggling.
- **Opportunity Radar**: Searchable & filterable across Hackathons, Internships, Scholarships, Fellowships, Competitions, Workshops, Conferences, and Open-source with Verified vs Sample labels.
- **Professional Identity Builder**: Editorial & Technical monochrome resume templates, ATS feedback, personal intro generator, and client-side vector **PDF export** (`jspdf`).
- **Career Launchpad**: Transparent weighted Employability Readiness dashboard, role matching, internship/application status tracker, and Technical/HR interview practice.
- **ORBIT AI Personal Career Agent**: Context-aware mentor powered server-side by `@google/genai` with Zod input validation, per-IP rate limiting, structured action cards, conversation history, and transparent deterministic fallback when `GEMINI_API_KEY` is omitted.
- **Demo Mode for Judges**: Instant one-click workspace seeded with **Aarav** (Class 10 · Telangana · Artificial Intelligence goal), clearly labeled as Sample/Demo Data.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, `src/proxy.ts`) + React 19 + TypeScript
- **Styling & Motion**: Tailwind CSS v4 + Framer Motion (`reducedMotion="user"`) + Lucide React
- **Forms & Validation**: React Hook Form + Zod v4
- **Charts & PDF**: Recharts + jsPDF
- **Backend & Auth**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`) + PostgreSQL RLS (18 tables)
- **AI**: Google Gen AI SDK (`@google/genai`, server-side only)

---

## Local Installation

```bash
npm install
cp .env.example .env.local
```

Configure `.env.local` with your keys (optional for Demo Mode):

```env
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

Run development server:

```bash
npm run dev
```

Open `http://localhost:3000`. Click **Live Demo** or **Explore Your Career** to inspect the complete platform immediately without creating an account.

---

## Database Setup (Supabase)

1. Open your Supabase project's **SQL Editor**.
2. Execute `supabase/migrations/001_initial_schema.sql` to create all 18 tables, indexes, triggers, and Row Level Security policies.
3. Execute `supabase/seed.sql` to populate the verified catalog tables (`career_paths`, `opportunities`).
4. Enable Email/Password authentication in Supabase Auth and add `https://your-domain.vercel.app/auth/callback` to Redirect URLs.

---

## Deployment on Vercel

1. Push this repository to GitHub (`.env*` is ignored via `.gitignore`).
2. Import the repository in **Vercel**.
3. Set environment variables in Vercel Project Settings:
   - `GEMINI_API_KEY` (server-side secret)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side secret)
4. Deploy (`npm run build`).
