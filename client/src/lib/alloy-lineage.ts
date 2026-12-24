/*
 * 재료 개발 계보 — 클라이언트 접근.
 * SSOT = data/alloy-lineage.json. 번들에 들어오는 것은 build:wiki 가 만든 해석본(client/public/alloy-lineage.json):
 * 근거 story 의 대표 재료 id(rep_id)와 family 별 LPBF 재료 목록이 붙어 있다.
 */
import lineageJson from '../../public/alloy-lineage.json';

export type LineageRoute = 'direct' | 'cast' | 'am';
export type EdgeKind = 'next' | 'lpbf' | 'redesign';

export interface StoryRef { story: string; story_display: string; rep_id: string | null }
export interface LpbfMember { id: string; stable_id: string; base: string; state: string | null }
export interface LpbfGroup extends StoryRef { label: string; route: LineageRoute; members: LpbfMember[] }
export interface OtherGroup extends StoryRef { label: string; members: LpbfMember[] }
export interface LineageSection { heading: string; body: string }
export interface LineageBranch { id: string; label: string }
export interface LineageFamily {
  id: string;
  display: string;
  short: string;
  hook: string;
  basics: string;
  branches: LineageBranch[];
  sections: LineageSection[];
  lpbf_groups: LpbfGroup[];
}
/** 노드 story 의 DB 재료 — 모든 공정(LPBF 가 앞). */
export interface DbMaterial extends LpbfMember { process: string | null }
export interface LineageNode extends StoryRef {
  id: string;
  family: string;
  branch: string;
  /** 챕터 개요 지도에 보이는 노드. 나머지는 "전체 보기"·family 페이지에서 보인다. */
  core: boolean;
  year: number;
  year_label?: string;
  name: string;
  sub: string;
  kind: 'alloy' | 'event';
  quote: string;
  /** 개발 사유 — 어떤 문제를 풀려고 나왔는지. */
  why: string;
  materials: DbMaterial[];
}
export interface LineageEdge {
  from: string;
  to: string;
  kind: EdgeKind;
  label?: string;
  evidence: (StoryRef & { quote: string }) | null;
  /** 접힌 지도에서만: 숨긴 노드를 건너 이은 연결이 거친 노드들. */
  via?: string[];
}
export interface LineageProblem { problem: string; answer: string; examples: string[] }
export interface LineageData {
  families: LineageFamily[];
  others: OtherGroup[];
  nodes: LineageNode[];
  edges: LineageEdge[];
  problems: LineageProblem[];
}

export const LINEAGE = lineageJson as unknown as LineageData;

export const ROUTE_LABEL: Record<LineageRoute, string> = {
  direct: '그대로 인쇄',
  cast: '주조 조성',
  am: 'AM 전용 설계',
};

export const lpbfId = (story: string) => `lpbf:${story}`;
export const explorerHref = (id: string) => `/?d=${encodeURIComponent(id)}`;
export const familyHref = (family: string) => `/guide/lineage/${family}`;
export const nodeHref = (n: Pick<LineageNode, 'family' | 'id'>) => `${familyHref(n.family)}#node-${n.id}`;
export const hasLpbf = (n: LineageNode) => n.materials.some((m) => m.process === 'LPBF');

/** 공정별로 묶은 DB 재료 — 패널·노드 카드의 링크 칩용. 생성기가 LPBF 를 앞에 정렬해 둔다. */
export function materialsByProcess(ms: DbMaterial[]): Array<{ process: string; items: DbMaterial[] }> {
  const out: Array<{ process: string; items: DbMaterial[] }> = [];
  for (const m of ms) {
    const p = m.process ?? '기타';
    const last = out[out.length - 1];
    if (last && last.process === p) last.items.push(m);
    else out.push({ process: p, items: [m] });
  }
  return out;
}

export function lineageFamily(id: string | undefined): LineageFamily | undefined {
  return id ? LINEAGE.families.find((f) => f.id === id) : undefined;
}

