/*
 * 그림 글자 게이트 — SVG 안의 글자끼리 겹치거나 그림 밖으로 잘리지 않는다.
 *
 * jsdom 은 글자 크기를 재지 못해 vitest 로는 볼 수 없다. 글꼴이 바뀌면 글자 폭도 바뀌므로,
 * 웹폰트를 막은 상태(= 대체 글꼴)에서 잰다.
 */
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';

const WIDTHS = [1366, 390];
const CHAPTERS = Array.from({ length: 19 }, (_, i) => i + 1);
const LINEAGES: string[] = JSON.parse(fs.readFileSync('data/alloy-lineage.json', 'utf8')).families.map((f: { id: string }) => f.id);

interface Report { figures: number; issues: string[] }

/** root 안의 글자 있는 SVG 를 모두 잰다. 단위는 viewBox 좌표라 화면 폭과 무관하다. */
function measure(rootSelector: string): Report {
  type Pt = [number, number];
  interface Run { text: string; x: number; y: number; w: number; h: number; m: DOMMatrix }
  const quad = ({ m, x, y, w, h }: Run): Pt[] =>
    /* 글자 상자의 위아래에는 빈 여백이 있어 가운데 60 % 만 글자로 본다. */
    [[x, y + h * 0.2], [x + w, y + h * 0.2], [x + w, y + h * 0.8], [x, y + h * 0.8]]
      .map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
  /* 돌려 쓴 글자가 있어 축에 나란한 상자가 아니라 분리축으로 겹친 깊이를 구한다. */
  const depth = (A: Pt[], B: Pt[]) => {
    let d = Infinity;
    for (const P of [A, B]) for (let i = 0; i < 4; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 4];
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (!len) return 0;
      const span = (Q: Pt[]) => { const v = Q.map(([x, y]) => (x * (y1 - y2) + y * (x2 - x1)) / len); return [Math.min(...v), Math.max(...v)]; };
      const [a0, a1] = span(A), [b0, b1] = span(B);
      d = Math.min(d, Math.min(a1, b1) - Math.max(a0, b0));
      if (d <= 0) return 0;
    }
    return d;
  };

  const issues: string[] = [];
  let figures = 0;
  document.querySelectorAll<SVGSVGElement>(`${rootSelector} svg`).forEach((svg) => {
    const box = svg.getBoundingClientRect();
    if (!box.width || !svg.querySelector('text')) return;
    figures++;
    const scale = svg.viewBox.baseVal?.width ? box.width / svg.viewBox.baseVal.width : 1;
    const runs: Run[] = [];
    svg.querySelectorAll('text').forEach((t) => {
      const st = getComputedStyle(t);
      const m = t.getScreenCTM();
      if (!m || st.visibility === 'hidden' || Number(st.opacity) === 0) return;
      const s = t.textContent ?? '';
      let cur: Run | null = null;
      for (let i = 0; i < t.getNumberOfChars(); i++) {
        const e = t.getExtentOfChar(i);
        if (!e.width) continue;
        if (cur && Math.abs(cur.y - e.y) < e.height * 0.35 && Math.abs(cur.x + cur.w - e.x) < e.height) {
          cur.w = e.x + e.width - cur.x;
          cur.text += s[i];
        } else {
          cur = { text: s[i], x: e.x, y: e.y, w: e.width, h: e.height, m };
          runs.push(cur);
        }
      }
    });
    const seen = runs.filter((r) => r.text.trim()).map((r) => ({ text: r.text.trim(), q: quad(r) }));
    const name = svg.getAttribute('aria-label') ?? seen[0]?.text ?? '';
    seen.forEach((a, i) => {
      seen.slice(i + 1).forEach((b) => {
        const d = depth(a.q, b.q) / scale;
        if (d > 0.6) issues.push(`[${name}] 겹침 ${d.toFixed(1)}: "${a.text}" × "${b.text}"`);
      });
      if (getComputedStyle(svg).overflow === 'visible') return;
      const xs = a.q.map((p) => p[0]), ys = a.q.map((p) => p[1]);
      const out = Math.max(box.left - Math.min(...xs), Math.max(...xs) - box.right, box.top - Math.min(...ys), Math.max(...ys) - box.bottom) / scale;
      if (out > 0.5) issues.push(`[${name}] 잘림 ${out.toFixed(1)}: "${a.text}"`);
    });
  });
  return { figures, issues };
}

