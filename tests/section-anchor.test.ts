/* 가이드 절 앵커 — 도구·본문이 거는 #12.5 형식이 실제 절 제목으로 풀리는지. */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { resolveSection } from '@/pages/guide/ChapterSubToc';
import { HEADING_ENTRIES } from '@/pages/guide/index-derived';
import { readGuideSourceParts } from '../scripts/lib/guide-sources.mjs';

const items = (ch: string) => HEADING_ENTRIES.filter((e) => e.ch === ch && e.section).map((e, i) => ({ id: `s-${i}`, text: e.section! }));
const text = (ch: string, hash: string) => { const l = items(ch); return l.find((i) => i.id === resolveSection(l, hash))?.text; };

describe('절 앵커', () => {
  it('절 번호는 그 절로, 하위 절만 있으면 첫 하위 절로 간다', () => {
    expect(text('ch5', '#5.4.1')).toMatch(/^5\.4\.1 /);
    expect(text('ch16', '#16.3')).toMatch(/^16\.3 /);
    expect(text('ch17', '#17.1')).toMatch(/^17\.1 /);
    expect(text('ch16', '#16.99')).toBeUndefined();
    expect(text('ch16', '#%E0%A4%A')).toBeUndefined();
  });
  it('본문과 도구가 거는 절 번호가 모두 있다', () => {
    const root = path.join(process.cwd(), 'client/src');
    const src = [...readGuideSourceParts().map((p: { src: string }) => p.src), ...(fs.readdirSync(root, { recursive: true }) as string[])
      .filter((f) => /\.tsx?$/.test(f)).map((f) => fs.readFileSync(path.join(root, f), 'utf8'))].join('\n');
    const links = [...src.matchAll(/\/guide\/(ch\d+)#(\d[\d.]*)/g)].map((m) => [m[1], m[2]]);
    for (const m of src.matchAll(/(?:guideLabel="Guide |\bsec\(')((\d+)\.\d[\d.]*)/g)) links.push([`ch${m[2]}`, m[1]]);
    expect(links.length).toBeGreaterThan(40);
    expect([...src.matchAll(/\bsec\('(?!\d+(?:\.\d+)*')[^']*'/g)].map((m) => m[0])).toEqual([]);
    expect(links.filter(([ch, n]) => !text(ch, `#${n}`))).toEqual([]);
  });
});
