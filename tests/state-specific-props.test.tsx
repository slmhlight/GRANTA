// @vitest-environment jsdom
/* 열처리 상태마다 다른 값이 있어야 하는 피로·충격·파괴인성 — 상태를 섞거나 다른 재료의 값을 물려받는 일이 다시 생기지 않게 한다. */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import type { Material } from '@/lib/materials';
import { propValue } from '@/lib/materials';
import { fatigueListMark, fatigueCaution, rangeText } from '@/lib/am-literature';
import { DEFAULT_FILTERS, fatigueFloor } from '@/lib/filter-state';
import { FatigueListNotice, FatigueMark } from '@/components/FatigueMark';
import { RangeRow } from '@/components/material-detail/RangeRow';
import { SPEC_MINIMUMS } from '@/lib/spec-minimums';
import { validateRequirements } from '@/lib/decision-calcs';
import { htConditionMultiplier } from '../scripts/pipeline/enrich/ht-condition.mjs';

const ALL: Material[] = JSON.parse(fs.readFileSync('client/public/materials.json', 'utf8'));
const INDEX: (Material & { fno?: boolean; fl?: [number, number] })[] = JSON.parse(fs.readFileSync('client/public/materials/index.json', 'utf8'));
const by = (sid: string) => ALL.find((m) => m.stable_id === sid)!;
const PROPS = ['fatigue_strength', 'impact_strength', 'fracture_toughness'] as const;

