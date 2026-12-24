/*
 * 가이드 12장·15.3 의 예제 숫자를 계산 커널과 재료 색인으로 다시 계산해 맞춰 본다.
 * 재료 값이 고쳐져 후보 수가 달라지면 여기서 걸린다 — 본문 문장과 도표(dc-map)를 함께 고칠 것.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  MATCH_PROPS, matchCandidates, meanStress, murakami, murakamiAllowableArea, partCost, criticalCrack, buildTime, convertElongation, convertConductivity, sampleStats, toleranceK,
  type MatchKey, type Requirements,
} from '@/lib/decision-calcs';
import { SPEC_MINIMUMS } from '@/lib/spec-minimums';

const root = process.cwd();
const chapter = (f: string) => fs.readFileSync(path.join(root, 'client/src/pages/guide/chapters', f), 'utf8');
const decide = chapter('ch12.tsx');
type Row = { name: string; stable_id: string; category: string; process?: string; wk?: Partial<Record<MatchKey, number>> } & Partial<Record<MatchKey, number>>;
const metals = (JSON.parse(fs.readFileSync(path.join(root, 'client/public/materials/index.json'), 'utf8')) as Row[]).filter((m) => m.category === 'Metal');
const lpbf = metals.filter((m) => m.process === 'LPBF');
const pass = (req: Requirements, weak = false) => matchCandidates(lpbf, req, (m, k) => (weak ? m.wk?.[k] : undefined) ?? m[k] ?? null).filter((r) => !r.failed && !r.unknown).map((r) => r.item.name);

describe('12.1 6061-T6 예제', () => {
  const now = metals.find((m) => m.name === 'AA 6061 — T6')!;
  const req: Requirements = { yield_strength: now.yield_strength, uts: now.uts, elongation: now.elongation };
  it('요구값과 후보 수가 본문과 같다', () => {
    expect([now.yield_strength, now.uts, now.elongation, now.thermal_conductivity]).toEqual([275, 310, 12, 167]);
    expect(decide).toContain(`LPBF 상태 ${lpbf.length}개 가운데 ${pass(req).length}개`);
  });
  it('밀도·열전도도를 더한 후보가 본문과 같다', () => {
    const light = pass({ ...req, density: 3 });
    expect(light.map((n) => n.replace(/ \(.*?\)/g, '')).sort()).toEqual([
      'A205 — As-built', 'A6061-RAM2 — T6', 'Aheadd CP1 — Heat-Treated', 'Aheadd CP1 — Stress-relieved', 'Al5x1 — Heat-Treated', 'Scalmalloy — Aged', 'Scalmalloy — As-built',
    ]);
    expect(pass({ ...req, density: 3, thermal_conductivity: 140 })).toEqual(expect.arrayContaining(['A6061-RAM2 (Al MMC ceramic) — T6']));
    expect(pass({ ...req, density: 3, thermal_conductivity: 140 })).toHaveLength(3);
    expect(pass({ ...req, density: 3, thermal_conductivity: 167 }).every((n) => n.startsWith('Aheadd CP1'))).toBe(true);
    expect(pass({ ...req, density: 3, thermal_conductivity: 167 })).toHaveLength(2);
  });
  it('규격 최소값과 약한 방향으로 다시 본 수가 본문과 같다', () => {
    const { yield_strength, uts, elongation } = SPEC_MINIMUMS[now.stable_id][0];
    expect([yield_strength, uts, elongation]).toEqual([240, 290, 10]);
    const spec = pass({ yield_strength, uts, elongation, density: 3 });
    expect(spec).toHaveLength(14);
    expect(spec.filter((n) => n.startsWith('AlSi7Mg'))).toHaveLength(4);
    const lost = pass({ ...req, density: 3 }).filter((n) => !pass({ ...req, density: 3 }, true).includes(n));
    expect(lost.map((n) => n.replace(/ \(.*?\)/g, '')).sort()).toEqual(['A205 — As-built', 'Aheadd CP1 — Heat-Treated']);
  });
  it('AlSi10Mg 는 As-built 에서 연신이, 열처리 뒤에는 항복이 모자란다', () => {
    const al = lpbf.filter((m) => m.name.startsWith('AlSi10Mg'));
    expect(al.length).toBeGreaterThan(1);
    for (const m of al) {
      if (m.name.endsWith('As-built')) expect(m.elongation!).toBeLessThan(12);
      else expect(m.yield_strength!).toBeLessThan(275);
    }
  });
});

describe('12.2 ~ 12.6 예제', () => {
  it('결함과 피로', () => {
    const base = { HV: 320, R: -1, location: 'surface' as const };
    expect(murakami({ ...base, area: 89 }).amplitude).toBeCloseTo(298, 0);
    expect(murakamiAllowableArea(300, base)).toBeCloseTo(85, 0);
    expect(murakamiAllowableArea(300, { ...base, location: 'internal' })).toBeCloseTo(143, 0);
  });
  it('임계 균열과 CT', () => {
    const c = { KIC: 60, sigma: 500, sy: 900, shape: 'surface' as const };
    expect(criticalCrack({ ...c, width: 20 }).a).toBeCloseTo(9.0, 1);
    expect([20, 100].map((width) => criticalCrack({ ...c, width }).ctPore * 1000)).toEqual([30, 150]);
  });
  it('빌드 시간', () => {
    const t = (volume: number, height: number) => buildTime({ volume, height, t: 40, rate: 4.2, recoat: 10, lasers: 1 }).totalH.toFixed(1);
    expect([t(100, 60), t(100, 300), t(400, 60)]).toEqual(['10.8', '27.4', '30.6']);
  });
  it('두 R 보정의 차이', () => {
    const back = 248 / 0.45 ** (0.226 + 320e-4);
    const good = meanStress({ smax: 248 / 0.45, R: 0.1, sf: 400, su: 950, sy: 876 }).equivalent!;
    expect([Math.round(back), Math.round(good)]).toEqual([305, 364]);
  });
  it('부품 비용', () => {
    const c = partCost({ volume: 100, density: 8.19, powder: 130000, loss: 10, hours: 10.8, machine: 100000, fixed: 300000, parts: 1, post: 200000 });
    expect(Math.round(c.total / 1e4)).toBe(170);
    expect([Math.round(c.items.machine / c.total * 100), Math.round(c.items.powder / c.total * 100)]).toEqual([64, 7]);
  });
  it('연신율과 전도도', () => {
    const g = (gauge: '4D' | '5D' | '10D') => ({ gauge, L0: 0, S0: 0 });
    expect(convertElongation(20, 'ferritic', g('4D'), g('5D')).value).toBeCloseTo(18.3, 1);
    expect(convertElongation(20, 'ferritic', g('5D'), g('4D')).value).toBeCloseTo(21.9, 1);
    expect(convertElongation(20, 'ferritic', g('5D'), g('10D')).value).toBeCloseTo(15.2, 1);
    expect(Math.round(convertConductivity('IACS', 44).kElectron)).toBe(183);
  });
  it('15.3 의 허용 하한', () => {
    const s = sampleStats([905, 921, 889, 930, 912]);
    expect([Math.round(s.lower90), Math.round(s.lower99)]).toEqual([858, 821]);
    const measure = chapter('ch15.tsx');
    for (const [label, cov] of [['90 % 가 넘는', 0.9], ['99 % 가 넘는', 0.99]] as const) {
      const cells = [3, 5, 10, 30, 100].map((n) => `'${toleranceK(n, cov).toFixed(2)}'`).join(', ');
      expect(measure).toContain(`['${label} 하한의 k', ${cells}]`);
    }
  });
});

describe('12.8 · 18.1 의 이어진 예제', () => {
  const by = (name: string) => lpbf.find((m) => m.name === name)!;
  it('A — 17-4PH H900 은 H1025 최소값을 넘고, LPBF H1025 자료는 없다', () => {
    const h1025 = Object.values(SPEC_MINIMUMS).flat().find((s) => s.spec.includes('H1025'))!;
    expect([h1025.yield_strength, h1025.uts, h1025.elongation]).toEqual([1000, 1070, 12]);
    const h900 = by('Stainless Steel 17-4PH — H900');
    expect([h900.yield_strength, h900.uts, h900.elongation]).toEqual([1285, 1425, 13]);
    expect(lpbf.some((m) => m.name.includes('17-4PH') && m.name.includes('H1025'))).toBe(false);
  });
  it('B — 7075-T6 최소값을 다 넘는 가벼운 LPBF 상태는 없고, T73 대표값은 Scalmalloy 가 넘는다', () => {
    const a7075 = Object.values(SPEC_MINIMUMS).flat().find((s) => s.spec.includes('7075-T6'))!;
    expect(pass({ yield_strength: a7075.yield_strength, uts: a7075.uts, elongation: a7075.elongation, density: 3 })).toEqual([]);
    const sc = by('Scalmalloy — Aged (325°C/4h)');
    expect([sc.yield_strength, sc.uts, sc.elongation]).toEqual([490, 520, 13.1]);
    const t73 = metals.find((m) => m.name === 'AA 7075 — T73')!;
    expect([t73.yield_strength, t73.uts, t73.elongation]).toEqual([430, 505, 13]);
    expect(pass({ yield_strength: 430, uts: 505, elongation: 13, density: 3 })).toContain(sc.name);
  });
  it('C — LPBF H13 은 48 HRC 위에 있다', () => {
    const hv = lpbf.filter((m) => m.name.startsWith('H13') && m.hardness != null).map((m) => m.hardness!);
    expect([Math.min(...hv), Math.max(...hv)]).toEqual([555, 566]);
    expect(pass({ hardness: 434, hardness_max: 484 }).some((n) => n.startsWith('H13'))).toBe(false);
  });
  it('D — 80 %IACS 와 CuCrZr 상태', () => {
    expect(Math.round(convertConductivity('IACS', 80).kElectron)).toBe(332);
    const v = (n: string) => { const m = by(n); return [m.yield_strength, m.thermal_conductivity]; };
    expect(v('CuCr1Zr — Aged 475–500°C')).toEqual([510, 315]);
    expect(v('CuCr1Zr — Heat-Treated')).toEqual([205, 352]);
  });
  it('E — 표면 아래 기공', () => {
    const base = { HV: 340, R: 0.1, location: 'subsurface' as const };
    expect(Math.round(murakami({ ...base, area: 0.89 * 120 }).amplitude)).toBe(242);
    expect(Math.round(murakamiAllowableArea(280, base))).toBe(44);
  });
  it('F — 수량별 비용', () => {
    const cost = (n: number) => {
      const volume = 100 * n;
      const hours = Number(buildTime({ volume, height: 60, t: 30, rate: 5, recoat: 10, lasers: 1 }).totalH.toFixed(1));
      return [hours, Math.round(partCost({ volume, density: 4.43, powder: 180000, loss: 10, hours, machine: 100000, fixed: 300000, parts: n, post: 200000 }).total / 1e4)];
    };
    expect([1, 4, 20].map(cost)).toEqual([[11.1, 170], [27.8, 106], [116.7, 89]]);
  });
  it('18.1 — 시편 여섯 개', () => {
    const s = sampleStats([471, 468, 480, 455, 476, 462]);
    expect([s.mean, s.lower90].map((x) => x.toFixed(1))).toEqual(['468.7', '441.1']);
    const enough = [...Array(30).keys()].map((i) => i + 3).find((n) => s.mean - toleranceK(n, 0.9) * s.sd > 450);
    expect(enough).toBe(16);
  });
});

it('규격 최소값의 ID 가 실제 기존 금속이고 대표값보다 높지 않다', () => {
  for (const [id, s] of Object.entries(SPEC_MINIMUMS).flatMap(([k, list]) => list.map((x) => [k, x] as const))) {
    const m = metals.find((x) => x.stable_id === id);
    expect(m, id).toBeDefined();
    expect(m!.process, m!.name).not.toBe('LPBF');
    for (const k of ['yield_strength', 'uts', 'elongation'] as const) if (m![k] != null) expect(s[k], `${m!.name} ${k}`).toBeLessThanOrEqual(m![k]! * 1.02);
  }
});

it('비교 항목은 색인에 있는 물성이다', () => {
  for (const p of MATCH_PROPS) expect(lpbf.some((m) => m[p.key] != null), p.key).toBe(true);
});
