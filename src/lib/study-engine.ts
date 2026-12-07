import { FlowchartEdge, FlowchartNode, StudyExplanation } from '@/types/campus';

interface TopicTemplate {
  keywords: string[];
  topic: string;
  definition: string;
  hinglishDefinition: string;
  analogy: string;
  keyPoints: string[];
  examTip: string;
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

const TOPIC_LIBRARY: TopicTemplate[] = [
  {
    keywords: ['deadlock', 'os', 'coffman', 'banker'],
    topic: 'Deadlock in Operating Systems',
    definition:
      'A deadlock is a state where two or more processes are permanently blocked because each process holds a resource and is waiting for another resource held by another process in the same cycle.',
    hinglishDefinition:
      'Deadlock tab hota hai jab do ya zyada processes ek dusre ke resource ka wait karte reh jaate hain — jaise ek narrow bridge par dono taraf se gaadiyan aamne-saamne ruk jaayein aur koi peeche na hate!',
    analogy:
      'Imagine two friends eating noodles: one has only the fork, the other has only the spoon, and neither will give up theirs until they finish eating.',
    keyPoints: [
      '4 Coffman Conditions (all 4 must hold simultaneously): Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
      'Prevention breaks at least one Coffman condition (e.g., force resource ordering to prevent Circular Wait).',
      'Avoidance checks safe state before allocation using Banker’s Algorithm.',
      'Detection & Recovery uses Wait-For Graph and terminates or rolls back a victim process.',
    ],
    examTip:
      'In exams, ALWAYS list the 4 Coffman conditions first, draw a Resource Allocation Graph (RAG) cycle, and mention Banker’s Algorithm for avoidance.',
    nodes: [
      { id: 'n1', label: 'Process Requests Resource', detail: 'P1 holds R1, requests R2', kind: 'start', column: 0, row: 0 },
      { id: 'n2', label: '4 Coffman Conditions?', detail: 'Mutual Excl, Hold & Wait, No Preempt, Circular Wait', kind: 'decision', column: 1, row: 0 },
      { id: 'n3', label: 'Safe Execution', detail: 'Resource granted via Banker’s Safe Sequence', kind: 'outcome', column: 2, row: 0 },
      { id: 'n4', label: 'Circular Wait Cycle', detail: 'P1 -> R2 -> P2 -> R1 forms closed loop', kind: 'process', column: 1, row: 1 },
      { id: 'n5', label: 'System Deadlocked', detail: 'Recover via Preemption or Process Termination', kind: 'outcome', column: 2, row: 1 },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'Check' },
      { from: 'n2', to: 'n3', label: 'No (Safe)' },
      { from: 'n2', to: 'n4', label: 'Yes (All 4)' },
      { from: 'n4', to: 'n5', label: 'Blocked' },
    ],
  },
  {
    keywords: ['bst', 'binary search tree', 'tree', 'traversal'],
    topic: 'Binary Search Tree (BST)',
    definition:
      'A Binary Search Tree is a hierarchical node-based data structure where every node’s left subtree contains only smaller keys and every node’s right subtree contains only larger keys.',
    hinglishDefinition:
      'BST ek smart tree structure hai jisme har node ke left side mein sirf chhote numbers hote hain aur right side mein sirf bade numbers — isliye search karna super fast (O(log n)) ho jaata hai!',
    analogy:
      'Like looking up a word in a dictionary: open the middle page, go left if your word comes alphabetically before, or right if it comes after.',
    keyPoints: [
      'Search, Insert, and Delete take O(h) time, where h is height: O(log n) balanced, O(n) skewed.',
      'Inorder traversal (Left -> Root -> Right) ALWAYS yields elements in sorted ascending order.',
      'Deletion has 3 cases: Leaf node, 1 child, or 2 children (replace with Inorder Successor/Predecessor).',
      'Self-balancing variants like AVL and Red-Black Trees prevent skewed O(n) worst case.',
    ],
    examTip:
      'Always mention Inorder = Sorted Order and draw the 3 deletion cases cleanly to score full marks in DSA exams.',
    nodes: [
      { id: 'n1', label: 'Start at Root Node', detail: 'Compare target key K with node.val', kind: 'start', column: 0, row: 0 },
      { id: 'n2', label: 'K == node.val ?', detail: 'Exact match check', kind: 'decision', column: 1, row: 0 },
      { id: 'n3', label: 'Found in O(h)', detail: 'Return node immediately', kind: 'outcome', column: 2, row: 0 },
      { id: 'n4', label: 'K < node.val ?', detail: 'Branch left or right', kind: 'decision', column: 1, row: 1 },
      { id: 'n5', label: 'Recurse Left / Right', detail: 'Move to node.left or node.right until null', kind: 'process', column: 2, row: 1 },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'Compare' },
      { from: 'n2', to: 'n3', label: 'Yes' },
      { from: 'n2', to: 'n4', label: 'No' },
      { from: 'n4', to: 'n5', label: 'Left / Right' },
    ],
  },
  {
    keywords: ['acid', 'dbms', 'transaction', 'normalization', 'sql'],
    topic: 'ACID Properties in DBMS',
    definition:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability — four guarantees that ensure database transactions remain reliable even during crashes or concurrent access.',
    hinglishDefinition:
      'ACID database ke 4 golden rules hain jo ensure karte hain ki agar UPI payment beech mein fail bhi ho jaaye, toh aapke paise aadhe-adhoore na katein aur data hamesha accurate rahe.',
    analogy:
      'A bank transfer of ₹500 from Account A to B: either BOTH debit and credit happen together, or NEITHER happens.',
    keyPoints: [
      'Atomicity (All or Nothing): Managed by Transaction Manager using Undo/Redo logs.',
      'Consistency: Database moves from one valid state to another preserving all constraints.',
      'Isolation: Concurrent transactions do not interfere (handled via Locks / MVCC).',
      'Durability: Once committed, changes survive power loss via Write-Ahead Logging (WAL).',
    ],
    examTip:
      'Connect each letter (A-C-I-D) to the DBMS component responsible for it (Recovery Manager vs Concurrency Control) — interviewers love this!',
    nodes: [
      { id: 'n1', label: 'Begin Transaction', detail: 'Debit ₹500 from A, Credit ₹500 to B', kind: 'start', column: 0, row: 0 },
      { id: 'n2', label: 'Atomicity & Consistency', detail: 'Validate constraints + log Undo/Redo', kind: 'process', column: 1, row: 0 },
      { id: 'n3', label: 'Isolation Check', detail: 'Acquire Locks / MVCC Snapshot', kind: 'decision', column: 1, row: 1 },
      { id: 'n4', label: 'Commit + WAL Flush', detail: 'Durability guaranteed on disk', kind: 'outcome', column: 2, row: 0 },
      { id: 'n5', label: 'Rollback Safely', detail: 'Restore pre-transaction state via Undo log', kind: 'outcome', column: 2, row: 1 },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'Execute' },
      { from: 'n2', to: 'n3', label: 'Valid' },
      { from: 'n3', to: 'n4', label: 'Success' },
      { from: 'n3', to: 'n5', label: 'Crash / Conflict' },
    ],
  },
  {
    keywords: ['tcp', 'handshake', 'network', 'osi', 'http'],
    topic: 'TCP 3-Way Handshake',
    definition:
      'The TCP 3-Way Handshake (SYN, SYN-ACK, ACK) is the connection-establishment protocol that synchronizes sequence numbers between a client and server before reliable data transfer begins.',
    hinglishDefinition:
      'TCP 3-Way Handshake ek phone call ki tarah hai: Client bolta hai "Sun rahe ho?" (SYN), Server bolta hai "Haan sun raha hoon, tum sun rahe ho?" (SYN-ACK), Client bolta hai "Haan, chalo baat shuru karein!" (ACK).',
    analogy:
      'Like confirming walkie-talkie signal on both sides ("Check 1-2", "Copy, loud and clear", "Roger, starting transmission") before sharing critical instructions.',
    keyPoints: [
      'Step 1 (SYN): Client sends initial sequence number (ISN = x) and enters SYN_SENT.',
      'Step 2 (SYN-ACK): Server acknowledges (ack = x+1) and sends its own ISN (seq = y).',
      'Step 3 (ACK): Client acknowledges (ack = y+1); both enter ESTABLISHED state.',
      'Prevents old duplicate packets and enables full-duplex reliable byte streaming.',
    ],
    examTip:
      'Always write the exact sequence and acknowledgment numbers (`seq=x`, `ack=x+1`, `seq=y`, `ack=y+1`) in your diagram.',
    nodes: [
      { id: 'n1', label: 'Client: Send SYN', detail: 'seq = x, state -> SYN_SENT', kind: 'start', column: 0, row: 0 },
      { id: 'n2', label: 'Server: SYN-ACK', detail: 'seq = y, ack = x + 1 -> SYN_RCVD', kind: 'process', column: 1, row: 0 },
      { id: 'n3', label: 'Client: Send ACK', detail: 'ack = y + 1, Reliable channel ready', kind: 'process', column: 2, row: 0 },
      { id: 'n4', label: 'ESTABLISHED', detail: 'Full-duplex ordered data transfer begins', kind: 'outcome', column: 2, row: 1 },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'Packet 1' },
      { from: 'n2', to: 'n3', label: 'Packet 2' },
      { from: 'n3', to: 'n4', label: 'Packet 3' },
    ],
  },
];

