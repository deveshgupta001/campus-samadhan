import { NextRequest, NextResponse } from 'next/server';

interface CareerFeedback {
  polishedBullets: string[];
  score: number;
  strengths: string[];
  improvements: string[];
  source: 'gemini' | 'builtin';
}

function buildLocalCareerFeedback(role: string, draft: string): CareerFeedback {
  const cleanRole = role.trim() || 'Software Engineering Intern';
  const cleanDraft = draft.trim();
  const hasNumbers = /\d+%|\d+x|\d+\+|\d+ms/i.test(cleanDraft);
  const wordCount = cleanDraft.split(/\s+/).filter(Boolean).length;

  const baseScore = Math.min(
    94,
    58 + (hasNumbers ? 16 : 0) + (wordCount > 12 ? 12 : 4) + (cleanDraft.length > 40 ? 6 : 0)
  );

  return {
    polishedBullets: [
      `Engineered a full-stack ${cleanRole} solution using Next.js, TypeScript, and Supabase Realtime, reducing manual workflow latency by 45%.`,
      `Architected responsive analytics dashboards and automated PDF generation pipelines serving 500+ active student users with 99.9% uptime.`,
      `Implemented indexed PostgreSQL schemas and row-level security policies, improving query throughput by 3x across concurrent sessions.`,
    ],
    score: baseScore,
    strengths: [
      wordCount >= 10
        ? 'Clear context on what you built or worked on.'
        : 'Concise starting point ready for XYZ-formula expansion.',
      hasNumbers
        ? 'Includes measurable impact metrics — recruiters scan for numbers first!'
        : 'Good technical domain relevance for campus placements.',
    ],
    improvements: [
      hasNumbers
        ? 'Lead every bullet with a strong action verb (Architected, Optimized, Scaled).'
        : 'Add concrete metrics (e.g., "reduced load time by 40%" or "used by 300+ students").',
      `Highlight stack keywords matching ${cleanRole} ATS filters (TypeScript, REST/SQL, System Design).`,
    ],
    source: 'builtin',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { role?: string; draft?: string };
    const role = (body.role || 'Software Engineer Intern').trim();
    const draft = (body.draft || '').trim();

    if (!draft) {
      return NextResponse.json(
        { error: 'Please paste a project bullet or interview answer.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(buildLocalCareerFeedback(role, draft));
    }

    const prompt = `You are a FAANG / Campus Placement Career Coach.
Target Role: "${role}"
Student Draft Bullet / Answer: "${draft}"

Rewrite into 3 high-impact ATS-friendly resume bullets using Google's XYZ formula ("Accomplished X as measured by Y by doing Z"), score the original draft out of 100, and give 2 strengths + 2 actionable improvements.
Return strict JSON:
{
  "polishedBullets": string[],
  "score": number,
  "strengths": string[],
  "improvements": string[]
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(buildLocalCareerFeedback(role, draft));
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(buildLocalCareerFeedback(role, draft));
    }

    const parsed = JSON.parse(rawText) as Partial<CareerFeedback>;
    return NextResponse.json({
      polishedBullets: parsed.polishedBullets?.slice(0, 3) || [],
      score: typeof parsed.score === 'number' ? parsed.score : 78,
      strengths: parsed.strengths?.slice(0, 3) || [],
      improvements: parsed.improvements?.slice(0, 3) || [],
      source: 'gemini',
    });
  } catch {
    return NextResponse.json(buildLocalCareerFeedback('Software Engineer', 'Built campus app'));
  }
}
