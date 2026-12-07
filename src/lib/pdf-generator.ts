import { jsPDF } from 'jspdf';
import { DocumentType } from '@/types/campus';

export interface LetterPayload {
  referenceNo: string;
  documentType: DocumentType;
  studentName: string;
  rollNumber: string;
  department: string;
  semester: string;
  fromDate?: string;
  toDate?: string;
  purpose: string;
  details: string;
  contactEmail?: string;
}

export function generateOfficialLetterPdf(payload: LetterPayload): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Top Accent Header Bar
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setFillColor(79, 70, 229);
  doc.rect(0, 34, 210, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CAMPUS SAMADHAN INSTITUTE OF TECHNOLOGY', 105, 14, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    'Academic Affairs & Student Administration Portal  |  Automated Institutional Document',
    105,
    22,
    { align: 'center' }
  );
  doc.text('Approved Digital Format  •  ISO 9001:2015 Academic Workflow', 105, 28, {
    align: 'center',
  });

  // Reference & Date Row
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Ref No: ${payload.referenceNo}`, 20, 47);
  doc.text(`Date: ${today}`, 190, 47, { align: 'right' });

  // Document Title Banner
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(20, 54, 170, 12, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(49, 46, 129);
  doc.text(payload.documentType.toUpperCase(), 105, 62, { align: 'center' });

  let y = 78;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);

  if (payload.documentType === 'Leave Application') {
    doc.setFont('helvetica', 'bold');
    doc.text('To,', 20, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.text('The Head of Department / Dean of Student Affairs,', 20, y);
    y += 6;
    doc.text(`Department of ${payload.department},`, 20, y);
    y += 6;
    doc.text('Campus Samadhan Institute of Technology.', 20, y);
    y += 12;

    doc.setFont('helvetica', 'bold');
    doc.text(`Subject: Application for Student Leave — ${payload.purpose}`, 20, y, {
      maxWidth: 170,
    });
    y += 12;

    doc.setFont('helvetica', 'normal');
    doc.text('Respected Sir / Madam,', 20, y);
    y += 8;

    const dateSpan =
      payload.fromDate && payload.toDate
        ? `from ${payload.fromDate} to ${payload.toDate}`
        : 'for the requested academic period';

    const bodyText = `I am ${payload.studentName} (Roll No: ${payload.rollNumber}), currently studying in ${payload.semester} of the ${payload.department} department. I respectfully request grant of leave ${dateSpan} due to ${payload.purpose}.\n\nDetails: ${payload.details}\n\nI assure you that I will complete all missed coursework, laboratory assignments, and attendance requirements promptly upon my return. Kindly approve my leave request.`;

    const lines = doc.splitTextToSize(bodyText, 170);
    doc.text(lines, 20, y);
    y += lines.length * 6 + 10;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.text('TO WHOMSOEVER IT MAY CONCERN', 105, y, { align: 'center' });
    y += 12;

    doc.setFont('helvetica', 'normal');
    const bodyText = `This is to certify that ${payload.studentName}, bearing Roll Number / Enrollment ID ${payload.rollNumber}, is a bonafide full-time student of ${payload.semester} in the Department of ${payload.department} at Campus Samadhan Institute of Technology.\n\nThis Bonafide Certificate is issued upon the student’s official request for the purpose of: ${payload.purpose}.\n\nAdditional Context: ${payload.details}\n\nTheir conduct and academic standing during the current academic session are verified to be satisfactory as per institutional records.`;

    const lines = doc.splitTextToSize(bodyText, 170);
    doc.text(lines, 20, y);
    y += lines.length * 6 + 10;
  }

  // Student Details Summary Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, y, 170, 36, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('VERIFIED APPLICANT RECORD', 25, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(`Student Name: ${payload.studentName}`, 25, y + 16);
  doc.text(`Roll Number: ${payload.rollNumber}`, 115, y + 16);
  doc.text(`Department: ${payload.department}`, 25, y + 23);
  doc.text(`Semester: ${payload.semester}`, 115, y + 23);
  doc.text(`Purpose: ${payload.purpose.slice(0, 42)}`, 25, y + 30);
  if (payload.contactEmail) {
    doc.text(`Email: ${payload.contactEmail}`, 115, y + 30);
  }

  y += 52;

  // Signature Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Applicant Signature', 25, y);
  doc.text('Dean / Academic Registrar', 185, y, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(payload.studentName, 25, y + 6);
  doc.text('Pending / Digital Verification Portal', 185, y + 6, { align: 'right' });

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 275, 190, 275);
  doc.setFontSize(8);
  doc.text(
    `Generated via Campus Samadhan Institutional Automation • Ref ${payload.referenceNo} • Track live status in Admin Portal`,
    105,
    282,
    { align: 'center' }
  );

  const safeSlug = payload.documentType.toLowerCase().replace(/\s+/g, '-');
  const safeRoll = payload.rollNumber.replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`${safeSlug}-${safeRoll || 'student'}.pdf`);
}
