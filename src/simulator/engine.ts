import type {
  MessageToken,
  NodePosition,
  ParentLink,
  Phase,
  PresetExample,
  SimStep,
  TreeChildren,
  ValidationResult,
} from './types';

export const PHASE_LABELS: Record<Phase, string> = {
  1: 'Phase 1 · buildTree',
  2: 'Phase 2 · postorder',
  3: 'Phase 3 · levelOrder',
};

export const PHASE_TABS: Array<{ phase: Phase; label: string; shortLabel: string }> = [
  { phase: 1, label: '1. Build Tree', shortLabel: 'Build Tree' },
  { phase: 2, label: '2. Postorder', shortLabel: 'Postorder' },
  { phase: 3, label: '3. Level Order', shortLabel: 'Level Order' },
];

export const PRESETS: PresetExample[] = [
  { id: 'default', label: 'Classic (6)', inorder: 'DBEAFC', preorder: 'ABDECF' },
  { id: 'balanced', label: 'Balanced (7)', inorder: 'DBEAFCG', preorder: 'ABDECFG' },
  { id: 'deep', label: 'Asymmetric (9)', inorder: 'HDIBEAFCG', preorder: 'ABDHIECFG' },
  { id: 'skewed', label: 'Left Skewed (5)', inorder: 'EDCBA', preorder: 'ABCDE' },
  { id: 'zigzag', label: 'Zigzag (6)', inorder: 'BDFECA', preorder: 'ABCDEF' },
];

const t = (text: string, kind: MessageToken['kind'] = 'plain'): MessageToken => ({
  text,
  kind,
});

export function validateInputStrings(inorder: string, preorder: string): string {
  if (!inorder || !preorder) {
    return 'Both Inorder and Preorder sequences are required.';
  }
  if (inorder.length !== preorder.length) {
    return `Length mismatch: Inorder has ${inorder.length} characters, Preorder has ${preorder.length}.`;
  }
  if (inorder.length > 12) {
    return 'Please use at most 12 characters so the tree remains clear and readable.';
  }

  for (const [label, seq] of [
    ['Inorder', inorder],
    ['Preorder', preorder],
  ] as const) {
    const chars = [...seq];
    const dupes = [...new Set(chars.filter((c, i) => seq.indexOf(c) !== i))];
    if (dupes.length > 0) {
      return `Duplicate characters in ${label}: ${dupes.join(', ')}. Every node label must be unique.`;
    }
  }

  const missingFromPre = [...inorder].filter((c) => !preorder.includes(c));
  const missingFromIn = [...preorder].filter((c) => !inorder.includes(c));
  if (missingFromPre.length > 0 || missingFromIn.length > 0) {
    return (
      'Character sets differ.' +
      (missingFromPre.length ? ` Missing from Preorder: ${missingFromPre.join(', ')}.` : '') +
      (missingFromIn.length ? ` Missing from Inorder: ${missingFromIn.join(', ')}.` : '')
    );
  }

  // Verify the pair corresponds to a structurally valid binary tree
  let checkPi = 0;
  const verifyTree = (s: number, e: number): string | null => {
    if (s > e) return null;
    const ch = preorder[checkPi++];
    const idx = inorder.indexOf(ch);
    if (idx < s || idx > e) {
      return `Impossible binary tree: preorder character '${ch}' does not fall within inorder slice [${s}..${e}] ("${inorder.slice(s, e + 1)}").`;
    }
    const leftErr = verifyTree(s, idx - 1);
    if (leftErr) return leftErr;
    return verifyTree(idx + 1, e);
  };

  const structuralError = verifyTree(0, inorder.length - 1);
  if (structuralError) return structuralError;

  return '';
}

