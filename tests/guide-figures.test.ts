/*
 * 가이드 장 도표 게이트 — 본문이 부르는 <GuideFigure id caption> 마다 PNG 가 있고,
 * 캡션은 "그림 · " 으로 시작하며 첫 문장(img alt·확대 제목)이 80자 이하다.
 * 런타임은 PNG 가 없으면 조용히 null 을 그려 도표가 사라지므로 여기서 잡는다.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { readGuideSourceParts } from '../scripts/lib/guide-sources.mjs';
import { captionHead } from '@/pages/guide/ZoomFigure';

const ASSETS = path.join(process.cwd(), 'client/src/assets/guide');

describe('가이드 장 도표', () => {
  const uses: Array<{ where: string; id: string; caption: string | null }> = [];
  for (const { rel, src } of readGuideSourceParts()) {
    for (const m of src.matchAll(/<GuideFigure\b([^>]*?)\/>/gs)) {
      const id = m[1].match(/\bid="([^"]+)"/)?.[1] ?? '';
      const caption = m[1].match(/\bcaption="([^"]+)"/)?.[1] ?? null;
      uses.push({ where: rel, id, caption });
    }
  }

  it('부르는 도표는 모두 PNG 가 있다', () => {
    const missing = uses.filter((u) => !u.id || !fs.existsSync(path.join(ASSETS, `${u.id}.png`))).map((u) => `${u.where}: ${u.id || '(id 없음)'}`);
    expect(missing).toEqual([]);
  });

  it('캡션은 문자열 그대로 "그림 · " 으로 시작하고 첫 문장이 80자 이하다', () => {
    const bad = uses.filter((u) => !u.caption || !u.caption.startsWith('그림 · ') || captionHead(u.caption).length > 80)
      .map((u) => `${u.where}: ${u.id} — ${u.caption ? captionHead(u.caption) : '(caption 이 문자열 속성이 아님)'}`);
    expect(bad).toEqual([]);
  });

  it('같은 도표 id 를 두 번 부르지 않는다', () => {
    const ids = uses.map((u) => u.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});