export function buildLocalStudyExplanation(
  rawTopic: string,
  mode: 'simple' | 'exam' | 'hinglish'
): StudyExplanation {
  const cleanTopic = rawTopic.trim() || 'Binary Search Tree';
  const lower = cleanTopic.toLowerCase();

  const matched = TOPIC_LIBRARY.find((item) =>
    item.keywords.some((kw) => lower.includes(kw))
  );

  if (matched) {
    return {
      topic: matched.topic,
      mode,
      definition:
        mode === 'hinglish' ? matched.hinglishDefinition : matched.definition,
      analogy: matched.analogy,
      keyPoints: matched.keyPoints,
      examTip: matched.examTip,
      nodes: matched.nodes,
      edges: matched.edges,
      source: 'builtin',
    };
  }

  // Smart procedural topic & flowchart builder for ANY arbitrary student question
  const title = cleanTopic.replace(/\?+$/, '');
  const definition =
    mode === 'hinglish'
      ? `${title} ek core concept hai jo input problem ko step-by-step rules aur structured logic ke through optimize ya solve karta hai. Isko samajhne ke liye iske input, core mechanism, aur real-world output ko neeche diye flowchart se trace karo.`
      : `${title} is a structured concept/mechanism that transforms defined inputs through core processing rules and edge-case validations to produce a predictable, verifiable outcome.`;

  return {
    topic: title,
    mode,
    definition,
    analogy: `Think of ${title} as a smart assembly pipeline: raw inputs enter, pass a quality/condition gate, get processed by the core rule, and produce a clean verified result.`,
    keyPoints: [
      `Core Principle: Understand what problem ${title} solves and why naive approaches fail.`,
      `Mechanism & Workflow: Trace the 4-stage pipeline in the flowchart from Input to Verified Output.`,
      `Time / Resource Trade-off: Identify complexity, memory/cost overhead, and boundary conditions.`,
      `Real Campus / Industry Use Case: Connect ${title} to practical engineering systems or lab experiments.`,
    ],
    examTip: `In your exam answer for "${title}", start with a 2-line definition, draw the 5-block flowchart below, highlight 1 boundary case, and finish with a real-world example.`,
    nodes: [
      { id: 'n1', label: `Input / Trigger`, detail: `Initial state & parameters for ${title}`, kind: 'start', column: 0, row: 0 },
      { id: 'n2', label: 'Core Condition Check', detail: 'Validate constraints & edge cases', kind: 'decision', column: 1, row: 0 },
      { id: 'n3', label: 'Primary Mechanism', detail: `Apply ${title} transformation rule`, kind: 'process', column: 2, row: 0 },
      { id: 'n4', label: 'Fallback / Retry Path', detail: 'Handle invalid state or exception', kind: 'process', column: 1, row: 1 },
      { id: 'n5', label: 'Verified Output', detail: 'Optimal, consistent result achieved', kind: 'outcome', column: 2, row: 1 },
    ],
    edges: [
      { from: 'n1', to: 'n2', label: 'Initialize' },
      { from: 'n2', to: 'n3', label: 'Valid' },
      { from: 'n2', to: 'n4', label: 'Edge Case' },
      { from: 'n3', to: 'n5', label: 'Complete' },
      { from: 'n4', to: 'n5', label: 'Recover' },
    ],
    source: 'builtin',
  };
}
