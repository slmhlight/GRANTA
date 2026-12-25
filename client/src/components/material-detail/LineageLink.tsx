/*
 * 재료 상세 → 가이드 "재료 개발 계보" 링크.
 * build:wiki 가 만든 작은 색인(client/public/alloy-lineage-index.json: story → family 페이지 앵커)을 한 번만 받는다 —
 * 계보 본체(수백 KB)를 탐색기 번들에 싣지 않으려는 것. 색인에 없는 story 거나 받기 실패면 아무것도 그리지 않는다.
 */
import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { GitBranch } from 'lucide-react';
import { useL } from '@/lib/i18n';

export interface LineageIndexEntry { family: string; family_label: string; anchor: string; label: string }
type LineageIndex = Record<string, LineageIndexEntry>;

let cache: Promise<LineageIndex> | null = null;
function loadIndex(): Promise<LineageIndex> {
  if (!cache) {
    const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
    cache = fetch(`${base}alloy-lineage-index.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  }
  return cache;
}

export function lineageEntryHref(e: LineageIndexEntry): string {
  return `/guide/lineage/${e.family}#${e.anchor}`;
}

export function LineageLink({ storyKey, color }: { storyKey: string | null | undefined; color?: string }) {
  const L = useL();
  const [entry, setEntry] = useState<LineageIndexEntry | null>(null);
  useEffect(() => {
    let live = true;
    setEntry(null);
    if (storyKey) loadIndex().then((idx) => { if (live) setEntry(idx[storyKey] ?? null); });
    return () => { live = false; };
  }, [storyKey]);
  if (!entry) return null;
  return (
    <Link
      href={lineageEntryHref(entry)}
      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
      style={color ? { color } : undefined}
      data-testid="material-lineage-link"
    >
      <GitBranch className="w-3 h-3" />
      {L('재료 개발 계보에서 보기 — ', 'See it in the alloy lineage (Korean) — ')}{entry.family_label} · {entry.label}
    </Link>
  );
}