export function lineageNode(id: string): LineageNode | undefined {
  return LINEAGE.nodes.find((n) => n.id === id);
}

/** 'lpbf:<story>' → 그 묶음과 소속 family. */
export function lpbfGroup(id: string): { family: LineageFamily; group: LpbfGroup } | undefined {
  if (!id.startsWith('lpbf:')) return undefined;
  const story = id.slice(5);
  for (const family of LINEAGE.families) {
    const group = family.lpbf_groups.find((g) => g.story === story);
    if (group) return { family, group };
  }
  return undefined;
}

/** 표시 이름 — 노드는 이름, LPBF 묶음은 라벨. */
export function lineageLabel(id: string): string {
  return lineageNode(id)?.name ?? lpbfGroup(id)?.group.label ?? id;
}

/**
 * 선택 강조 범위. 노드: 자신 + 바로 위 부모 + 모든 후손(LPBF 묶음 포함).
 * LPBF 묶음: 자신 + 그리로 들어오는 노드와 그 조상 — "이 재료는 어디서 왔나"를 보인다.
 */
export function lineageFocus(id: string, edges: LineageEdge[] = LINEAGE.edges): Set<string> {
  const out = new Set<string>([id]);
  if (id.startsWith('lpbf:')) {
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop()!;
      for (const e of edges) if (e.to === cur && !out.has(e.from)) { out.add(e.from); stack.push(e.from); }
    }
    return out;
  }
  for (const e of edges) if (e.to === id) out.add(e.from);
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const e of edges) if (e.from === cur && !out.has(e.to)) { out.add(e.to); stack.push(e.to); }
  }
  return out;
}

/** 같은 base(합금)끼리 묶은 LPBF 재료 — 상태 칩 렌더용. */
export function membersByBase(members: LpbfMember[]): Array<{ base: string; items: LpbfMember[] }> {
  const out: Array<{ base: string; items: LpbfMember[] }> = [];
  for (const m of members) {
    const last = out[out.length - 1];
    if (last && last.base === m.base) last.items.push(m);
    else out.push({ base: m.base, items: [m] });
  }
  return out;
}

/* ── 지도 배치 — 위→아래 시대 띠, 왼→오 열(family 또는 한 family 의 갈래), 맨 아래 LPBF 도착점 ── */
export const ERAS: Array<{ label: string; to: number }> = [
  { label: '1900 이전', to: 1899 },
  { label: '1900–1919', to: 1919 },
  { label: '1920–1939', to: 1939 },
  { label: '1940–1959', to: 1959 },
  { label: '1960–1979', to: 1979 },
  { label: '1980–1999', to: 1999 },
  { label: '2000 이후', to: Infinity },
];
const eraOf = (year: number) => ERAS.findIndex((e) => year <= e.to);

/** 지도의 열 — family 전체(개요) 또는 family 안의 한 갈래(family 페이지). */
export interface LineageColumnSpec { key: string; label: string; family: string; branch?: string; href?: string }

export const familyColumns = (data: LineageData = LINEAGE): LineageColumnSpec[] =>
  data.families.map((f) => ({ key: f.id, label: f.short, family: f.id, href: familyHref(f.id) }));

export const branchColumns = (familyId: string, data: LineageData = LINEAGE): LineageColumnSpec[] =>
  (data.families.find((f) => f.id === familyId)?.branches ?? []).map((b) => ({ key: b.id, label: b.label, family: familyId, branch: b.id }));

export interface Box { x: number; y: number; w: number; h: number }

/** 글자 폭 근사 — 한글 0.98em · 말줄임표 0.9em · 그 외 0.56em. SVG 는 글자 폭을 재지 못해 배치와 그리기가 같은 근사를 쓴다. */
export const textWidth = (text: string, fontPx: number): number =>
  Array.from(text).reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 0.98 : ch === '…' ? 0.9 : 0.56) * fontPx, 0);

