// @vitest-environment jsdom
/* 영어 화면에 한국어 UI 문구가 남지 않는지 — 데이터·계산이 만드는 이름표와, 자주 쓰는 화면의 렌더 결과를 본다. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import fs from 'node:fs';
import type { ReactNode } from 'react';
import type { Material } from '@/lib/materials';
import { LanguageProvider } from '@/lib/i18n';
import { labelEn } from '@/lib/label-en';
import { SCENARIO_PRESETS, type ConfigField } from '@/lib/scenario-presets';
import { INSIGHT_GROUP_LABEL } from '@/lib/process-guidance';
import { PURPOSE_LABEL, resolveCoatingPlan } from '@/lib/coatings';
import { RISK_LABEL, VERDICT_LABEL, prenBand } from '@/lib/corrosion-guidance';
import { htCostBand, machiningCostBand } from '@/lib/welding-machinability';
import { cycleEn, noteEn, svhcEn } from '@/lib/material-notes-en';
import { suggest } from '@/lib/query-autocomplete';
import { HEAT_TREATMENT_OPTIONS } from '@/components/filter-sidebar/HeatTreatmentFilter';
import { CORR_ENV_ROWS } from '@/components/filter-sidebar/CorrosionEnvFilter';
import { decisionContext } from '@/components/material-detail/SimilarMaterialsCard';
import { ComparePanel } from '@/components/ComparePanel';
import { RadarChart, RadarConfig, DEFAULT_RADAR_AXES } from '@/components/RadarChart';
import { MaterialCards } from '@/components/MaterialCards';
import { ScenarioDialog } from '@/components/ScenarioDialog';
import { QueryConditionBuilder } from '@/components/QueryConditionBuilder';

const KO = /[가-힣]/;
const read = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ALL: Material[] = read('client/public/materials.json');
const missing = (xs: (string | undefined | null)[]) => [...new Set(xs.filter((x): x is string => !!x && KO.test(labelEn(x))))];

describe('영어 이름표', () => {
  it('설계 사례의 입력 항목과 계산 결과가 모두 영어로 바뀐다', () => {
    const left: string[] = [];
    for (const [key, s] of Object.entries(SCENARIO_PRESETS)) {
      const cfg = s.configurator;
      left.push(...missing([s.label, s.indexHint]).map((x) => `${key}: ${x}`));
      if (!cfg) continue;
      const fields: ConfigField[] = [...cfg.fields, ...(cfg.sections ?? []).flatMap((x) => x.dimFields)];
      left.push(...missing([cfg.description, ...(cfg.sections ?? []).map((x) => x.label), ...fields.flatMap((f) => [f.label, f.help, f.group, ...(f.type === 'number' ? [f.unit] : f.options.map((o) => o.label))])]).map((x) => `${key}: ${x}`));
      const base = Object.fromEntries(fields.map((f) => [f.id, f.default])) as Record<string, number | string | string[]>;
      const runs = [base, { ...base, _axis: 'weak' }, ...fields.flatMap((f) => (f.type === 'number' ? [0, f.default * 20].map((v) => ({ ...base, [f.id]: v })) : f.type === 'select' ? f.options.map((o) => ({ ...base, [f.id]: o.value })) : [{ ...base, [f.id]: f.options.map((o) => o.value) }]))];
      for (const v of runs) for (const sec of cfg.sections ?? [undefined]) {
        const r = cfg.compute({ ...v, ...Object.fromEntries((sec?.dimFields ?? []).map((f) => [f.id, f.default])) }, sec);
        const shown = [...r.summary.flatMap((x) => [x.labelEn ?? labelEn(x.label), x.valueEn ?? labelEn(x.value)]), ...(r.note ? [r.noteEn ?? r.note] : []), ...Object.values(r.fieldErrors ?? {}).map(labelEn)];
        left.push(...shown.filter((x) => KO.test(x)).map((x) => `${key}: ${x}`));
      }
    }
    expect([...new Set(left)]).toEqual([]);
  });

  it('등급 · 재료 군 · 필터 · 자동완성 이름표가 모두 영어로 바뀐다', () => {
    const profiles = read('data/process-profiles.json').machinability;
    const titles = ['selection-insights', 'corrosion-guidance', 'coating-recommendations'].flatMap((f) => Object.values(read(`data/${f}.json`).groups as Record<string, { title: string }>).map((g) => g.title));
    const bands = [0.7, 0.9, 1.02, 1.1, 1.3, 1.5, 2, 3].flatMap((f) => [machiningCostBand(f, 'Metal')?.label, htCostBand(f, 'Metal')?.label]);
    expect(missing([
      ...[profiles.metal, profiles.polymer].flatMap((g) => Object.values(g as Record<string, { label: string }>).map((x) => x.label)),
      ...titles, ...bands, ...Object.values(INSIGHT_GROUP_LABEL), ...Object.values(PURPOSE_LABEL),
      ...[...Object.values(VERDICT_LABEL), ...Object.values(RISK_LABEL)].map((x) => x.label), ...[10, 25, 35, 45].map(prenBand),
      ...HEAT_TREATMENT_OPTIONS.flatMap((o) => [o.label, o.help]), ...CORR_ENV_ROWS.flatMap((r) => [r.env, r.short, r.env.split('(')[0]]),
      ...['c', 's', 'density', 'density<'].flatMap((q) => suggest(q, q.length, { density: { p10: 1, median: 2, p90: 3 } } as never).flatMap((x) => [x.label, x.detail])),
      ...ALL.flatMap((m) => (resolveCoatingPlan(m)?.recs ?? []).map((r) => r.coating.name)),
    ])).toEqual([]);
  });

  it('재료 데이터의 사용 한계 · 용도 · 열처리 · 규제 문구가 모두 영어로 바뀐다', () => {
    const left = ALL.flatMap((m) => [
      ...[m.meta?.limitations, m.meta?.anisotropy_note, m.meta?.applications as string | undefined, m.elevated_temp_src, m.heat_treatment].filter((x) => x != null).map((x) => noteEn(String(x))),
      ...(m.meta?.datasheets ?? []).map((d) => cycleEn(d.cycle ?? '')), ...(m.svhc_concerns ?? []).map(svhcEn),
    ]).filter((x) => KO.test(x));
    expect([...new Set(left)]).toEqual([]);
  });

  it('유사 재료의 비교 문구가 영어로 나온다', () => {
    const metals = ALL.filter((m) => m.category === 'Metal').slice(0, 60);
    const chips = metals.flatMap((a) => metals.map((b) => decisionContext(a, b, true))).flatMap((c) => [c.machChip, c.weldChip, c.costChip, c.candGroupTitle]);
    expect([...new Set(chips.filter((x) => x && KO.test(x)))]).toEqual([]);
  });
});

describe('영어 화면 렌더', () => {
  beforeEach(() => localStorage.setItem('am_lang', 'en'));
  afterEach(() => { cleanup(); localStorage.clear(); });
  const mats = ['MET-0952', 'MET-0218', 'MET-1082'].map((s) => ALL.find((m) => m.stable_id === s)!);
  const noop = () => {};
  const korean = (ui: ReactNode) => {
    render(<LanguageProvider>{ui}</LanguageProvider>);
    const html = document.body.innerHTML.replace(/<!--.*?-->/g, '');
    return [...new Set(html.match(/[^<>"]*[가-힣][^<>"]*/g) ?? [])];
  };

  it('비교 창', () => {
    expect(korean(<ComparePanel materials={mats} onRemove={noop} onClose={noop} onClear={noop} />)).toEqual([]);
  });
  it('카드 목록과 결과 없음 안내', () => {
    const props = { selectedId: null, compareList: [], onSelect: noop, onToggleCompare: noop, onResetFilters: noop, activeFilterCount: 2, searchQuery: 'x' };
    expect(korean(<><MaterialCards materials={mats} {...props} /><MaterialCards materials={[]} {...props} /></>)).toEqual([]);
  });
  it('레이더 차트와 설정', () => {
    expect(korean(<><RadarChart series={[{ id: 'a', name: 'A', color: '#000', material: mats[0] }]} axes={DEFAULT_RADAR_AXES} allMaterials={mats} normalizeBase="family3" /><RadarConfig axes={DEFAULT_RADAR_AXES} onAxesChange={noop} normalizeBase="family3" onNormalizeChange={noop} /></>)).toEqual([]);
  });
  it('설계 사례 대화상자', () => {
    expect(Object.keys(SCENARIO_PRESETS).flatMap((k) => { const r = korean(<ScenarioDialog scenarioKey={k as never} open onOpenChange={noop} />); cleanup(); return r; })).toEqual([]);
  });
  it('조건 추가 버튼', () => {
    expect(korean(<QueryConditionBuilder value="" onAdd={noop} stats={null} />)).toEqual([]);
  });
});
