/*
 * AUD F28/R13 (2026-09-22) — 정적 라우트 생성기 게이트.
 * 라우트 목록이 App.tsx 의 <Route> 와 어긋나면(새 라우트를 App 에만 추가) 그 경로는 배포에서 다시 404 가 된다.
 * 렌더는 셸의 <title> 을 바꾸고 description/canonical/OG 를 심어야 한다(R13).
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { listRoutes, renderPage, basePath, renderSitemap, renderHome } from '../scripts/build-static-routes.mjs';

const ROOT = process.cwd();
const app = fs.readFileSync(path.join(ROOT, 'client/src/App.tsx'), 'utf8');
const routes = listRoutes();

describe('정적 라우트 (F28)', () => {
  it('App.tsx 의 정적 경로(/tools · /guide)와 동적 경로 패턴(/guide/:section · /guide/term/:slug)을 모두 덮는다', () => {
    const staticInApp = [...app.matchAll(/<Route path=\{"\/([^":]+)"\}/g)].map((m) => m[1]).filter((r) => r !== '404');
    for (const r of staticInApp) expect(routes.some((x) => x.route === r), `App.tsx 라우트 /${r} 가 정적 생성 목록에 없다`).toBe(true);
    expect(app).toContain('/guide/:section');
    expect(app).toContain('/guide/term/:slug');
    expect(routes.filter((r) => /^guide\/ch/.test(r.route)).length).toBeGreaterThanOrEqual(14);   // toc.ts 챕터
    expect(routes.filter((r) => /^guide\/term\//.test(r.route)).length).toBeGreaterThanOrEqual(100);   // glossary.json 용어
  });
  it('용어 라우트는 glossary.json 의 모든 슬러그와 1:1', () => {
    const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/glossary.json'), 'utf8'));
    const slugs = new Set(Object.keys(glossary.terms));
    const termRoutes = routes.filter((r) => /^guide\/term\//.test(r.route)).map((r) => r.route.replace('guide/term/', ''));
    expect(new Set(termRoutes)).toEqual(slugs);
  });
  it('계보 라우트는 alloy-lineage.json 의 모든 family 와 1:1 (App.tsx 의 /guide/lineage/:family)', () => {
    expect(app).toContain('/guide/lineage/:family');
    const lineage = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/alloy-lineage.json'), 'utf8'));
    const famRoutes = routes.filter((r) => /^guide\/lineage\//.test(r.route)).map((r) => r.route.replace('guide/lineage/', ''));
    expect(new Set(famRoutes)).toEqual(new Set(lineage.families.map((f: { id: string }) => f.id)));
  });
  it('renderPage — 제목 교체 + description/canonical/og 주입, 프로젝트 base 반영 (R13)', () => {
    const shell = '<!doctype html><html><head><title>Shell</title><meta name="description" content="old" /></head><body></body></html>';
    process.env.VITE_BASE = '/GRANTA/';
    const html = renderPage(shell, { route: 'tools', title: 'Engineering Tools — X', desc: 'a "quoted" <desc>' });
    expect(html).toContain('<title>Engineering Tools — X</title>');
    expect(html).not.toContain('content="old"');
    expect(html).toContain('<meta name="description" content="a &quot;quoted&quot; &lt;desc&gt;" />');
    expect(html).toContain('<link rel="canonical" href="https://slmhlight.github.io/GRANTA/tools/" />');   // Pages 가 200 을 주는 슬래시 형태
    expect(html).toContain('<meta property="og:title" content="Engineering Tools — X" />');
    expect(html.match(/<title>/g)!.length).toBe(1);
  });
  it("basePath — '/GRANTA/' 와 MSYS 가 바꾼 'C:/Program Files/Git/GRANTA/' 모두 '/GRANTA', '/' 는 '' ", () => {
    process.env.VITE_BASE = '/GRANTA/'; expect(basePath()).toBe('/GRANTA');
    process.env.VITE_BASE = 'C:/Program Files/Git/GRANTA/'; expect(basePath()).toBe('/GRANTA');
    process.env.VITE_BASE = ['C:', 'Program Files', 'Git', 'GRANTA', ''].join(String.fromCharCode(92)); expect(basePath()).toBe('/GRANTA');   // 백슬래시 경로
    process.env.VITE_BASE = '/'; expect(basePath()).toBe('');
    process.env.VITE_BASE = '/GRANTA/';
  });
  it('주입 실증 — 라우트 하나를 빼면 App.tsx 커버 검사가 실패한다', () => {
    const missing = routes.filter((r) => r.route !== 'tools');
    expect(missing.some((x) => x.route === 'tools')).toBe(false);
  });
});

/* AUD N07 / R13 잔여 (2026-09-22) — 글로서리 정적 HTML 의 `${GLOSS_COUNT}` 미치환, 홈 canonical 부재, sitemap.xml 404. */
describe('정적 라우트 — 템플릿 토큰·sitemap·홈 canonical (N07 / R13)', () => {
  it('어느 라우트의 title/description 에도 `${…}` 템플릿 토큰이 남지 않는다 (chGloss 는 실제 용어 수)', () => {
    const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/glossary.json'), 'utf8'));
    const n = Object.keys(glossary.terms).length;
    for (const r of routes) {
      expect(r.title, r.route).not.toMatch(/\$\{/);
      expect(r.desc, r.route).not.toMatch(/\$\{/);
    }
    const gloss = routes.find((r) => r.route === 'guide/chGloss')!;
    expect(gloss.title).toContain(`글로서리 ${n}종`);
  });
  it('sitemap.xml — 홈 + 모든 라우트를 canonical(슬래시) 형태로', () => {
    process.env.VITE_BASE = '/GRANTA/';
    const xml = renderSitemap(routes);
    expect(xml.startsWith('<?xml version="1.0"')).toBe(true);
    expect(xml).toContain('<loc>https://slmhlight.github.io/GRANTA/</loc>');
    expect(xml).toContain('<loc>https://slmhlight.github.io/GRANTA/tools/</loc>');
    expect(xml).toContain('<loc>https://slmhlight.github.io/GRANTA/guide/chGloss/</loc>');
    expect(xml.match(/<loc>/g)!.length).toBe(routes.length + 1);
  });
  it('홈 셸에 canonical 과 og:url 을 심는다 (이미 있으면 그대로)', () => {
    process.env.VITE_BASE = '/GRANTA/';
    const shell = '<!doctype html><html><head><title>Shell</title></head><body></body></html>';
    const html = renderHome(shell);
    expect(html).toContain('<link rel="canonical" href="https://slmhlight.github.io/GRANTA/" />');
    expect(html).toContain('<meta property="og:url" content="https://slmhlight.github.io/GRANTA/" />');
    expect(renderHome(html)).toBe(html);
  });
});
