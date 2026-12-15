// @vitest-environment jsdom
/*
 * 계보 지도·family 페이지 — 사용자가 고른 합금에서 근거와 LPBF 재료 링크까지 닿는지.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, within } from '@testing-library/react';
import { Router, Route } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import fs from 'node:fs';
import path from 'node:path';
import { LineageMap } from '@/pages/guide/LineageMap';
import GuideLineagePage from '@/pages/guide/GuideLineagePage';
import ch15Body from '@/pages/guide/chapters/ch15';
import { LineageLink } from '@/components/material-detail/LineageLink';
import { LINEAGE } from '@/lib/alloy-lineage';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const withRouter = (ui: React.ReactNode, at = '/guide/ch16') => {
  const { hook } = memoryLocation({ path: at });
  return render(<Router hook={hook}>{ui}</Router>);
};
const panel = () => screen.getByTestId('lineage-panel');
const hrefs = (el: HTMLElement) => within(el).queryAllByRole('link').map((a) => a.getAttribute('href'));
const freeze = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/registry-id-freeze.json'), 'utf8'));
const legacyOf = (stable: string) => Object.entries(freeze.map as Record<string, string>).find(([, s]) => s === stable)?.[0];

describe('계보 지도', () => {
  it('노드를 누르면 인용 근거·갈라진 이유·LPBF 재료의 탐색기 링크가 열린다', () => {
    withRouter(<LineageMap />);
    fireEvent.click(screen.getByRole('button', { name: '1962 Inconel 718' }));
    const p = panel();
    expect(p.textContent).toContain('US Patent 3,046,108 등록 — Inconel 718 탄생');
    expect(p.textContent).toContain('Waspaloy 용접 균열');
    expect(p.textContent).toContain('Inconel 625');
    // 718 → LEAP 노즐 → LPBF 718: 후손 갈래가 패널의 "이어진 갈래"에 오고, 노즐 노드를 고르면 LPBF 재료 링크가 열린다
    fireEvent.click(screen.getByRole('button', { name: '2015 LEAP 노즐' }));
    expect(hrefs(panel()).some((h) => /^\/\?d=/.test(h ?? ''))).toBe(true);
    expect(panel().textContent).toContain('Inconel 718');
  });

  it('LPBF 칩을 키보드로 고르면 그 재료가 계보의 어디서 왔는지(출처 노드와 이유)가 열린다', () => {
    withRouter(<LineageMap />);
    const chip = screen.getByRole('button', { name: 'LPBF AM 전용 Al' });
    fireEvent.keyDown(chip, { key: 'Enter' });
    const text = panel().textContent ?? '';
    expect(text).toContain('AA 7075');
    expect(text).toContain('응고 균열');
    expect(chip.getAttribute('aria-pressed')).toBe('true');
  });

  it('노드 패널은 개발 사유와 DB 의 같은 합금 재료를 공정별(단조·LPBF)로 탐색기에 연결한다', () => {
    withRouter(<LineageMap />);
    fireEvent.click(screen.getByRole('button', { name: '1962 Inconel 718' }));
    expect(screen.getByTestId('lineage-why').textContent).toContain('Waspaloy');
    const mats = screen.getByTestId('node-materials');
    expect(mats.textContent).toContain('LPBF');
    expect(mats.textContent).toContain('Wrought');
    expect(hrefs(mats).length).toBeGreaterThan(1);
    expect(hrefs(mats).every((h) => /^\/\?d=/.test(h ?? ''))).toBe(true);
    expect(hrefs(panel())).toContain('/guide/lineage/nickel#node-n-718');
  });

  it('개요는 핵심 노드만 보이고 "전체"를 누르면 나머지 노드가 펼쳐진다', () => {
    withRouter(<LineageMap />);
    const hidden = { name: '1950년대 CP-Ti Gr1~4' };
    expect(screen.queryByRole('button', hidden)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: `전체 ${LINEAGE.nodes.length}` }));
    expect(screen.getByRole('button', hidden)).toBeTruthy();
  });
});

describe('family 계보 페이지', () => {
  it('구리 페이지는 CuCr2.4 의 두 열처리 상태를 각각 탐색기 상세로 연결한다', () => {
    const { hook } = memoryLocation({ path: '/guide/lineage/copper' });
    render(<Router hook={hook}><Route path="/guide/lineage/:family" component={GuideLineagePage} /></Router>);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('구리 합금 계보');
    const group = document.getElementById('lp-cucr1zr')!;
    const links = within(group).getAllByRole('link');
    const href500 = links.find((a) => a.textContent === 'Heat-Treated 500°C')?.getAttribute('href');
    const href700 = links.find((a) => a.textContent === 'Heat-Treated 700°C')?.getAttribute('href');
    expect(href500).toBe(`/?d=${legacyOf('MET-1054')}`);
    expect(href700).toBe(`/?d=${legacyOf('MET-1092')}`);
  });

  it('구조·합금강 페이지는 갈래별 카드로 개발 사유와 앞 세대 링크를 보인다', () => {
    const { hook } = memoryLocation({ path: '/guide/lineage/steel' });
    render(<Router hook={hook}><Route path="/guide/lineage/:family" component={GuideLineagePage} /></Router>);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('구조·합금강 계보');
    const card = document.getElementById('node-st-4340')!;
    expect(card.textContent).toContain('파괴인성');
    expect(hrefs(card)).toContain('#node-st-4140');
    expect(within(screen.getByRole('region', { name: '자동차 강판 갈래' })).getByRole('heading', { name: '22MnB5' })).toBeTruthy();
  });

  it('없는 family 는 안내와 함께 전체 지도로 돌려보낸다', () => {
    const { hook } = memoryLocation({ path: '/guide/lineage/unknown' });
    render(<Router hook={hook}><Route path="/guide/lineage/:family" component={GuideLineagePage} /></Router>);
    expect(screen.getByText(/계보를 찾을 수 없습니다/)).toBeTruthy();
    expect(screen.getByRole('link', { name: '← 재료 개발 계보로' }).getAttribute('href')).toBe('/guide/ch16');
  });
});

describe('계보로 들어오는 링크', () => {
  it('기본론 챕터의 계보 링크는 실제 family 페이지를 그 family 이름으로 가리킨다', () => {
    withRouter(<>{ch15Body()}</>, '/guide/ch15');
    const links = screen.getAllByRole('link').filter((a) => (a.getAttribute('href') ?? '').startsWith('/guide/lineage/'));
    expect(links.length).toBe(8);
    for (const a of links) {
      const f = LINEAGE.families.find((x) => `/guide/lineage/${x.id}` === a.getAttribute('href'));
      expect(f?.display).toBe(a.textContent);
    }
  });

  it('재료 상세는 그 재료의 story 가 계보에 있으면 해당 노드 앵커로, 없으면 아무 링크도 그리지 않는다', async () => {
    const index = fs.readFileSync(path.join(process.cwd(), 'client/public/alloy-lineage-index.json'), 'utf8');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(index, { status: 200 })));
    withRouter(<><LineageLink storyKey="inconel-718" /><LineageLink storyKey="invar-36" /></>, '/');
    const link = await screen.findByTestId('material-lineage-link');
    expect(link.getAttribute('href')).toBe('/guide/lineage/nickel#node-n-718');
    expect(screen.getAllByTestId('material-lineage-link')).toHaveLength(1);
  });
});