async function prepare(page: Page) {
  await page.route('**/*', (route) => (route.request().url().startsWith('http://localhost:') ? route.continue() : route.abort()));
  await page.addInitScript(() => localStorage.setItem('am_onboarding_done', '1'));
}

/** 접힌 곳을 펴고 화면 폭마다 잰다. */
async function check(page: Page, where: string, root: string): Promise<Report> {
  const total: Report = { figures: 0, issues: [] };
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const r = await page.evaluate(measure, root);
    total.figures += r.figures;
    total.issues.push(...r.issues.map((s) => `${where} ${width}px ${s}`));
  }
  return total;
}

function verdict(all: Report[]) {
  expect(all.reduce((n, r) => n + r.figures, 0), '잰 그림이 없다 — 선택자나 경로가 바뀌었다').toBeGreaterThan(0);
  expect(all.flatMap((r) => r.issues)).toEqual([]);
}

test('검사 자체가 겹침과 잘림을 잡는다', async ({ page }) => {
  await page.setContent(`<main><svg width="200" height="100" viewBox="0 0 200 100" style="overflow:hidden">
    <text x="20" y="40" font-size="14">first</text><text x="30" y="42" font-size="14">second</text>
    <text x="190" y="90" font-size="14">clipped</text></svg></main>`);
  const { issues } = await page.evaluate(measure, 'main');
  expect(issues.map((s) => s.match(/겹침|잘림/)?.[0])).toEqual(['겹침', '잘림']);
});

test('가이드 장의 그림 글자', async ({ page }) => {
  test.setTimeout(180_000);
  await prepare(page);
  const all: Report[] = [];
  for (const n of CHAPTERS) {
    await page.goto(`./guide/ch${n}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator(`section#ch${n} p`).first()).toBeVisible();
    all.push(await check(page, `ch${n}`, `section#ch${n}`));
  }
  verdict(all);
});

test('합금 계보의 그림 글자', async ({ page }) => {
  test.setTimeout(180_000);
  await prepare(page);
  const all: Report[] = [];
  for (const id of LINEAGES) {
    await page.goto(`./guide/lineage/${id}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('svg text').first()).toBeVisible();
    all.push(await check(page, id, 'body'));
  }
  verdict(all);
});

test('도구 그림의 글자 — 선택지와 입력을 바꿔도', async ({ page }) => {
  test.setTimeout(180_000);
  await prepare(page);
  await page.goto('./tools', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#calc-kt svg text').first()).toBeVisible();
  const all: Report[] = [await check(page, '도구 기본값', 'body')];

  const choices: Array<[card: string, select: string]> = [['#calc-kt', '#calc-kt select'], ['#calc-buckling', '#bk-K'], ['#calc-pressure', '#calc-pressure select']];
  for (const [card, selector] of choices) {
    const select = page.locator(selector).first();
    const values = await select.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
    for (const v of values) {
      await select.selectOption(v);
      all.push(await check(page, `${card} ${v}`, card));
    }
  }
  /* 모어 원은 값에 따라 표식이 서로 다가가므로 부호·크기·겹친 점을 고루 넣는다. */
  const stresses = [[100, 40, 30], [40, 100, -30], [100, 0, 0], [50, 50, 60], [0, 0, 50], [500, 480, 2], [-200, 50, 20], [100, 90, 60], [0, 0, 0], [100, 20, 5], [300, -300, 40]];
  for (const [sx, sy, txy] of stresses) {
    await page.locator('#mohr-sx').fill(String(sx));
    await page.locator('#mohr-sy').fill(String(sy));
    await page.locator('#mohr-txy').fill(String(txy));
    all.push(await check(page, `모어 원 ${sx}/${sy}/${txy}`, '#calc-mohr'));
  }
  verdict(all);
});
