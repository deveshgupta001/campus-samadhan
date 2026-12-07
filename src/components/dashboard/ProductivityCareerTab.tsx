'use client';

import {
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface TaskItem {
  id: string;
  title: string;
  tag: 'Study' | 'Placement' | 'Project';
  done: boolean;
}

interface PlacementTopic {
  id: string;
  name: string;
  category: string;
  completed: boolean;
}

const INITIAL_TASKS: TaskItem[] = [
  { id: 't1', title: 'Solve 3 Binary Tree problems on LeetCode', tag: 'Placement', done: true },
  { id: 't2', title: 'Revise OS Deadlock & Banker’s Algorithm flowchart', tag: 'Study', done: false },
  { id: 't3', title: 'Polish Next.js + Supabase resume bullet points', tag: 'Project', done: false },
];

const INITIAL_ROADMAP: PlacementTopic[] = [
  { id: 'p1', name: 'Arrays, Two Pointers & Sliding Window', category: 'DSA', completed: true },
  { id: 'p2', name: 'Trees, BST & Graph Traversals (BFS/DFS)', category: 'DSA', completed: true },
  { id: 'p3', name: 'Dynamic Programming (Top Patterns)', category: 'DSA', completed: false },
  { id: 'p4', name: 'DBMS: Normalization, ACID & SQL Joins', category: 'Core CS', completed: true },
  { id: 'p5', name: 'OS: Scheduling, Deadlock & Virtual Memory', category: 'Core CS', completed: false },
  { id: 'p6', name: 'System Design Basics & Caching', category: 'Interview', completed: false },
];

export function ProductivityCareerTab() {
  // Pomodoro state
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(2);

  // Tasks state
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [taskInput, setTaskInput] = useState('');
  const [taskTag, setTaskTag] = useState<TaskItem['tag']>('Study');

  // Placement roadmap state
  const [roadmap, setRoadmap] = useState<PlacementTopic[]>(INITIAL_ROADMAP);

  // AI Career Coach state
  const [role, setRole] = useState('Software Engineer Intern');
  const [draft, setDraft] = useState(
    'Built a college campus platform using Next.js and Supabase where students check canteen crowd and download PDF certificates.'
  );
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachResult, setCoachResult] = useState<{
    polishedBullets: string[];
    score: number;
    strengths: string[];
    improvements: string[];
  } | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setSessionsCompleted((s) => s + 1);
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const completedRoadmapCount = roadmap.filter((r) => r.completed).length;
  const placementPercent = Math.round((completedRoadmapCount / roadmap.length) * 100);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    setTasks([
      { id: `t-${Date.now()}`, title: taskInput.trim(), tag: taskTag, done: false },
      ...tasks,
    ]);
    setTaskInput('');
  };

  const handleAnalyzeCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setCoachLoading(true);
    try {
      const res = await fetch('/api/career', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, draft }),
      });
      const data = await res.json();
      setCoachResult(data);
    } finally {
      setCoachLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pomodoro Focus Timer */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-cyan-300 uppercase">
              <Clock className="h-4 w-4" />
              Deep Focus Timer
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              {sessionsCompleted} Sessions Today
            </span>
          </div>

          <div className="my-6 flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-950/80 py-7">
            <div className="font-mono text-5xl font-extrabold tracking-tight text-white">
              {mins}:{secs}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {running ? 'Focus mode active — stay off distractions' : 'Ready for a 25-min sprint'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <button
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Pause' : 'Start Focus'}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-300 transition hover:text-white"
                title="Reset to 25:00"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
            {[
              { label: '25m Sprint', sec: 25 * 60 },
              { label: '50m Deep', sec: 50 * 60 },
              { label: '5m Break', sec: 5 * 60 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(preset.sec);
                }}
                className="rounded-xl border border-slate-800 bg-slate-900/70 py-2 text-slate-300 transition hover:border-indigo-400/50 hover:text-white"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Daily Study & Prep Tasks */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Target className="h-4 w-4 text-indigo-400" />
              Daily Productivity Checklist
            </h3>
            <span className="text-xs text-slate-400">
              {tasks.filter((t) => t.done).length}/{tasks.length} Completed
            </span>
          </div>

          <form onSubmit={handleAddTask} className="mb-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Add study or placement goal..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-400"
            />
            <select
              value={taskTag}
              onChange={(e) => setTaskTag(e.target.value as TaskItem['tag'])}
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-200 outline-none"
            >
              <option value="Study">Study</option>
              <option value="Placement">Placement</option>
              <option value="Project">Project</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-400"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
            {tasks.map((task) => (
              <button
                key={task.id}
                onClick={() =>
                  setTasks(tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))
                }
                className="flex w-full items-center justify-between rounded-2xl border border-slate-800/90 bg-slate-950/60 px-4 py-3 text-left transition hover:border-slate-700"
              >
                <div className="flex items-center gap-3">
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                  <span
                    className={`text-sm ${
                      task.done ? 'text-slate-500 line-through' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  {task.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Career & Placement Prep */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Placement Readiness Tracker */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Briefcase className="h-4 w-4 text-fuchsia-400" />
              Placement Prep Tracker
            </h3>
            <span className="text-sm font-extrabold text-fuchsia-300">{placementPercent}%</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 transition-all duration-500"
              style={{ width: `${placementPercent}%` }}
            />
          </div>

          <div className="mt-4 space-y-2.5">
            {roadmap.map((item) => (
              <button
                key={item.id}
                onClick={() =>
                  setRoadmap(
                    roadmap.map((r) =>
                      r.id === item.id ? { ...r, completed: !r.completed } : r
                    )
                  )
                }
                className="flex w-full items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-left text-xs transition hover:border-fuchsia-500/40"
              >
                <div className="flex items-center gap-2.5">
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                  <span className={item.completed ? 'text-slate-400 line-through' : 'text-slate-100'}>
                    {item.name}
                  </span>
                </div>
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  {item.category}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Resume & Interview Bullet Polisher */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            AI Placement Coach — ATS Resume Bullet &amp; Answer Polisher
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Paste your rough project description or interview pitch to get Google XYZ-formula bullets
          </p>

          <form onSubmit={handleAnalyzeCareer} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Target Role (e.g. SDE Intern)"
                className="rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={coachLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {coachLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Polish with AI Coach
              </button>
            </div>
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Paste your rough project bullet or interview answer..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
            />
          </form>

          {coachResult && (
            <div className="mt-4 space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                  ATS Impact Score
                </span>
                <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold text-emerald-300">
                  {coachResult.score}/100
                </span>
              </div>
              <div className="space-y-2">
                {coachResult.polishedBullets.map((b, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-2.5 text-xs leading-relaxed text-slate-100"
                  >
                    • {b}
                  </div>
                ))}
              </div>
              <div className="grid gap-3 text-[11px] sm:grid-cols-2">
                <div className="rounded-xl bg-slate-900/80 p-3">
                  <div className="font-bold text-emerald-300">Strengths</div>
                  {coachResult.strengths.map((s, idx) => (
                    <p key={idx} className="mt-1 text-slate-300">
                      + {s}
                    </p>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-900/80 p-3">
                  <div className="font-bold text-amber-300">Next Improvements</div>
                  {coachResult.improvements.map((imp, idx) => (
                    <p key={idx} className="mt-1 text-slate-300">
                      → {imp}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
