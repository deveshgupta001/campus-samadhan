'use client';

import { Coffee, Clock, Radio, Users } from 'lucide-react';
import { useState } from 'react';
import { CanteenCrowdLevel, CanteenStatus } from '@/types/campus';

interface CanteenUtilitiesTabProps {
  canteens: CanteenStatus[];
  isSupabaseLive: boolean;
  onUpdateCanteen: (
    id: string,
    status: CanteenCrowdLevel,
    occupancyPercent: number,
    waitMinutes: number,
    updatedBy: string
  ) => Promise<void>;
}

const CROWD_STYLES: Record<
  CanteenCrowdLevel,
  {
    label: string;
    cardBorder: string;
    badgeBg: string;
    barColor: string;
    dotColor: string;
    textColor: string;
  }
> = {
  empty: {
    label: 'EMPTY • FAST SERVICE',
    cardBorder: 'border-emerald-500/45 bg-gradient-to-br from-emerald-500/15 to-slate-950/90',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
    barColor: 'bg-gradient-to-r from-emerald-400 to-teal-400',
    dotColor: 'bg-emerald-400',
    textColor: 'text-emerald-300',
  },
  moderate: {
    label: 'MODERATE CROWD',
    cardBorder: 'border-amber-500/45 bg-gradient-to-br from-amber-500/15 to-slate-950/90',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
    barColor: 'bg-gradient-to-r from-amber-400 to-yellow-400',
    dotColor: 'bg-amber-400',
    textColor: 'text-amber-300',
  },
  full: {
    label: 'FULL • HEAVY RUSH',
    cardBorder: 'border-rose-500/50 bg-gradient-to-br from-rose-500/15 to-slate-950/90',
    badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/35',
    barColor: 'bg-gradient-to-r from-rose-500 to-red-400',
    dotColor: 'bg-rose-500',
    textColor: 'text-rose-300',
  },
};

export function CanteenUtilitiesTab({
  canteens,
  isSupabaseLive,
  onUpdateCanteen,
}: CanteenUtilitiesTabProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [reporterName, setReporterName] = useState('Student Check-in');

  const triggerUpdate = async (
    canteen: CanteenStatus,
    level: CanteenCrowdLevel
  ) => {
    setUpdatingId(canteen.id);
    const preset =
      level === 'empty'
        ? { occupancy: 20, wait: 2 }
        : level === 'moderate'
          ? { occupancy: 58, wait: 8 }
          : { occupancy: 91, wait: 18 };
    try {
      await onUpdateCanteen(
        canteen.id,
        level,
        preset.occupancy,
        preset.wait,
        reporterName.trim() || 'Campus Student'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            {isSupabaseLive ? 'Supabase Realtime Connected' : 'Live Multi-Tab Sync Active'}
          </div>
          <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
            Smart Canteen Crowd Meter
          </h2>
          <p className="text-xs text-slate-400">
            Color-coded live status: <span className="text-emerald-300 font-semibold">Green = Empty</span>,{' '}
            <span className="text-amber-300 font-semibold">Amber = Moderate</span>,{' '}
            <span className="text-rose-300 font-semibold">Red = Full</span>. Updates sync live across devices!
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Reporter tag:</span>
          <input
            type="text"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            className="w-40 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {canteens.map((canteen) => {
          const style = CROWD_STYLES[canteen.status] || CROWD_STYLES.moderate;
          return (
            <div
              key={canteen.id}
              className={`rounded-3xl border p-6 shadow-xl transition-all duration-300 ${style.cardBorder}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950/75 ring-1 ring-white/10">
                    <Coffee className={`h-5 w-5 ${style.textColor}`} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{canteen.location_name}</h3>
                    <p className="text-[11px] text-slate-400">{canteen.active_counters}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-wide ${style.badgeBg}`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dotColor} animate-pulse`} />
                  {style.label}
                </span>
                <span className="text-lg font-extrabold text-white">
                  {canteen.occupancy_percent}%
                </span>
              </div>

              {/* Occupancy Progress Bar */}
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-900/90">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${style.barColor}`}
                  style={{ width: `${Math.min(100, canteen.occupancy_percent)}%` }}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-950/60 p-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Wait: <strong className="text-white">~{canteen.wait_minutes} min</strong>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{canteen.updated_by}</span>
                </div>
              </div>

              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="mb-2 text-[11px] font-semibold text-slate-400">
                  Tap to broadcast live crowd update:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'empty', label: 'Empty', cls: 'hover:bg-emerald-500/25 hover:border-emerald-400 text-emerald-300' },
                      { id: 'moderate', label: 'Moderate', cls: 'hover:bg-amber-500/25 hover:border-amber-400 text-amber-300' },
                      { id: 'full', label: 'Full', cls: 'hover:bg-rose-500/25 hover:border-rose-400 text-rose-300' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      disabled={updatingId === canteen.id}
                      onClick={() => triggerUpdate(canteen, btn.id)}
                      className={`rounded-xl border border-slate-700/80 bg-slate-950/70 py-2 text-xs font-bold transition ${btn.cls} ${
                        canteen.status === btn.id ? 'ring-1 ring-white/40' : ''
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
