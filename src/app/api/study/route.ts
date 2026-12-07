import { NextRequest, NextResponse } from 'next/server';
import { buildLocalStudyExplanation } from '@/lib/study-engine';
import { StudyExplanation } from '@/types/campus';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      topic?: string;
      mode?: 'simple' | 'exam' | 'hinglish';
    };

    const topic = (body.topic || '').trim();
    const mode = body.mode || 'simple';

    if (!topic) {
      return NextResponse.json(
        { error: 'Please enter a topic to explain.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(buildLocalStudyExplanation(topic, mode));
    }

    const styleInstruction =
      mode === 'hinglish'
        ? 'Explain the definition in natural, student-friendly Hinglish (Roman Hindi + English technical terms).'
        : mode === 'exam'
          ? 'Optimize the definition and key points for scoring full marks in university exams and technical interviews.'
          : 'Explain in super simple, crystal-clear beginner-friendly English.';

    const prompt = `You are Campus Samadhan AI Study Tutor. A college student asked about: "${topic}".
${styleInstruction}

Return STRICT JSON matching this TypeScript interface:
{
  "topic": string,
  "definition": string (2-3 crisp sentences),
  "analogy": string (1 memorable real-world analogy),
  "keyPoints": string[] (4 concise bullet points),
  "examTip": string (1 practical exam/interview tip),
  "nodes": [
    { "id": "n1", "label": string (max 4 words), "detail": string (max 8 words), "kind": "start" | "process" | "decision" | "outcome", "column": 0 | 1 | 2, "row": 0 | 1 }
  ] (4 to 5 nodes arranged cleanly across columns 0, 1, 2 and rows 0, 1),
  "edges": [
    { "from": string, "to": string, "label": string (1-2 words) }
  ]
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
      return NextResponse.json(buildLocalStudyExplanation(topic, mode));
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(buildLocalStudyExplanation(topic, mode));
    }

    const parsed = JSON.parse(rawText) as Partial<StudyExplanation>;
    if (!parsed.definition || !Array.isArray(parsed.nodes) || parsed.nodes.length < 3) {
      return NextResponse.json(buildLocalStudyExplanation(topic, mode));
    }

    const result: StudyExplanation = {
      topic: parsed.topic || topic,
      mode,
      definition: parsed.definition,
      analogy: parsed.analogy || 'Break complex logic into clear sequential stages.',
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints.slice(0, 5) : [],
      examTip: parsed.examTip || 'Always pair your definition with a clean block flowchart.',
      nodes: parsed.nodes.slice(0, 6),
      edges: Array.isArray(parsed.edges) ? parsed.edges : [],
      source: 'gemini',
    };

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      buildLocalStudyExplanation('Concept Overview', 'simple'),
      { status: 200 }
    );
  }
}
