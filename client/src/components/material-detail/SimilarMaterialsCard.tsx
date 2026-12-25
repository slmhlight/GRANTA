/*
 * R161 — Similar / alternative materials card with reason chips.
 * Composition tab 안에 위치 (R161 요구), 각 추천 재료에 "왜 비슷한가" 설명 chip 추가.
 *
 * R226l — 유사재료(물성 거리) × 선택 인사이트(용도 관행) 융합:
 *  후보가 현재 재료와 같은 인사이트 그룹이면, 후보에만 해당하는 when-to-use 시나리오를
 *  "이 대체가 유리한 경우" 로 표시 — 조성/물성 유사도만으로는 답할 수 없는 '언제 갈아타는가' 를
 *  ID 기반(m.profiles.insight + 대표지정명 매칭)으로 제공. 절삭성 rating 델타도 함께 (공정 관점).
 */
import { Layers, Lightbulb } from 'lucide-react';
import type { Material } from '@/lib/materials';
import { findSimilar, withDiversitySlot, type SimilarMaterial } from '@/lib/similar-materials';
import { labelEn } from '@/lib/label-en';
import { resolveInsights, insightPickMatches, resolveMachinability, resolvePolymerMachinability, insightGroupLabel } from '@/lib/process-guidance';
import { useL, useLang } from '@/lib/i18n';

interface SimilarMaterialsCardProps {
  material: Material;
  allMaterials: Material[];
  onSelectMaterial?: (id: string) => void;
  topN?: number;
}

/**
 * R161 — Synthesize a short reason chip from sharedFamily + diffs.
 * 예:
 *   sharedFamily=true, $ -30% → "같은 family · 30% 저렴"
 *   sharedFamily=false, σy +15%, $ -20% → "다른 family · 강도 15%↑, 가격 20%↓"
 *   sharedFamily=true, no large diffs → "같은 family · 거의 동등"
 */
function synthesizeReason(s: SimilarMaterial, en: boolean): string {
  const parts: string[] = [];
  parts.push(s.sharedFamily ? (en ? 'same family' : '같은 family') : (en ? 'other family' : '다른 family'));
  /* Highlight the largest positive/negative diff. */
  const sorted = [...s.diffs].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const significant = sorted.filter(d => Math.abs(d.delta) >= 5).slice(0, 2);
  if (significant.length === 0) {
    parts.push(en ? 'nearly equal' : '거의 동등');
  } else {
    for (const d of significant) {
      const arrow = d.delta > 0 ? '↑' : '↓';
      parts.push(`${d.label} ${Math.abs(d.delta)}%${arrow}`);
    }
  }
  return parts.join(' · ');
}

/** R226l/R226m — 후보별 결정 컨텍스트 (전부 m.profiles 조회 — regex 없음). export = 유닛테스트 대상.
 *  crossGroup: 후보가 현재 재료와 다른 인사이트(용도) 그룹인가 — UI 에서 한눈에 배지로 강조. */
