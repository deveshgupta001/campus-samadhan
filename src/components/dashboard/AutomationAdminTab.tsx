'use client';

import {
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { generateOfficialLetterPdf } from '@/lib/pdf-generator';
import { ApplicationStatus, DocumentType, LeaveApplication } from '@/types/campus';

interface AutomationAdminTabProps {
  applications: LeaveApplication[];
  isSupabaseLive: boolean;
  onCreateApplication: (
    payload: Omit<
      LeaveApplication,
      'id' | 'status' | 'admin_remark' | 'reviewed_at' | 'created_at'
    >
  ) => Promise<void>;
  onReviewApplication: (
    id: string,
    status: 'approved' | 'rejected',
    remark: string
  ) => Promise<void>;
}

const STATUS_BADGE: Record<ApplicationStatus, { label: string; cls: string }> = {
  pending: { label: 'PENDING REVIEW', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/35' },
  approved: { label: 'APPROVED LIVE', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35' },
  rejected: { label: 'REJECTED', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/35' },
};

export function AutomationAdminTab({
  applications,
  isSupabaseLive,
  onCreateApplication,
  onReviewApplication,
}: AutomationAdminTabProps) {
  const [subTab, setSubTab] = useState<'student' | 'admin'>('student');
  const [docType, setDocType] = useState<DocumentType>('Leave Application');
  const [collegeName, setCollegeName] = useState('Campus Samadhan Institute of Technology');
  const [studentName, setStudentName] = useState('Aryan Kulkarni');
  const [rollNumber, setRollNumber] = useState('23CSE1084');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState('5th Semester');
  const [fromDate, setFromDate] = useState('2026-12-15');
  const [toDate, setToDate] = useState('2026-12-17');
  const [purpose, setPurpose] = useState('National Level AI Hackathon Participation');
  const [details, setDetails] = useState(
    'Selected in top 20 teams for finals; will complete all missed lab evaluations upon return.'
  );
  const [contactEmail, setContactEmail] = useState('aryan.k@campus.edu');
  const [submitting, setSubmitting] = useState(false);
  const [lastRef, setLastRef] = useState<string | null>(null);
  const [previewRef, setPreviewRef] = useState<string>('CS-2026-4901');

  // Admin view state
  const [adminFilter, setAdminFilter] = useState<'all' | ApplicationStatus>('all');
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  const filteredApps = useMemo(() => {
    if (adminFilter === 'all') return applications;
    return applications.filter((a) => a.status === adminFilter);
  }, [applications, adminFilter]);

  const handleGenerateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !rollNumber.trim() || !purpose.trim()) return;
    setSubmitting(true);
    const referenceNo = previewRef;
    try {
      // 1. Automatically generate & download properly formatted A4 PDF letter
      generateOfficialLetterPdf({
        referenceNo,
        documentType: docType,
        studentName: studentName.trim(),
        rollNumber: rollNumber.trim(),
        department: department.trim(),
        semester: semester.trim(),
        fromDate: docType === 'Leave Application' ? fromDate : undefined,
        toDate: docType === 'Leave Application' ? toDate : undefined,
        purpose: purpose.trim(),
        details: details.trim(),
        contactEmail: contactEmail.trim(),
      });

      // 2. Save request to Supabase leave_applications table
      await onCreateApplication({
        reference_no: referenceNo,
        document_type: docType,
        student_name: studentName.trim(),
        roll_number: rollNumber.trim(),
        department: department.trim(),
        semester: semester.trim(),
        from_date: docType === 'Leave Application' ? fromDate : null,
        to_date: docType === 'Leave Application' ? toDate : null,
        purpose: purpose.trim(),
        details: details.trim(),
        contact_email: contactEmail.trim() || null,
      });

      setLastRef(referenceNo);
      setPreviewRef(`CS-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Switcher: Student Form vs Live Admin Approval View */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <FileCheck2 className="h-3.5 w-3.5" />
            One-Click Institutional Automation ({isSupabaseLive ? 'Supabase leave_applications' : 'Live Demo Sync'})
          </div>
          <h2 className="mt-2 text-xl font-bold text-white">
            Leave &amp; Bonafide PDF Generator + Live Admin Approval
          </h2>
        </div>

        <div className="flex rounded-2xl border border-slate-800 bg-slate-950/80 p-1 text-xs font-bold">
          <button
            onClick={() => setSubTab('student')}
            className={`rounded-xl px-4 py-2 transition ${
              subTab === 'student'
                ? 'bg-indigo-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Student Request &amp; PDF
          </button>
          <button
            onClick={() => setSubTab('admin')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition ${
              subTab === 'admin'
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Approval View ({applications.filter((a) => a.status === 'pending').length})
          </button>
        </div>
      </div>

      {subTab === 'student' ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Student Automation Form */}
            <form
              onSubmit={handleGenerateAndSubmit}
              className="glass-panel space-y-3.5 rounded-3xl p-6 text-xs lg:col-span-6"
            >
              <div className="grid grid-cols-2 gap-2">
                {(['Leave Application', 'Bonafide Certificate'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDocType(type)}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${
                      docType === type
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                        : 'border border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div>
                <label className="mb-1 block text-slate-300">College / Institute Name</label>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Enter your college or university name"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-slate-300">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-300">Roll / Enrollment No</label>
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-slate-300">Department</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-300">Semester / Year</label>
                  <input
                    type="text"
                    required
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              {docType === 'Leave Application' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-slate-300">Leave From</label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-300">Leave To</label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-slate-300">
                  {docType === 'Leave Application' ? 'Reason / Subject' : 'Certificate Purpose (Internship / Passport / Bank)'}
                </label>
                <input
                  type="text"
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-slate-300">Additional Details</label>
                <textarea
                  rows={2}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-slate-300">Campus Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Generate &amp; Download PDF + Submit to Admin
              </button>

              {lastRef && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  PDF downloaded &amp; request <strong>{lastRef}</strong> saved to{' '}
                  <code>leave_applications</code>! Switch to Admin Approval View to approve/reject live.
                </div>
              )}
            </form>

            {/* Live Formatted Letter Preview */}
            <div className="glass-panel rounded-3xl p-6 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                  Live Formatted A4 Letter Preview
                </span>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] text-slate-300">
                  Ref: {previewRef}
                </span>
              </div>

              <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-inner">
                <div className="border-b-2 border-indigo-600 pb-3 text-center">
                  <div className="text-sm font-extrabold tracking-wide text-slate-900">
                   {collegeName || 'CAMPUS SAMADHAN INSTITUTE OF TECHNOLOGY'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Academic Affairs &amp; Student Administration Portal
                  </div>
                </div>

                <div className="mt-3 flex justify-between text-[11px] font-semibold text-slate-600">
                  <span>Ref: {previewRef}</span>
                  <span>Date: {new Date().toLocaleDateString('en-IN')}</span>
                </div>

                <div className="mt-3 rounded bg-slate-100 py-1.5 text-center text-xs font-extrabold text-indigo-900">
                  {docType.toUpperCase()}
                </div>

                <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-800">
                  {docType === 'Leave Application' ? (
                    <>
                      <p className="font-semibold">
                        To, The Head of Department ({department})
                      </p>
                      <p className="font-bold">Subject: Leave Application — {purpose}</p>
                      <p>
                        Respected Sir/Madam, I am <strong>{studentName}</strong> (Roll No:{' '}
                        <strong>{rollNumber}</strong>) of <strong>{semester}</strong>. I request
                        leave from <strong>{fromDate}</strong> to <strong>{toDate}</strong> due to{' '}
                        {purpose}.
                      </p>
                      <p className="text-slate-600">{details}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-center font-bold underline">
                        TO WHOMSOEVER IT MAY CONCERN
                      </p>
                      <p>
                        This is to certify that <strong>{studentName}</strong> (Roll No:{' '}
                        <strong>{rollNumber}</strong>) is a bonafide full-time student of{' '}
                        <strong>{semester}</strong>, Department of <strong>{department}</strong>.
                      </p>
                      <p>
                        Issued for: <strong>{purpose}</strong>. {details}
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-6 flex justify-between border-t border-slate-200 pt-3 text-[10px] font-semibold text-slate-500">
                  <span>Applicant: {studentName}</span>
                  <span>Registrar / Dean Digital Approval</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Student Status Tracker */}
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-cyan-400" />
              Live Request Status Tracker (Updates in Real Time)
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {applications.slice(0, 6).map((app) => {
                const badge = STATUS_BADGE[app.status];
                return (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">
                        {app.document_type} • {app.reference_no}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">
                      {app.student_name} ({app.roll_number}) — {app.purpose}
                    </p>
                    {app.admin_remark && (
                      <p className="mt-1.5 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] text-cyan-200">
                        Admin Note: {app.admin_remark}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Live Admin View Tab */
        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">
                Admin Approval Desk — <code className="text-cyan-300">leave_applications</code>
              </h3>
              <p className="text-xs text-slate-400">
                Approve or reject student Leave &amp; Bonafide requests in real time.
              </p>
            </div>
            <div className="flex gap-1.5 text-xs font-semibold">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setAdminFilter(f)}
                  className={`rounded-xl px-3 py-1.5 capitalize transition ${
                    adminFilter === f
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredApps.map((app) => {
              const badge = STATUS_BADGE[app.status];
              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {app.student_name} ({app.roll_number})
                        </span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                          {app.document_type}
                        </span>
                        <span className="text-[11px] text-slate-500">{app.reference_no}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        {app.department} • {app.semester}
                        {app.from_date && app.to_date ? ` • Leave: ${app.from_date} to ${app.to_date}` : ''}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-200">
                        <strong>Purpose:</strong> {app.purpose} — {app.details}
                      </p>
                    </div>

                    <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-800/80 pt-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={remarks[app.id] ?? app.admin_remark ?? ''}
                      onChange={(e) =>
                        setRemarks((prev) => ({ ...prev, [app.id]: e.target.value }))
                      }
                      placeholder="Optional admin remark (e.g. Verified & signed)"
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          onReviewApplication(
                            app.id,
                            'approved',
                            remarks[app.id] || 'Approved by Academic Admin'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          onReviewApplication(
                            app.id,
                            'rejected',
                            remarks[app.id] || 'Insufficient documentation'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-300 ring-1 ring-rose-500/40 transition hover:bg-rose-500 hover:text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
