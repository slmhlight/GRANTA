#!/usr/bin/env node
/*
 * 재료 개발 계보 — data/alloy-lineage.json 을 검증하고 LPBF 재료를 해석해 client/public/alloy-lineage.json 으로 낸다.
 *
 * 계보의 연결은 사람이 쓴 주장이라, 근거를 기계로 대조할 수 있어야 한다:
 *   · 노드·연결의 quote 는 그 story 본문(sections·timeline)의 원문 부분 문자열이어야 하고,
 *     timeline 사건을 인용한 노드는 그 사건의 연도와 같아야 한다(year_label 이면 quote 가 그 표기를 담는다).
 *   · 노드에서 LPBF 묶음으로 가는 연결은 같은 story 가 아니면 근거 인용이 필수다.
 *   · LPBF 금속 재료는 하나도 빠짐없이 family 의 lpbf_groups 또는 others 에 들어가야 한다 —
 *     재료가 추가돼도 계보 페이지에서 조용히 사라지지 않게.
 *   · 노드마다 갈래(branch)·개요 표시(core)·개발 사유(why)가 있어야 한다.
 * 출력: alloy-lineage.json(노드에 같은 story 의 모든 공정 DB 재료를 붙임) + alloy-lineage-index.json(재료 상세 → 계보 앵커).
 * 사용: node scripts/build-alloy-lineage.mjs   (build:wiki 가 wiki-index 생성 직후 호출)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'client', 'public', 'alloy-lineage.json');
const INDEX_OUT = path.join(ROOT, 'client', 'public', 'alloy-lineage-index.json');
const KINDS = new Set(['next', 'lpbf', 'redesign']);
const ROUTES = new Set(['direct', 'cast', 'am']);

export const isLpbfMetal = (m) => m.process === 'LPBF' && m.category === 'Metal';

const storyText = (st) => [...Object.values(st.sections ?? {}), ...(st.timeline ?? []).map((e) => e.event)].join('\n');

/** 검증 + 해석. 위반은 모아서 한 번에 던진다(고칠 목록을 한 번에 보이게). */
export function buildLineage({ lineage, stories, materials, wiki }) {
  const errs = [];
  const entityByStory = new Map(wiki.entities.map((e) => [e.story_key, e]));
  const story = (key, where) => {
    const st = stories[key];
    if (!st) errs.push(`${where}: story '${key}' 가 alloy-stories.json 에 없다`);
    return st;
  };
  const quoteOk = (key, quote, where) => {
    const st = story(key, where);
    if (st && !storyText(st).includes(quote)) errs.push(`${where}: quote 가 story '${key}' 본문에 없다 — "${quote}"`);
    return st;
  };
  const ref = (key) => {
    const e = entityByStory.get(key);
    return { story: key, story_display: stories[key]?.display ?? key, rep_id: e?.rep_id ?? null };
  };

  const families = lineage.families.map((f) => f.id);
  const familyIds = new Set(families);
  if (familyIds.size !== families.length) errs.push('family id 중복');

  // LPBF 금속 재료 → story 별 묶음
  const lpbfByStory = new Map();
  for (const m of materials.filter(isLpbfMetal)) {
    if (!m.story_key) { errs.push(`LPBF 재료 ${m.stable_id} ${m.name} 에 story_key 가 없다`); continue; }
    if (!lpbfByStory.has(m.story_key)) lpbfByStory.set(m.story_key, []);
    lpbfByStory.get(m.story_key).push(m);
  }
  const entry = (m) => {
    const [base, ...rest] = String(m.name).split(' — ');
    return { id: m.id, stable_id: m.stable_id, base: base.trim(), state: rest.join(' — ').trim() || null };
  };
  const byBaseState = (a, b) => a.base.localeCompare(b.base) || String(a.state).localeCompare(String(b.state));
  const members = (key) => (lpbfByStory.get(key) ?? []).map(entry).sort(byBaseState);

  // 노드의 DB 재료 — 같은 story 의 모든 공정(단조·주조·LPBF …). LPBF 를 앞에 두어 "프린팅 가능 여부"가 먼저 보이게.
  const byStory = new Map();
  for (const m of materials) {
    if (!m.story_key) continue;
    if (!byStory.has(m.story_key)) byStory.set(m.story_key, []);
    byStory.get(m.story_key).push(m);
  }
  const procRank = (p) => (p === 'LPBF' ? '0' : `1${p ?? ''}`);
  const nodeMaterials = (key) => (byStory.get(key) ?? [])
    .map((m) => ({ ...entry(m), process: m.process ?? null }))
    .sort((a, b) => procRank(a.process).localeCompare(procRank(b.process)) || byBaseState(a, b));

  const groupOwner = new Map();   // story → 'family:<id>' | 'others'
  const claim = (key, owner) => {
    if (groupOwner.has(key)) errs.push(`LPBF 묶음 '${key}' 가 ${groupOwner.get(key)} 와 ${owner} 에 중복`);
    groupOwner.set(key, owner);
    story(key, owner);
    if (!lpbfByStory.has(key)) errs.push(`${owner}: LPBF 묶음 '${key}' 에 LPBF 금속 재료가 하나도 없다`);
  };
  for (const f of lineage.families) {
    for (const g of f.lpbf_groups) {
      if (!ROUTES.has(g.route)) errs.push(`family ${f.id}: 묶음 '${g.story}' route '${g.route}' 는 ${[...ROUTES].join('/')} 중 하나여야 한다`);
      claim(g.story, `family:${f.id}`);
    }
  }
  for (const o of lineage.others) claim(o.story, 'others');
  for (const [key, ms] of lpbfByStory) {
    if (!groupOwner.has(key)) errs.push(`LPBF 재료 ${ms.map((m) => m.stable_id).join(',')} (story '${key}') 가 어느 family 묶음에도 없다`);
  }

  // 갈래
  const branchesOf = new Map();
  for (const f of lineage.families) {
    const ids = (f.branches ?? []).map((b) => b.id);
    if (!ids.length) errs.push(`family ${f.id}: branches 가 비어 있다`);
    if (new Set(ids).size !== ids.length) errs.push(`family ${f.id}: branch id 중복`);
    branchesOf.set(f.id, new Set(ids));
  }

  // 노드
  const nodeById = new Map();
  for (const n of lineage.nodes) {
    const where = `node ${n.id}`;
    if (nodeById.has(n.id)) errs.push(`${where}: id 중복`);
    nodeById.set(n.id, n);
    if (!familyIds.has(n.family)) errs.push(`${where}: family '${n.family}' 없음`);
    else if (!branchesOf.get(n.family).has(n.branch)) errs.push(`${where}: branch '${n.branch}' 가 ${n.family} 의 branches 에 없다`);
    if (!['alloy', 'event'].includes(n.kind)) errs.push(`${where}: kind '${n.kind}'`);
    if (typeof n.core !== 'boolean') errs.push(`${where}: core 는 true/false 여야 한다`);
    if (typeof n.why !== 'string' || !n.why.trim()) errs.push(`${where}: why(개발 사유)가 없다`);
    const st = quoteOk(n.story, n.quote, where);
    if (n.year_label) {
      if (!n.quote.includes(n.year_label)) errs.push(`${where}: year_label '${n.year_label}' 이 quote 에 없다`);
    } else if (st) {
      const ev = (st.timeline ?? []).find((e) => e.event.includes(n.quote));
      if (ev && ev.year !== n.year) errs.push(`${where}: year ${n.year} ≠ 인용한 timeline 사건의 연도 ${ev.year}`);
      if (!ev && !storyText(st).includes(String(n.year))) errs.push(`${where}: year ${n.year} 가 story 본문 어디에도 없다`);
    }
  }

  // 연결
  const lpbfStoryOfFamily = new Map(lineage.families.map((f) => [f.id, new Set(f.lpbf_groups.map((g) => g.story))]));
  for (const e of lineage.edges) {
    const where = `edge ${e.from}→${e.to}`;
    if (!KINDS.has(e.kind)) errs.push(`${where}: kind '${e.kind}'`);
    const from = nodeById.get(e.from);
    if (!from) { errs.push(`${where}: from 노드 없음`); continue; }
    if (e.to.startsWith('lpbf:')) {
      const key = e.to.slice(5);
      if (e.kind === 'next') errs.push(`${where}: LPBF 묶음으로 가는 연결은 kind lpbf/redesign`);
      if (!lpbfStoryOfFamily.get(from.family)?.has(key)) errs.push(`${where}: '${key}' 는 ${from.family} family 의 LPBF 묶음이 아니다`);
      if (key !== from.story && !e.evidence) errs.push(`${where}: 다른 story 로 가는 연결은 evidence 가 필요하다`);
    } else {
      const to = nodeById.get(e.to);
      if (!to) errs.push(`${where}: to 노드 없음`);
      else {
        if (e.kind !== 'next') errs.push(`${where}: 노드 사이 연결은 kind next`);
        if (to.family !== from.family) errs.push(`${where}: family 를 건너는 연결`);
        if (to.year < from.year) errs.push(`${where}: 시간이 거꾸로 간다 (${from.year}→${to.year})`);
        if (!e.evidence) errs.push(`${where}: 노드 사이 연결은 evidence 가 필요하다`);
      }
    }
    if (e.evidence) quoteOk(e.evidence.story, e.evidence.quote, where);
  }

  // 문제 → 해법 표
  for (const p of lineage.problems) {
    for (const x of p.examples) {
      const ok = x.startsWith('lpbf:') ? groupOwner.has(x.slice(5)) : nodeById.has(x);
      if (!ok) errs.push(`problem '${p.problem}': 예 '${x}' 가 노드·LPBF 묶음에 없다`);
    }
  }

  if (errs.length) throw new Error(`alloy-lineage 검증 실패 ${errs.length}건:\n  ${errs.join('\n  ')}`);

  return {
    _note: '생성물: scripts/build-alloy-lineage.mjs (data/alloy-lineage.json + materials + wiki-index). 직접 수정 금지.',
    families: lineage.families.map((f) => ({
      ...f,
      lpbf_groups: f.lpbf_groups.map((g) => ({ ...g, ...ref(g.story), members: members(g.story) })),
    })),
    others: lineage.others.map((o) => ({ ...o, ...ref(o.story), members: members(o.story) })),
    nodes: lineage.nodes.map((n) => ({ ...n, ...ref(n.story), materials: nodeMaterials(n.story) })),
    edges: lineage.edges.map((e) => ({ ...e, evidence: e.evidence ? { ...e.evidence, ...ref(e.evidence.story) } : null })),
    problems: lineage.problems,
  };
}

