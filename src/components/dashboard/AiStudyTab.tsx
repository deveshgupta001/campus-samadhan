'use client';

import {
  BrainCircuit,
  Download,
  GitBranch,
  Lightbulb,
  Loader2,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { buildLocalStudyExplanation } from '@/lib/study-engine';
import { FlowchartNode, StudyExplanation } from '@/types/campus';

const QUICK_TOPICS = [
  'Deadlock in Operating Systems',
  'Binary Search Tree (BST)',
  'ACID Properties in DBMS',
  'TCP 3-Way Handshake',
  'Dynamic Programming Memoization',
  'JWT Authentication Flow',
];

const NODE_COLORS: Record<
  FlowchartNode['kind'],
  { stroke: string; fill: string; badge: string; text: string }
> = {
  start: {
    stroke: '#818cf8',
    fill: '#1e1b4b',
    badge: 'START',
    text: '#c7d2fe',
  },
  decision: {
    stroke: '#fbbf24',
    fill: '#451a03',
    badge: 'CHECK',
    text: '#fde68a',
  },
  process: {
    stroke: '#38bdf8',
    fill: '#082f49',
    badge: 'STEP',
    text: '#bae6fd',
  },
  outcome: {
    stroke: '#34d399',
    fill: '#064e3b',
    badge: 'RESULT',
    text: '#a7f3d0',
  },
};

export function AiStudyTab() {
  const [topicInput, setTopicInput] = useState('Deadlock in Operating Systems');
  const [mode, setMode] = useState<'simple' | 'exam' | 'hinglish'>('simple');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StudyExplanation>(() =>
    buildLocalStudyExplanation('Deadlock in Operating Systems', 'simple')
  );
  const [selectedNode, setSelectedNode] = useState<FlowchartNode | null>(
    result.nodes[0] || null
  );
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleExplain = async (customTopic?: string, customMode?: 'simple' | 'exam' | 'hinglish') => {
    const query = (customTopic ?? topicInput).trim();
    const targetMode = customMode ?? mode;
    if (!query) return;

    setLoading(true);
    try {
      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: query, mode: targetMode }),
      });
      const data = (await res.json()) as StudyExplanation;
      setResult(data);
      setSelectedNode(data.nodes?.[0] || null);
    } catch {
      const fallback = buildLocalStudyExplanation(query, targetMode);
      setResult(fallback);
      setSelectedNode(fallback.nodes[0] || null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-flowchart.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Compute clean coordinates for each node on a 3x2 grid inside SVG (viewBox 820 x 360)
  const positionedNodes = result.nodes.map((node, index) => {
    const col = typeof node.column === 'number' ? node.column : index % 3;
    const row = typeof node.row === 'number' ? node.row : Math.floor(index / 3);
    const x = 40 + col * 265;
    const y = 42 + row * 165;
    return { ...node, x, y, width: 215, height: 96 };
  });

  const nodeMap = new Map(positionedNodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-6">
      {/* Search & Mode Bar */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
              <BrainCircuit className="h-3.5 w-3.5" />
              AI Study Tutor &amp; Visual Flowchart Generator
            </div>
            <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
              Ask Any Topic — Get Simple Definitions + Interactive Flowchart
            </h2>
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-slate-950/70 p-1 text-xs font-semibold">
            {(
              [
                { id: 'simple', label: 'Simple English' },
                { id: 'hinglish', label: 'Hinglish Friendly' },
                { id: 'exam', label: 'Exam Scoring' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setMode(opt.id);
                  handleExplain(topicInput, opt.id);
                }}
                className={`rounded-lg px-3 py-1.5 transition ${
                  mode === opt.id
                    ? 'bg-indigo-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleExplain();
          }}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Ask any topic e.g. Binary Search Tree, Normalization 3NF, Deadlock, React Hooks..."
            className="flex-1 rounded-2xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {loading ? 'Generating...' : 'Explain + Draw Flowchart'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Popular exam topics:</span>
          {QUICK_TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopicInput(t);
                handleExplain(t, mode);
              }}
              className="rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1 text-xs text-slate-300 transition hover:border-indigo-400/50 hover:text-white"
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Split: Flowchart + Definition */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive SVG Flowchart */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">
                Visual Concept Flowchart: {result.topic}
              </h3>
            </div>
            <button
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/60 hover:text-white"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              Export Flowchart SVG
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800/90 bg-[#060b18] p-3">
            <svg
              ref={svgRef}
              viewBox="0 0 820 340"
              className="h-auto min-w-[640px] w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <marker
                  id="arrow-head"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="4"
                  orient="auto"
                >
                  <path d="M 0 0 L 8 4 L 0 8 z" fill="#38bdf8" />
                </marker>
              </defs>

              {/* Edges */}
              {result.edges.map((edge, idx) => {
                const from = nodeMap.get(edge.from);
                const to = nodeMap.get(edge.to);
                if (!from || !to) return null;

                const x1 = from.x + from.width / 2;
                const y1 = from.y + from.height / 2;
                const x2 = to.x + to.width / 2;
                const y2 = to.y + to.height / 2;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;

                return (
                  <g key={`${edge.from}-${edge.to}-${idx}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#38bdf8"
                      strokeWidth="2.2"
                      className="animate-flow-dash"
                      markerEnd="url(#arrow-head)"
                    />
                    {edge.label && (
                      <g>
                        <rect
                          x={mx - 34}
                          y={my - 11}
                          width="68"
                          height="20"
                          rx="6"
                          fill="#0f172a"
                          stroke="#334155"
                        />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fill="#cbd5e1"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {positionedNodes.map((node) => {
                const style = NODE_COLORS[node.kind] || NODE_COLORS.process;
                const isSelected = selectedNode?.id === node.id;

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={node.width}
                      height={node.height}
                      rx="16"
                      fill={style.fill}
                      stroke={isSelected ? '#ffffff' : style.stroke}
                      strokeWidth={isSelected ? '2.5' : '1.8'}
                    />
                    <text
                      x={node.x + 14}
                      y={node.y + 22}
                      fill={style.stroke}
                      fontSize="10"
                      fontWeight="700"
                    >
                      {style.badge}
                    </text>
                    <text
                      x={node.x + 14}
                      y={node.y + 45}
                      fill="#ffffff"
                      fontSize="13.5"
                      fontWeight="700"
                    >
                      {node.label.slice(0, 24)}
                    </text>
                    <text
                      x={node.x + 14}
                      y={node.y + 68}
                      fill={style.text}
                      fontSize="10.5"
                    >
                      {node.detail.slice(0, 32)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {selectedNode && (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-3.5 text-xs">
              <Zap className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <div>
                <span className="font-bold text-white">Selected Block — {selectedNode.label}: </span>
                <span className="text-slate-200">{selectedNode.detail}</span>
              </div>
            </div>
          )}
        </div>

        {/* Definition, Analogy & Exam Takeaways */}
        <div className="space-y-4 lg:col-span-5">
          <div className="glass-panel rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-indigo-300 uppercase">
                Simple Definition
              </span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                {result.source === 'gemini' ? 'Gemini AI Live' : 'Smart Built-In Engine'}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-100">{result.definition}</p>

            <div className="mt-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Lightbulb className="h-3.5 w-3.5" />
                Real-World Analogy
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{result.analogy}</p>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-5">
            <h4 className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
              Key Exam Takeaways
            </h4>
            <ul className="mt-3 space-y-2.5">
              {result.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-[10px] font-bold text-indigo-300">
                    {i + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
              <strong className="text-emerald-300">Pro Exam Tip: </strong>
              {result.examTip}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
