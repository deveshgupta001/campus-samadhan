export type CanteenCrowdLevel = 'empty' | 'moderate' | 'full';

export interface CanteenStatus {
  id: string;
  slug: string;
  location_name: string;
  status: CanteenCrowdLevel;
  occupancy_percent: number;
  wait_minutes: number;
  active_counters: string;
  updated_by: string;
  updated_at: string;
}

export interface LostFoundItem {
  id: string;
  title: string;
  item_type: 'lost' | 'found';
  category: string;
  location: string;
  description: string;
  image_url: string | null;
  contact_name: string;
  contact_info: string;
  status: 'open' | 'claimed';
  claimed_by: string | null;
  claimed_contact: string | null;
  claimed_at: string | null;
  created_at: string;
}

export type CommunityCategory = 'team_req' | 'doubt' | 'resource' | 'general';

export interface CommunityReply {
  id: string;
  post_id: string;
  author_name: string;
  author_role: string;
  content: string;
  created_at: string;
}

export interface CommunityPost {
  id: string;
  title: string;
  category: CommunityCategory;
  content: string;
  tags: string[];
  author_name: string;
  author_year: string;
  upvotes: number;
  is_resolved: boolean;
  created_at: string;
  replies?: CommunityReply[];
}

export type DocumentType = 'Leave Application' | 'Bonafide Certificate';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveApplication {
  id: string;
  reference_no: string;
  document_type: DocumentType;
  student_name: string;
  roll_number: string;
  department: string;
  semester: string;
  from_date: string | null;
  to_date: string | null;
  purpose: string;
  details: string;
  contact_email: string | null;
  status: ApplicationStatus;
  admin_remark: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export type EventCategory =
  | 'Hackathon'
  | 'Workshop'
  | 'Tech Talk'
  | 'Cultural'
  | 'Placement Drive';

export interface CampusEvent {
  id: string;
  title: string;
  category: EventCategory;
  event_date: string;
  event_time: string;
  venue: string;
  organizer: string;
  description: string;
  max_seats: number;
  registered_count: number;
  created_at: string;
}

export interface SubjectRecord {
  id: string;
  name: string;
  credits: number;
  marksObtained: number;
  maxMarksSoFar: number;
  totalMaxMarks: number;
  classesAttended: number;
  totalClasses: number;
  targetPercent: number;
}

export interface FlowchartNode {
  id: string;
  label: string;
  detail: string;
  kind: 'start' | 'process' | 'decision' | 'outcome';
  column?: number;
  row?: number;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  label?: string;
}

export interface StudyExplanation {
  topic: string;
  mode: 'simple' | 'exam' | 'hinglish';
  definition: string;
  analogy: string;
  keyPoints: string[];
  examTip: string;
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
  source: 'gemini' | 'builtin';
}
