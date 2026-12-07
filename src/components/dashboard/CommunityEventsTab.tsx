'use client';

import {
  CalendarDays,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CampusEvent,
  CommunityCategory,
  CommunityPost,
  EventCategory,
} from '@/types/campus';

interface CommunityEventsTabProps {
  mode: 'community' | 'events';
  posts: CommunityPost[];
  events: CampusEvent[];
  onCreatePost: (payload: {
    title: string;
    category: CommunityCategory;
    content: string;
    tags: string[];
    author_name: string;
    author_year: string;
  }) => Promise<void>;
  onReplyPost: (
    postId: string,
    authorName: string,
    authorRole: string,
    content: string
  ) => Promise<void>;
  onUpvotePost: (postId: string) => Promise<void>;
  onCreateEvent: (
    payload: Omit<CampusEvent, 'id' | 'registered_count' | 'created_at'>
  ) => Promise<void>;
  onRsvpEvent: (eventId: string, studentName: string, studentEmail: string) => Promise<void>;
}

const CATEGORY_LABELS: Record<CommunityCategory, { label: string; cls: string }> = {
  team_req: { label: 'Hackathon / Team Req', cls: 'bg-indigo-500/20 text-indigo-300' },
  doubt: { label: 'Ask Seniors Doubt', cls: 'bg-amber-500/20 text-amber-300' },
  resource: { label: 'Notes & Resources', cls: 'bg-emerald-500/20 text-emerald-300' },
  general: { label: 'Campus Buzz', cls: 'bg-slate-700 text-slate-200' },
};

