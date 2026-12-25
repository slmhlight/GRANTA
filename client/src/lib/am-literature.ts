/* LPBF 논문 실측(data/am-literature.json → material.literature)과, LPBF 재료에 실린 값이 어디서 왔는지의 판정. */
import type { Material } from './materials';
import { propRange, propValue } from './materials';

export interface LiteratureRow {
  study: string;
  doi: string;
  value: number;
  /** main 만 비교 범위에 들어간다. */
  group: 'main' | 'as-built' | 'polished' | 'other';
  location: string;
  heat_treatment: string;
  surface?: string;
  orientation?: string;
  R?: number;
  cycles?: number;
  loading?: string;
  n?: number;
  machine?: string;
  standard?: string;
  as_printed?: string;
  excluded?: string;
}

export interface LiteratureRecord {
  property: string;
  unit: string;
  /** 고온 물성일 때의 시험 온도(°C). */
  temp_C?: number;
  note: string;
  rows: LiteratureRow[];
}

const span = (rows: LiteratureRow[]): [number, number] | null =>
  rows.length ? [Math.min(...rows.map((r) => r.value)), Math.max(...rows.map((r) => r.value))] : null;

export function summarizeLiterature(rec: LiteratureRecord, shown: number | null) {
  const main = rec.rows.filter((r) => r.group === 'main');
  const range = span(main)!;
  const asBuilt = span(rec.rows.filter((r) => r.group === 'as-built'));
  return {
    range,
    asBuilt,
    studies: new Set(main.map((r) => r.doi)).size,
    verdict: shown == null ? null : shown > range[1] ? 'above' as const : shown < range[0] ? 'below' as const : 'within' as const,
    aboveAsBuilt: shown != null && asBuilt != null && shown > asBuilt[1],
  };
}

/** 앱이 이 물성(고온이면 그 온도)의 대표값으로 보여 주는 숫자. */
export function shownValue(m: Material, rec: LiteratureRecord): number | null {
  if (rec.temp_C == null) return propValue(m, rec.property);
  const pt = m.elevated_temp?.find((e) => e.temp === rec.temp_C);
  return (rec.property === 'uts' ? pt?.uts : pt?.ys) ?? null;
}

export type NonLpbfOrigin = 'handbook' | 'estimated' | 'wrought';

const SAFETY_PROPS = ['fatigue_strength', 'impact_strength', 'fracture_toughness'] as const;

/** LPBF 금속의 피로·충격·파괴인성 가운데 LPBF 시험값이 아닌 것. 데이터시트로 교정된 값(provenance '교정:')은 뺀다. */
export function nonLpbfProps(m: Material): Array<{ key: string; origin: NonLpbfOrigin }> {
  if (m.process !== 'LPBF' || m.category !== 'Metal') return [];
  return SAFETY_PROPS.flatMap((key) => {
    const r = propRange(m, key);
    if (!r || r.typical == null || r.confidence === 'measured' || /^교정:/.test(r.provenance ?? '')) return [];
    return [{ key, origin: r.confidence === 'handbook' ? 'handbook' as const : 'estimated' as const }];
  });
}

export function nonLpbfCurve(m: Material): NonLpbfOrigin | null {
  if (m.process !== 'LPBF' || m.category !== 'Metal' || !m.elevated_temp?.length || m.elevated_temp_lpbf) return null;
  return /^핸드북 typical/.test(m.elevated_temp_src ?? '') ? 'handbook' : 'wrought';
}
