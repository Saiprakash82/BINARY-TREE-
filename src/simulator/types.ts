export type Phase = 1 | 2 | 3;

export type MessageTokenKind = 'plain' | 'code' | 'amber' | 'sky' | 'emerald' | 'violet';

export interface MessageToken {
  text: string;
  kind?: MessageTokenKind;
}

export interface TreeChildren {
  l: string | null;
  r: string | null;
}

export interface ParentLink {
  p: string;
  side: 'L' | 'R';
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface SimStep {
  ph: Phase;
  pi: number;
  s: number | null;
  e: number | null;
  pos: number | null;
  stack: string[];
  created: string[];
  active: string | null;
  out: string;
  po: string;
  lo: string;
  vis: string[];
  q: string[];
  front: number;
  rear: number;
  showQ: boolean;
  tokens: MessageToken[];
}

export interface SimulationData {
  inorder: string;
  preorder: string;
  root: string;
  kids: Record<string, TreeChildren>;
  parents: Record<string, ParentLink>;
  positions: Record<string, NodePosition>;
  steps: SimStep[];
  phaseStarts: Record<Phase, number>;
  maxDepth: number;
}

export interface PresetExample {
  id: string;
  label: string;
  inorder: string;
  preorder: string;
}

export type ValidationResult =
  | { ok: true; data: SimulationData }
  | { ok: false; error: string };
