import { SubjectRecord } from '@/types/campus';

export interface SubjectInsight {
  subject: SubjectRecord;
  currentMarksPercent: number;
  attendancePercent: number;
  remainingMaxMarks: number;
  isWeakMarks: boolean;
  isLowAttendance: boolean;
  marksNeededToPass40: number;
  marksNeededForTarget: number;
  maxPossiblePercent: number;
  canHitTarget: boolean;
  classesNeededFor75: number;
  safeBunkClasses: number;
  riskScore: number;
  advisorVerdict: string;
}

export interface StudyPlanItem {
  day: string;
  focusSubject: string;
  priority: 'Critical' | 'High' | 'Maintain';
  action: string;
  targetHours: number;
}

export function analyzeSubject(subject: SubjectRecord): SubjectInsight {
  const safeMaxSoFar = Math.max(subject.maxMarksSoFar, 1);
  const safeTotalMax = Math.max(subject.totalMaxMarks, safeMaxSoFar);
  const safeTotalClasses = Math.max(subject.totalClasses, 1);

  const currentMarksPercent = Math.round((subject.marksObtained / safeMaxSoFar) * 100);
  const attendancePercent = Math.round((subject.classesAttended / safeTotalClasses) * 100);

  const remainingMaxMarks = Math.max(safeTotalMax - subject.maxMarksSoFar, 0);

  const passTotalNeeded = 0.4 * safeTotalMax;
  const marksNeededToPass40 = Math.max(0, Math.ceil(passTotalNeeded - subject.marksObtained));

  const targetTotalNeeded = (subject.targetPercent / 100) * safeTotalMax;
  const marksNeededForTarget = Math.max(0, Math.ceil(targetTotalNeeded - subject.marksObtained));

  const maxPossiblePercent = Math.round(
    ((subject.marksObtained + remainingMaxMarks) / safeTotalMax) * 100
  );
  const canHitTarget = marksNeededForTarget <= remainingMaxMarks;

  // Attendance recovery math: (attended + x) / (total + x) >= 0.75 => x >= 3*total - 4*attended
  const rawClassesNeeded = Math.ceil(3 * safeTotalClasses - 4 * subject.classesAttended);
  const classesNeededFor75 = Math.max(0, rawClassesNeeded);

  // Safe bunk math while staying >= 75%: attended / (total + b) >= 0.75 => b <= (4*attended - 3*total)/3
  const rawSafeBunks = Math.floor((4 * subject.classesAttended - 3 * safeTotalClasses) / 3);
  const safeBunkClasses = Math.max(0, rawSafeBunks);

  const isWeakMarks = currentMarksPercent < 55;
  const isLowAttendance = attendancePercent < 75;

  const marksPenalty = Math.max(0, 75 - currentMarksPercent);
  const attendancePenalty = Math.max(0, 75 - attendancePercent) * 1.3;
  const riskScore = Math.min(100, Math.round(marksPenalty + attendancePenalty));

  let advisorVerdict = '';
  if (remainingMaxMarks === 0) {
    advisorVerdict = `All ${safeTotalMax} marks evaluated. Final score: ${currentMarksPercent}%.`;
  } else if (!canHitTarget) {
    advisorVerdict = `Target ${subject.targetPercent}% requires ${marksNeededForTarget}/${remainingMaxMarks} (impossible). Max achievable is ${maxPossiblePercent}% — aim for ${marksNeededToPass40}/${remainingMaxMarks} to pass comfortably.`;
  } else {
    advisorVerdict = `Need ${marksNeededToPass40}/${remainingMaxMarks} in next exam to pass (40%) and ${marksNeededForTarget}/${remainingMaxMarks} to hit your ${subject.targetPercent}% goal.`;
  }

  return {
    subject,
    currentMarksPercent,
    attendancePercent,
    remainingMaxMarks,
    isWeakMarks,
    isLowAttendance,
    marksNeededToPass40,
    marksNeededForTarget,
    maxPossiblePercent,
    canHitTarget,
    classesNeededFor75,
    safeBunkClasses,
    riskScore,
    advisorVerdict,
  };
}

export function generatePersonalizedStudyPlan(insights: SubjectInsight[]): StudyPlanItem[] {
  const sorted = [...insights].sort((a, b) => b.riskScore - a.riskScore);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return days.map((day, idx) => {
    const item = sorted[idx % sorted.length];
    if (!item) {
      return {
        day,
        focusSubject: 'General Revision',
        priority: 'Maintain',
        action: 'Add subjects above to unlock your personalized daily roadmap.',
        targetHours: 2,
      };
    }

    const priority: StudyPlanItem['priority'] =
      item.riskScore >= 35 ? 'Critical' : item.riskScore >= 15 ? 'High' : 'Maintain';

    const attendanceNote = item.isLowAttendance
      ? `Attend next ${item.classesNeededFor75} lectures without miss to cross 75%. `
      : '';

    const marksNote =
      item.remainingMaxMarks > 0
        ? `Target ${Math.min(item.marksNeededForTarget, item.remainingMaxMarks)}/${item.remainingMaxMarks} in upcoming exam via PYQs + AI Flowchart drills.`
        : 'Consolidate notes & mock tests.';

    return {
      day,
      focusSubject: item.subject.name,
      priority,
      action: `${attendanceNote}${marksNote}`,
      targetHours: priority === 'Critical' ? 3 : priority === 'High' ? 2 : 1.5,
    };
  });
}
