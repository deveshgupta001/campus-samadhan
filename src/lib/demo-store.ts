import {
  CampusEvent,
  CanteenStatus,
  CommunityPost,
  LeaveApplication,
  LostFoundItem,
  SubjectRecord,
} from '@/types/campus';

const STORAGE_KEY = 'campus_samadhan_demo_v1';
const CHANNEL_NAME = 'campus_samadhan_realtime_sync';

export interface DemoState {
  canteen: CanteenStatus[];
  lostFound: LostFoundItem[];
  community: CommunityPost[];
  applications: LeaveApplication[];
  events: CampusEvent[];
  subjects: SubjectRecord[];
}

export const INITIAL_DEMO_STATE: DemoState = {
  canteen: [
    {
      id: 'canteen-1',
      slug: 'central-canteen',
      location_name: 'Central Campus Canteen',
      status: 'empty',
      occupancy_percent: 22,
      wait_minutes: 2,
      active_counters: '4/4 Counters Open',
      updated_by: 'Smart Gate Counter',
      updated_at: new Date().toISOString(),
    },
    {
      id: 'canteen-2',
      slug: 'tech-cafe',
      location_name: 'Tech Block Espresso & Snacks',
      status: 'moderate',
      occupancy_percent: 58,
      wait_minutes: 7,
      active_counters: '2/2 Counters Open',
      updated_by: 'Student Check-in',
      updated_at: new Date().toISOString(),
    },
    {
      id: 'canteen-3',
      slug: 'hostel-mess',
      location_name: 'North Hostel Food Court',
      status: 'full',
      occupancy_percent: 88,
      wait_minutes: 16,
      active_counters: '3/4 Counters Open',
      updated_by: 'Peak Lunch Crowd',
      updated_at: new Date().toISOString(),
    },
  ],
  lostFound: [
    {
      id: 'lf-1',
      title: 'Sony WH-CH720N Headphones (Black)',
      item_type: 'found',
      category: 'Electronics',
      location: 'Central Library, 2nd Floor Reading Room',
      description: 'Found near Window Seat #14 with a blue coiled charging cable inside the pouch.',
      image_url: null,
      contact_name: 'Rohan Mehta (CSE 3rd Yr)',
      contact_info: 'rohan.mehta@campus.edu | +91 98765 43210',
      status: 'open',
      claimed_by: null,
      claimed_contact: null,
      claimed_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    },
    {
      id: 'lf-2',
      title: 'Campus Smart ID Card — Ananya Verma',
      item_type: 'lost',
      category: 'ID / Documents',
      location: 'Between Main Auditorium & Canteen',
      description: 'Red lanyard with CSE Dept ID card and lab access RFID tag. Urgent for exam entry.',
      image_url: null,
      contact_name: 'Ananya Verma (CSE 2nd Yr)',
      contact_info: 'ananya.v@campus.edu | Hostel B-308',
      status: 'open',
      claimed_by: null,
      claimed_contact: null,
      claimed_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
  ],
  community: [
    {
      id: 'post-1',
      title: 'Need 1 React / Next.js Developer for Samadhan Hack 2026!',
      category: 'team_req',
      content:
        'We are 2 backend/AI devs (Python + FastAPI + Supabase) building an AI campus assistant. Looking for a frontend wizard fluent in React/Next.js + Tailwind who loves clean animations. Winning track target: EdTech!',
      tags: ['React', 'Next.js', 'Hackathon', 'Tailwind'],
      author_name: 'Aarav Sharma',
      author_year: '3rd Year CSE',
      upvotes: 14,
      is_resolved: false,
      created_at: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
      replies: [
        {
          id: 'rep-1',
          post_id: 'post-1',
          author_name: 'Priya Nair',
          author_role: '2nd Year IT',
          content: 'Hey! I have built 3 Next.js + Supabase projects and love Framer/SVG charts. Can I join? Ping me at @priya_dev!',
          created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        },
      ],
    },
    {
      id: 'post-2',
      title: 'Seniors: How to cover DBMS Normalization + OS Deadlocks in 10 days for placements?',
      category: 'doubt',
      content:
        'Technical interviews start next month and my internal marks in OS are low too. Should I focus on Gate-level numericals or interview conceptual questions + SQL queries?',
      tags: ['Placements', 'DBMS', 'OS', 'AskSeniors'],
      author_name: 'Kabir Patel',
      author_year: '3rd Year ECE',
      upvotes: 21,
      is_resolved: false,
      created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      replies: [
        {
          id: 'rep-2',
          post_id: 'post-2',
          author_name: 'Siddharth Rao',
          author_role: '4th Year (Placed @ Atlassian)',
          content:
            'Focus 70% on SQL joins/window functions + ACID + BCNF examples, and for OS master Banker’s Algorithm, 4 Coffman conditions, and Paging vs Segmentation. Use the AI Flowchart tab here to revise in 15 mins!',
          created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        },
      ],
    },
  ],
  applications: [
    {
      id: 'app-1',
      reference_no: 'CS-2026-4812',
      document_type: 'Leave Application',
      student_name: 'Ishaan Verma',
      roll_number: '22CSE1042',
      department: 'Computer Science & Engineering',
      semester: '5th Semester',
      from_date: '2026-12-10',
      to_date: '2026-12-12',
      purpose: 'Inter-College Hackathon Representation',
      details: 'Representing the institute at the National Smart Campus Hackathon Finals in Bengaluru.',
      contact_email: 'ishaan.verma@campus.edu',
      status: 'pending',
      admin_remark: null,
      reviewed_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      id: 'app-2',
      reference_no: 'CS-2026-4790',
      document_type: 'Bonafide Certificate',
      student_name: 'Meera Iyer',
      roll_number: '21ECE0819',
      department: 'Electronics & Communication',
      semester: '7th Semester',
      from_date: null,
      to_date: null,
      purpose: 'Summer Internship Verification',
      details: 'Required by recruiting HR team for onboarding verification and background check.',
      contact_email: 'meera.iyer@campus.edu',
      status: 'approved',
      admin_remark: 'Verified with Academic Section. Signed digital copy valid.',
      reviewed_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    },
  ],
  events: [
    {
      id: 'evt-1',
      title: 'Samadhan Hack 2026 (24-Hr AI Hackathon)',
      category: 'Hackathon',
      event_date: '2026-12-18',
      event_time: '09:00 AM',
      venue: 'Main Auditorium & Innovation Lab',
      organizer: 'ACM & GDG Campus Chapter',
      description:
        'Build AI-first campus & social impact solutions. Team size 2-4. Prizes worth INR 75,000 + internship fast-tracks.',
      max_seats: 200,
      registered_count: 134,
      created_at: new Date().toISOString(),
    },
    {
      id: 'evt-2',
      title: 'System Design & DSA Mock Bootcamp',
      category: 'Placement Drive',
      event_date: '2026-12-14',
      event_time: '04:30 PM',
      venue: 'Seminar Hall B-204',
      organizer: 'Training & Placement Cell',
      description:
        'Live whiteboarding session covering Trees, Graphs, Caching, and resume review for upcoming placement season.',
      max_seats: 120,
      registered_count: 89,
      created_at: new Date().toISOString(),
    },
    {
      id: 'evt-3',
      title: 'Next.js + Supabase Full-Stack Sprint',
      category: 'Workshop',
      event_date: '2026-12-20',
      event_time: '02:00 PM',
      venue: 'CSE Lab 3',
      organizer: 'Open Source Club',
      description:
        'Hands-on workshop building real-time collaborative web apps and deploying to Vercel in 90 minutes.',
      max_seats: 80,
      registered_count: 61,
      created_at: new Date().toISOString(),
    },
  ],
  subjects: [
    {
      id: 'sub-1',
      name: 'Data Structures & Algorithms',
      credits: 4,
      marksObtained: 41,
      maxMarksSoFar: 50,
      totalMaxMarks: 100,
      classesAttended: 34,
      totalClasses: 40,
      targetPercent: 80,
    },
    {
      id: 'sub-2',
      name: 'Operating Systems',
      credits: 4,
      marksObtained: 19,
      maxMarksSoFar: 50,
      totalMaxMarks: 100,
      classesAttended: 22,
      totalClasses: 36,
      targetPercent: 60,
    },
    {
      id: 'sub-3',
      name: 'Database Management Systems',
      credits: 4,
      marksObtained: 34,
      maxMarksSoFar: 50,
      totalMaxMarks: 100,
      classesAttended: 29,
      totalClasses: 38,
      targetPercent: 75,
    },
    {
      id: 'sub-4',
      name: 'Computer Networks',
      credits: 3,
      marksObtained: 23,
      maxMarksSoFar: 50,
      totalMaxMarks: 100,
      classesAttended: 20,
      totalClasses: 30,
      targetPercent: 65,
    },
    {
      id: 'sub-5',
      name: 'Engineering Mathematics III',
      credits: 4,
      marksObtained: 38,
      maxMarksSoFar: 50,
      totalMaxMarks: 100,
      classesAttended: 31,
      totalClasses: 36,
      targetPercent: 75,
    },
  ],
};

export function loadDemoState(): DemoState {
  if (typeof window === 'undefined') return INITIAL_DEMO_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_STATE));
      return INITIAL_DEMO_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return {
      canteen: parsed.canteen ?? INITIAL_DEMO_STATE.canteen,
      lostFound: parsed.lostFound ?? INITIAL_DEMO_STATE.lostFound,
      community: parsed.community ?? INITIAL_DEMO_STATE.community,
      applications: parsed.applications ?? INITIAL_DEMO_STATE.applications,
      events: parsed.events ?? INITIAL_DEMO_STATE.events,
      subjects: parsed.subjects ?? INITIAL_DEMO_STATE.subjects,
    };
  } catch {
    return INITIAL_DEMO_STATE;
  }
}

export function saveDemoState(next: DemoState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_STATE', timestamp: Date.now() });
    channel.close();
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function subscribeDemoSync(onSync: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = () => onSync();
  } catch {
    // BroadcastChannel fallback via storage event
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onSync();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
    channel?.close();
  };
}
