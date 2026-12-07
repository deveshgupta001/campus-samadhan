-- ============================================================================
-- Campus Samadhan - Complete Supabase PostgreSQL Schema, RLS, Storage & Realtime
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================================
-- 2. CANTEEN LIVE CROWD STATUS TABLE
-- ============================================================================
create table if not exists public.canteen_status (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  location_name text not null,
  status text not null check (status in ('empty', 'moderate', 'full')),
  occupancy_percent integer not null default 20 check (occupancy_percent >= 0 and occupancy_percent <= 100),
  wait_minutes integer not null default 2 check (wait_minutes >= 0),
  active_counters text not null default 'All counters open',
  updated_by text not null default 'Campus Sensor',
  updated_at timestamptz not null default now()
);

-- Seed initial canteen zones
insert into public.canteen_status (slug, location_name, status, occupancy_percent, wait_minutes, active_counters, updated_by)
values
  ('central-canteen', 'Central Campus Canteen', 'empty', 22, 2, '4/4 Counters Open', 'Smart Gate Counter'),
  ('tech-cafe', 'Tech Block Espresso & Snacks', 'moderate', 58, 7, '2/2 Counters Open', 'Student Check-in'),
  ('hostel-mess', 'North Hostel Food Court', 'full', 88, 16, '3/4 Counters Open', 'Peak Lunch Crowd')
on conflict (slug) do nothing;

-- ============================================================================
-- 3. REAL-TIME LOST & FOUND TABLE
-- ============================================================================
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

-- ============================================================================
-- 4. STUDENT COMMUNITY POSTS & REAL-TIME REPLIES TABLES
-- ============================================================================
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

-- ============================================================================
-- 5. INSTITUTIONAL AUTOMATION: LEAVE APPLICATIONS & BONAFIDE CERTIFICATES
-- ============================================================================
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

-- ============================================================================
-- 6. CAMPUS EVENT MANAGEMENT & REGISTRATIONS
-- ============================================================================
create table if not exists public.campus_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Hackathon', 'Workshop', 'Tech Talk', 'Cultural', 'Placement Drive')),
  event_date text not null,
  event_time text not null,
  venue text not null,
  organizer text not null,
  description text not null,
  max_seats integer not null default 120,
  registered_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.campus_events(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  created_at timestamptz not null default now()
);

-- Seed initial campus events
insert into public.campus_events (title, category, event_date, event_time, venue, organizer, description, max_seats, registered_count)
values
  ('Samadhan Hack 2026 (24-Hr AI Hackathon)', 'Hackathon', '2026-12-18', '09:00 AM', 'Main Auditorium & Innovation Lab', 'ACM & GDG Campus Chapter', 'Build AI-first campus & social impact solutions. Team size 2-4. Prizes worth INR 75,000 + internship fast-tracks.', 200, 134),
  ('System Design & DSA Mock Bootcamp', 'Placement Drive', '2026-12-14', '04:30 PM', 'Seminar Hall B-204', 'Training & Placement Cell', 'Live whiteboarding session covering Trees, Graphs, Caching, and resume review for upcoming placement season.', 120, 89),
  ('Next.js + Supabase Full-Stack Sprint', 'Workshop', '2026-12-20', '02:00 PM', 'CSE Lab 3', 'Open Source Club', 'Hands-on workshop building real-time collaborative web apps and deploying to Vercel in 90 minutes.', 80, 61)
on conflict do nothing;

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES FOR OPEN HACKATHON / CAMPUS ACCESS
-- (For production campus SSO, tighten policies to authenticated university emails)
-- ============================================================================
alter table public.canteen_status enable row level security;
alter table public.lost_found_items enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_replies enable row level security;
alter table public.leave_applications enable row level security;
alter table public.campus_events enable row level security;
alter table public.event_registrations enable row level security;

-- Canteen policies
drop policy if exists "Allow public read canteen" on public.canteen_status;
create policy "Allow public read canteen" on public.canteen_status for select using (true);
drop policy if exists "Allow public update canteen" on public.canteen_status;
create policy "Allow public update canteen" on public.canteen_status for update using (true) with check (true);
drop policy if exists "Allow public insert canteen" on public.canteen_status;
create policy "Allow public insert canteen" on public.canteen_status for insert with check (true);

