'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BarChart3,
  BrainCircuit,
  Briefcase,
  CalendarDays,
  Coffee,
  Database,
  FileCheck2,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  Radio,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { AcademicAnalyticsTab } from '@/components/dashboard/AcademicAnalyticsTab';
import { AiStudyTab } from '@/components/dashboard/AiStudyTab';
import { AutomationAdminTab } from '@/components/dashboard/AutomationAdminTab';
import { CanteenUtilitiesTab } from '@/components/dashboard/CanteenUtilitiesTab';
import { CommunityEventsTab } from '@/components/dashboard/CommunityEventsTab';
import { LostFoundTab } from '@/components/dashboard/LostFoundTab';
import { DashboardTabId, OverviewTab } from '@/components/dashboard/OverviewTab';
import { ProductivityCareerTab } from '@/components/dashboard/ProductivityCareerTab';
import { SqlSetupModal } from '@/components/dashboard/SqlSetupModal';
import {
  DemoState,
  INITIAL_DEMO_STATE,
  loadDemoState,
  saveDemoState,
  subscribeDemoSync,
} from '@/lib/demo-store';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  CampusEvent,
  CanteenCrowdLevel,
  CanteenStatus,
  CommunityCategory,
  CommunityPost,
  CommunityReply,
  LeaveApplication,
  LostFoundItem,
  SubjectRecord,
} from '@/types/campus';

const NAV_ITEMS: {
  id: DashboardTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'study', label: 'AI Study & Flowchart', icon: BrainCircuit },
  { id: 'analytics', label: 'Analytics & Advisor', icon: BarChart3 },
  { id: 'career', label: 'Productivity & Career', icon: Briefcase },
  { id: 'canteen', label: 'Canteen Live Meter', icon: Coffee },
  { id: 'lost-found', label: 'Lost & Found', icon: Search },
  { id: 'community', label: 'Student Community', icon: MessageSquareHeart },
  { id: 'events', label: 'Event Management', icon: CalendarDays },
  { id: 'automation', label: 'PDF & Admin Desk', icon: FileCheck2 },
];

function DashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawParamTab = searchParams.get('tab') as DashboardTabId | null;
  const activeTab: DashboardTabId =
    rawParamTab && NAV_ITEMS.some((n) => n.id === rawParamTab) ? rawParamTab : 'overview';

  const setActiveTab = useCallback(
    (tab: DashboardTabId) => {
      router.replace(`/dashboard?tab=${tab}`, { scroll: false });
    },
    [router]
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sqlModalOpen, setSqlModalOpen] = useState(false);

  const [state, setState] = useState<DemoState>(INITIAL_DEMO_STATE);

  // Fetch initial data from Supabase or Demo LocalStorage
  const refreshAllData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setState(loadDemoState());
      return;
    }

    try {
      const [
        canteenRes,
        lfRes,
        postsRes,
        repliesRes,
        appsRes,
        eventsRes,
      ] = await Promise.all([
        supabase.from('canteen_status').select('*').order('slug', { ascending: true }),
        supabase.from('lost_found_items').select('*').order('created_at', { ascending: false }),
        supabase.from('community_posts').select('*').order('created_at', { ascending: false }),
        supabase.from('community_replies').select('*').order('created_at', { ascending: true }),
        supabase.from('leave_applications').select('*').order('created_at', { ascending: false }),
        supabase.from('campus_events').select('*').order('event_date', { ascending: true }),
      ]);

      const replies = (repliesRes.data as CommunityReply[] | null) || [];
      const postsWithReplies: CommunityPost[] = (
        (postsRes.data as CommunityPost[] | null) || []
      ).map((p) => ({
        ...p,
        replies: replies.filter((r) => r.post_id === p.id),
      }));

      const local = loadDemoState();

      setState({
        canteen:
          (canteenRes.data as CanteenStatus[] | null)?.length
            ? (canteenRes.data as CanteenStatus[])
            : local.canteen,
        lostFound: (lfRes.data as LostFoundItem[] | null) || local.lostFound,
        community: postsWithReplies.length ? postsWithReplies : local.community,
        applications: (appsRes.data as LeaveApplication[] | null) || local.applications,
        events:
          (eventsRes.data as CampusEvent[] | null)?.length
            ? (eventsRes.data as CampusEvent[])
            : local.events,
        subjects: local.subjects,
      });
    } catch {
      setState(loadDemoState());
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (mounted) {
        void refreshAllData();
      }
    });

    if (!isSupabaseConfigured || !supabase) {
      const unsub = subscribeDemoSync(() => {
        setState(loadDemoState());
      });
      return () => {
        mounted = false;
        unsub();
      };
    }

    // Subscribe to Supabase Realtime across all live campus tables
    const channel = supabase
      .channel('campus-samadhan-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'canteen_status' }, () =>
        refreshAllData()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lost_found_items' }, () =>
        refreshAllData()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, () =>
        refreshAllData()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_replies' }, () =>
        refreshAllData()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leave_applications' }, () =>
        refreshAllData()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'campus_events' }, () =>
        refreshAllData()
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase?.removeChannel(channel);
    };
  }, [refreshAllData]);

  // Action handlers (Supabase first, Demo fallback)
  const handleUpdateSubjects = (next: SubjectRecord[]) => {
    const updated = { ...state, subjects: next };
    setState(updated);
    saveDemoState(updated);
  };

  const handleUpdateCanteen = async (
    id: string,
    status: CanteenCrowdLevel,
    occupancyPercent: number,
    waitMinutes: number,
    updatedBy: string
  ) => {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('canteen_status')
        .update({
          status,
          occupancy_percent: occupancyPercent,
          wait_minutes: waitMinutes,
          updated_by: updatedBy,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);
      await refreshAllData();
      return;
    }

    const updated = {
      ...state,
      canteen: state.canteen.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              occupancy_percent: occupancyPercent,
              wait_minutes: waitMinutes,
              updated_by: updatedBy,
              updated_at: new Date().toISOString(),
            }
          : c
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  const handleCreateLostFound = async (
    payload: Omit<
      LostFoundItem,
      'id' | 'status' | 'claimed_by' | 'claimed_contact' | 'claimed_at' | 'created_at'
    >,
    imageFile: File | null
  ) => {
    let finalImageUrl = payload.image_url;

    if (isSupabaseConfigured && supabase) {
      if (imageFile) {
        const ext = imageFile.name.split('.').pop() || 'jpg';
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('lost-found-images')
          .upload(filePath, imageFile, { upsert: true });

        if (!uploadErr) {
          const { data: pub } = supabase.storage
            .from('lost-found-images')
            .getPublicUrl(filePath);
          finalImageUrl = pub.publicUrl;
        }
      }

      await supabase.from('lost_found_items').insert({
        title: payload.title,
        item_type: payload.item_type,
        category: payload.category,
        location: payload.location,
        description: payload.description,
        image_url: finalImageUrl,
        contact_name: payload.contact_name,
        contact_info: payload.contact_info,
        status: 'open',
      });
      await refreshAllData();
      return;
    }

    const newItem: LostFoundItem = {
      ...payload,
      id: `lf-${Date.now()}`,
      image_url: finalImageUrl,
      status: 'open',
      claimed_by: null,
      claimed_contact: null,
      claimed_at: null,
      created_at: new Date().toISOString(),
    };
    const updated = { ...state, lostFound: [newItem, ...state.lostFound] };
    setState(updated);
    saveDemoState(updated);
  };

  const handleClaimLostFound = async (
    id: string,
    claimedBy: string,
    claimedContact: string
  ) => {
    const now = new Date().toISOString();
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('lost_found_items')
        .update({
          status: 'claimed',
          claimed_by: claimedBy,
          claimed_contact: claimedContact,
          claimed_at: now,
        })
        .eq('id', id);
      await refreshAllData();
      return;
    }

    const updated = {
      ...state,
      lostFound: state.lostFound.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'claimed' as const,
              claimed_by: claimedBy,
              claimed_contact: claimedContact,
              claimed_at: now,
            }
          : item
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  const handleCreatePost = async (payload: {
    title: string;
    category: CommunityCategory;
    content: string;
    tags: string[];
    author_name: string;
    author_year: string;
  }) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('community_posts').insert({
        ...payload,
        upvotes: 1,
        is_resolved: false,
      });
      await refreshAllData();
      return;
    }

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      ...payload,
      upvotes: 1,
      is_resolved: false,
      created_at: new Date().toISOString(),
      replies: [],
    };
    const updated = { ...state, community: [newPost, ...state.community] };
    setState(updated);
    saveDemoState(updated);
  };

  const handleReplyPost = async (
    postId: string,
    authorName: string,
    authorRole: string,
    content: string
  ) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('community_replies').insert({
        post_id: postId,
        author_name: authorName,
        author_role: authorRole,
        content,
      });
      await refreshAllData();
      return;
    }

    const newReply: CommunityReply = {
      id: `rep-${Date.now()}`,
      post_id: postId,
      author_name: authorName,
      author_role: authorRole,
      content,
      created_at: new Date().toISOString(),
    };
    const updated = {
      ...state,
      community: state.community.map((p) =>
        p.id === postId ? { ...p, replies: [...(p.replies || []), newReply] } : p
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  const handleUpvotePost = async (postId: string) => {
    const target = state.community.find((p) => p.id === postId);
    if (!target) return;
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('community_posts')
        .update({ upvotes: target.upvotes + 1 })
        .eq('id', postId);
      await refreshAllData();
      return;
    }

    const updated = {
      ...state,
      community: state.community.map((p) =>
        p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  const handleCreateEvent = async (
    payload: Omit<CampusEvent, 'id' | 'registered_count' | 'created_at'>
  ) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('campus_events').insert({
        ...payload,
        registered_count: 1,
      });
      await refreshAllData();
      return;
    }

    const newEvent: CampusEvent = {
      ...payload,
      id: `evt-${Date.now()}`,
      registered_count: 1,
      created_at: new Date().toISOString(),
    };
    const updated = { ...state, events: [newEvent, ...state.events] };
    setState(updated);
    saveDemoState(updated);
  };

  const handleRsvpEvent = async (
    eventId: string,
    studentName: string,
    studentEmail: string
  ) => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target) return;

    if (isSupabaseConfigured && supabase) {
      await supabase.from('event_registrations').insert({
        event_id: eventId,
        student_name: studentName,
        student_email: studentEmail,
      });
      await supabase
        .from('campus_events')
        .update({ registered_count: target.registered_count + 1 })
        .eq('id', eventId);
      await refreshAllData();
      return;
    }

    const updated = {
      ...state,
      events: state.events.map((e) =>
        e.id === eventId ? { ...e, registered_count: e.registered_count + 1 } : e
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  const handleCreateApplication = async (
    payload: Omit<
      LeaveApplication,
      'id' | 'status' | 'admin_remark' | 'reviewed_at' | 'created_at'
    >
  ) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.from('leave_applications').insert({
        ...payload,
        status: 'pending',
      });
      await refreshAllData();
      return;
    }

    const newApp: LeaveApplication = {
      ...payload,
      id: `app-${Date.now()}`,
      status: 'pending',
      admin_remark: null,
      reviewed_at: null,
      created_at: new Date().toISOString(),
    };
    const updated = { ...state, applications: [newApp, ...state.applications] };
    setState(updated);
    saveDemoState(updated);
  };

  const handleReviewApplication = async (
    id: string,
    status: 'approved' | 'rejected',
    remark: string
  ) => {
    const now = new Date().toISOString();
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('leave_applications')
        .update({
          status,
          admin_remark: remark,
          reviewed_at: now,
        })
        .eq('id', id);
      await refreshAllData();
      return;
    }

    const updated = {
      ...state,
      applications: state.applications.map((a) =>
        a.id === id ? { ...a, status, admin_remark: remark, reviewed_at: now } : a
      ),
    };
    setState(updated);
    saveDemoState(updated);
  };

  return (
    <div className="min-h-screen bg-[#040711] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#040711]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-200 lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow shadow-indigo-500/30">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                  Campus <span className="text-indigo-400">Samadhan</span>
                </div>
                <div className="hidden text-[10px] text-slate-400 sm:block">
                  AI Smart Campus Platform
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSqlModalOpen(true)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                isSupabaseConfigured
                  ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
              }`}
            >
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span className="hidden sm:inline">
                {isSupabaseConfigured ? 'Supabase Realtime Live' : 'Demo Sync Mode'}
              </span>
              <Database className="h-3.5 w-3.5" />
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Landing</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 sm:px-6">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-16 left-4 z-40 block w-64' : 'hidden'
          } lg:sticky lg:top-20 lg:block lg:h-[calc(100vh-6rem)] lg:w-64 lg:shrink-0`}
        >
          <div className="glass-panel flex h-full flex-col justify-between rounded-3xl p-3.5">
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-3.5 text-[11px]">
              <div className="font-bold text-indigo-200">Supabase + Vercel Ready</div>
              <p className="mt-1 text-slate-400">
                Click &quot;Demo Sync Mode&quot; or SQL badge anytime to copy full PostgreSQL +
                Storage setup queries.
              </p>
              <button
                onClick={() => setSqlModalOpen(true)}
                className="mt-2.5 w-full rounded-xl bg-indigo-500 py-1.5 text-center font-bold text-white hover:bg-indigo-400"
              >
                View SQL Schema
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <main className="min-w-0 flex-1 pb-12">
          {activeTab === 'overview' && (
            <OverviewTab
              subjects={state.subjects}
              canteens={state.canteen}
              lostFound={state.lostFound}
              posts={state.community}
              applications={state.applications}
              events={state.events}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'study' && <AiStudyTab />}

          {activeTab === 'analytics' && (
            <AcademicAnalyticsTab
              subjects={state.subjects}
              onUpdateSubjects={handleUpdateSubjects}
            />
          )}

          {activeTab === 'career' && <ProductivityCareerTab />}

          {activeTab === 'canteen' && (
            <CanteenUtilitiesTab
              canteens={state.canteen}
              isSupabaseLive={isSupabaseConfigured}
              onUpdateCanteen={handleUpdateCanteen}
            />
          )}

          {activeTab === 'lost-found' && (
            <LostFoundTab
              items={state.lostFound}
              isSupabaseLive={isSupabaseConfigured}
              onCreateItem={handleCreateLostFound}
              onClaimItem={handleClaimLostFound}
            />
          )}

          {activeTab === 'community' && (
            <CommunityEventsTab
              mode="community"
              posts={state.community}
              events={state.events}
              onCreatePost={handleCreatePost}
              onReplyPost={handleReplyPost}
              onUpvotePost={handleUpvotePost}
              onCreateEvent={handleCreateEvent}
              onRsvpEvent={handleRsvpEvent}
            />
          )}

          {activeTab === 'events' && (
            <CommunityEventsTab
              mode="events"
              posts={state.community}
              events={state.events}
              onCreatePost={handleCreatePost}
              onReplyPost={handleReplyPost}
              onUpvotePost={handleUpvotePost}
              onCreateEvent={handleCreateEvent}
              onRsvpEvent={handleRsvpEvent}
            />
          )}

          {activeTab === 'automation' && (
            <AutomationAdminTab
              applications={state.applications}
              isSupabaseLive={isSupabaseConfigured}
              onCreateApplication={handleCreateApplication}
              onReviewApplication={handleReviewApplication}
            />
          )}
        </main>
      </div>

      <SqlSetupModal
        open={sqlModalOpen}
        onClose={() => setSqlModalOpen(false)}
        isConfigured={isSupabaseConfigured}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#040711] text-sm text-slate-300">
          Loading Campus Samadhan Smart Dashboard...
        </div>
      }
    >
      <DashboardInner />
    </Suspense>
  );
}
