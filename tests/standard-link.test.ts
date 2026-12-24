/*
 * 규격 · 장·절 · 도구 링크 게이트. 글에 번호만 적고 링크가 빠지거나, 없는 자리로 보내는 일을 막는다.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { STANDARD_LINKS, splitGuideText, splitStandards } from '@/lib/standard-link';
import { TOOL_IDS } from '@/pages/Tools';
import { readGuideSourceParts } from '../scripts/lib/guide-sources.mjs';

const glossary = JSON.parse(fs.readFileSync('data/glossary.json', 'utf8')).terms as Record<string, { related?: string[] }>;
const articles = JSON.parse(fs.readFileSync('data/glossary-articles.json', 'utf8')).articles as Record<string, { sections: Array<{ body: string; table?: { rows: string[][] } }>; refs: string[] }>;
const src = readGuideSourceParts().map((p: { src: string }) => p.src).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');

const links = (text: string) => splitGuideText(text, new Set()).filter((p) => p.kind !== 'text').map((p) => [p.s, 'href' in p ? p.href : '']);

describe('글 속의 번호 → 링크', () => {
  it('장과 절', () => {
    expect(links('Ch.15~17 에서 다룬다. 14.4–14.6절의 표, 15.4절을 본다.')).toEqual([
      ['Ch.15', '/guide/ch15'], ['17', '/guide/ch17'], ['14.4', '/guide/ch14#14.4'], ['14.6절', '/guide/ch14#14.6'], ['15.4절', '/guide/ch15#15.4'],
    ]);
  });
  it('절이 붙지 않은 숫자는 물성값일 수 있어 건드리지 않는다', () => {
    expect(links('전이를 7.3, 문턱을 5.3 에서 찾았고 12.4 MPa 다. MMPDS Ch.3')).toEqual([]);
  });
  it('규격 번호의 여러 표기', () => {
    const std = (t: string) => splitStandards(t).filter((p) => p.kind === 'standard').map((p) => p.s);
    expect(std('ASTM E8/E8M · ISO 6892-1:2019')).toEqual(['ASTM E8/E8M', 'ISO 6892-1:2019']);
    expect(std('ASTM E10 (Brinell) · E92 (Vickers) · E18 (Rockwell)')).toEqual(['ASTM E10', 'E92', 'E18']);
    expect(std('SAE AMS 2750H, ASM Handbook Vol.4A')).toEqual(['AMS 2750H', 'ASM Handbook Vol.4A']);
    expect(std('Nature 436 (2005) E21')).toEqual([]);
  });
  it('조각을 이으면 원문이다', () => {
    const t = '인장(17.2절)은 ASTM E8 로, 경도는 E18 로 잰다. Ch.13·16.5절';
    expect(splitGuideText(t, new Set()).map((p) => p.s).join('')).toBe(t);
  });
  it('규격은 한 장에서 처음 한 번만 잇는다', () => {
    const seen = new Set<string>();
    expect([...splitGuideText('ASTM E8', seen), ...splitGuideText('ASTM E8', seen)].map((p) => p.kind)).toEqual(['standard', 'text']);
  });
});

describe('링크가 닿는 자리', () => {
  it('규격 주소는 https 이고 겹치는 이름이 없다', () => {
    expect(Object.entries(STANDARD_LINKS).filter(([, u]) => !/^https:\/\/\S+$/.test(u))).toEqual([]);
  });
  it('글에 적은 절이 가이드에 있다', () => {
    const headings = new Set(Array.from(src.matchAll(/<H3>(?:<[^>]*>\s*)*(\d+\.\d+)/g), (m) => m[1]));
    const text = src + Object.values(articles).flatMap((a) => a.sections.flatMap((s) => [s.body, ...(s.table?.rows.flat() ?? [])])).join('\n');
    const used = splitGuideText(text, new Set()).flatMap((p) => (p.kind === 'guide' && p.href.includes('#') ? [p.href.split('#')[1]] : []));
    expect(used.length).toBeGreaterThan(50);
    expect(used.filter((no) => !headings.has(no))).toEqual([]);
  });
  it('계산 도구마다 본문에서 가는 링크가 있다', () => {
    expect(TOOL_IDS.filter((id) => !src.includes(`tool('${id}'`) && !src.includes(`calc=${id}`))).toEqual([]);
  });
  it('어느 용어에서도 닿지 않는 용어가 없다', () => {
    const reached = new Set(Object.values(glossary).flatMap((t) => t.related ?? []));
    expect(Object.keys(glossary).filter((k) => !reached.has(k) || !glossary[k].related?.length)).toEqual([]);
  });
});