-- Lost & Found policies
drop policy if exists "Allow public read lost_found" on public.lost_found_items;
create policy "Allow public read lost_found" on public.lost_found_items for select using (true);
drop policy if exists "Allow public insert lost_found" on public.lost_found_items;
create policy "Allow public insert lost_found" on public.lost_found_items for insert with check (true);
drop policy if exists "Allow public update lost_found" on public.lost_found_items;
create policy "Allow public update lost_found" on public.lost_found_items for update using (true) with check (true);

-- Community posts & replies policies
drop policy if exists "Allow public read posts" on public.community_posts;
create policy "Allow public read posts" on public.community_posts for select using (true);
drop policy if exists "Allow public insert posts" on public.community_posts;
create policy "Allow public insert posts" on public.community_posts for insert with check (true);
drop policy if exists "Allow public update posts" on public.community_posts;
create policy "Allow public update posts" on public.community_posts for update using (true) with check (true);

drop policy if exists "Allow public read replies" on public.community_replies;
create policy "Allow public read replies" on public.community_replies for select using (true);
drop policy if exists "Allow public insert replies" on public.community_replies;
create policy "Allow public insert replies" on public.community_replies for insert with check (true);

-- Leave Applications & Bonafide policies
drop policy if exists "Allow public read leave_applications" on public.leave_applications;
create policy "Allow public read leave_applications" on public.leave_applications for select using (true);
drop policy if exists "Allow public insert leave_applications" on public.leave_applications;
create policy "Allow public insert leave_applications" on public.leave_applications for insert with check (true);
drop policy if exists "Allow public update leave_applications" on public.leave_applications;
create policy "Allow public update leave_applications" on public.leave_applications for update using (true) with check (true);

-- Events & Registrations policies
drop policy if exists "Allow public read events" on public.campus_events;
create policy "Allow public read events" on public.campus_events for select using (true);
drop policy if exists "Allow public insert events" on public.campus_events;
create policy "Allow public insert events" on public.campus_events for insert with check (true);
drop policy if exists "Allow public update events" on public.campus_events;
create policy "Allow public update events" on public.campus_events for update using (true) with check (true);

drop policy if exists "Allow public read registrations" on public.event_registrations;
create policy "Allow public read registrations" on public.event_registrations for select using (true);
drop policy if exists "Allow public insert registrations" on public.event_registrations;
create policy "Allow public insert registrations" on public.event_registrations for insert with check (true);

-- ============================================================================
-- 8. SUPABASE STORAGE BUCKET FOR LOST & FOUND ITEM PHOTOS
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('lost-found-images', 'lost-found-images', true)
on conflict (id) do nothing;

drop policy if exists "Public Read Lost Found Images" on storage.objects;
create policy "Public Read Lost Found Images"
on storage.objects for select
using (bucket_id = 'lost-found-images');

drop policy if exists "Public Upload Lost Found Images" on storage.objects;
create policy "Public Upload Lost Found Images"
on storage.objects for insert
with check (bucket_id = 'lost-found-images');

drop policy if exists "Public Update Lost Found Images" on storage.objects;
create policy "Public Update Lost Found Images"
on storage.objects for update
using (bucket_id = 'lost-found-images');

-- ============================================================================
-- 9. ENABLE REALTIME SUBSCRIPTIONS ON LIVE TABLES
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'canteen_status'
  ) then
    alter publication supabase_realtime add table public.canteen_status;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'lost_found_items'
  ) then
    alter publication supabase_realtime add table public.lost_found_items;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'community_posts'
  ) then
    alter publication supabase_realtime add table public.community_posts;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'community_replies'
  ) then
    alter publication supabase_realtime add table public.community_replies;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leave_applications'
  ) then
    alter publication supabase_realtime add table public.leave_applications;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'campus_events'
  ) then
    alter publication supabase_realtime add table public.campus_events;
  end if;
end $$;
