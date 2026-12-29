/*
 * 검색창 — 재료군 · 공정 낱말과 한글 이름, 조건 검색의 이음말 · 단위.
 * 고치기 전: '스테인리스' · '알루미늄' 은 0건, 'aluminum' 은 알루미늄 청동만, 'ti64' 는 1건,
 * 'density<3 AND yield>400' 은 0건, 'uts>1000 ksi' 는 이름에 ksi 가 든 재료만 나왔다.
 */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { Material } from '@/lib/materials';
import { applyBaseFilters, DEFAULT_FILTERS, effectiveFilters, searchRank } from '@/hooks/useMaterialFilter';
import { groupOf, nameQueryOf } from '@/lib/search-terms';
import { applyQuery, parseQuery } from '@/lib/query-dsl';

const ALL: Material[] = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'client/public/materials.json'), 'utf8'));
const find = (search: string) => applyBaseFilters(ALL, effectiveFilters({ ...DEFAULT_FILTERS, search }));
const names = (ms: Material[]) => ms.map((m) => m.name);

describe('검색창 — 재료군 낱말', () => {
  it.each([
    ['알루미늄', /^Aluminum/, 100], ['스테인리스', /^Stainless Steel/, 80], ['스텐', /^Stainless Steel/, 80], ['티타늄', /^Titanium/, 40],
    ['구리', /^Copper/, 60], ['탄소강', /^Carbon/, 60], ['공구강', /^Tool Steel/, 30], ['니켈', /^Nickel/, 90],
  ] as const)('%s → 그 재료군의 재료가 나온다', (q, sub, atLeast) => {
    const hit = find(q);
    expect(hit.length).toBeGreaterThanOrEqual(atLeast);
    for (const m of hit) expect(m.subcategory, m.name).toMatch(sub);
  });
  it("'aluminum' 은 알루미늄 합금을 보이고, 이름에 그 낱말이 든 재료도 남긴다", () => {
    const hit = names(find('aluminum'));
    expect(hit).toContain('AA 6061 — T6');
    expect(hit).toContain('Aluminum Bronze C61400');
    const rank = (name: string) => searchRank.get(find('aluminum').find((m) => m.name === name)!.id)!.rank;
    expect(rank('AA 6061 — T6'), '재료군의 재료가 먼저').toBeLessThan(rank('Aluminum Bronze C61400'));
  });
  it('재료군으로 맞은 재료는 이름이 맞은 것처럼 표시하지 않는다', () => {
    const hit = find('알루미늄');
    expect(searchRank.get(hit[0].id)?.field).toBe('group');
  });
  it('폴리머 · 세라믹 · 복합재와 공정도 낱말로 찾는다', () => {
    expect(find('폴리머').every((m) => m.category === 'Polymer')).toBe(true);
    expect(find('세라믹').length).toBeGreaterThan(30);
    expect(find('lpbf').every((m) => m.process === 'LPBF')).toBe(true);
    expect(find('lpbf').length).toBeGreaterThan(100);
  });
  it('낱말이 정확히 같을 때만 재료군으로 본다 — 검색 범위는 이름 · 별칭 그대로다', () => {
    expect(groupOf('알루미늄 6061')).toBeNull();
    expect(groupOf('stainles')).toBeNull();
    expect(find('xyzzy')).toEqual([]);
  });
});

describe('검색창 — 한글 이름과 줄임말', () => {
  it('한글로 부르는 합금 이름을 영문으로 바꿔 찾는다', () => {
    expect(nameQueryOf('인코넬 718')).toBe('inconel 718');
    expect(nameQueryOf('인코넬718')).toBe('inconel 718');
    expect(names(find('인코넬 718')).every((n) => /718/.test(n))).toBe(true);
    expect(find('인코넬 718').length).toBeGreaterThan(5);
    expect(names(find('하스텔로이')).every((n) => /Hastelloy/i.test(n))).toBe(true);
  });
  it("'ti64' 는 Ti-6Al-4V 전부를 찾는다", () => {
    expect(find('ti64').length).toBe(find('Ti6Al4V').length);
    expect(find('ti64').length).toBeGreaterThan(10);
  });
  it('바꿀 것이 없는 검색어는 그대로 둔다', () => {
    expect(nameQueryOf(' SUS304 ')).toBe('sus304');
  });
});

describe('조건 검색 — 이음말과 단위', () => {
  it('AND 는 버리고 두 조건을 함께 건다', () => {
    const joined = parseQuery('density<3 AND yield>400'), plain = parseQuery('density<3 yield>400');
    expect(joined.errors).toEqual([]);
    expect(names(applyQuery(ALL, joined))).toEqual(names(applyQuery(ALL, plain)));
    expect(applyQuery(ALL, joined).length).toBeGreaterThan(5);
  });
  it('OR 는 쓸 수 없다고 알린다', () => {
    expect(parseQuery('yield>400 OR uts>500').errors[0].reason).toMatch(/OR/);
  });
  it('다른 단위는 이름 검색어로 삼키지 않고 까닭을 알린다', () => {
    const p = parseQuery('uts>1000 ksi');
    expect(p.errors).toEqual([{ token: 'ksi', reason: "단위 'ksi' 는 읽지 않습니다 — MPa 값으로 넣으세요" }]);
    expect(names(applyQuery(ALL, p))).toEqual(names(applyQuery(ALL, parseQuery('uts>1000'))));
  });
  it('그 물성의 단위를 그대로 붙인 것은 조용히 받는다', () => {
    expect(parseQuery('uts>1000 MPa').errors).toEqual([]);
    expect(parseQuery('uts>1000 MPa').constraints).toHaveLength(1);
    for (const q of ['density<3 g/cm3', 'k>20 w/mk', 'temp>300 degC', 'price<50 usd']) expect(parseQuery(q).errors, q).toEqual([]);
  });
});
