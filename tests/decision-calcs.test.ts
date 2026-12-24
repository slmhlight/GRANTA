/*
 * LPBF 판단·환산 도구 커널 — 기대값은 가이드 본문의 계산 예, 규격 표(ISO 2566), 공표된 허용한계 계수표에서 가져온다.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  lpbfWindow, validateLpbfWindow, buildTime, validateBuildTime, normCdf, tQuantile, toleranceK,
  parseSamples, validateSamples, sampleStats, sampleVerdict, archimedes, validateArchimedes, waterDensity,
  murakami, murakamiAllowableArea, validateMurakami, meanStress, validateMeanStress, criticalCrack, validateCrack,
  UNIT_QUANTITIES, convertUnit, validateUnit, convertElongation, validateElongation, convertConductivity, validateConductivity,
  metalBase, matchCandidates, MATCH_PROPS, type GaugeSpec,
} from '@/lib/decision-calcs';

const five: GaugeSpec = { gauge: '5D', L0: 0, S0: 0 };
const fixed = (L0: number, S0: number): GaugeSpec => ({ gauge: 'fixed', L0, S0 });

describe('LPBF 공정 지표', () => {
  it('VED·빌드레이트 — 가이드 16.2.5 계산 예 ①(Read 등 2015 시편 E)', () => {
    const r = lpbfWindow({ P: 175, v: 1025, h: 97.5, t: 30, W: 150, D: 100 });
    expect(r.ved).toBeCloseTo(58.4, 1);
    expect(r.rate).toBeCloseTo(2.998, 3);
    expect(r.rateCm3h).toBeCloseTo(10.79, 2);
  });
  it('해치 상한 — 16.2.5 표(Kamath 등 2014) 네 줄', () => {
    for (const [W, D, h] of [[118, 205, 116.7], [109, 97, 103.7], [83, 124, 80.5], [79, 60, 68.4]]) {
      expect(lpbfWindow({ P: 300, v: 800, h: 100, t: 30, W, D }).hMax).toBeCloseTo(h, 1);
    }
  });
  it('용융풀이 층보다 얕으면 해치 상한이 없다', () => {
    const r = lpbfWindow({ P: 100, v: 1000, h: 50, t: 60, W: 100, D: 60 });
    expect(r.hMax).toBeNull();
    expect(r.fused).toBe(false);
    expect(validateLpbfWindow({ P: 0, v: 1, h: 1, t: 1, W: 1, D: Number.NaN }).map((i) => i.field)).toEqual(['P', 'D']);
  });
  it('빌드 시간 — 용융과 도포를 더한다', () => {
    const r = buildTime({ volume: 100, height: 60, t: 30, rate: 5, recoat: 9, lasers: 1 });
    expect(r.layers).toBe(2000);
    expect(r.meltH).toBeCloseTo(5.556, 3);
    expect(r.recoatH).toBeCloseTo(5, 6);
    expect(buildTime({ volume: 100, height: 60, t: 30, rate: 5, recoat: 9, lasers: 2 }).meltH).toBeCloseTo(2.778, 3);
    expect(validateBuildTime({ volume: 1, height: 1, t: 1, rate: 1, recoat: -1, lasers: 1.5 }).map((i) => i.field)).toEqual(['recoat', 'lasers']);
  });
});

describe('시편 통계', () => {
  it('정규·t 분위수가 표 값과 같다', () => {
    expect(normCdf(1.959964)).toBeCloseTo(0.975, 6);
    expect(normCdf(-3.5)).toBeCloseTo(2.3263e-4, 7);
    expect(tQuantile(0.975, 2)).toBeCloseTo(4.303, 2);
    expect(tQuantile(0.975, 4)).toBeCloseTo(2.776, 3);
    expect(tQuantile(0.975, 9)).toBeCloseTo(2.262, 3);
  });
  it('한쪽 허용한계 계수 — 비중심 t (scipy.stats.nct 로 얻은 값)', () => {
    for (const [n, k90, k99] of [[3, 6.155, 10.553], [5, 3.407, 5.741], [10, 2.355, 3.981], [30, 1.777, 3.064], [100, 1.527, 2.684]]) {
      expect(toleranceK(n, 0.9), `n=${n} 90/95`).toBeCloseTo(k90, 2);
      expect(toleranceK(n, 0.99), `n=${n} 99/95`).toBeCloseTo(k99, 2);
    }
  });
  it('가이드 16.4.2 계산 예 — 평균 911.4, s 15.7, ±19.4', () => {
    const { values, bad } = parseSamples('905, 921 889\n930;912');
    expect(bad).toEqual([]);
    const s = sampleStats(values);
    expect(s.mean).toBeCloseTo(911.4, 6);
    expect(s.sd).toBeCloseTo(15.66, 2);
    expect(s.half).toBeCloseTo(19.4, 1);
    expect(sampleVerdict(s, 920)).toBe('below');
    expect(sampleVerdict(s, 889)).toBe('mean-sure');
    expect(sampleVerdict(s, 850)).toBe('lower90');
    expect(sampleVerdict(s, 820)).toBe('lower99');
  });
  it('숫자가 아닌 값·모자란 개수는 오류로 말한다', () => {
    expect(validateSamples(parseSamples('900, 9l0, 905'))[0].msg).toContain('9l0');
    expect(validateSamples(parseSamples('900 905'))[0].msg).toContain('3개');
  });
});

describe('아르키메데스 밀도', () => {
  it('가이드 16.4.4 계산 예 — 4.4205 g/cm³, 99.79 %', () => {
    const r = archimedes({ air: 14.93, water: 11.56, T: 22, ref: 4.43 });
    expect(r.rho).toBeCloseTo(4.4205, 4);
    expect(r.relative).toBeCloseTo(99.79, 2);
  });
  it('물 온도는 표 범위 안에서만 보간한다', () => {
    expect(waterDensity(21)).toBeCloseTo(0.998, 4);
    expect(waterDensity(30)).toBeNull();
    expect(validateArchimedes({ air: 10, water: 11, T: 40, ref: 4.4 }).map((i) => i.field)).toEqual(['water', 'T']);
  });
});

describe('결함·피로·균열', () => {
  it('Murakami √area — R=−1 에서 표면/내부 계수와 경도 상한', () => {
    const s = murakami({ HV: 320, area: 100, R: -1, location: 'surface' });
    expect(s.amplitude).toBeCloseTo(1.43 * 440 / 100 ** (1 / 6), 6);
    expect(murakami({ HV: 320, area: 100, R: -1, location: 'internal' }).amplitude / s.amplitude).toBeCloseTo(1.56 / 1.43, 6);
    const tiny = murakami({ HV: 320, area: 1, R: -1, location: 'surface' });
    expect(tiny.capped).toBe(true);
    expect(tiny.amplitude).toBeCloseTo(512, 6);
  });
  it('허용 결함 크기는 피로한도 식의 역함수다', () => {
    const inp = { HV: 320, R: 0.1, location: 'surface' as const };
    const { amplitude, max } = murakami({ ...inp, area: 150 });
    expect(murakamiAllowableArea(amplitude, inp)).toBeCloseTo(150, 6);
    expect(max).toBeCloseTo(amplitude / 0.45, 6);
    expect(validateMurakami({ ...inp, area: 1500 })[0].field).toBe('area');
  });
  it('평균응력 — 세 식 모두 안전율만큼 키운 하중이 한계선 위에 놓인다', () => {
    const inp = { smax: 400, R: 0.1, sf: 450, su: 1000, sy: 900 };
    const r = meanStress(inp);
    expect(r.sa).toBeCloseTo(180, 9);
    expect(r.sm).toBeCloseTo(220, 9);
    expect(r.goodman * (180 / 450 + 220 / 1000)).toBeCloseTo(1, 9);
    expect(r.soderberg * (180 / 450 + 220 / 900)).toBeCloseTo(1, 9);
    expect(r.gerber * 180 / 450 + (r.gerber * 220 / 1000) ** 2).toBeCloseTo(1, 9);
    expect(r.soderberg).toBeLessThan(r.goodman);
    expect(r.goodman).toBeLessThan(r.gerber);
    expect(meanStress({ ...inp, R: -1 }).equivalent).toBeCloseTo(400, 9);
    expect(validateMeanStress({ ...inp, sy: 1100 })[0].field).toBe('sy');
  });
  it('임계 균열 — K 식에 되넣으면 KIC 가 나온다, 항복 이상 응력은 거절', () => {
    const inp = { KIC: 75, sigma: 500, sy: 900, shape: 'through' as const, width: 20 };
    const r = criticalCrack(inp);
    expect(500 * Math.sqrt(Math.PI * r.a / 1000)).toBeCloseTo(75, 9);
    expect(r.full).toBeCloseTo(2 * r.a, 9);
    expect(r.ctPore).toBeCloseTo(0.03, 9);
    expect(validateCrack({ ...inp, sigma: 900 })[0].field).toBe('sigma');
  });
});

describe('환산', () => {
  const q = (id: string) => UNIT_QUANTITIES.find((x) => x.id === id)!;
  const conv = (id: string, from: string, v: number, to: string) => convertUnit(q(id), from, v).find((u) => u.id === to)!.value;
  it('단위 — 정의값과 왕복', () => {
    expect(conv('stress', 'ksi', 100, 'MPa')).toBeCloseTo(689.4757, 3);
    expect(conv('temp', 'F', 1325, 'C')).toBeCloseTo(718.33, 2);
    expect(conv('temp', 'C', 0, 'K')).toBeCloseTo(273.15, 9);
    expect(conv('tough', 'ksiin', 50, 'MPam')).toBeCloseTo(54.94, 2);
    expect(conv('rate', 'mm3s', 1, 'cm3h')).toBeCloseTo(3.6, 9);
    for (const u of UNIT_QUANTITIES) for (const a of u.units) for (const b of u.units) {
      expect(conv(u.id, b.id, conv(u.id, a.id, 12.5, b.id), a.id), `${u.id} ${a.id}→${b.id}`).toBeCloseTo(12.5, 6);
    }
    expect(validateUnit(q('temp'), 'F', -500)).toHaveLength(1);
    expect(validateUnit(q('stress'), 'MPa', -200)).toEqual([]);
  });
  it('연신율 — ISO 2566-1 예제(200 mm · 40×10 mm → 0.796)와 -2 표 1·3', () => {
    expect(1 / convertElongation(25, 'ferritic', fixed(200, 400), five).factor).toBeCloseTo(0.796, 3);
    expect(convertElongation(25, 'ferritic', fixed(200, 400), five).value).toBeCloseTo(31.4, 1);
    expect(convertElongation(1, 'austenitic', { ...five, gauge: '4D' }, five).factor).toBeCloseTo(0.972, 3);
    expect(convertElongation(1, 'austenitic', { ...five, gauge: '10D' }, five).factor).toBeCloseTo(1.092, 3);
    expect(convertElongation(1, 'austenitic', fixed(50, 100), fixed(80, 100)).factor).toBeCloseTo(0.942, 3);
    expect(validateElongation(20, fixed(200, 25), five)[0].field).toBe('fromL0');
  });
  it('전도도 — 100 %IACS = 58 MS/m, 은보다 높은 값은 거절', () => {
    const r = convertConductivity('IACS', 100);
    expect(r.msm).toBeCloseTo(58, 9);
    expect(r.uohmcm).toBeCloseTo(1.724, 3);
    expect(r.kElectron).toBeCloseTo(414.9, 1);
    expect(convertConductivity('uOhmcm', r.uohmcm).iacs).toBeCloseTo(100, 9);
    expect(validateConductivity('IACS', 250)).toHaveLength(1);
  });
});

describe('LPBF 대체 후보 비교', () => {
  type Row = { name: string; category: string; subcategory: string; process: string } & Record<string, unknown>;
  const index: Row[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'client/public/materials/index.json'), 'utf8'));
  const read = (m: Record<string, unknown>, k: string) => (typeof m[k] === 'number' ? m[k] as number : null);
  it('통과·미달·값 없음을 가르고 확인되지 않은 칸이 적은 순으로 놓는다', () => {
    const items = [
      { id: 'short', yield_strength: 800, elongation: 5 }, { id: 'ok', yield_strength: 950, elongation: 12 },
      { id: 'unknown', yield_strength: 950 }, { id: 'near', yield_strength: 890, elongation: 12 },
    ];
    const rows = matchCandidates(items, { yield_strength: 900, elongation: 10 }, read);
    expect(rows.map((r) => r.item.id)).toEqual(['ok', 'near', 'unknown', 'short']);
    expect(rows[2].cells.elongation).toEqual({ value: null, pass: null });
    expect(matchCandidates([{ density: 8 }], { density: 5 }, read)[0].failed).toBe(1);
  });
  it('수록 LPBF 금속은 모두 비교할 수 있고 기지 금속이 갈린다', () => {
    const lpbf = index.filter((m) => m.category === 'Metal' && m.process === 'LPBF');
    expect(lpbf.length).toBeGreaterThan(100);
    expect(lpbf.filter((m) => MATCH_PROPS.every((p) => read(m, p.key) == null))).toEqual([]);
    expect(new Set(lpbf.map((m) => metalBase(m.subcategory)))).toEqual(new Set(['Al', 'Ti', 'Fe', 'Ni', 'Co', 'Cu', 'Other']));
  });
});