/** maxPx 안에 들도록 자른다(끝에 …). */
export function fitText(text: string, maxPx: number, fontPx: number): string {
  if (textWidth(text, fontPx) <= maxPx) return text;
  const chars = Array.from(text);
  let out = '';
  for (const ch of chars) {
    if (textWidth(out + ch + '…', fontPx) > maxPx) break;
    out += ch;
  }
  return out.trimEnd() + '…';
}

/** 공백·가운뎃점 뒤에서 끊어 maxLines 줄 안에 담는다. 그래도 넘치는 마지막 줄만 자른다. */
export function wrapLabel(text: string, maxPx: number, fontPx: number, maxLines = 2): string[] {
  if (textWidth(text, fontPx) <= maxPx) return [text];
  const words = text.split(/(?<=[ ·])/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (cur && textWidth(cur + w, fontPx) > maxPx) { lines.push(cur.trimEnd()); cur = ''; }
    cur += w;
  }
  if (cur) lines.push(cur.trimEnd());
  if (lines.length > maxLines) lines.splice(maxLines - 1, lines.length, lines.slice(maxLines - 1).join(' '));
  return lines.map((l, i) => (i === lines.length - 1 || textWidth(l, fontPx) > maxPx ? fitText(l, maxPx, fontPx) : l));
}

export const NAME_PX = 11.5;
/** 노드 상자 안 왼쪽 여백 5 + 오른쪽 3 — 이름 줄이 쓸 수 있는 폭. */
export const nameWidth = (boxW: number) => boxW - 8;

export interface LineageLayout {
  width: number;
  height: number;
  /** 이 배치의 노드 상자 높이 — 이름이 두 줄인 노드가 있으면 커진다. */
  nodeH: number;
  columns: Array<LineageColumnSpec & { x: number; w: number }>;
  eras: Array<{ label: string; y: number; h: number }>;
  lpbfTop: number;
  boxes: Map<string, Box>;
  /** id → 열 번호 — 열을 건너는 연결의 경로를 정한다. */
  colOf: Map<string, number>;
  /** 그릴 연결. 숨긴 노드를 건너는 연결은 via 를 달고 하나로 접힌다. */
  edges: LineageEdge[];
  /** 같은 열에서 사이에 다른 노드가 없는 연결 — 곧은 선과 라벨 자리가 있다. */
  adjacent: Set<string>;
}

export const NODE_H = 43;
const NAME_LINE = 13;    // 이름 두 번째 줄이 더하는 높이
const NODE_GAP = 24;     // 노드 사이 연결 라벨 자리
const ERA_HEAD = 16;     // 띠 머리의 시대 라벨 줄
const HEAD = 28;         // 열 제목 줄
const CHIP_H = 22;
const CHIP_PITCH = 27;

/** 보이는 것끼리의 연결 + 숨긴 노드만 거쳐 이어지는 보이는 쌍(via 포함). */
export function visibleEdges(visible: Set<string>, edges: LineageEdge[] = LINEAGE.edges): LineageEdge[] {
  const out: LineageEdge[] = [];
  const seen = new Set<string>();
  const add = (e: LineageEdge) => {
    const k = `${e.from}>${e.to}`;
    if (!seen.has(k)) { seen.add(k); out.push(e); }
  };
  for (const e of edges) if (visible.has(e.from) && visible.has(e.to)) add(e);
  for (const start of Array.from(visible)) {
    const stack = edges.filter((e) => e.from === start && !visible.has(e.to)).map((e) => ({ id: e.to, via: [e.to] }));
    while (stack.length) {
      const cur = stack.pop()!;
      for (const e of edges) {
        if (e.from !== cur.id || cur.via.includes(e.to)) continue;
        if (visible.has(e.to)) {
          if (e.to !== start) add({ from: start, to: e.to, kind: e.kind, evidence: null, via: cur.via });
        } else {
          stack.push({ id: e.to, via: [...cur.via, e.to] });
        }
      }
    }
  }
  return out;
}

