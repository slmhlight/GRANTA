/*
 * 재료 개발 계보 게이트 (data/alloy-lineage.json → scripts/build-alloy-lineage.mjs).
 * 계보의 연결은 사람이 쓴 주장이다 — 근거 인용이 스토리 본문에 실제로 있는지, LPBF 재료가 빠짐없이 실리는지를
 * 생성기가 막고, 여기서는 그 막음이 실제로 작동하는지 주입으로 확인한다.
 */
import { describe, it, expect } from 'vitest';
import { buildLineage, buildStoryIndex, loadInputs, isLpbfMetal } from '../scripts/build-alloy-lineage.mjs';
import { findTermSpans } from '@/lib/glossary-link';
import { LINEAGE, computeLayout, familyColumns, branchColumns, wrapLabel, nameWidth, NAME_PX } from '@/lib/alloy-lineage';

describe('계보 지도 배치', () => {
  it('노드 이름은 개요(960)와 family 지도(720) 어디서도 잘리지 않고 두 줄 안에 든다', () => {
    const layouts = [
      computeLayout(familyColumns(), 960, { coreOnly: true }),
      computeLayout(familyColumns(), 960),
      ...LINEAGE.families.map((f) => computeLayout(branchColumns(f.id), 720)),
    ];
    const cut: string[] = [];
    for (const l of layouts) {
      for (const n of LINEAGE.nodes) {
        const bx = l.boxes.get(n.id);
        if (!bx) continue;
        const lines = wrapLabel(n.name, nameWidth(bx.w), NAME_PX);
        if (lines.length > 2 || lines.some((s) => s.endsWith('…'))) cut.push(`${n.name} → ${lines.join(' / ')}`);
        expect(bx.h).toBe(l.nodeH);
      }
    }
    expect(cut).toEqual([]);
  });
});

const inputs = loadInputs();
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

describe('재료 개발 계보 — 데이터', () => {
  it('현재 데이터는 검증을 통과하고 LPBF 금속 재료 전부를 family·others 묶음에 싣는다', () => {
    const out = buildLineage(inputs);
    const listed = [...out.families.flatMap((f: any) => f.lpbf_groups), ...out.others].flatMap((g: any) => g.members.map((m: any) => m.stable_id));
    const lpbf = inputs.materials.filter(isLpbfMetal).map((m: any) => m.stable_id);
    expect(new Set(listed)).toEqual(new Set(lpbf));
    expect(listed.length).toBe(lpbf.length);
  });

  it('노드의 근거 스토리는 탐색기로 열 재료(rep_id)를 갖는다', () => {
    const out = buildLineage(inputs);
    expect(out.nodes.filter((n: any) => !n.rep_id).map((n: any) => n.id)).toEqual([]);
  });

  it('노드에는 같은 story 의 DB 재료가 공정을 가리지 않고 모두 붙는다 (LPBF 만 링크되지 않게)', () => {
    const out = buildLineage(inputs);
    for (const id of ['n-718', 'st-4140']) {
      const n = out.nodes.find((x: any) => x.id === id);
      const expected = inputs.materials.filter((m: any) => m.story_key === n.story).map((m: any) => m.stable_id);
      expect(new Set(n.materials.map((m: any) => m.stable_id))).toEqual(new Set(expected));
      expect(new Set(n.materials.map((m: any) => m.process)).size).toBeGreaterThan(1);
    }
  });

  it('계보 글의 핵심 개념은 용어 설명으로 자동 링크된다 (표기 변경·충돌로 끊기지 않게)', () => {
    const texts = [
      ...inputs.lineage.nodes.map((n: any) => n.why),
      ...inputs.lineage.families.flatMap((f: any) => f.sections.map((s: any) => s.body)),
    ];
    const expected: Array<[string, string]> = [
      ['γ′', 'gamma-prime'], ['방향성응고', 'directional-solidification'], ['단결정', 'directional-solidification'],
      ['9Cr-1Mo', 'heat-resistant-steel'], ['내산화', 'high-temperature-oxidation'], ['패티나', 'weathering-steel'],
      ['TWIP', 'twinning'], ['쌍정', 'twinning'], ['골유착', 'biocompatibility'], ['진공 재용해', 'remelting'],
      ['Al-Li', 'aluminum-alloy'], ['세미오스테나이트', 'stainless-steel'], ['기계적 합금화', 'dispersion-strengthening'],
      ['하드페이싱', 'cobalt-alloy'], ['제어압연', 'tmcp'], ['핫스탬핑', 'ahss'], ['뜨임취성', 'tempering'],
      ['용접성', 'weldability'], ['점용접', 'weldability'], ['내마모', 'wear'], ['전기동', 'copper-alloy'],
      ['무산소동', 'copper-alloy'], ['초초임계', 'heat-resistant-steel'], ['응력부식', 'scc'], ['응고 균열', 'hot-cracking'],
    ];
    // 같은 용어는 글마다 첫 등장 한 번만 링크되므로, 그 표기가 든 글에 해당 용어 링크가 있는지를 본다.
    const missing = expected.filter(([form, slug]) => {
      const withForm = texts.filter((t) => t.includes(form));
      return !withForm.length || !withForm.every((t) => findTermSpans(t).some((s) => s.slug === slug));
    });
    expect(missing.map(([f, s]) => `${f}→${s}`)).toEqual([]);
  });

  it('재료 상세용 색인은 story 를 그 합금 노드(사건 노드가 아니라)나 LPBF 묶음 앵커로 보낸다', () => {
    const idx = buildStoryIndex(buildLineage(inputs));
    expect(idx['inconel-718']).toMatchObject({ family: 'nickel', anchor: 'node-n-718' });
    expect(idx['cp-ti']).toMatchObject({ family: 'titanium', anchor: 'node-i-cp' });
    expect(idx['aisi-304l']).toMatchObject({ family: 'stainless', anchor: 'lp-aisi-304l' });
    expect(idx['invar-36']).toBeUndefined();
  });
});

