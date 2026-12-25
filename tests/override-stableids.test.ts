/*
 * R226p Phase 1 — name-regex override → stable_id 이관 게이트.
 * (1) 라이브 build-materials 에 regex namePattern 매칭 없음, (2) 3 override 파일이 stableIds 사용,
 * (3) 모든 stableId 가 레지스트리에 실재(stale/오타 ID 차단 — corrections-schema 와 동형 견고성).
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const regIds = new Set<string>();
const REG = path.join(ROOT, 'data', 'registry', 'entries');
for (const cc of fs.readdirSync(REG)) for (const fn of fs.readdirSync(path.join(REG, cc))) regIds.add(fn.replace(/\.json$/, ''));

// 복수 stableIds (구 regex namePattern) 파일
const FILES: Array<[string, string]> = [
  ['data/r199-stainless-overrides.json', 'overrides'],
  ['data/r199-source-urls.json', 'mappings'],
  ['data/r205-reliability-overrides.json', 'overrides'],
  ['data/r173-handbook-sources.json', 'patches'],       // R226p Phase 3
  ['data/r191-proprietary-alloys.json', 'patterns'],    // R226p Phase 3
];
// 단수 stableId (구 exact-name) 파일 — R226p Phase 2
const SINGLE_FILES: Array<[string, string]> = [
  ['data/r173-range-overrides.json', 'overrides'],
  ['data/r214-fatigue-overrides.json', 'overrides'],
];

describe('R226p — override name-regex → stable_id', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'build-materials.mjs'), 'utf8');

  it('build-materials 라이브 경로에 new RegExp(namePattern) / exact-name find 매칭 없음', () => {
    expect(src.match(/new RegExp\((?:ov|map)\.namePattern\)/g) || []).toEqual([]);
    // R173-range·R214 의 구 exact-name 매칭도 제거됨 (stable_id 매칭으로 대체)
    expect(src.match(/all\.find\(m => m\.name === ov\.name\)/g) || []).toEqual([]);
    expect(src.match(/byName\.get\(ov\.name\)/g) || []).toEqual([]);
  });

  it('Phase 4 — 인라인 값-변조 name-regex/substring 라이브 잔재 없음 (nameHit/stableIds 로 대체)', () => {
    // 구 인라인 regex 리터럴이 소스에서 완전히 제거됨 (이제 JSON _namePattern_ref 에만 존재)
    expect(src.includes('/\\b304\\b|\\b316\\b|\\b321\\b|\\b347\\b/.test')).toBe(false);
    expect(src.includes('/foam|honeycomb|cellular/i.test(m.name')).toBe(false);
    expect(src.includes('/foam|honeycomb|aerogel/i.test(m.name')).toBe(false);
    expect(src.includes('/x-?750/i.test(m.name')).toBe(false);
    // 4개 인라인 블록이 nameHit(stable_id) 사용
    for (const k of ['austenitic_impact', 'cellular_metal_fatigue', 'cellular_nonmetal_fatigue', 'x750_fatigue_cap'])
      expect(src.includes(`nameHit('${k}'`)).toBe(true);
    // R146 cost 는 stableIds 매칭 (구 name.includes(sub) 라이브 루프 제거)
    expect(src.includes('new Set(info.stableIds')).toBe(true);
  });

  it('data/r226p-inline-overrides.json — 모든 stableId 실재 + _namePattern_ref 보존', () => {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'r226p-inline-overrides.json'), 'utf8'));
    const stale: string[] = [];
    for (const [k, v] of Object.entries<any>(doc)) {
      if (k.startsWith('_')) continue;
      expect(typeof v._namePattern_ref).toBe('string');   // 캡처·문서용 regex 참조 보존
      for (const sid of (v.stableIds || [])) if (!regIds.has(sid)) stale.push(sid);
    }
    expect(stale).toEqual([]);
  });

  it('data/metal-prices.json — 모든 ID 실재 · 같은 표 안에서 중복 없음 · 단가는 양수', () => {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'metal-prices.json'), 'utf8'));
    for (const kind of ['raw', 'powder']) {
      const ids = doc[kind].flatMap((g: any) => g.stableIds);
      expect(ids.filter((s: string) => !regIds.has(s))).toEqual([]);
      expect(new Set(ids).size).toBe(ids.length);
      expect(doc[kind].filter((g: any) => !(g.price > 0)).map((g: any) => g.label)).toEqual([]);
    }
  });

  it('data/cost-verified-q2-2026.json — stableIds 매칭 (활성 match_substring 없음)', () => {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cost-verified-q2-2026.json'), 'utf8'));
    const stale: string[] = [];
    for (const info of Object.values<any>(doc.prices || {})) {
      expect(info.match_substring).toBeUndefined();   // _match_substring_ref 로 이동
      for (const sid of (info.stableIds || [])) if (!regIds.has(sid)) stale.push(sid);
    }
    expect(stale).toEqual([]);
  });

  for (const [rel, key] of FILES) {
    it(`${rel} — 항목이 stableIds 사용 + 모든 ID 실재`, () => {
      const doc = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
      const arr = doc[key] || [];
      const noNamePattern = arr.filter((o: any) => o.namePattern);   // 활성 namePattern 필드 잔존 금지
      expect(noNamePattern).toEqual([]);
      const stale: string[] = [];
      for (const o of arr) for (const sid of (o.stableIds || [])) if (!regIds.has(sid)) stale.push(sid);
      expect(stale).toEqual([]);
    });
  }

  for (const [rel, key] of SINGLE_FILES) {
    it(`${rel} — 단수 stableId 실재 (부여된 것만; 미부여=no-op 허용)`, () => {
      const doc = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
      const stale = (doc[key] || []).filter((o: any) => o.stableId && !regIds.has(o.stableId)).map((o: any) => o.stableId);
      expect(stale).toEqual([]);
    });
  }
});
