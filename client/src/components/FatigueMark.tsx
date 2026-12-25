/*
 * 피로 조건으로 거른 목록의 경고 — LPBF 재료가 조건을 통과했어도 그 값이 LPBF 시험값이 아니거나 논문 실측이 더 낮을 수 있다.
 */
import type { Material } from '@/lib/materials';
import { fatigueListMark, rangeText } from '@/lib/am-literature';
import { useLang } from '@/lib/i18n';
import { displayNumber, displayUnit, useUnitSystem } from '@/lib/unit-context';

/** 이름이나 σf 옆에 붙는 표시. △ = 논문 실측이 더 낮음, ‡ = LPBF 시험값이 아님. */
export function FatigueMark({ m, required }: { m: Material; required: number | null }) {
  const en = useLang().lang === 'en';
  const sys = useUnitSystem();
  const mark = fatigueListMark(m, required);
  if (!mark) return null;
  const n = (v: number) => Math.round(displayNumber('fatigue_strength', v, sys) ?? v);
  const papers = mark.paper && `${rangeText(mark.paper, n)} ${displayUnit('fatigue_strength', 'MPa', sys)}`;
  const tip = [
    papers && (en ? `LPBF papers measured ${papers}, lower than ${required == null ? 'the value shown' : 'your requirement'}.` : `LPBF 논문 실측은 ${papers} 로 ${required == null ? '표시한 값' : '요구값'}보다 낮은 것이 있습니다.`),
    mark.notLpbf && (en ? 'The value shown is a wrought handbook value or an estimate, not an LPBF test.' : '표시한 값은 가공재 핸드북 값이거나 추정값이며 LPBF 시험값이 아닙니다.'),
  ].filter(Boolean).join(' ');
  return (
    <span className="ml-1 text-[9px] px-1 rounded bg-amber-50 text-amber-800 border border-amber-300 align-middle whitespace-nowrap" title={tip} aria-label={tip} data-testid="fatigue-mark">
      σf {papers ? `△ ${papers}` : '‡'}
    </span>
  );
}

/** 목록 위 한 줄 — 표시의 뜻과 개수. */
export function FatigueListNotice({ materials, required }: { materials: Material[]; required: number }) {
  const en = useLang().lang === 'en';
  const marks = materials.map((m) => fatigueListMark(m, required)).filter((x) => x != null);
  if (!marks.length) return null;
  const papers = marks.filter((x) => x.paper).length;
  return (
    <p role="note" data-testid="fatigue-list-notice" className="mx-3 my-2 rounded border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-900 leading-relaxed">
      {en
        ? <><b>{marks.length} LPBF materials here do not prove your fatigue requirement.</b> ‡ = the value is a wrought handbook value or an estimate, not an LPBF test. {papers > 0 && <>△ = LPBF papers measured lower than your requirement ({papers}). </>}Open the material and read the test conditions first.</>
        : <><b>이 목록의 LPBF 재료 {marks.length}개는 피로 요구를 만족한다고 볼 수 없습니다.</b> ‡ 는 가공재 핸드북 값이거나 추정값이라 LPBF 시험값이 아니라는 뜻이고{papers > 0 ? <>, △ 는 LPBF 논문 실측이 요구값보다 낮다는 뜻입니다({papers}개)</> : '입니다'}. 재료를 열어 시험 조건을 먼저 읽으세요.</>}
    </p>
  );
}
