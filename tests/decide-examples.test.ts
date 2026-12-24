/*
 * 가이드 16.5·16.4.2 의 예제 숫자를 계산 커널과 재료 색인으로 다시 계산해 맞춰 본다.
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
const decide = chapter('ch16-5-decide.tsx');
type Row = { name: string; stable_id: string; category: string; process?: string; wk?: Partial<Record<MatchKey, number>> } & Partial<Record<MatchKey, number>>;
const metals = (JSON.parse(fs.readFileSync(path.join(root, 'client/public/materials/index.json'), 'utf8')) as Row[]).filter((m) => m.category === 'Metal');
const lpbf = metals.filter((m) => m.process === 'LPBF');
const pass = (req: Requirements, weak = false) => matchCandidates(lpbf, req, (m, k) => (weak ? m.wk?.[k] : undefined) ?? m[k] ?? null).filter((r) => !r.failed && !r.unknown).map((r) => r.item.name);

describe('16.5.1 6061-T6 예제', () => {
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

describe('16.5.2 ~ 16.5.6 예제', () => {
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
    const c = partCost({ volume: 100, density: 7.99, powder: 70000, loss: 10, hours: 10.8, machine: 100000, fixed: 300000, parts: 1, post: 200000 });
    expect(Math.round(c.total / 1e4)).toBe(164);
    expect([Math.round(c.items.machine / c.total * 100), Math.round(c.items.powder / c.total * 100)]).toEqual([66, 4]);
  });
  it('연신율과 전도도', () => {
    const g = (gauge: '4D' | '5D' | '10D') => ({ gauge, L0: 0, S0: 0 });
    expect(convertElongation(20, 'ferritic', g('4D'), g('5D')).value).toBeCloseTo(18.3, 1);
    expect(convertElongation(20, 'ferritic', g('5D'), g('4D')).value).toBeCloseTo(21.9, 1);
    expect(convertElongation(20, 'ferritic', g('5D'), g('10D')).value).toBeCloseTo(15.2, 1);
    expect(Math.round(convertConductivity('IACS', 44).kElectron)).toBe(183);
  });
  it('16.4.2 의 허용 하한', () => {
    const s = sampleStats([905, 921, 889, 930, 912]);
    expect([Math.round(s.lower90), Math.round(s.lower99)]).toEqual([858, 821]);
    const measure = chapter('ch16-4-measure.tsx');
    for (const [label, cov] of [['90 % 가 넘는', 0.9], ['99 % 가 넘는', 0.99]] as const) {
      const cells = [3, 5, 10, 30, 100].map((n) => `'${toleranceK(n, cov).toFixed(2)}'`).join(', ');
      expect(measure).toContain(`['${label} 하한의 k', ${cells}]`);
    }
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
