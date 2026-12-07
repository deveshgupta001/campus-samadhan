'use client';

import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Briefcase,
  CalendarDays,
  Coffee,
  FileCheck2,
  MessageSquareHeart,
  Search,
} from 'lucide-react';
import { useMemo } from 'react';
import { analyzeSubject } from '@/lib/analytics-engine';
import {
  CampusEvent,
  CanteenStatus,
  CommunityPost,
  LeaveApplication,
  LostFoundItem,
  SubjectRecord,
} from '@/types/campus';

export type DashboardTabId =
  | 'overview'
  | 'study'
  | 'analytics'
  | 'career'
  | 'canteen'
  | 'lost-found'
  | 'community'
  | 'events'
  | 'automation';

interface OverviewTabProps {
  subjects: SubjectRecord[];
  canteens: CanteenStatus[];
  lostFound: LostFoundItem[];
  posts: CommunityPost[];
  applications: LeaveApplication[];
  events: CampusEvent[];
  onNavigate: (tab: DashboardTabId) => void;
}

export function OverviewTab({
  subjects,
  canteens,
  lostFound,
  posts,
  applications,
  events,
  onNavigate,
}: OverviewTabProps) {
  const insights = useMemo(() => subjects.map(analyzeSubject), [subjects]);
  const atRisk = insights.filter((i) => i.isWeakMarks || i.isLowAttendance);
  const mainCanteen = canteens[0];
  const openLostFound = lostFound.filter((i) => i.status === 'open').length;
  const pendingApps = applications.filter((a) => a.status === 'pending').length;

  const canteenBadgeColor =
    mainCanteen?.status === 'empty'
      ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
      : mainCanteen?.status === 'full'
        ? 'text-rose-300 bg-rose-500/15 border-rose-500/30'
        : 'text-amber-300 bg-amber-500/15 border-amber-500/30';

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome to Campus Samadhan Cockpit
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Your unified AI study mentor, academic analytics advisor, live campus utilities,
              student community, and 1-click PDF administration desk.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate('study')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
            >
              <BrainCircuit className="h-4 w-4" />
              Ask AI Flowchart
            </button>
            <button
              onClick={() => onNavigate('automation')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-bold text-slate-100 hover:border-emerald-400/50"
            >
              <FileCheck2 className="h-4 w-4 text-emerald-400" />
              1-Click PDF Letter
            </button>
          </div>
        </div>
      </div>

      {/* Risk Alert Strip */}
      {atRisk.length > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="text-xs leading-relaxed text-slate-200">
              <strong className="text-rose-300">
                AI Study Advisor Alert ({atRisk.length} subjects need attention):
              </strong>{' '}
              {atRisk.map((r) => r.subject.name).join(', ')}. Check exact marks &amp; attendance
              recovery steps now.
            </div>
          </div>
          <button
            onClick={() => onNavigate('analytics')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-400"
          >
            View Recovery Plan
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Live Bento Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          onClick={() => onNavigate('canteen')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <Coffee className="h-5 w-5 text-emerald-400" />
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${canteenBadgeColor}`}>
              {mainCanteen?.status || 'empty'}
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">
            {mainCanteen?.location_name || 'Central Canteen'}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {mainCanteen?.occupancy_percent ?? 22}% occupied • ~{mainCanteen?.wait_minutes ?? 2} min wait
          </p>
        </button>

        <button
          onClick={() => onNavigate('lost-found')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <Search className="h-5 w-5 text-amber-400" />
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
              {openLostFound} Open Items
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">Real-Time Lost &amp; Found</div>
          <p className="mt-1 text-xs text-slate-400">
            Photo uploads synced via Supabase Storage &amp; live claims
          </p>
        </button>

        <button
          onClick={() => onNavigate('community')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <MessageSquareHeart className="h-5 w-5 text-indigo-400" />
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
              {posts.length} Active Threads
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">Hackathon &amp; Senior Doubts</div>
          <p className="mt-1 text-xs text-slate-400">
            Find React/AI teammates &amp; get real-time senior replies
          </p>
        </button>

        <button
          onClick={() => onNavigate('analytics')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
              {subjects.length} Subjects Tracked
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">Academic Analytics &amp; Advisor</div>
          <p className="mt-1 text-xs text-slate-400">
            Exact exam target marks + 75% attendance recovery calculator
          </p>
        </button>

        <button
          onClick={() => onNavigate('automation')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <FileCheck2 className="h-5 w-5 text-emerald-400" />
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              {pendingApps} Pending Admin
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">Leave &amp; Bonafide PDF</div>
          <p className="mt-1 text-xs text-slate-400">
            Generate formatted A4 PDF + live Admin approval workflow
          </p>
        </button>

        <button
          onClick={() => onNavigate('events')}
          className="glass-card-hover glass-panel rounded-3xl p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <CalendarDays className="h-5 w-5 text-rose-400" />
            <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
              {events.length} Upcoming Events
            </span>
          </div>
          <div className="mt-3 text-base font-bold text-white">Events &amp; Placement Prep</div>
          <p className="mt-1 text-xs text-slate-400">
            One-click RSVP for hackathons &amp; placement bootcamps
          </p>
        </button>
      </div>

      {/* Career Shortcut */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Ready for Internship &amp; Placement Season?
            </h3>
            <p className="text-xs text-slate-400">
              Use the Pomodoro Focus Timer, DSA Roadmap Tracker &amp; AI Resume Bullet Polisher.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('career')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-fuchsia-500/20 px-4 py-2 text-xs font-bold text-fuchsia-200 ring-1 ring-fuchsia-500/40 hover:bg-fuchsia-500 hover:text-white"
        >
          Open Productivity &amp; Career
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
