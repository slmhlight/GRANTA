/*
 * R67 Sprint C — Goodman / Soderberg fatigue diagram for Compare panel.
 * X = σ_m (mean stress) · Y = σ_a (alternating stress amplitude).
 * 각 alloy 의 Goodman line: σ_a/σ_f + σ_m/σ_u = 1.
 * 사용자 입력 점 (σ_m, σ_a) → 각 alloy 별 SF = 1 / (σ_a/σ_f + σ_m/σ_u).
 */
import { useState } from 'react';
import { Link } from 'wouter';
import { propValue } from '@/lib/materials';
import type { Material } from '@/lib/materials';
import { fatigueCaution, rangeText } from '@/lib/am-literature';
import { useLang } from '@/lib/i18n';

interface Props {
  materials: Material[];
  series?: { id: string; name: string; color: string; material: Material }[];
}

/* 물성 읽기는 lib/materials 의 공용 리더 하나로 통일(구현 5벌이 갈라져 있었다). */
const tv = propValue;

export default function GoodmanChart({ materials, series }: Props) {
  const en = useLang().lang === 'en';
  const [sigmaM, setSigmaM] = useState(100); // MPa
  const [sigmaA, setSigmaA] = useState(100); // MPa
  const [criterion, setCriterion] = useState<'goodman' | 'soderberg'>('goodman');
  const W = 520, H = 360, mL = 50, mR = 16, mT = 20, mB = 40;
  const plotW = W - mL - mR;
  const plotH = H - mT - mB;

  /* R99 — Goodman 전용 distinct color palette (max 5 alloy). 기존 series.color (family hue) 가 단조로워 라인 구분 불가 → categorical 색상 직접 할당. */
  const GOODMAN_PALETTE = ['#0066CC', '#DC2626', '#16A34A', '#D97706', '#7C3AED']; // blue · red · green · orange · purple
  const list0 = series ? series.map(s => ({ ...s, material: s.material })) : materials.map(m => ({ id: m.id, name: m.name, color: '#0066CC', material: m }));
  /* 5개 초과시 alloy 추리고 toast 메시지 (UI 에서 안내) */
  const overflowed = list0.length > 5;
  const list = list0.slice(0, 5).map((s, i) => ({ ...s, color: GOODMAN_PALETTE[i % GOODMAN_PALETTE.length] }));
  const rows = list.map(s => {
    const sigmaY = tv(s.material, 'yield_strength') || 0;
    const sigmaU = tv(s.material, 'uts') || sigmaY * 1.3;
    const sigmaF = tv(s.material, 'fatigue_strength') || sigmaY * 0.45;
    const denom = criterion === 'goodman' ? sigmaU : sigmaY;
    // SF = 1 / (σa/σf + σm/denom)
    const ratio = sigmaA / sigmaF + sigmaM / denom;
    const SF = ratio > 0 ? 1 / ratio : Infinity;
    const caution = fatigueCaution(s.material);
    const low = caution?.range && caution.range[0] < sigmaF ? caution.range[0] : null;
    return { ...s, sigmaY, sigmaU, sigmaF, denom, SF, caution, low, lowSF: low ? 1 / (sigmaA / low + sigmaM / denom) : null };
  }).filter(r => r.sigmaF > 0 && r.denom > 0);

  if (rows.length === 0) return <div className="text-xs text-muted-foreground italic p-4">{en ? 'No material here has σy, UTS and σf.' : 'σy·UTS·σf 데이터가 모두 있는 재료가 없습니다.'}</div>;
  /* R99: 6개 이상이면 5개만 그리고 안내 메시지 표시 */
  if (overflowed) {
    // (실제 렌더링 직전 안내) — list/rows 는 이미 slice 됨
  }

  const xMax = Math.max(...rows.map(r => r.denom), sigmaM * 1.2, 100);
  const yMax = Math.max(...rows.map(r => r.sigmaF), sigmaA * 1.2, 100);
  const sx = (v: number) => mL + (v / xMax) * plotW;
  const sy = (v: number) => mT + plotH - (v / yMax) * plotH;

  return (
    <div className="flex-1 overflow-auto p-3">
      <div className="flex flex-wrap items-end gap-3 mb-3">
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground block" htmlFor="gd-sm">{en ? 'σ_m (mean stress) MPa' : 'σ_m (평균응력) MPa'}</label>
          <input id="gd-sm" type="number" value={sigmaM} onChange={(e) => setSigmaM(+e.target.value || 0)} className="h-7 w-24 px-2 text-xs rounded border border-border" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground block" htmlFor="gd-sa">{en ? 'σ_a (stress amplitude) MPa' : 'σ_a (응력 진폭) MPa'}</label>
          <input id="gd-sa" type="number" value={sigmaA} onChange={(e) => setSigmaA(+e.target.value || 0)} className="h-7 w-24 px-2 text-xs rounded border border-border" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground block" htmlFor="gd-cr">{en ? 'Criterion' : '기준'}</label>
          <select id="gd-cr" value={criterion} onChange={(e) => setCriterion(e.target.value === 'soderberg' ? 'soderberg' : 'goodman')} className="h-7 px-2 text-xs rounded border border-border">
            <option value="goodman">{en ? 'Goodman (uses σ_u)' : 'Goodman (σ_u 기준)'}</option>
            <option value="soderberg">{en ? 'Soderberg (uses σ_y, conservative)' : 'Soderberg (σ_y 기준, 보수적)'}</option>
          </select>
        </div>
        <p className="text-[10px] text-muted-foreground self-center max-w-[300px]">σ_a/σ_f + σ_m/σ_{criterion === 'goodman' ? 'u' : 'y'} = 1/SF. {en ? 'Below the line = safe, above = failure.' : '직선 아래 = 안전, 위 = 파괴.'}</p>
      </div>
      {/* R99 — 6개 이상이면 처음 5개만 표시 안내 */}
      {overflowed && (
        <div className="mb-2 text-[10px] rounded bg-amber-100/60 text-amber-900 border border-amber-300 px-2 py-1 inline-block">
          {en ? `⚠ The chart draws up to 5 materials — showing the first 5 of ${list0.length}. Remove some from Compare to choose others.` : `⚠ Goodman 그래프는 최대 5개까지 — 처음 5개만 표시됩니다 (${list0.length}개 중). 추리려면 Compare 에서 일부를 빼세요.`}
        </div>
      )}

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[640px] h-auto border border-border rounded bg-card" role="img" aria-label={en ? 'Goodman diagram — fatigue safe line of each material, mean stress against stress amplitude' : 'Goodman 다이어그램 — 평균응력 대비 교번응력 피로 안전선, 재료별 한계 비교'}>
        {/* axes */}
        <line x1={mL} y1={H - mB} x2={W - mR} y2={H - mB} stroke="oklch(0.5 0.04 250)" />
        <line x1={mL} y1={mT} x2={mL} y2={H - mB} stroke="oklch(0.5 0.04 250)" />
        {/* gridlines + labels */}
        {[0.25, 0.5, 0.75, 1].map((g, i) => (
          <g key={i}>
            <line x1={sx(xMax * g)} y1={mT} x2={sx(xMax * g)} y2={H - mB} stroke="oklch(0.9 0.012 250)" />
            <text x={sx(xMax * g)} y={H - mB + 12} textAnchor="middle" fontSize="9" fill="oklch(0.5 0.04 250)">{(xMax * g).toFixed(0)}</text>
            <line x1={mL} y1={sy(yMax * g)} x2={W - mR} y2={sy(yMax * g)} stroke="oklch(0.9 0.012 250)" />
            <text x={mL - 4} y={sy(yMax * g) + 3} textAnchor="end" fontSize="9" fill="oklch(0.5 0.04 250)">{(yMax * g).toFixed(0)}</text>
          </g>
        ))}
        {/* Goodman lines per alloy */}
        {rows.map(r => (
          <line key={r.id} x1={sx(0)} y1={sy(r.sigmaF)} x2={sx(r.denom)} y2={sy(0)} stroke={r.color} strokeWidth="1.5" opacity="0.6" />
        ))}
        {/* Endpoint dots (σf @ x=0 and σu/σy @ y=0) */}
        {rows.map(r => (
          <g key={`pt-${r.id}`}>
            <circle cx={sx(0)} cy={sy(r.sigmaF)} r="3" fill={r.color} />
            <circle cx={sx(r.denom)} cy={sy(0)} r="3" fill={r.color} />
          </g>
        ))}
        {/* User point */}
        <circle cx={sx(sigmaM)} cy={sy(sigmaA)} r="6" fill="oklch(0.5 0.18 30)" stroke="white" strokeWidth="2" />
        <text x={sx(sigmaM) + 9} y={sy(sigmaA) + 4} fontSize="10" fill="oklch(0.4 0.18 30)" fontWeight="bold">{en ? 'Design point' : '설계점'}</text>
        {/* Axis titles */}
        <text x={W / 2} y={H - 2} textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">σ_m  Mean stress (MPa)</text>
        <text x={12} y={H / 2} textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold" transform={`rotate(-90 12 ${H / 2})`}>σ_a  Stress amplitude (MPa)</text>
      </svg>

      <div className="mt-3 overflow-x-auto">
        <table className="text-xs border-collapse w-full">
          <thead className="bg-muted/50"><tr><th className="text-left p-1.5 font-semibold">{en ? 'Material' : '재료'}</th><th className="text-right p-1.5 font-semibold">σ_y</th><th className="text-right p-1.5 font-semibold">σ_u</th><th className="text-right p-1.5 font-semibold">σ_f</th><th className="text-right p-1.5 font-semibold">SF</th><th className="p-1.5 font-semibold">{en ? 'Result' : '판정'}</th></tr></thead>
          <tbody>
            {rows.sort((a, b) => b.SF - a.SF).map(r => {
              const band = !isFinite(r.SF) ? 'safe' : r.SF >= 2 ? 'safe' : r.SF >= 1 ? 'caution' : 'danger';
              const color = band === 'safe' ? 'text-emerald-700' : band === 'caution' ? 'text-amber-700' : 'text-rose-700';
              const label = en ? (band === 'safe' ? '✓ Safe' : band === 'caution' ? '⚠ Marginal' : '✗ Fails') : (band === 'safe' ? '✓ 안전' : band === 'caution' ? '⚠ 경계' : '✗ 파괴');
              return (
                <tr key={r.id} className="border-b border-border/40">
                  <td className="p-1.5"><span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: r.color }} />{r.name}</td>
                  <td className="text-right p-1.5 font-mono">{r.sigmaY.toFixed(0)}</td>
                  <td className="text-right p-1.5 font-mono">{r.sigmaU.toFixed(0)}</td>
                  <td className="text-right p-1.5 font-mono">{r.sigmaF.toFixed(0)}{r.caution && <span className="text-amber-700"> ⚠</span>}</td>
                  <td className={`text-right p-1.5 font-mono font-bold ${color}`}>{isFinite(r.SF) ? r.SF.toFixed(2) : '∞'}</td>
                  <td className={`p-1.5 ${color}`}>{label}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.some(r => r.caution) && (
        <div className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-900 space-y-1" data-testid="goodman-fatigue-caution">
          <p className="font-semibold">{en ? '⚠ Do not accept the marked materials on this safety factor.' : '⚠ 표시한 재료는 이 안전율로 합격을 판정하지 마세요.'}</p>
          {rows.filter(r => r.caution).map(r => en ? (
            <p key={r.id}><b>{r.name}</b>: {r.caution!.origin && <>σ_f is {r.caution!.origin === 'handbook' ? 'a handbook value' : 'an estimate'}, not measured on LPBF. </>}
              {r.caution!.range && <>LPBF papers measured {rangeText(r.caution!.range)} MPa{r.caution!.asBuilt && <>, and {rangeText(r.caution!.asBuilt)} MPa with the as-built surface</>}. </>}
              {r.lowSF != null && isFinite(r.lowSF) && <>With the lowest machined-surface result, {r.low} MPa, SF is <b>{r.lowSF.toFixed(2)}</b>.</>}</p>
          ) : (
            <p key={r.id}><b>{r.name}</b>: {r.caution!.origin && <>σ_f 가 {r.caution!.origin === 'handbook' ? '핸드북 대표값' : '추정값'}이며 LPBF 실측이 아닙니다. </>}
              {r.caution!.range && <>LPBF 논문 실측은 {rangeText(r.caution!.range)} MPa{r.caution!.asBuilt && <>, As-built 표면은 {rangeText(r.caution!.asBuilt)} MPa</>} 입니다. </>}
              {r.lowSF != null && isFinite(r.lowSF) && <>가공한 표면의 실측 하한 {r.low} MPa 로 계산하면 SF 는 <b>{r.lowSF.toFixed(2)}</b> 입니다.</>}</p>
          ))}
        </div>
      )}
      <p className="text-[11px] text-muted-foreground mt-2">{en ? 'Without σ_f, σ_f ≈ 0.45·σy is used (Shigley); without σ_u, 1.3·σy. ' : 'σ_f 가 없는 재료는 σ_f ≈ 0.45·σy 로 어림합니다 (Shigley). σ_u 가 없으면 1.3·σy. '}<Link href="/guide/ch7#7.1" className="text-accent hover:underline">Guide 7.1 Basquin·Goodman →</Link></p>
    </div>
  );
}
