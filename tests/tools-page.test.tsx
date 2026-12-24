// @vitest-environment jsdom
/*
 * 도구 화면 게이트 — 카드가 모두 그려지는지, 용어·딥링크가 살아 있는지, 후보 비교가 색인으로 동작하는지.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import Tools, { TOOL_IDS, TOOL_TERM_SLUGS } from '@/pages/Tools';
import { readGuideSourceParts } from '../scripts/lib/guide-sources.mjs';

const root = process.cwd();
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const index = json('client/public/materials/index.json');
const card = (id: string) => within(document.getElementById(`calc-${id}`)!);

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => index })));
});
afterEach(() => { cleanup(); sessionStorage.clear(); vi.unstubAllGlobals(); });

describe('도구 화면', () => {
  it('id 가 겹치지 않고 카드가 모두 그려진다', () => {
    render(<Tools />);
    expect(new Set(TOOL_IDS).size).toBe(TOOL_IDS.length);
    for (const id of TOOL_IDS) expect(document.getElementById(`calc-${id}`), id).not.toBeNull();
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('용어 역링크와 ?calc= 딥링크가 모두 실제 대상을 가리킨다', () => {
    const terms = json('data/glossary.json').terms;
    expect(TOOL_TERM_SLUGS.filter((s) => !terms[s])).toEqual([]);
    const sources = [...readGuideSourceParts().map((p: { src: string }) => p.src), fs.readFileSync(path.join(root, 'data/glossary-articles.json'), 'utf8')].join('\n');
    const linked = [...sources.matchAll(/\/tools\?calc=([\w-]+)/g)].map((m) => m[1]);
    expect(linked.filter((id) => !TOOL_IDS.includes(id))).toEqual([]);
    expect(TOOL_IDS.filter((id) => !linked.includes(id))).toEqual([]);
  });

  it('기존 금속을 고르면 요구값이 채워지고 후보가 갈린다', async () => {
    render(<Tools />);
    const m = card('match');
    await m.findByRole('status');
    fireEvent.change(m.getByLabelText('지금 쓰는 금속'), { target: { value: 'AA 6061 — T6' } });
    expect((m.getByLabelText(/항복강도/) as HTMLInputElement).value).toBe('275');
    fireEvent.change(m.getByLabelText(/밀도 ≤/), { target: { value: '3' } });
    expect(m.getByRole('status').textContent).toContain('7개');
    fireEvent.click(m.getByRole('button', { name: /ASTM B209/ }));
    expect((m.getByLabelText(/항복강도/) as HTMLInputElement).value).toBe('240');
    expect(m.getByRole('status').textContent).toContain('14개');
    cleanup();
    render(<Tools />);
    expect((card('match').getByLabelText('지금 쓰는 금속') as HTMLInputElement).value).toBe('AA 6061 — T6');
  });

  it('목록에 없는 이름은 비슷한 이름을 권하고, 있을 수 없는 요구값은 계산하지 않는다', async () => {
    render(<Tools />);
    const m = card('match');
    await m.findByRole('status');
    fireEvent.change(m.getByLabelText('지금 쓰는 금속'), { target: { value: '6061T6' } });
    fireEvent.click(m.getByRole('button', { name: /^AA 6061 — T6 · 항복 275$/ }));
    expect((m.getByLabelText(/항복강도/) as HTMLInputElement).value).toBe('275');
    fireEvent.change(m.getByLabelText(/항복강도/), { target: { value: '-500' } });
    expect(m.getByText(/항복강도는 0 보다 커야/)).toBeTruthy();
    expect(m.queryByRole('status')).toBeNull();
  });

  it('잘못된 입력은 숫자 대신 이유를 보인다', () => {
    render(<Tools />);
    const d = card('defect');
    fireEvent.change(d.getByLabelText(/결함 √area/), { target: { value: '5000' } });
    expect(d.getAllByText(/임계 균열 도구/).length).toBeGreaterThan(0);
    expect(d.queryByText(/피로한도 \(응력진폭\)/)).toBeNull();
    const s = card('stats');
    fireEvent.change(s.getByLabelText(/측정값/), { target: { value: '905, abc, 889' } });
    expect(s.getAllByText(/읽을 수 없는 값.*abc/).length).toBeGreaterThan(0);
    expect(screen.queryByTestId('ss-verdict')).toBeNull();
  });
});
