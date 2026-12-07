'use client';

import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpenCheck,
  Calculator,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { analyzeSubject, generatePersonalizedStudyPlan } from '@/lib/analytics-engine';
import { SubjectRecord } from '@/types/campus';

interface AcademicAnalyticsTabProps {
  subjects: SubjectRecord[];
  onUpdateSubjects: (next: SubjectRecord[]) => void;
}

export function AcademicAnalyticsTab({
  subjects,
  onUpdateSubjects,
}: AcademicAnalyticsTabProps) {
  const [name, setName] = useState('');
  const [credits, setCredits] = useState(4);
  const [marksObtained, setMarksObtained] = useState(32);
  const [maxMarksSoFar, setMaxMarksSoFar] = useState(50);
  const [totalMaxMarks, setTotalMaxMarks] = useState(100);
  const [classesAttended, setClassesAttended] = useState(26);
  const [totalClasses, setTotalClasses] = useState(36);
  const [targetPercent, setTargetPercent] = useState(75);

  const insights = useMemo(() => subjects.map(analyzeSubject), [subjects]);
  const studyPlan = useMemo(() => generatePersonalizedStudyPlan(insights), [insights]);

  const avgMarks = useMemo(() => {
    if (!insights.length) return 0;
    return Math.round(
      insights.reduce((acc, s) => acc + s.currentMarksPercent, 0) / insights.length
    );
  }, [insights]);

  const avgAttendance = useMemo(() => {
    if (!insights.length) return 0;
    return Math.round(
      insights.reduce((acc, s) => acc + s.attendancePercent, 0) / insights.length
    );
  }, [insights]);

  const weakCount = insights.filter((s) => s.isWeakMarks).length;
  const lowAttendanceCount = insights.filter((s) => s.isLowAttendance).length;

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const next: SubjectRecord = {
      id: `sub-${Date.now()}`,
      name: name.trim(),
      credits: Math.max(1, credits),
      marksObtained: Math.max(0, marksObtained),
      maxMarksSoFar: Math.max(1, maxMarksSoFar),
      totalMaxMarks: Math.max(maxMarksSoFar, totalMaxMarks),
      classesAttended: Math.max(0, Math.min(classesAttended, totalClasses)),
      totalClasses: Math.max(1, totalClasses),
      targetPercent: Math.max(40, Math.min(100, targetPercent)),
    };
    onUpdateSubjects([...subjects, next]);
    setName('');
  };

  const handleRemove = (id: string) => {
    onUpdateSubjects(subjects.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-medium text-slate-400">Overall Marks Avg</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-white">{avgMarks}%</span>
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
              {subjects.length} Subjects
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs font-medium text-slate-400">Overall Attendance</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`text-2xl font-extrabold ${
                avgAttendance < 75 ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {avgAttendance}%
            </span>
            <span className="text-xs text-slate-400">Min required: 75%</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl border-rose-500/25 p-4">
          <div className="text-xs font-medium text-slate-400">Weak Subjects (&lt;55%)</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-rose-400">{weakCount}</span>
            <span className="text-xs text-rose-300">Needs marks recovery</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl border-amber-500/25 p-4">
          <div className="text-xs font-medium text-slate-400">Low Attendance (&lt;75%)</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-amber-300">{lowAttendanceCount}</span>
            <span className="text-xs text-amber-200">Detention risk watch</span>
          </div>
        </div>
      </div>

      {/* Visual Interactive Charts + Add Subject Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Comparison Bar Chart */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                Subject Marks vs. Attendance Analytics
              </div>
              <p className="text-xs text-slate-400">
                Red bars automatically flag weak marks (&lt;55%) or attendance below 75% threshold
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" /> Marks %
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Attendance %
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> At Risk
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {insights.map((item) => (
              <div
                key={item.subject.id}
                className={`rounded-2xl border p-3.5 transition ${
                  item.isWeakMarks || item.isLowAttendance
                    ? 'border-rose-500/35 bg-rose-500/5'
                    : 'border-slate-800 bg-slate-950/50'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{item.subject.name}</span>
                    {item.isWeakMarks && (
                      <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        Weak Marks
                      </span>
                    )}
                    {item.isLowAttendance && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        Low Attendance
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemove(item.subject.id)}
                    className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                    title="Remove subject"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Marks Bar */}
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>
                        Internal Marks: {item.subject.marksObtained}/{item.subject.maxMarksSoFar}
                      </span>
                      <span className="font-bold text-white">{item.currentMarksPercent}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          item.isWeakMarks
                            ? 'bg-gradient-to-r from-rose-500 to-orange-400'
                            : 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                        }`}
                        style={{ width: `${Math.min(100, item.currentMarksPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Attendance Bar with 75% marker */}
                  <div>
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>
                        Attendance: {item.subject.classesAttended}/{item.subject.totalClasses} classes
                      </span>
                      <span className="font-bold text-white">{item.attendancePercent}%</span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          item.isLowAttendance
                            ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                        }`}
                        style={{ width: `${Math.min(100, item.attendancePercent)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-white/70"
                        style={{ left: '75%' }}
                        title="75% Minimum Threshold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Subject Form */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
            <Plus className="h-4 w-4 text-indigo-400" />
            Add Subject Marks &amp; Attendance
          </div>
          <form onSubmit={handleAddSubject} className="space-y-3.5 text-xs">
            <div>
              <label className="mb-1 block font-medium text-slate-300">Subject Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Theory of Computation"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-slate-300">Marks Obtained</label>
                <input
                  type="number"
                  min={0}
                  value={marksObtained}
                  onChange={(e) => setMarksObtained(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-300">Evaluated Max So Far</label>
                <input
                  type="number"
                  min={1}
                  value={maxMarksSoFar}
                  onChange={(e) => setMaxMarksSoFar(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-medium text-slate-300">Total Subject Max</label>
                <input
                  type="number"
                  min={10}
                  value={totalMaxMarks}
                  onChange={(e) => setTotalMaxMarks(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-300">Target Score %</label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={targetPercent}
                  onChange={(e) => setTargetPercent(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block font-medium text-slate-300">Attended</label>
                <input
                  type="number"
                  min={0}
                  value={classesAttended}
                  onChange={(e) => setClassesAttended(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-300">Total Held</label>
                <input
                  type="number"
                  min={1}
                  value={totalClasses}
                  onChange={(e) => setTotalClasses(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-300">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={credits}
                  onChange={(e) => setCredits(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Add Subject &amp; Recalculate AI Advisor
            </button>
          </form>
        </div>
      </div>

      {/* AI Study Advisor Exact Marks & Attendance Recovery + 7-Day Plan */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                AI Study Advisor — Exact Marks &amp; Attendance Recovery
              </h3>
              <p className="text-xs text-slate-400">
                Exact score needed in your next exam + exact lectures required to hit 75%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {insights.map((ins) => (
              <div
                key={ins.subject.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{ins.subject.name}</span>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    {ins.isLowAttendance ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        Attend next {ins.classesNeededFor75} classes for 75%
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
                        Safe to miss {ins.safeBunkClasses} classes
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{ins.advisorVerdict}</p>
                <div className="mt-2.5 flex flex-wrap gap-3 text-[11px]">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-cyan-300">
                    Pass (40%) Target: <strong>{ins.marksNeededToPass40}</strong> /{' '}
                    {ins.remainingMaxMarks}
                  </span>
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-indigo-300">
                    Goal ({ins.subject.targetPercent}%):{' '}
                    <strong>
                      {ins.canHitTarget ? ins.marksNeededForTarget : `Max ${ins.maxPossiblePercent}%`}
                    </strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Personalized 7-Day Study Plan */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <div>
              <h3 className="text-base font-bold text-white">Personalized 7-Day Study Plan</h3>
              <p className="text-xs text-slate-400">
                Auto-prioritized by lowest marks &amp; attendance risk
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {studyPlan.map((step) => (
              <div
                key={step.day}
                className="flex items-start gap-3 rounded-2xl border border-slate-800/90 bg-slate-950/65 p-3"
              >
                <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-xs font-extrabold text-indigo-300">
                  {step.day}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-white">
                      {step.focusSubject}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        step.priority === 'Critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : step.priority === 'High'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {step.priority} • {step.targetHours}h
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{step.action}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-3 text-xs text-indigo-200">
            <Award className="h-4 w-4 shrink-0 text-indigo-300" />
            <span>
              Pair weak subjects with the <BookOpenCheck className="inline h-3.5 w-3.5" />{' '}
              <strong>AI Flowchart Tutor</strong> to cut revision time in half.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
