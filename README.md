# Campus Samadhan — AI-Powered Smart Campus Platform

**Campus Samadhan** is a lightweight, hackathon-winning Next.js + React + Supabase platform built for college students and campus administrators.

## Core Modules
1. **AI Study Tutor & Visual Flowchart Generator (`/dashboard?tab=study`)**
   - Explains any college/engineering topic in Simple English, Exam Mode, or Hinglish-friendly mode.
   - Generates interactive SVG concept flowcharts with clickable node details and 1-click SVG export.
2. **Academic Analytics & AI Study Advisor (`/dashboard?tab=analytics`)**
   - Enter subject marks & attendance percentage to visualize weak subjects (`<55%`) and low attendance (`<75%`).
   - Calculates **exact marks needed in the next exam** to pass (40%) or hit your target %, plus **exact consecutive classes needed for 75% attendance** and a **personalized 7-day study plan**.
3. **Productivity & Career / Placement Prep (`/dashboard?tab=career`)**
   - Deep Focus Pomodoro timer, daily productivity checklist, DSA/Core CS placement roadmap tracker, and AI Resume Bullet Polisher.
4. **Live Canteen Crowd Meter (`/dashboard?tab=canteen`)**
   - Real-time Supabase `canteen_status` meter with color-coded cards (**Empty = Green**, **Moderate = Amber**, **Full = Red**).
5. **Real-Time Lost & Found (`/dashboard?tab=lost-found`)**
   - Upload real item photos to Supabase Storage (`lost-found-images` bucket) and claim items live across devices.
6. **Student Community & Event Management (`/dashboard?tab=community`, `/dashboard?tab=events`)**
   - Post hackathon/project team requirements (e.g. *"Need React Developer"*), ask doubts to seniors with real-time replies, and create/RSVP to campus events.
7. **One-Click Institutional Automation (`/dashboard?tab=automation`)**
   - Fill Leave Application or Bonafide Certificate forms with live A4 preview, download a formatted PDF via `jsPDF`, save to Supabase `leave_applications`, and approve/reject live in the Admin View tab.

## Quick Setup (Supabase + Local / Vercel)

1. **Create Supabase Tables, Storage Bucket & Realtime**
   - Open your Supabase Project → **SQL Editor** → paste the entire contents of `supabase/schema.sql` and run it.
2. **Configure `.env.local`**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
   # Optional: Enables live Gemini 2.5 Flash responses in AI Tutor & Career Coach
   GEMINI_API_KEY=
   ```
3. **Run Locally**
   ```bash
   npm install
   npm run dev
   ```
4. **One-Click Deploy to Vercel**
   - Push this folder to GitHub or import directly in Vercel (`vercel --prod`).
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and optionally `GEMINI_API_KEY` in Vercel Environment Variables.
## Assumptions
- Live canteen and library crowd counts sync via Supabase (`canteen_status` table) and support external OpenCV/YOLO camera feeds.
- Students and administrators access the unified dashboard via modern web browsers with real-time Supabase persistence.
