/*
 * LPBF 재료의 열처리 요약 — 이 상태에 묶인 제조사 자료의 조건과 이 재료의 대표값만 적는다.
 * 계열 공통 설명(ht-alloy-specific)은 단조재의 숫자라 LPBF 값으로 읽히면 안 된다.
 */
import { propValue, type Material } from '@/lib/materials';

const PROPS = [['yield_strength', '항복', 'MPa'], ['uts', '인장', 'MPa'], ['elongation', '연신', '%']] as const;

export function LpbfHeatTreatment({ material }: { material: Material }) {
  const cycles = Array.from(new Map((material.meta?.datasheets ?? []).filter((d) => d.cycle).map((d) => [d.cycle as string, d.by])));
  const values = PROPS.flatMap(([k, label, unit]) => { const v = propValue(material, k); return v == null ? [] : [`${label} ${Math.round(v * 10) / 10} ${unit}`]; });
  return (
    <div className="space-y-2" data-testid="lpbf-ht">
      <div>
        <div className="text-[10px] tracking-wide text-sky-700/70 mb-0.5">이 상태의 열처리 (제조사 자료)</div>
        <div className="text-[11px] leading-relaxed bg-white/80 rounded px-2 py-1">
          {cycles.length ? <ul className="space-y-0.5">{cycles.map(([c, by]) => <li key={c}>{c} <span className="text-muted-foreground">— {by}</span></li>)}</ul>
            : /as.?built/i.test(material.heat_treatment ?? '') ? '열처리하지 않은 상태입니다.' : '자료에 온도와 시간이 없습니다. 제조사에 조건을 물어보세요.'}
        </div>
      </div>
      {values.length > 0 && (
        <div>
          <div className="text-[10px] tracking-wide text-sky-700/70 mb-0.5">이 재료의 대표값</div>
          <div className="text-[11px] font-mono leading-relaxed bg-white/80 rounded px-2 py-1">{values.join(' · ')}</div>
        </div>
      )}
    </div>
  );
}