describe('재료 개발 계보 — 게이트 주입', () => {
  it('스토리에 없는 인용문(지어낸 근거)을 거부한다', () => {
    const bad = clone(inputs);
    bad.lineage.nodes.find((n: any) => n.id === 's-18-8').quote = '스토리에 없는 문장';
    expect(() => buildLineage(bad)).toThrow(/node s-18-8: quote 가 story 'aisi-304' 본문에 없다/);
  });

  it('개발 사유(why)가 빠진 노드와 family 에 없는 갈래를 가리키는 노드를 거부한다', () => {
    const bad = clone(inputs);
    delete bad.lineage.nodes.find((n: any) => n.id === 'st-a992').why;
    bad.lineage.nodes.find((n: any) => n.id === 'a-2050').branch = 'no-such-branch';
    let msg = '';
    try { buildLineage(bad); } catch (e) { msg = (e as Error).message; }
    expect(msg).toContain('node st-a992: why(개발 사유)가 없다');
    expect(msg).toContain("node a-2050: branch 'no-such-branch' 가 aluminum 의 branches 에 없다");
  });

  it('timeline 사건을 인용하면서 연도가 다르면 거부한다', () => {
    const bad = clone(inputs);
    bad.lineage.nodes.find((n: any) => n.id === 'n-718').year = 1958;
    expect(() => buildLineage(bad)).toThrow(/node n-718: year 1958 ≠ 인용한 timeline 사건의 연도 1962/);
  });

  it('다른 스토리의 LPBF 묶음으로 가는 연결에 근거가 없으면 거부한다', () => {
    const bad = clone(inputs);
    delete bad.lineage.edges.find((e: any) => e.to === 'lpbf:lean-super-duplex-stainless').evidence;
    expect(() => buildLineage(bad)).toThrow(/edge s-2205→lpbf:lean-super-duplex-stainless: 다른 story 로 가는 연결은 evidence 가 필요하다/);
  });

  it('어느 묶음에도 속하지 않는 새 LPBF 재료가 생기면 거부한다 (계보 페이지에서 조용히 빠지지 않게)', () => {
    const bad = clone(inputs);
    bad.materials.push({ id: 'X_TEST', stable_id: 'MET-9999', name: 'Test Alloy — As-built', category: 'Metal', process: 'LPBF', story_key: 'aisi-1045' });
    expect(() => buildLineage(bad)).toThrow(/MET-9999 \(story 'aisi-1045'\) 가 어느 family 묶음에도 없다/);
  });
});
