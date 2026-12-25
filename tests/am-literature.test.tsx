// @vitest-environment jsdom
/* LPBF 논문 실측 병기와 "LPBF 실측 아님" 표시. */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { MaterialDetail } from '@/components/MaterialDetail';
import type { Material } from '@/lib/materials';
import { nonLpbfCurve, nonLpbfProps, shownValue, summarizeLiterature } from '@/lib/am-literature';
import { LanguageProvider } from '@/lib/i18n';
import GoodmanChart from '@/components/GoodmanChart';
import { cyclesText } from '@/components/material-detail/LiteratureValues';
import { loadCorrections } from '../scripts/lib/corrections.mjs';
import { htConditionMultiplier } from '../scripts/pipeline/enrich/ht-condition.mjs';

afterEach(cleanup);
const read = (p: string) => JSON.parse(fs.readFileSync(path.resolve(p), 'utf8'));
const ALL: Material[] = read('client/public/materials.json');
const by = (sid: string) => ALL.find((m) => m.stable_id === sid)!;
const SRC = read('data/am-literature.json');
const show = (m: Material) => render(<MaterialDetail material={m} compareList={[]} onToggleCompare={vi.fn()} onClose={vi.fn()} />).container;

describe('논문 실측 데이터', () => {
  it('비교 범위마다 서로 다른 연구가 2건 이상이다', () => {
    const thin = SRC.records.filter((r: any) => new Set(r.rows.filter((w: any) => w.group === 'main').map((w: any) => w.study)).size < 2);
    expect(thin.map((r: any) => `${r.stable_ids} ${r.property}`)).toEqual([]);
  });

  it('대상은 LPBF 재료이고, 앱에 견줄 값이 있다', () => {
    const bad: string[] = [];
    for (const r of SRC.records) for (const sid of r.stable_ids) {
      const m = by(sid);
      if (m?.process !== 'LPBF') bad.push(`${sid} LPBF 아님`);
      else if (shownValue(m, r) == null) bad.push(`${sid} ${r.property} ${r.temp_C ?? ''} 견줄 값 없음`);
    }
    expect(bad).toEqual([]);
  });

  it('피로 값은 표면 · 응력비 · 반복수 · 하중 방식을 모두 적는다', () => {
    const bad = SRC.records.filter((r: any) => r.property === 'fatigue_strength').flatMap((r: any) => r.rows)
      .filter((w: any) => w.group !== 'other' && (!w.surface || w.R == null || !w.cycles || !w.loading));
    expect(bad).toEqual([]);
  });

  it('범위에서 뺀 값은 이유를 적고, 문헌은 DOI 가 있다', () => {
    const rows = SRC.records.flatMap((r: any) => r.rows);
    expect(rows.filter((w: any) => w.group === 'other' && !w.excluded)).toEqual([]);
    expect(Object.values<any>(SRC.studies).filter((s) => !/^10\.\d{4,}\//.test(s.doi))).toEqual([]);
    const used = new Set(rows.map((w: any) => w.study));
    expect(Object.keys(SRC.studies).filter((k) => !used.has(k))).toEqual([]);
  });
});

describe('대표값과의 비교', () => {
  const verdict = (sid: string, prop: string) => {
    const m = by(sid), r = m.literature!.find((x) => x.property === prop)!;
    return summarizeLiterature(r, shownValue(m, r));
  };
  it('316L As-built 피로와 17-4PH 충격은 실측보다 높다고 알린다', () => {
    expect(verdict('MET-0736', 'fatigue_strength')).toMatchObject({ verdict: 'above', range: [170, 240], asBuilt: [89.5, 200] });
    expect(verdict('MET-0839', 'impact_strength').verdict).toBe('above');
  });
  it('17-4PH As-built 피로는 열처리하지 않은 시편의 실측보다 높다고 알린다', () => {
    expect(verdict('MET-0839', 'fatigue_strength')).toMatchObject({ verdict: 'above', range: [300, 430], asBuilt: [105, 270], studies: 2 });
  });
  it('Ti64 Gr23 피로는 가공 표면 범위 안이지만 As-built 표면보다 높다', () => {
    expect(verdict('MET-1083', 'fatigue_strength')).toMatchObject({ verdict: 'within', aboveAsBuilt: true });
  });
  it('반복수 표기', () => {
    expect([2e6, 1e8, 5e6].map(cyclesText)).toEqual(['2×10⁶', '10⁸', '5×10⁶']);
  });
});

describe('상세 패널', () => {
  it('대표값은 그대로 두고 논문 범위 · 조건 · DOI 를 함께 보인다', () => {
    const c = show(by('MET-0736'));
    const fat = c.querySelector('[data-testid="literature-fatigue_strength"]')!;
    expect(fat.textContent).toContain('170–240 MPa');
    expect(fat.textContent).toContain('268 MPa');
    expect(fat.textContent).toMatch(/R = −1.*10⁸ 회/);
    expect(fat.querySelector('a[href="https://doi.org/10.1038/s41598-025-97031-1"]')).toBeTruthy();
    expect(c.querySelectorAll('[data-testid="range-literature"]').length).toBe(2);
  });
  it('고온 값은 곡선 아래에 보인다', () => {
    const c = show(by('MET-0529'));
    expect(c.querySelector('[data-testid="literature-elevated"]')!.textContent).toContain('580–620 MPa');
    expect(c.querySelector('[data-testid="literature-room"]')).toBeNull();
    expect(c.querySelector('[data-testid="non-lpbf-curve"]')!.textContent).toContain('가공재');
  });
});

describe('영어 화면', () => {
  it('논문 병기 블록에 한글이 남지 않는다', () => {
    localStorage.setItem('am_lang', 'en');
    for (const sid of new Set(SRC.records.flatMap((r: any) => r.stable_ids)) as Set<string>) {
      const c = render(<LanguageProvider><MaterialDetail material={by(sid)} compareList={[]} onToggleCompare={vi.fn()} onClose={vi.fn()} /></LanguageProvider>).container;
      const text = [...c.querySelectorAll('[data-testid="literature-room"], [data-testid="literature-elevated"]')].map((e) => e.textContent).join('');
      expect(text.length, sid).toBeGreaterThan(50);
      expect(text.match(/[가-힣]+/g), sid).toBeNull();
      cleanup();
    }
    localStorage.removeItem('am_lang');
  });
});

describe('안전율과 재료 선택의 경고', () => {
  it('Goodman 은 논문 하한으로 다시 낸 안전율을 함께 보인다', () => {
    const box = render(<GoodmanChart materials={[by('MET-0736'), by('MET-0028')]} />).container.querySelector('[data-testid="goodman-fatigue-caution"]')!;
    expect(box.textContent).toContain('170–240 MPa');
    expect(box.textContent).toMatch(/가공한 표면의 실측 하한 170 MPa 로 계산하면 SF 는 \d\.\d\d/);
    expect(box.textContent).not.toContain('4140');
  });
  it('색인에 논문 피로 범위와 LPBF 실측이 아니라는 표시가 실린다', () => {
    const idx = read('client/public/materials/index.json');
    expect(idx.find((m: any) => m.stable_id === 'MET-0736')).toMatchObject({ fl: [170, 240], fno: true });
    const want = ALL.filter((m) => nonLpbfProps(m).some((x) => x.key === 'fatigue_strength')).map((m) => m.stable_id);
    expect(idx.filter((m: any) => m.fno).map((m: any) => m.stable_id)).toEqual(want);
  });
});

describe('LPBF 실측 아님 표시', () => {
  const lpbf = ALL.filter((m) => m.process === 'LPBF' && m.category === 'Metal');
  it('LPBF 금속의 피로 · 충격 · 파괴인성은 실측이나 데이터시트 값이 아니면 모두 표시된다', () => {
    const miss = lpbf.flatMap((m) => ['fatigue_strength', 'impact_strength', 'fracture_toughness'].filter((k) => {
      const r = m.ranges?.[k];
      return r?.typical != null && r.confidence !== 'measured' && !/^교정:/.test(r.provenance ?? '') && !nonLpbfProps(m).some((x) => x.key === k);
    }).map((k) => `${m.stable_id} ${k}`));
    expect(miss).toEqual([]);
    expect(show(by('MET-0948')).querySelector('[data-testid="non-lpbf-note"]')!.textContent).toContain('LPBF 실측이 아닙니다');
  });
  it('고온 곡선은 LPBF 시편을 시험한 GRX-810 만 빼고 표시된다', () => {
    expect(lpbf.filter((m) => m.elevated_temp?.length && !nonLpbfCurve(m)).map((m) => m.stable_id).sort()).toEqual(['MET-0502', 'MET-0503']);
  });
  it('가공재에는 표시하지 않는다', () => {
    expect(ALL.filter((m) => m.process !== 'LPBF').some((m) => nonLpbfProps(m).length || nonLpbfCurve(m))).toBe(false);
  });
});

describe('이름을 고친 재료의 열처리 계수', () => {
  it('H13 Hardened + Tempered 는 풀림재 계수를 쓰지 않는다', () => {
    const r = by('MET-1085').ranges!;
    expect(r.impact_strength).toMatchObject({ min: 12, typical: 18, max: 25 });
    expect(r.fracture_toughness!.typical).toBe(30);
  });
  it('이름이 바뀐 재료에 옛 이름의 계수가 남아 있지 않다', () => {
    /* H 템퍼는 냉간가공 상태라 상류의 '가공경화' 계수가 그대로 맞는다. 함수에는 H 템퍼 칸이 없다. */
    const H_TEMPER = ['MET-0105', 'MET-0154', 'MET-0156', 'MET-0158', 'MET-0160', 'MET-0166', 'MET-0168', 'MET-0195'];
    const corr = loadCorrections(process.cwd()) as any;
    const bad = Object.keys(corr.fields).filter((sid) => corr.fields[sid].name).flatMap((sid) => {
      const m = by(sid);
      if (!m) return [];
      const f = htConditionMultiplier(m) as Record<string, number>;
      return ([['fatigue_strength', 'f'], ['impact_strength', 'i'], ['fracture_toughness', 'k']] as const).filter(([p, k]) => {
        const r = m.ranges?.[p] as any;
        return String(r?.model ?? '').startsWith('ht-multiplier') && r.factor !== f[k];
      }).map(() => sid);
    });
    expect([...new Set(bad)].sort()).toEqual(H_TEMPER);
  });
});

describe('추정값의 합금 계열', () => {
  const CLASS_FAMILY: Array<[RegExp, string]> = [
    [/^(Iron-based|PH stainless|Stainless|Maraging|Martensitic|Duplex|Fe-based)/, 'Iron-based'], [/^Al-based/, 'Aluminum-based'], [/^Ti-based/, 'Titanium-based'],
    [/^Ni-based/, 'Nickel-based'], [/^Cu-based/, 'Copper-based'], [/^Co-based/, 'Cobalt-based'], [/^Mg-based/, 'Magnesium-based'],
    [/^ASM Vol\.2 Cu|^Copper\.org/, 'Copper-based'], [/^ASM Vol\.2 Mg/, 'Magnesium-based'], [/^AA \d|^Aluminum Assoc/, 'Aluminum-based'], [/^MMPDS-2018 Titanium/, 'Titanium-based'],
    [/^(ASM Vol\.1|AISI|AMS 6415)/, 'Iron-based'],
  ];
  it('다른 계열의 기준값으로 추정한 재료가 없다', () => {
    const bad = ALL.filter((m) => m.category === 'Metal').flatMap((m) => {
      const base = (m.families ?? []).filter((f) => /-based$/.test(f));
      if (!base.length) return [];
      return (['fatigue_strength', 'impact_strength', 'fracture_toughness'] as const).flatMap((p) => {
        const src = /^(?:class|family):(.+)/.exec((m.ranges?.[p] as any)?.provenance ?? '')?.[1];
        const want = src && CLASS_FAMILY.find(([re]) => re.test(src))?.[1];
        return want && !base.includes(want) ? [`${m.stable_id} ${m.name} ${p}: ${src}`] : [];
      });
    });
    expect(bad).toEqual([]);
  });
  it('하위분류 이름 속의 ph 를 석출경화 스테인리스로 읽지 않는다', () => {
    expect(by('MET-0905').ranges!.impact_strength).toMatchObject({ typical: 22, provenance: 'class:Ti-based' });
    expect(htConditionMultiplier({ name: 'MP35N', heat_treatment: 'Annealed', subcategory: 'Cobalt Alloy - Multiphase' }).condTag).toBe('solution annealed');
  });
  it('조건의 숫자를 합금 번호로 읽지 않는다', () => {
    expect(htConditionMultiplier({ name: 'AISI 4340 — Q+T (315°C)', heat_treatment: 'Q+T', subcategory: 'Alloy Steel' }).condTag).toMatch(/low-temper/);
    expect(by('MET-1044').ranges!.fracture_toughness).toMatchObject({ typical: 24, provenance: 'class:AA 2xxx Al-Cu' });
    expect(htConditionMultiplier({ name: 'C26000 — Annealed', heat_treatment: 'Annealed', subcategory: 'Copper - Brass (Cu-Zn)' }).condTag).toBe('annealed (soft)');
  });
});