describe('상태별 값', () => {
  it('합금 범위를 강도로 배분한 충격은 강한 상태일수록 낮다', () => {
    const rows = ALL.filter((m) => m.ranges?.impact_strength && (m.ranges.impact_strength as { model?: string }).model === 'strength-interp:impact');
    expect(rows.length).toBeGreaterThan(10);
    const impact = (sid: string) => propValue(by(sid), 'impact_strength')!;
    expect(impact('MET-0709')).toBeGreaterThan(impact('MET-0707'));   // AISI 301 풀림 > 1/4 경질
    expect(impact('MET-0707')).toBeGreaterThan(impact('MET-0710'));   // 1/4 경질 > 완전 경질
  });

  it('금속 표의 값은 금속에만 붙는다', () => {
    const bad = ALL.filter((m) => m.category !== 'Metal' && !/rohacell/i.test(m.name))
      .filter((m) => Object.values(m.ranges ?? {}).some((r) => /^(?:alloy:|realprops:|alloy-specific)/.test(r?.provenance ?? '')));
    expect(bad.map((m) => m.name)).toEqual([]);
  });

  it('순텅스텐 값은 텅스텐을 합금 원소로 쓴 재료에 붙지 않는다', () => {
    for (const sid of ['MET-0658', 'MET-0659', 'MET-0666', 'MET-0975', 'MET-0976', 'MET-0977']) {
      expect(Object.values(by(sid).ranges ?? {}).filter((r) => r?.provenance === 'alloy:tungsten'), by(sid).name).toEqual([]);
    }
  });

  it('경도 숫자를 템퍼링 온도로 읽지 않는다', () => {
    const f = (ht: string) => htConditionMultiplier({ name: 'Armox 600T', heat_treatment: ht, subcategory: 'Alloy Steel' }).condTag;
    expect(f('Q+T 600 HBW (typical)')).toBe(f('Q+T 570 HBW (lower)'));
    expect(f('Q+T 600°C')).toBe('Q+T high-temper');
  });

  it('강도가 다른 상태가 한 값을 나눠 쓰면 표시가 있다', () => {
    const bad: string[] = [];
    for (const m of ALL) for (const o of ALL) {
      if (m === o || m.category !== 'Metal' || !m.heat_treatment || !o.heat_treatment || m.process !== o.process) continue;
      if (m.name.split(/\s+[—–]\s+/)[0] !== o.name.split(/\s+[—–]\s+/)[0] || Math.abs(o.yield_strength! / m.yield_strength! - 1) <= 0.1) continue;
      for (const p of PROPS) {
        const [a, b] = [m.ranges?.[p], o.ranges?.[p]];
        const own = (r: typeof a) => r && r.confidence !== 'derived' && !/^교정:/.test(r.provenance ?? '');
        if (own(a) && own(b) && a!.typical === b!.typical && !a!.shared_state) bad.push(`${m.name} ${p}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('Aging 하지 않은 마레이징강은 Aging 재의 값을 물려받지 않는다', () => {
    for (const p of ['fatigue_strength', 'impact_strength'] as const) expect(propValue(by('MET-0953'), p)).not.toBe(propValue(by('MET-0952'), p));
  });
});

describe('LPBF 경도', () => {
  const lpbf = ALL.filter((m) => m.process === 'LPBF' && m.category === 'Metal' && m.ranges?.hardness);
  const scale = (m: Material) => (m.ranges!.hardness as { scale?: string }).scale ?? 'HV';

  it('자기 데이터시트가 아닌 값에는 출처 종류와 주소가 있다', () => {
    const outside = lpbf.filter((m) => m.ranges!.hardness!.source_kind);
    expect(outside.length).toBeGreaterThanOrEqual(14);
    for (const m of outside) expect(m.ranges!.hardness!.provenance, m.name).toMatch(/https:\/\//);
    render(<RangeRow label="Hardness" unit="HV" propKey="hardness" range={by('MET-1041').ranges!.hardness} />);
    expect(screen.getByTestId('source-kind').getAttribute('title')).toContain('Colorado School of Mines');
  });

  it('환산표가 없는 티타늄 · 코발트는 원래 척도로 둔다', () => {
    for (const sid of ['MET-0335', 'MET-1051', 'MET-0923', 'MET-0920', 'MET-1081']) expect(scale(by(sid)), sid).toBe('HRC');
    for (const sid of ['MET-0864', 'MET-1078']) expect(scale(by(sid)), sid).toBe('HRB');
  });

  it('인장강도와 HV 의 비가 금속에서 나올 수 있는 범위다', () => {
    const bad = lpbf.filter((m) => scale(m) === 'HV' && propValue(m, 'uts'))
      .filter((m) => { const r = propValue(m, 'uts')! / propValue(m, 'hardness')!; return r < 2 || r > 5; });
    expect(bad.map((m) => m.name)).toEqual([]);
  });

  it('빈 경도를 채워도 강도의 산포가 남는다', () => {
    const pts = (by('MET-1065') as unknown as { points: (number | null)[][] }).points;
    expect(new Set(pts.map((r) => r[2])).size).toBeGreaterThan(1);
    expect(pts.every((r) => r[5] === 431.5)).toBe(true);
  });
});

describe('목록의 피로 경고', () => {
  it('피로 하한은 슬라이더와 검색식에서 읽고, 상한만 있으면 경고하지 않는다', () => {
    expect(fatigueFloor(DEFAULT_FILTERS)).toBeNull();
    expect(fatigueFloor({ ...DEFAULT_FILTERS, query: 'fatigue>300' })).toBe(300);
    expect(fatigueFloor({ ...DEFAULT_FILTERS, query: 'fatigue<300' })).toBeNull();
    expect(fatigueFloor({ ...DEFAULT_FILTERS, query: 'fatigue>300', fatigueStrengthRange: [400, 900] })).toBe(400);
  });

  it('색인만 읽었을 때와 상세까지 읽었을 때 같은 표시가 나온다', () => {
    const bad = INDEX.filter((s) => s.process === 'LPBF' && s.category === 'Metal')
      .filter((s) => JSON.stringify(fatigueListMark(s, 500)) !== JSON.stringify(fatigueListMark(by(s.stable_id!), 500)));
    expect(bad.map((m) => m.name)).toEqual([]);
  });

  it('논문 실측이 요구값보다 낮은 재료에 △ 와 범위를 붙인다', () => {
    const m = by('MET-0952');
    render(<><FatigueMark m={m} required={600} /><FatigueListNotice materials={[m]} required={600} /></>);
    expect(screen.getByTestId('fatigue-mark').textContent).toContain('△ 543–575 MPa');
    expect(screen.getByTestId('fatigue-list-notice').textContent).toContain('1개');
  });

  it('논문 값이 하나뿐이면 범위가 아니라 숫자 하나로 적는다', () => {
    expect(rangeText([471, 471])).toBe('471');
    expect(rangeText([543, 575])).toBe('543–575');
  });

  it('가공재를 시험한 교정값은 LPBF 시험값으로 치지 않는다', () => {
    expect(fatigueCaution(by('MET-0601'))?.origin).toBe('handbook');
    expect(INDEX.find((m) => m.stable_id === 'MET-0601')?.fno).toBe(true);
  });
});

describe('후보 비교 영어 화면', () => {
  it('규격 최소값과 입력 오류에 한글이 남지 않는다', () => {
    const ko = /[가-힣]/;
    for (const s of Object.values(SPEC_MINIMUMS).flat()) expect(`${s.form_en} ${s.src_en} ${s.note_en ?? ''}${s.note && !s.note_en ? '번역 없음' : ''}`).not.toMatch(ko);
    for (const req of [{ yield_strength: -1 }, { uts: 9999 }, { hardness: 400, hardness_max: 300 }, { yield_strength: 500, uts: 400 }, { hardness_max: -1 }, { hardness_max: 9999 }]) {
      const msgs = validateRequirements(req, true).map((i) => i.msg);
      expect(msgs.length).toBeGreaterThan(0);
      expect(msgs.join()).not.toMatch(ko);
    }
  });
});
