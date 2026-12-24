/*
 * AUD R15 (2026-09-22) — 가이드·Tools 에서 "탐색기로 돌아가기" 가 필터·선택을 잃고 기본 상태로 돌아가던 것.
 * 탐색기(Home)는 상태를 URL(?p=…&f.X=Y&d=…#g=…)에 이미 인코딩한다. 떠나기 직전의 그 URL 을 세션에 남기고,
 * 돌아가기 링크가 그 주소를 쓴다. 세션 범위(탭)만 — 다른 세션·다음 방문까지 살리지 않는다.
 */
const KEY = 'am_explorer_return';

export function saveExplorerState(search: string, hash: string) {
  try { sessionStorage.setItem(KEY, `${search || ''}${hash || ''}`); } catch { /* ignore */ }
}

/** wouter <Link href> 용 — base 는 Router 가 붙인다. 저장이 없으면 '/'. */
export function explorerHref(): string {
  try { return `/${sessionStorage.getItem(KEY) || ''}`; } catch { return '/'; }
}

/** 비교하러 돌아갈 때 — 열어 두었던 상세는 빼고 돌아간다(그대로 두면 상세가 비교 패널을 덮는다). */
export function compareHref(): string {
  const [path, hash] = explorerHref().split('#');
  const q = new URLSearchParams(path.slice(2));
  for (const k of ['d', 'dt', 'dx']) q.delete(k);
  return `/${q.size ? `?${q}` : ''}${hash ? `#${hash}` : ''}`;
}

/** 탐색기에 담아 둔 비교 후보 수 — 도구 화면에서도 보인다. */
export function compareCount(): number {
  try { const s = JSON.parse(sessionStorage.getItem('am_compare') ?? '[]'); return Array.isArray(s) ? s.length : 0; } catch { return 0; }
}
const OPEN_KEY = 'am_compare_open';
/** 탐색기로 돌아가면 비교 패널을 바로 연다(한 번만). */
export function openCompareOnReturn() {
  try { sessionStorage.setItem(OPEN_KEY, '1'); } catch { /* ignore */ }
}
export function takeCompareOpen(): boolean {
  try { const on = sessionStorage.getItem(OPEN_KEY) === '1'; sessionStorage.removeItem(OPEN_KEY); return on; } catch { return false; }
}
