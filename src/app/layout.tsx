import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campus Samadhan | AI-Powered Smart College Campus Platform',
  description:
    'AI Study Tutor with Interactive Flowcharts, Academic Analytics & Study Advisor, Live Canteen Crowd Meter, Real-Time Lost & Found, Student Community, Events, and One-Click PDF Leave & Bonafide Automation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full bg-[#040711] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