export function CommunityEventsTab({
  mode,
  posts,
  events,
  onCreatePost,
  onReplyPost,
  onUpvotePost,
  onCreateEvent,
  onRsvpEvent,
}: CommunityEventsTabProps) {
  // Community state
  const [postFilter, setPostFilter] = useState<'all' | CommunityCategory>('all');
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState<CommunityCategory>('team_req');
  const [postContent, setPostContent] = useState('');
  const [postTags, setPostTags] = useState('React, TypeScript, Hackathon');
  const [postAuthor, setPostAuthor] = useState('');
  const [postYear, setPostYear] = useState('2nd Year CSE');

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyAuthor, setReplyAuthor] = useState('Senior Mentor');

  // Event state
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCat, setEvtCat] = useState<EventCategory>('Hackathon');
  const [evtDate, setEvtDate] = useState('2026-12-24');
  const [evtTime, setEvtTime] = useState('10:00 AM');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtOrg, setEvtOrg] = useState('');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtSeats, setEvtSeats] = useState(100);
  const [rsvpTarget, setRsvpTarget] = useState<CampusEvent | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpSuccessIds, setRsvpSuccessIds] = useState<string[]>([]);

  const filteredPosts = useMemo(() => {
    if (postFilter === 'all') return posts;
    return posts.filter((p) => p.category === postFilter);
  }, [posts, postFilter]);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim() || !postAuthor.trim()) return;
    await onCreatePost({
      title: postTitle.trim(),
      category: postCategory,
      content: postContent.trim(),
      tags: postTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      author_name: postAuthor.trim(),
      author_year: postYear.trim() || 'Student',
    });
    setPostTitle('');
    setPostContent('');
  };

  const handleReplySubmit = async (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    await onReplyPost(postId, replyAuthor.trim() || 'Campus Peer', 'Senior / Peer', text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtVenue.trim() || !evtOrg.trim()) return;
    await onCreateEvent({
      title: evtTitle.trim(),
      category: evtCat,
      event_date: evtDate,
      event_time: evtTime,
      venue: evtVenue.trim(),
      organizer: evtOrg.trim(),
      description: evtDesc.trim() || 'Open to all students across departments.',
      max_seats: Math.max(10, evtSeats),
    });
    setEvtTitle('');
    setEvtVenue('');
    setEvtOrg('');
    setEvtDesc('');
  };

  const handleRsvpConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpTarget || !rsvpName.trim() || !rsvpEmail.trim()) return;
    await onRsvpEvent(rsvpTarget.id, rsvpName.trim(), rsvpEmail.trim());
    setRsvpSuccessIds((prev) => [...prev, rsvpTarget.id]);
    setRsvpTarget(null);
    setRsvpName('');
    setRsvpEmail('');
  };

  if (mode === 'events') {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-4">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <Plus className="h-4 w-4 text-indigo-400" />
            Host a Campus Event
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Publish hackathons, workshops, or placement drives with live RSVP tracking.
          </p>
          <form onSubmit={handleEventSubmit} className="mt-4 space-y-3 text-xs">
            <input
              type="text"
              required
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Event Title"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={evtCat}
                onChange={(e) => setEvtCat(e.target.value as EventCategory)}
                className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
              >
                <option>Hackathon</option>
                <option>Workshop</option>
                <option>Placement Drive</option>
                <option>Tech Talk</option>
                <option>Cultural</option>
              </select>
              <input
                type="number"
                min={10}
                value={evtSeats}
                onChange={(e) => setEvtSeats(Number(e.target.value))}
                placeholder="Max Seats"
                className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="text"
                value={evtTime}
                onChange={(e) => setEvtTime(e.target.value)}
                placeholder="Time (e.g. 02:00 PM)"
                className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <input
              type="text"
              required
              value={evtVenue}
              onChange={(e) => setEvtVenue(e.target.value)}
              placeholder="Venue (e.g. Main Auditorium)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              required
              value={evtOrg}
              onChange={(e) => setEvtOrg(e.target.value)}
              placeholder="Club / Department Organizer"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-xs text-white outline-none"
            />
            <textarea
              rows={2}
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Event highlights & eligibility..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-xs text-white outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-3 text-sm font-bold text-white"
            >
              Publish Event
            </button>
          </form>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {events.map((evt) => {
            const fillPct = Math.min(100, Math.round((evt.registered_count / evt.max_seats) * 100));
            const isRegistered = rsvpSuccessIds.includes(evt.id);

            return (
              <div key={evt.id} className="glass-panel flex flex-col justify-between rounded-3xl p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-500/20 px-3 py-0.5 text-[11px] font-bold text-indigo-300">
                      {evt.category}
                    </span>
                    <span className="text-xs font-semibold text-cyan-300">
                      {evt.event_date} • {evt.event_time}
                    </span>
                  </div>
                  <h4 className="mt-3 text-base font-bold text-white">{evt.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{evt.description}</p>
                  <div className="mt-3 space-y-1 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-rose-400" />
                      {evt.venue}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-emerald-400" />
                      By {evt.organizer}
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-800 pt-3">
                  <div className="mb-1.5 flex justify-between text-[11px] text-slate-300">
                    <span>
                      {evt.registered_count} / {evt.max_seats} Registered
                    </span>
                    <span>{fillPct}% Full</span>
                  </div>
                  <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  {isRegistered ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 py-2 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      RSVP Confirmed!
                    </div>
                  ) : (
                    <button
                      onClick={() => setRsvpTarget(evt)}
                      className="w-full rounded-xl bg-indigo-500 py-2 text-xs font-bold text-white transition hover:bg-indigo-400"
                    >
                      One-Click RSVP / Register
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {rsvpTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="glass-panel w-full max-w-md rounded-3xl p-6">
              <div className="flex items-center gap-2 text-indigo-300">
                <CalendarDays className="h-5 w-5" />
                <span className="text-xs font-bold uppercase">Event Registration</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-white">{rsvpTarget.title}</h3>
              <form onSubmit={handleRsvpConfirm} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Student Name & Roll No"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <input
                  type="email"
                  required
                  value={rsvpEmail}
                  onChange={(e) => setRsvpEmail(e.target.value)}
                  placeholder="Campus Email"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRsvpTarget(null)}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950"
                  >
                    Confirm Seat
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Student Community Mode
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Create Community Post */}
      <div className="glass-panel rounded-3xl p-6 lg:col-span-4">
        <h3 className="text-lg font-bold text-white">Post to Student Community</h3>
        <p className="mt-1 text-xs text-slate-400">
          Find hackathon teammates (e.g. &quot;Need React Dev&quot;) or ask doubts to seniors live.
        </p>

        <form onSubmit={handlePostSubmit} className="mt-4 space-y-3 text-xs">
          <select
            value={postCategory}
            onChange={(e) => setPostCategory(e.target.value as CommunityCategory)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 text-xs font-semibold text-white outline-none"
          >
            <option value="team_req">Hackathon / Project Team Requirement</option>
            <option value="doubt">Ask Doubt to Seniors</option>
            <option value="resource">Share Notes / PYQs</option>
            <option value="general">General Campus Discussion</option>
          </select>

          <input
            type="text"
            required
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="e.g. Need a React Developer for Smart India Hackathon"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
          />

          <textarea
            rows={3}
            required
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="Describe project stack, problem statement, or your academic/career doubt..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-400"
          />

          <input
            type="text"
            value={postTags}
            onChange={(e) => setPostTags(e.target.value)}
            placeholder="Tags (comma-separated: React, AI, DBMS)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-xs text-white outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={postAuthor}
              onChange={(e) => setPostAuthor(e.target.value)}
              placeholder="Your Name"
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={postYear}
              onChange={(e) => setPostYear(e.target.value)}
              placeholder="Year / Dept"
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            Publish Thread Live
          </button>
        </form>
      </div>

      {/* Live Community Feed */}
      <div className="space-y-4 lg:col-span-8">
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Posts' },
                { id: 'team_req', label: 'Team Requirements' },
                { id: 'doubt', label: 'Ask Seniors' },
                { id: 'resource', label: 'Resources' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setPostFilter(f.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  postFilter === f.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Reply as:</span>
            <input
              type="text"
              value={replyAuthor}
              onChange={(e) => setReplyAuthor(e.target.value)}
              className="w-32 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const cat = CATEGORY_LABELS[post.category] || CATEGORY_LABELS.general;
            return (
              <div key={post.id} className="glass-panel rounded-3xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${cat.cls}`}>
                    {cat.label}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {post.author_name} • {post.author_year}
                  </span>
                </div>

                <h4 className="mt-2.5 text-base font-bold text-white">{post.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{post.content}</p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] font-medium text-cyan-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => onUpvotePost(post.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
                  >
                    <ThumbsUp className="h-3.5 w-3.5 text-indigo-400" />
                    {post.upvotes}
                  </button>
                </div>

                {/* Live Replies Thread */}
                <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <MessageSquare className="h-3.5 w-3.5 text-cyan-400" />
                    {post.replies?.length || 0} Live Replies
                  </div>

                  {post.replies?.map((rep) => (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-slate-800/90 bg-slate-950/75 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-indigo-300">{rep.author_name}</span>
                        <span className="text-slate-500">{rep.author_role}</span>
                      </div>
                      <p className="mt-1 text-slate-200">{rep.content}</p>
                    </div>
                  ))}

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleReplySubmit(post.id);
                        }
                      }}
                      placeholder="Write a real-time reply or volunteer for the team..."
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                    />
                    <button
                      onClick={() => handleReplySubmit(post.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