export function buildSimulation(rawInorder: string, rawPreorder: string): ValidationResult {
  const inorder = rawInorder.trim();
  const preorder = rawPreorder.trim();

  const err = validateInputStrings(inorder, preorder);
  if (err) {
    return { ok: false, error: err };
  }

  const n = inorder.length;
  const steps: SimStep[] = [];
  const kids: Record<string, TreeChildren> = {};
  const parents: Record<string, ParentLink> = {};

  const st: Omit<SimStep, 'tokens'> = {
    ph: 1,
    pi: 0,
    s: null,
    e: null,
    pos: null,
    stack: [],
    created: [],
    active: null,
    out: '',
    po: '',
    lo: '',
    vis: [],
    q: [],
    front: 0,
    rear: 0,
    showQ: false,
  };

  const snap = (tokens: MessageToken[]) => {
    steps.push({
      ph: st.ph,
      pi: st.pi,
      s: st.s,
      e: st.e,
      pos: st.pos,
      stack: [...st.stack],
      created: [...st.created],
      active: st.active,
      out: st.out,
      po: st.po,
      lo: st.lo,
      vis: [...st.vis],
      q: [...st.q],
      front: st.front,
      rear: st.rear,
      showQ: st.showQ,
      tokens,
    });
  };

  const search = (s: number, e: number, c: string): number => {
    for (let i = s; i <= e; i++) {
      if (inorder[i] === c) return i;
    }
    return -1;
  };

  const build = (s: number, e: number): string | null => {
    st.stack.push(`buildTree(${s}, ${e})`);
    const top = st.stack.length - 1;
    st.s = s;
    st.e = e;
    st.pos = null;
    st.active = null;

    snap([
      t('Call '),
      t(`buildTree(inorder, preorder, ${s}, ${e})`, 'code'),
      t(`. Base case check: is start (${s}) > end (${e})?`),
    ]);

    if (s > e) {
      snap([t('start > end → '), t('return NULL', 'amber'), t('.')]);
      st.stack.pop();
      return null;
    }

    const c = preorder[st.pi];
    st.active = c;
    snap([
      t('Not empty. Allocate a node for '),
      t('preorder[preIndex]', 'code'),
      t(` = preorder[${st.pi}] = `),
      t(`'${c}'`, 'amber'),
      t('.'),
    ]);

    st.pi++;
    st.created.push(c);
    st.stack[top] = `buildTree(${s}, ${e}) · '${c}'`;
    snap([
      t(`node->data = '${c}'`, 'code'),
      t(', left = NULL, right = NULL, then '),
      t('preIndex++', 'sky'),
      t(` → ${st.pi}.`),
    ]);

    kids[c] = { l: null, r: null };

    if (s === e) {
      snap([
        t(`start == end → '${c}' is a leaf. `),
        t('return node', 'emerald'),
        t('.'),
      ]);
      st.stack.pop();
      return c;
    }

    const pos = search(s, e, c);
    st.pos = pos;
    snap([
      t(`search(inorder, ${s}, ${e}, '${c}')`, 'code'),
      t(` → pos = ${pos}. Left part is `),
      t(`[${s}..${pos - 1}]`, 'sky'),
      t(', right part is '),
      t(`[${pos + 1}..${e}]`, 'violet'),
      t('.'),
    ]);

    const back = () => {
      st.s = s;
      st.e = e;
      st.pos = pos;
      st.active = c;
    };

    snap([
      t('Build the '),
      t('left', 'sky'),
      t(` subtree of '${c}': `),
      t(`buildTree(${s}, ${pos - 1})`, 'code'),
      t('.'),
    ]);
    kids[c].l = build(s, pos - 1);
    back();

    snap([
      t(`Left subtree of '${c}' is `),
      t(kids[c].l ? `rooted at '${kids[c].l}'` : 'NULL', kids[c].l ? 'sky' : 'plain'),
      t('. Now build the '),
      t('right', 'violet'),
      t(' subtree: '),
      t(`buildTree(${pos + 1}, ${e})`, 'code'),
      t('.'),
    ]);
    kids[c].r = build(pos + 1, e);
    back();

    snap([
      t(`Both subtrees attached. buildTree(${s}, ${e}) `),
      t(`returns '${c}'`, 'emerald'),
      t('.'),
    ]);
    st.stack.pop();
    return c;
  };

  const root = build(0, n - 1);
  if (!root) {
    return { ok: false, error: 'Failed to construct tree root.' };
  }

  for (const c of Object.keys(kids)) {
    const leftChild = kids[c].l;
    const rightChild = kids[c].r;
    if (leftChild) parents[leftChild] = { p: c, side: 'L' };
    if (rightChild) parents[rightChild] = { p: c, side: 'R' };
  }

  // Phase 2: Postorder traversal
  const phase2Start = steps.length;
  st.s = null;
  st.e = null;
  st.pos = null;
  st.active = null;
  st.stack = [];
  st.ph = 2;

  snap([
    t(`Tree rebuilt (root '${root}'). Starting `),
    t('postorder(root)', 'code'),
    t(': left → right → print.'),
  ]);

  const post = (c: string | null) => {
    st.stack.push(`postorder(${c || 'NULL'})`);
    st.active = c;

    if (!c) {
      snap([t('postorder(NULL): root is NULL → '), t('return', 'amber'), t('.')]);
      st.stack.pop();
      return;
    }

    snap([t(`postorder('${c}')`, 'code'), t(': visit the left child first.')]);
    post(kids[c].l);
    st.active = c;

    snap([t(`Back at '${c}'. Left done; now recurse on the right child.`)]);
    post(kids[c].r);
    st.active = c;

    st.out += c;
    st.po += c;
    st.vis.push(c);
    snap([
      t(`Both children of '${c}' done → `),
      t(`printf("%c", '${c}')`, 'emerald'),
      t('.'),
    ]);
    st.stack.pop();
  };

  post(root);

  // Phase 3: Level Order traversal (BFS)
  const phase3Start = steps.length;
  st.stack = [];
  st.active = null;
  st.ph = 3;
  st.showQ = true;
  st.vis = [];
  st.out = '';

  snap([
    t('Postorder complete. Starting '),
    t('levelOrder(root)', 'code'),
    t(' with a FIFO queue: front = 0, rear = 0.'),
  ]);

  st.q.push(root);
  st.rear = 1;
  snap([
    t('enqueue(root)', 'code'),
    t(`: queue[rear++] = '${root}' → rear = 1.`),
  ]);

  while (st.front < st.rear) {
    const current = st.q[st.front++];
    st.active = current;
    snap([
      t('dequeue', 'amber'),
      t(`: temp = queue[front++] = '${current}' → front = ${st.front}.`),
    ]);

    st.out += current;
    st.lo += current;
    st.vis.push(current);
    snap([
      t('printf("%c", temp->data)', 'emerald'),
      t(` → prints '${current}'.`),
    ]);

    for (const key of ['l', 'r'] as const) {
      const child = kids[current][key];
      const sideName = key === 'l' ? 'left' : 'right';
      if (child) {
        st.q.push(child);
        st.rear++;
        snap([
          t(`temp->${sideName} = '${child}'`, 'code'),
          t(' is not NULL → '),
          t('enqueue', 'sky'),
          t(` it, rear = ${st.rear}.`),
        ]);
      }
    }
  }

  st.active = null;
  snap([
    t(`Queue empty (front == rear == ${st.rear}). `),
    t('Done.', 'emerald'),
    t(' Level order output: '),
    t(st.out, 'emerald'),
    t('.'),
  ]);

  // Compute SVG layout coordinates
  const rank: Record<string, number> = {};
  [...inorder].forEach((c, i) => {
    rank[c] = i;
  });

  const depth: Record<string, number> = {};
  let maxDepth = 0;
  const assignDepth = (c: string | null, d: number) => {
    if (!c) return;
    depth[c] = d;
    if (d > maxDepth) maxDepth = d;
    assignDepth(kids[c].l, d + 1);
    assignDepth(kids[c].r, d + 1);
  };
  assignDepth(root, 0);

  const dy = maxDepth > 0 ? Math.min(82, 260 / maxDepth) : 0;
  const topOffset = 52;
  const positions: Record<string, NodePosition> = {};
  for (const c of Object.keys(rank)) {
    positions[c] = {
      x: n > 1 ? 52 + rank[c] * (536 / (n - 1)) : 320,
      y: topOffset + depth[c] * dy,
    };
  }

  return {
    ok: true,
    data: {
      inorder,
      preorder,
      root,
      kids,
      parents,
      positions,
      steps,
      phaseStarts: {
        1: 0,
        2: phase2Start,
        3: phase3Start,
      },
      maxDepth,
    },
  };
}
