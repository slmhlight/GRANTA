/* 가이드 절 앵커 — 도구·본문이 거는 #16.5.1 형식이 실제 절 제목으로 풀리는지. */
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
    expect(text('ch16', '#16.5.1')).toMatch(/^16\.5\.1 /);
    expect(text('ch16', '#16.3')).toMatch(/^16\.3[ .]/);
    expect(text('ch16', '#16.99')).toBeUndefined();
    expect(text('ch16', '#%E0%A4%A')).toBeUndefined();
  });
  it('본문과 도구가 거는 절 번호가 모두 있다', () => {
    const dir = path.join(process.cwd(), 'client/src/pages/tools');
    const src = [...readGuideSourceParts().map((p: { src: string }) => p.src), ...fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))].join('\n');
    const links = [...src.matchAll(/\/guide\/(ch\d+)#(\d[\d.]*)/g)].map((m) => [m[1], m[2]]);
    for (const m of src.matchAll(/guide(?:="\/guide\/(ch\d+)")? ?guideLabel="Guide ([\d.]+)/g)) links.push([m[1] ?? 'ch16', m[2]]);
    for (const m of src.matchAll(/^\s*guideLabel="Guide ([\d.]+)/gm)) links.push(['ch16', m[1]]);
    expect(links.length).toBeGreaterThan(10);
    expect(links.filter(([ch, n]) => !text(ch, `#${n}`))).toEqual([]);
  });
});
