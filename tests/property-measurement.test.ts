/*
 * 물성 → 측정 연결 게이트. 표에 값이 나오는 기계·물리 물성은 모두 측정 정보와 용어 문서를 갖고,
 * 가리키는 절과 용어 문서가 실재하며, 1장 카드가 빠짐없이 연결된다.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { MECHANICAL_PROPERTIES, PHYSICAL_PROPERTIES } from '@/lib/materials';
import { PROPERTY_TERM } from '@/lib/property-glossary';
import { MEASUREMENT_SECTION, PROPERTY_MEASUREMENT, measurementOfTerm } from '@/lib/property-measurement';
import { readGuideSourceParts } from '../scripts/lib/guide-sources.mjs';

const articles = JSON.parse(fs.readFileSync('data/glossary-articles.json', 'utf8')).articles as Record<
  string, { sections: Array<{ heading: string; body: string; table?: { headers: string[]; rows: string[][] } }> }>;

describe('물성과 측정 방법의 연결', () => {
  const src = readGuideSourceParts().map((p: { src: string }) => p.src).join('\n');

  it('표의 기계·물리 물성은 모두 측정 정보가 있다', () => {
    const keys = [...MECHANICAL_PROPERTIES, ...PHYSICAL_PROPERTIES].map((p) => String(p.key));
    expect(keys.filter((k) => !PROPERTY_MEASUREMENT[k])).toEqual([]);
    expect(Object.keys(PROPERTY_MEASUREMENT).filter((k) => !keys.includes(k))).toEqual([]);
  });

  it('가리키는 측정 절이 가이드에 있다', () => {
    const headings = new Set(Array.from(src.matchAll(/<H3>(?:<[^>]*>\s*)*(\d+\.\d+)/g), (m) => m[1]));
    const used = Object.values(PROPERTY_MEASUREMENT).flatMap((m) => m.sections);
    expect(used.filter((no) => !headings.has(no) || !MEASUREMENT_SECTION[no])).toEqual([]);
  });

  it('용어 문서마다 조건별 차이 표가 있다', () => {
    expect(Object.keys(PROPERTY_MEASUREMENT).filter((k) => !PROPERTY_TERM[k])).toEqual([]);
    const bad = Object.values(PROPERTY_TERM).filter((slug) => {
      const t = articles[slug].sections.find((s) => s.table?.headers.join() === '바꾸는 것,숫자에 생기는 일,비교하려면')?.table;
      return !t || t.rows.length < 3 || t.rows.some((r) => r.length !== 3 || r.some((c) => !c)) || !measurementOfTerm(slug);
    });
    expect(bad).toEqual([]);
  });

  it('1장 카드가 측정 정보가 있는 물성을 모두 다룬다', () => {
    const cards = Array.from(fs.readFileSync('client/src/pages/guide/chapters/ch1.tsx', 'utf8').matchAll(/propKey="([^"]+)"/g), (m) => m[1]);
    expect([...cards].sort()).toEqual(Object.keys(PROPERTY_MEASUREMENT).sort());
  });
});
