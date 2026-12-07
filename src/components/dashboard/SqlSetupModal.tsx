'use client';

import { Check, Copy, Database, X } from 'lucide-react';
import { useState } from 'react';

const SQL_SNIPPET = `-- Run in Supabase Dashboard -> SQL Editor (full file at supabase/schema.sql)
create extension if not exists "pgcrypto";

create table if not exists public.canteen_status (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  location_name text not null,
  status text not null check (status in ('empty', 'moderate', 'full')),
  occupancy_percent integer not null default 20,
  wait_minutes integer not null default 2,
  active_counters text not null default '4/4 Counters Open',
  updated_by text not null default 'Campus Sensor',
  updated_at timestamptz not null default now()
);

create table if not exists public.lost_found_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  item_type text not null check (item_type in ('lost', 'found')),
  category text not null default 'Electronics',
  location text not null,
  description text not null,
  image_url text,
  contact_name text not null,
  contact_info text not null,
  status text not null default 'open' check (status in ('open', 'claimed')),
  claimed_by text,
  claimed_contact text,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('team_req', 'doubt', 'resource', 'general')),
  content text not null,
  tags text[] not null default '{}',
  author_name text not null,
  author_year text not null default '2nd Year',
  upvotes integer not null default 0,
  is_resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'Senior / Peer',
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leave_applications (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null,
  document_type text not null check (document_type in ('Leave Application', 'Bonafide Certificate')),
  student_name text not null,
  roll_number text not null,
  department text not null,
  semester text not null,
  from_date date,
  to_date date,
  purpose text not null,
  details text not null,
  contact_email text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_remark text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.campus_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  event_date text not null,
  event_time text not null,
  venue text not null,
  organizer text not null,
  description text not null,
  max_seats integer not null default 120,
  registered_count integer not null default 0,
  created_at timestamptz not null default now()
);

insert into storage.buckets (id, name, public)
values ('lost-found-images', 'lost-found-images', true)
on conflict (id) do nothing;`;

export function SqlSetupModal({
  open,
  onClose,
  isConfigured,
}: {
  open: boolean;
  onClose: () => void;
  isConfigured: boolean;
}) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel relative max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-3xl border border-indigo-500/30 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Supabase Setup &amp; Complete SQL Schema
              </h3>
              <p className="text-xs text-slate-400">
                Status:{' '}
                <span className={isConfigured ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                  {isConfigured ? 'Connected to Supabase Realtime' : 'Demo Sync Mode (Add keys in .env.local)'}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs leading-relaxed text-slate-300">
            <p className="font-semibold text-white">Quick 2-Minute Cloud Activation:</p>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>
                Open your Supabase project → <strong>SQL Editor</strong> → paste the full script from{' '}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">supabase/schema.sql</code> (includes all tables, RLS policies, Realtime publication, and <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">lost-found-images</code> bucket).
              </li>
              <li>
                Update <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">.env.local</code> with your{' '}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-indigo-300">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-indigo-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, then restart dev server or deploy to Vercel.
              </li>
            </ol>
          </div>

          <div className="relative">
            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Core SQL'}
            </button>
            <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs leading-relaxed text-cyan-200">
              {SQL_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
