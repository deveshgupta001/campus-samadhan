'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Coffee,
  FileCheck2,
  GitBranch,
  Layers,
  MessageSquareHeart,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const LIVE_TICKERS = [
  { label: 'Central Canteen', value: '22% Empty • 2 min wait', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  { label: 'AI Flowchart Ready', value: 'Deadlock • BST • ACID • TCP', color: 'text-indigo-300', dot: 'bg-indigo-400' },
  { label: 'Bonafide PDF', value: 'Generated & Synced in 1 Click', color: 'text-cyan-300', dot: 'bg-cyan-400' },
  { label: 'Lost & Found Live', value: 'Sony Headphones Found @ Library', color: 'text-amber-300', dot: 'bg-amber-400' },
];

const FEATURE_CARDS = [
  {
    tab: 'study',
    icon: BrainCircuit,
    badge: 'AI Study + Diagrams',
    title: 'AI Topic Tutor & Visual Flowcharts',
    desc: 'Ask any engineering or college topic in English or Hinglish. Get crystal-clear definitions, analogies, and an interactive downloadable flowchart diagram.',
    accent: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30',
    iconColor: 'text-indigo-400',
  },
  {
    tab: 'analytics',
    icon: BarChart3,
    badge: 'Smart Advisor',
    title: 'Academic Analytics & Marks Calculator',
    desc: 'Enter subject marks & attendance to visualize weak areas, low-attendance alerts, exact marks needed to pass/top, and a personalized 7-day study plan.',
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30',
    iconColor: 'text-cyan-400',
  },
  {
    tab: 'career',
    icon: Briefcase,
    badge: 'Productivity & Jobs',
    title: 'Placement Prep & Focus Suite',
    desc: 'Pomodoro deep-work timer, daily study tasks, DSA/CS placement roadmap tracker, and AI resume bullet & interview coach.',
    accent: 'from-fuchsia-500/20 to-purple-500/10 border-fuchsia-500/30',
    iconColor: 'text-fuchsia-400',
  },
  {
    tab: 'canteen',
    icon: Coffee,
    badge: 'Supabase Realtime',
    title: 'Live Canteen Crowd Meter',
    desc: 'Know before you walk! Color-coded Empty (Green), Moderate (Amber), and Full (Red) live crowd status synced across student devices.',
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30',
    iconColor: 'text-emerald-400',
  },
  {
    tab: 'lost-found',
    icon: Search,
    badge: 'Supabase Storage',
    title: 'Real-Time Lost & Found',
    desc: 'Upload real item photos, location & contact details to Supabase Storage. Any student on another device can view and claim items live.',
    accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30',
    iconColor: 'text-amber-400',
  },
  {
    tab: 'community',
    icon: MessageSquareHeart,
    badge: 'Live Threads + Events',
    title: 'Student Community & Campus Events',
    desc: 'Find hackathon teammates ("Need React dev"), ask doubts to seniors with live replies, and manage or RSVP to campus events.',
    accent: 'from-rose-500/20 to-pink-500/10 border-rose-500/30',
    iconColor: 'text-rose-400',
  },
];

export default function LandingPage() {
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_TICKERS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const activeTicker = LIVE_TICKERS[tickerIndex];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#040711] text-slate-100">
      {/* Animated Ambient Gradient Mesh */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-24 h-[520px] w-[520px] rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute top-1/4 -right-24 h-[460px] w-[460px] rounded-full bg-cyan-500/15 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </div>

      {/* Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">
              Campus <span className="text-indigo-400">Samadhan</span>
            </span>
            <p className="text-[11px] font-medium text-slate-400">
              AI Smart Campus Platform
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          <a href="#modules" className="transition hover:text-white">
            Modules
          </a>
          <a href="#automation" className="transition hover:text-white">
            PDF Automation
          </a>
          <Link href="/dashboard?tab=analytics" className="transition hover:text-white">
            Study Advisor
          </Link>
          <Link href="/dashboard?tab=canteen" className="transition hover:text-white">
            Live Campus
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard?tab=automation"
            className="hidden rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-400/60 hover:text-white sm:inline-flex"
          >
            Admin Approval Portal
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 pt-10 pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {/* Live Pulse Pill */}
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-indigo-500/30 bg-slate-900/80 px-4 py-1.5 text-xs shadow-md backdrop-blur">
              <span className="relative flex h-2.5 w-2.5">
                <span className={`animate-pulse-ring absolute inline-flex h-full w-full rounded-full ${activeTicker.dot}`} />
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${activeTicker.dot}`} />
              </span>
              <span className="font-semibold text-slate-200">{activeTicker.label}:</span>
              <span className={activeTicker.color}>{activeTicker.value}</span>
            </div>

            <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Entire College Life,{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Powered by AI & Real-Time Sync.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              <strong className="text-white">Campus Samadhan</strong> helps students ace exams with
              instant <span className="text-indigo-300">AI Flowcharts</span>, recover weak marks &amp;
              attendance with an <span className="text-cyan-300">AI Study Advisor</span>, check live
              canteen crowds, find lost items, team up for hackathons, and generate approved{' '}
              <span className="text-emerald-300">Leave &amp; Bonafide PDFs</span> in one click.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-7 py-3.5 text-base font-bold text-white shadow-xl shadow-indigo-500/30 transition hover:scale-[1.02] hover:brightness-110"
              >
                <Zap className="h-5 w-5" />
                Launch Smart Platform
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/dashboard?tab=study"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-indigo-400/50 hover:bg-slate-800/80"
              >
                <GitBranch className="h-4 w-4 text-indigo-400" />
                Try AI Flowchart Tutor
              </Link>
            </div>

            {/* Trust / Readiness Strip */}
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { val: '8 Modules', sub: 'Unified Campus OS' },
                { val: 'Realtime', sub: 'Supabase Synced' },
                { val: '1-Click PDF', sub: 'Leave & Bonafide' },
                { val: 'AI Study Advisor', sub: 'Smart Exam Analytics' },
              ].map((stat) => (
                <div
                  key={stat.val}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/55 px-4 py-3 backdrop-blur"
                >
                  <div className="text-base font-bold text-white">{stat.val}</div>
                  <div className="text-xs text-slate-400">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Side Interactive Bento Preview */}
          <div className="lg:col-span-5">
            <div className="animate-float-slow glass-panel relative rounded-3xl p-5 shadow-2xl shadow-indigo-950/50">
              <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                </div>
                <span className="rounded-full bg-indigo-500/15 px-3 py-0.5 text-[11px] font-semibold text-indigo-300">
                  Live Campus Preview
                </span>
              </div>

              {/* Mini Academic Alert */}
              <div className="mb-3 rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-300">
                    AI Study Advisor Alert • Operating Systems
                  </span>
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                    61% Attendance
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">
                  Attend next <strong className="text-white">16 classes</strong> to reach 75%. Need{' '}
                  <strong className="text-emerald-300">21/50</strong> in Finals to clear 40% pass mark.
                </p>
              </div>

              {/* Mini Flowchart Snippet */}
              <div className="mb-3 rounded-2xl border border-indigo-500/25 bg-slate-950/75 p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-300">AI Flowchart: Binary Search Tree</span>
                  <span className="text-[10px] text-slate-400">O(log n) Avg</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 font-medium text-indigo-200">
                    Root Check
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 font-medium text-amber-200">
                    K &lt; Node?
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 font-medium text-emerald-200">
                    Subtree Hit
                  </div>
                </div>
              </div>

              {/* Mini Canteen & PDF Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Canteen Live
                  </div>
                  <div className="mt-1 text-lg font-bold text-white">Empty (22%)</div>
                  <div className="text-[11px] text-slate-400">~2 min wait time</div>
                </div>

                <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Bonafide PDF
                  </div>
                  <div className="mt-1 text-lg font-bold text-white">Approved</div>
                  <div className="text-[11px] text-slate-400">Instant Download</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* All Modules Grid */}
        <section id="modules" className="mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Layers className="h-3.5 w-3.5" />
                Everything Students Need
              </span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Built for Academics, Productivity &amp; Live Campus Life
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 hover:text-indigo-200"
            >
              Explore all 8 tabs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.tab}
                  href={`/dashboard?tab=${card.tab}`}
                  className={`glass-card-hover group rounded-3xl border bg-gradient-to-br p-6 ${card.accent}`}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950/80 ring-1 ring-white/10">
                      <Icon className={`h-5 w-5 ${card.iconColor}`} />
                    </div>
                    <span className="rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-semibold text-slate-300 ring-1 ring-white/10">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-200">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{card.desc}</p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                    Launch module
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Institutional Automation + Event Highlight Banner */}
        <section
          id="automation"
          className="glass-panel mt-20 grid items-center gap-8 rounded-3xl p-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <FileCheck2 className="h-3.5 w-3.5" />
              One-Click Institutional Automation
            </div>
            <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
              Leave Application &amp; Bonafide Certificate PDF + Live Admin Approval
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Students fill out a smart form once, preview the official college letter live, and
              click once to automatically download a crisp formatted PDF while saving the request to
              Supabase&apos;s <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">leave_applications</code>{' '}
              table. Faculty/Admins approve or reject requests in real time from the Admin View Tab.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              {[
                'Formatted A4 PDF Download',
                'Live Admin Approve / Reject',
                'Event RSVP & Management',
                '100% Vercel & Supabase Ready',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <Link
              href="/dashboard?tab=automation"
              className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-4 font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              <span className="flex items-center gap-2.5">
                <FileCheck2 className="h-5 w-5" />
                Generate Leave / Bonafide PDF
              </span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/dashboard?tab=events"
              className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-900/80 px-6 py-4 font-semibold text-white transition hover:border-indigo-400/50"
            >
              <span className="flex items-center gap-2.5">
                <CalendarDays className="h-5 w-5 text-indigo-400" />
                Manage &amp; RSVP Campus Events
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