/**
 * 재료 상세 → 계보 링크용 작은 색인: story → family 페이지 앵커.
 * 한 story 에 노드가 여럿이면 가장 늦은 합금 노드(사건 노드는 합금이 없을 때만), 노드가 없으면 LPBF 묶음.
 */
export function buildStoryIndex(out) {
  const idx = {};
  const display = new Map(out.families.map((f) => [f.id, f.display]));
  const rank = (n) => [n.kind === 'alloy' ? 1 : 0, n.year];
  for (const n of out.nodes) {
    const cur = idx[n.story];
    const [k, y] = rank(n);
    if (!cur || k > cur._k || (k === cur._k && y >= cur._y)) {
      idx[n.story] = { family: n.family, family_label: display.get(n.family), anchor: `node-${n.id}`, label: n.name, _k: k, _y: y };
    }
  }
  for (const f of out.families) {
    for (const g of f.lpbf_groups) {
      if (!idx[g.story]) idx[g.story] = { family: f.id, family_label: f.display, anchor: `lp-${g.story}`, label: `LPBF ${g.label}` };
    }
  }
  for (const v of Object.values(idx)) { delete v._k; delete v._y; }
  return idx;
}

export function loadInputs(root = ROOT) {
  const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
  return {
    lineage: rd('data/alloy-lineage.json'),
    stories: rd('data/alloy-stories.json').stories,
    materials: rd('client/public/materials.json'),
    wiki: rd('client/public/wiki-index.json'),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildLineage(loadInputs());
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  fs.writeFileSync(INDEX_OUT, JSON.stringify(buildStoryIndex(out)) + '\n');
  const nLp = out.families.reduce((s, f) => s + f.lpbf_groups.reduce((t, g) => t + g.members.length, 0), 0)
    + out.others.reduce((s, o) => s + o.members.length, 0);
  console.log(`alloy-lineage: family ${out.families.length} · 노드 ${out.nodes.length} · 연결 ${out.edges.length} · LPBF 재료 ${nLp} → ${path.relative(ROOT, OUT)}`);
}