export function decisionContext(cur: Material, cand: Material, en = false): {
  whenLine: string | null; machChip: string | null; candGroupTitle: string | null; crossGroup: boolean;
  /** E11 확장 — 용접성 등급 변화(정성, handbook) · 납품 단가 배율(delivered_price_per_kg, HT·형태 반영). 둘 다 같으면 null. */
  weldChip: string | null; costChip: string | null;
} {
  const lb = (s: string) => (en ? labelEn(s) : s);
  let whenLine: string | null = null;
  const curG = cur.profiles?.insight;
  const candG = cand.profiles?.insight;
  const candIns = resolveInsights(cand);
  const crossGroup = !!candG && candG !== curG;
  const curIns = resolveInsights(cur);
  if (curIns && candG && candG === curG) {
    // 같은 인사이트 그룹: 후보에는 해당하고 현재에는 해당하지 않는 시나리오 = 갈아탈 이유
    const pick = curIns.picks.find(p => insightPickMatches(cand, p) && !insightPickMatches(cur, p));
    if (pick) whenLine = `${pick.when} → ${pick.use}`;
  } else if (crossGroup && candIns) {
    // 다른 쓰임새: 이 후보가 통상 쓰이는 대표 시나리오를 안내 (배지가 분야를 표시)
    const own = candIns.picks.find(p => insightPickMatches(cand, p));
    whenLine = own ? `${en ? 'Usual use' : '이 재료의 통상 용도'}: ${own.when}` : null;
  }
  // R226o — 짧은 그룹 라벨 (긴 title 대신). 배지·툴팁용.
  const groupKo = insightGroupLabel(candG) ?? (candIns ? candIns.title.replace(/\s*선택.*$/, '') : null);
  const candGroupTitle = groupKo && lb(groupKo);
  const machName = en ? 'Machinability' : '절삭성';
  let machChip: string | null = null;
  const m1 = resolveMachinability(cur);
  const m2 = resolveMachinability(cand);
  if (m1 && m2 && m1.rating !== m2.rating) machChip = `${machName} ${m1.rating}%→${m2.rating}%`;
  else {
    const p1 = resolvePolymerMachinability(cur);
    const p2 = resolvePolymerMachinability(cand);
    if (p1 && p2 && p1.label !== p2.label) machChip = `${machName} ${lb(p1.label)}→${lb(p2.label)}`;
  }
  /* E11 확장(2026-09-22) — 대체 판단의 나머지 두 축: 용접성(정성 등급이 바뀌면 공정이 바뀐다)과 비용(납품 단가 배율).
     delivered_price_per_kg 는 raw × 조건 × 형태 × 등급 프리미엄이라 같은 합금의 다른 조건끼리도 배율이 난다. */
  const wq = (m: Material) => (m.weldability || '').trim();
  const weldChip = wq(cur) && wq(cand) && wq(cur) !== wq(cand) ? `${en ? 'Weldability' : '용접성'} ${wq(cur)}→${wq(cand)}` : null;
  const pr = (m: Material) => (typeof m.delivered_price_per_kg === 'number' && m.delivered_price_per_kg > 0 ? m.delivered_price_per_kg : null);
  const p1 = pr(cur), p2 = pr(cand);
  let costChip: string | null = null;
  if (p1 != null && p2 != null) {
    const ratio = p2 / p1;
    if (Math.abs(ratio - 1) >= 0.1) costChip = `${en ? 'Cost' : '비용'} ×${ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(ratio >= 2 ? 1 : 2)}`;
  }
  return { whenLine, machChip, candGroupTitle, crossGroup, weldChip, costChip };
}