export function computeLayout(
  cols: LineageColumnSpec[],
  width: number,
  { coreOnly = false }: { coreOnly?: boolean } = {},
  data: LineageData = LINEAGE,
): LineageLayout {
  const colW = width / Math.max(1, cols.length);
  const columns = cols.map((c, i) => ({ ...c, x: i * colW, w: colW }));
  const colIndex = (family: string, branch: string) => cols.findIndex((c) => c.family === family && (!c.branch || c.branch === branch));
  const nodes = data.nodes
    .filter((n) => (!coreOnly || n.core) && colIndex(n.family, n.branch) >= 0)
    .sort((a, b) => a.year - b.year);
  const boxes = new Map<string, Box>();
  const colOf = new Map<string, number>();
  const eras: LineageLayout['eras'] = [];
  const nodeW = Math.min(colW - 12, 220);
  const xIn = (ci: number) => columns[ci].x + (colW - nodeW) / 2;
  const nameLines = Math.max(1, ...nodes.map((n) => wrapLabel(n.name, nameWidth(nodeW), NAME_PX).length));
  const nodeH = NODE_H + (nameLines - 1) * NAME_LINE;
  const pitch = nodeH + NODE_GAP;
  let y = HEAD;
  ERAS.forEach((era, ei) => {
    const inEra = nodes.filter((n) => eraOf(n.year) === ei);
    if (!inEra.length) return;
    const perCol = columns.map((_, ci) => inEra.filter((n) => colIndex(n.family, n.branch) === ci));
    const h = ERA_HEAD + Math.max(...perCol.map((l) => l.length)) * pitch;
    eras.push({ label: era.label, y, h });
    perCol.forEach((list, ci) => list.forEach((n, i) => {
      boxes.set(n.id, { x: xIn(ci), y: y + ERA_HEAD + 4 + i * pitch, w: nodeW, h: nodeH });
      colOf.set(n.id, ci);
    }));
    y += h;
  });

  // LPBF 칩: family 열이면 그 family 열, 갈래 열이면 그 칩으로 들어오는 첫 노드의 갈래 열.
  const lpbfTop = y + 14;
  const chipsPerCol = columns.map(() => 0);
  const famIds = Array.from(new Set(cols.map((c) => c.family)));
  for (const fid of famIds) {
    const fam = data.families.find((f) => f.id === fid);
    for (const g of fam?.lpbf_groups ?? []) {
      const id = lpbfId(g.story);
      const src = data.edges.map((e) => (e.to === id ? data.nodes.find((n) => n.id === e.from) : undefined)).find((n) => n && n.family === fid);
      let ci = src ? colIndex(fid, src.branch) : -1;
      if (ci < 0) ci = cols.findIndex((c) => c.family === fid);
      boxes.set(id, { x: xIn(ci), y: lpbfTop + 28 + chipsPerCol[ci] * CHIP_PITCH, w: nodeW, h: CHIP_H });
      colOf.set(id, ci);
      chipsPerCol[ci]++;
    }
  }
  const height = lpbfTop + 28 + Math.max(0, ...chipsPerCol) * CHIP_PITCH + 10;

  const edges = visibleEdges(new Set(boxes.keys()), data.edges);
  const adjacent = new Set<string>();
  for (const e of edges) {
    if (e.to.startsWith('lpbf:')) continue;
    const a = boxes.get(e.from)!, b = boxes.get(e.to)!;
    if (colOf.get(e.from) !== colOf.get(e.to) || b.y <= a.y) continue;
    const between = Array.from(boxes.entries()).some(([id, bx]) => !id.startsWith('lpbf:') && bx.x === a.x && bx.y > a.y && bx.y < b.y);
    if (!between) adjacent.add(`${e.from}>${e.to}`);
  }
  return { width, height, nodeH, columns, eras, lpbfTop, boxes, colOf, edges, adjacent };
}