export function SimilarMaterialsCard({ material, allMaterials, onSelectMaterial, topN = 16 }: SimilarMaterialsCardProps) {
  const L = useL();
  const en = useLang().lang === 'en';
  // R226r — 커버리지 확대: 상세 카드 + compact 오버플로우(물성 근접이나 묻히던 대체 후보까지 노출).
  const DETAIL_N = 7;
  // E11 확장 — 상세 7 이 전부 같은 용도 그룹이면 타그룹 최근접 1 을 상세 마지막 자리로(다양성 슬롯).
  const similar = withDiversitySlot(findSimilar(material, allMaterials, { topN }), material, DETAIL_N);
  if (!similar.length) return null;
  const detailed = similar.slice(0, DETAIL_N);
  const compact = similar.slice(DETAIL_N);
  return (
    <details open className="rounded-lg border-2 border-sky-300 bg-sky-50/50 p-3">
      <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none text-sky-900">
        <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" />{L('유사 · 대체 재료 ', 'Similar and alternative materials ')}<span className="font-normal opacity-60">{L('(물성 가까운 순)', '(closest properties first)')}</span></span>
        <span className="text-[10px] font-normal opacity-70">top {similar.length}</span>
      </summary>
      <div className="space-y-1.5 mt-2 pt-2 border-t border-sky-300/50">
        {detailed.map((s) => {
          const ctx = decisionContext(material, s.material, en);
          return (
          <button
            key={s.material.id}
            type="button"
            onClick={() => onSelectMaterial?.(s.material.id)}
            disabled={!onSelectMaterial}
            className="w-full text-left p-2 rounded border border-sky-200 bg-background hover:border-sky-400 hover:bg-sky-50/80 transition-colors disabled:cursor-default disabled:hover:border-sky-200 disabled:hover:bg-background group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-[12px] font-semibold text-foreground group-hover:text-sky-700 truncate">{s.material.name}</p>
                  {/* R226o — 물성은 비슷하지만 통상 다른 분야에 쓰는 재료면 amber 배지로 한눈에. 같은 분야면 배지 없음. */}
                  {ctx.crossGroup && ctx.candGroupTitle && (
                    <span className="text-[9px] px-1 rounded bg-amber-100 text-amber-800 border border-amber-300 font-semibold whitespace-nowrap flex items-center gap-0.5" title={L(`물성은 비슷하지만 보통 '${ctx.candGroupTitle}' 분야에 쓰는 재료 — 단순 유사가 아니라 쓰임새가 다름. 대체 시 용도 적합성 확인.`, `Similar properties, but normally used as '${ctx.candGroupTitle}'. Check that it suits your use before substituting.`)}>
                      <Lightbulb className="w-2.5 h-2.5" />{L(<>주로 {ctx.candGroupTitle}용</>, <>mainly {ctx.candGroupTitle}</>)}{s.diversitySlot ? L(' · 다양성 슬롯', ' · other use') : ''}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground truncate">{s.material.subcategory}</p>
              </div>
              <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                {s.crossRef && (
                  <span className="text-[9px] px-1 rounded bg-violet-100 text-violet-700 border border-violet-300 font-semibold whitespace-nowrap" title={L('주조↔단조(wrought) 대응 합금 — cross-reference', 'Cast ↔ wrought counterpart')}>{L('↔ 대응 합금', '↔ counterpart')}</span>
                )}
                {/* R226m — distance(물성 근접도) 표시 (popularity 대체). 낮을수록 가까움. cross-ref 는 -1 sentinel 이라 숨김. */}
                {s.distance >= 0 && (
                  <span className="text-[10px] font-mono text-sky-700" title={L('물성 거리 (log-norm; 0=동일, 낮을수록 유사)', 'Property distance (log-norm; 0 = identical, lower = more similar)')}>≈ {s.distance.toFixed(2)}</span>
                )}
                {s.sharedFamily && (
                  <span className="text-[9px] px-1 rounded bg-sky-100 text-sky-700 border border-sky-200">same family</span>
                )}
              </div>
            </div>
            {/* R161 — 한 줄 reason chip (왜 비슷한지). */}
            <div className="mt-1 text-[10px] text-sky-800/90 bg-sky-100/60 rounded px-1.5 py-0.5 inline-block">
              {synthesizeReason(s, en)}
            </div>
            {/* R226l — 인사이트 융합: 언제 이 대체가 유리한가 (같은 그룹 시나리오) / 다른 계열 표시 */}
            {ctx.whenLine && (
              <div className="mt-1 text-[10px] text-indigo-800 bg-indigo-50 border border-indigo-200 rounded px-1.5 py-0.5 flex items-start gap-1">
                <Lightbulb className="w-3 h-3 flex-shrink-0 mt-[1px]" />
                <span className="leading-snug">{ctx.whenLine}</span>
              </div>
            )}
            {/* 정량 delta chips (+R226l 절삭성 델타 — 공정 관점). */}
            {(s.diffs.length > 0 || ctx.machChip || ctx.weldChip || ctx.costChip) && (
              <div className="flex flex-wrap gap-1 mt-1">
                {ctx.machChip && (
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded font-mono bg-violet-50 text-violet-700 border border-violet-200" title={L('절삭성 rating 변화 (AISI 1212=100 기준, 공정 프로파일)', 'Change in machinability rating (AISI 1212 = 100)')}>
                    {ctx.machChip}
                  </span>
                )}
                {/* E11 확장 — 용접성 등급·납품 단가 배율 (대체 판단의 공정·비용 축). */}
                {ctx.weldChip && (
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded font-mono bg-violet-50 text-violet-700 border border-violet-200" title={L('용접성 정성 등급 변화 (handbook) — 등급이 바뀌면 용접 절차(예열·PWHT·필러)가 바뀐다', 'Change in weldability rating (handbook) — a different rating means a different procedure (preheat, PWHT, filler)')}>
                    {ctx.weldChip}
                  </span>
                )}
                {ctx.costChip && (
                  <span className="text-[9.5px] px-1.5 py-0.5 rounded font-mono bg-violet-50 text-violet-700 border border-violet-200" title={L('납품 단가 배율 (delivered price/kg — raw × 열처리 조건 × 형태 × 등급 프리미엄; 현재 재료 = ×1)', 'Delivered price ratio (per kg — raw × heat treatment × form × grade premium; this material = ×1)')}>
                    {ctx.costChip}
                  </span>
                )}
                {s.diffs.map((d) => (
                  <span
                    key={d.prop}
                    className={`text-[9.5px] px-1.5 py-0.5 rounded font-mono ${
                      Math.abs(d.delta) < 10 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : Math.abs(d.delta) < 30 ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                    title={L(`${d.label} ${d.delta > 0 ? '+' : ''}${d.delta}% (대상 대비)`, `${d.label} ${d.delta > 0 ? '+' : ''}${d.delta}% (vs this material)`)}
                  >
                    {d.label}: {d.delta > 0 ? '+' : ''}{d.delta}%
                  </span>
                ))}
              </div>
            )}
          </button>
          );
        })}
        {/* R226r — compact 오버플로우: 물성 근접이나 상세 카드에서 밀린 대체 후보를 한눈에 (묻히는 재료 노출). */}
        {compact.length > 0 && (
          <div className="pt-2 mt-1 border-t border-sky-300/40">
            <p className="text-[10px] text-muted-foreground mb-1.5">{L(<>그 외 물성 근접 대체 후보 <b>{compact.length}종</b> (클릭 시 이동):</>, <><b>{compact.length}</b> more close alternatives (click to open):</>)}</p>
            <div className="flex flex-wrap gap-1">
              {compact.map((s) => {
                const ctx = decisionContext(material, s.material, en);
                return (
                  <button
                    key={s.material.id}
                    type="button"
                    onClick={() => onSelectMaterial?.(s.material.id)}
                    disabled={!onSelectMaterial}
                    title={`${s.material.subcategory || ''}${s.distance >= 0 ? ` · ≈${s.distance.toFixed(2)}` : ''}${ctx.crossGroup && ctx.candGroupTitle ? L(` · 주로 ${ctx.candGroupTitle}용`, ` · mainly ${ctx.candGroupTitle}`) : ''}`}
                    className="text-[10px] px-1.5 py-0.5 rounded border border-sky-200 bg-background hover:border-sky-400 hover:bg-sky-50/80 transition-colors disabled:cursor-default disabled:hover:border-sky-200 flex items-center gap-1 max-w-full"
                  >
                    <span className="font-medium text-foreground/90 truncate max-w-[150px]">{s.material.name}</span>
                    {s.crossRef && <span className="text-violet-600" title={L('↔ 대응 합금', '↔ counterpart')}>↔</span>}
                    {s.distance >= 0 && <span className="font-mono text-sky-700">≈{s.distance.toFixed(2)}</span>}
                    {ctx.crossGroup && ctx.candGroupTitle && <span className="text-amber-600 font-semibold" title={L(`주로 ${ctx.candGroupTitle}용 (다른 분야)`, `mainly ${ctx.candGroupTitle} (different use)`)}>↗</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <p className="text-[10px] text-muted-foreground mt-2 leading-snug">
          {L(<>같은 카테고리 · 물성 거리(<span className="font-mono text-sky-700">≈</span>) 가까운 순 · 같은 family 가중 · 상세 7 이 한 분야뿐이면 타분야 최근접 1 을 끌어올림(다양성 슬롯) · 각 항목·배지·색은 마우스 오버로 상세.</>, <>Same category, nearest property distance (<span className="font-mono text-sky-700">≈</span>) first, same family weighted. If all 7 detailed entries share one use, the nearest material from another use takes the last place. Hover over items, badges and colors for details.</>)}
        </p>
      </div>
    </details>
  );
}
