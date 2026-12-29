/*
 * LPBF 대체 판단 도구 — 후보 비교 · 공정 지표 · 빌드 시간 · 부품 비용. 수식은 lib/decision-calcs.ts, 원리는 가이드 12장 · 13.5.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'wouter';
import type { Material } from '@/lib/materials';
import { compareValue, hardnessEstimate, propValue } from '@/lib/materials';
import { hardnessConvert, validateHardness } from '@/lib/engineering-calcs';
import {
  MATCH_PROPS, METAL_BASES, matchCandidates, metalBase, requiredRange, sameAlloy, lpbfEnergy, lpbfWindow, validateLpbfWindow, buildTime, buildTimeWarnings, validateBuildTime,
  partCost, suggestNames, validatePartCost, validateRequirements, type MatchKey, type MetalBase, type Requirements,
} from '@/lib/decision-calcs';
import { SPEC_MINIMUMS } from '@/lib/spec-minimums';
import { rangeText } from '@/lib/am-literature';
import { useLang } from '@/lib/i18n';
import { In, Issues, Lab, NumField, Out, Select, ToolCard, issueOf } from './shared';

const BASE_LABEL: Record<MetalBase, string> = { Al: '알루미늄', Ti: '티타늄', Fe: '강·스테인리스', Ni: '니켈', Co: '코발트', Cu: '구리', Other: '그 밖(Invar·Nb)' };
const BASE_LABEL_EN: Record<MetalBase, string> = { Al: 'Aluminium', Ti: 'Titanium', Fe: 'Steel · stainless', Ni: 'Nickel', Co: 'Cobalt', Cu: 'Copper', Other: 'Other (Invar · Nb)' };
const PAGE = 12;

/** 색인의 LPBF 행에만 붙는 칸 — 제조사 범위의 아래쪽(lo)·약한 방향 값(wk)·상태를 구분하지 않은 열전도도(tcg)·전기전도도에서 환산한 열전도도(tcd)·먼저 읽을 주의가 있는 상태(cau)·피로의 논문 실측 범위(fl)·LPBF 시험값이 아닌 피로(fno). */
type IndexRow = Material & { lo?: Partial<Record<MatchKey, number>>; wk?: Partial<Record<MatchKey, number>>; tcg?: boolean; tcd?: boolean; cau?: boolean; fl?: [number, number]; fno?: boolean };
/** 경도는 HV 축에서 견준다 — HB·HRB·HRC 로 실린 값은 HV 로 어림한 값이 들어가고 표에 ≈ 로 표시한다. */
const readProp = (m: Material, k: MatchKey) => compareValue(m, k);
const TENSILE = ['yield_strength', 'uts', 'elongation'] as const;

/** 가벼운 색인만 읽는다 — 비교에 쓰는 대표값이 모두 들어 있다. */
function useMetalIndex() {
  const [state, setState] = useState<{ metals: IndexRow[]; failed: boolean }>({ metals: [], failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.BASE_URL || '/'}materials/index.json`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((all: IndexRow[]) => { if (live) setState({ metals: all.filter((m) => m.category === 'Metal'), failed: false }); })
      .catch(() => { if (live) setState({ metals: [], failed: true }); });
    return () => { live = false; };
  }, [attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

/* 후보 이름을 눌러 상세를 보고 돌아와도 입력이 남는다 — 탭을 닫으면 지워진다. */
const SAVE_KEY = 'tools.match.v1';
interface MatchState { query: string; req: Requirements; base: MetalBase | 'all'; source: 'example' | 'typical' | 'spec' | 'manual'; weak: boolean; spec?: number }
const EXAMPLE: MatchState = { query: '', req: { yield_strength: 800, elongation: 10 }, base: 'all', source: 'example', weak: false };
function loadState(): MatchState {
  try { const s = JSON.parse(sessionStorage.getItem(SAVE_KEY) ?? 'null'); return s && typeof s.req === 'object' ? { ...EXAMPLE, ...s } : EXAMPLE; } catch { return EXAMPLE; }
}
const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`px-2 py-1 rounded border text-[11px] ${on ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-border text-foreground/80 hover:border-accent'}`}>{children}</button>
);

export function LpbfMatch() {
  const en = useLang().lang === 'en';
  const { metals, failed, retry } = useMetalIndex();
  const [state, setState] = useState<MatchState>(loadState);
  const { query, req, base, source, weak } = state;
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => { try { sessionStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* 저장소를 막은 브라우저 — 이 화면 안에서는 그대로 쓸 수 있다 */ } }, [state]);
  const patch = (p: Partial<MatchState>) => { setState((s) => ({ ...s, ...p })); setLimit(PAGE); };
  const incumbents = useMemo(() => metals.filter((m) => m.process !== 'LPBF'), [metals]);
  const lpbf = useMemo(() => metals.filter((m) => m.process === 'LPBF'), [metals]);
  const picked = useMemo(() => incumbents.find((m) => m.name === query), [incumbents, query]);
  const specs = (picked?.stable_id && SPEC_MINIMUMS[picked.stable_id]) || [];
  const spec = specs[state.spec ?? 0];
  const kNow = picked ? propValue(picked, 'thermal_conductivity') : null;
  const suggestions = useMemo(() => (picked || !metals.length ? [] : suggestNames(incumbents.map((m) => m.name), query)), [picked, metals.length, incumbents, query]);
  const pool = useMemo(() => (base === 'all' ? lpbf : lpbf.filter((m) => metalBase(m.subcategory) === base)), [lpbf, base]);
  const issues = validateRequirements(req, en);
  const rows = useMemo(() => matchCandidates(pool, req, (m, k) => (weak ? m.wk?.[k] ?? readProp(m, k) : readProp(m, k))), [pool, req, weak]);
  const active = MATCH_PROPS.flatMap((p) => { const range = requiredRange(p, req); return range ? [{ ...p, ...range }] : []; });
  const family = useMemo(() => (picked ? lpbf.filter((m) => sameAlloy(m, picked)) : []), [picked, lpbf]);
  const passed = rows.filter((r) => r.failed === 0 && r.unknown === 0).length;
  const shown = rows.slice(0, limit);

  const tensileOf = (m: Material): Requirements => {
    const next: Requirements = {};
    for (const k of TENSILE) { const v = propValue(m, k); if (v != null) next[k] = v; }
    return next;
  };
  /* 공구강은 경도로 고른다 — 강도와 연신까지 대표값으로 채우면 쓸 수 있는 마레이징강·H13 이 모두 떨어진다. */
  const isTool = /Tool Steel/.test(picked?.subcategory ?? '');
  const hvNow = picked ? readProp(picked, 'hardness') : null;
  const typicalOf = (m: Material): Requirements => {
    const hv = /Tool Steel/.test(m.subcategory ?? '') ? readProp(m, 'hardness') : null;
    if (hv != null) return { hardness: hv };
    const next = tensileOf(m);
    /* 구리는 거의 언제나 전도도 때문에 쓴다 — 강도만 채우면 316L 이 첫 후보로 나온다. */
    const k = metalBase(m.subcategory) === 'Cu' ? propValue(m, 'thermal_conductivity') : null;
    if (k != null) next.thermal_conductivity = k;
    return next;
  };
  const choose = (name: string) => {
    const m = incumbents.find((x) => x.name === name);
    patch(m ? { query: name, req: typicalOf(m), base: 'all', source: 'typical' } : { query: name });
  };
  const setOne = (k: MatchKey | 'hardness_max', raw: string) => {
    const next = { ...req };
    if (raw === '') delete next[k]; else next[k] = Number(raw);
    patch({ req: next, source: 'manual' });
  };
  const setHrc = (k: 'hardness' | 'hardness_max', raw: string) => {
    const v = Number(raw), hv = raw !== '' && !validateHardness('HRC', v).length ? hardnessConvert('HRC', v).HV : null;
    if (hv != null) patch({ req: { ...req, [k]: Math.round(hv) }, source: 'manual' });
  };
  const below = (m: IndexRow, k: MatchKey) => m.lo?.[k] != null && (m.lo[k] as number) < (req[k] as number);
  const flags = { cau: false, lo: false, tcg: false, tcd: false, dir: false, hv: false, hvEst: false, fl: false, fno: false };
  return (
    <ToolCard
      title={en ? 'Compare LPBF candidates' : 'LPBF 대체 후보 비교'}
      intro={en ? <>Pick the metal you use now and its yield, UTS and elongation fill in as requirements. Change them to <b>the minimum your drawing or standard asks for</b>, and the LPBF materials in this app are compared by alloy and heat-treated state. Empty boxes are not compared.</> : <>지금 쓰는 금속을 고르면 그 항복·인장·연신 값이 요구값으로 채워집니다. <b>도면이나 규격이 요구하는 최소값</b>으로 고친 뒤, 이 앱의 LPBF 재료를 합금과 열처리 상태별로 견줍니다. 빈칸은 비교하지 않습니다.</>}
      note={en ? <>Passing means <b>worth testing</b>, nothing more. Surface and defect effects are not included, and fatigue strength is for reference because test conditions differ between materials. Click a name to check the source (your inputs stay). Once you have a candidate, go to <Link href="/guide/ch13#13.9" className="text-accent hover:underline">what to ask the supplier (13.9, Korean)</Link>.</> : <>통과했다는 것은 <b>시험해 볼 후보</b>라는 뜻입니다. 표면과 결함의 영향은 들어 있지 않고, 피로강도는 시험 조건이 재료마다 달라 참고용입니다. 이름을 눌러 상세에서 출처를 확인하세요(돌아와도 입력은 남습니다). 후보를 정했으면 <Link href="/guide/ch13#13.9" className="text-accent hover:underline">업체에 물을 것(13.9)</Link>으로 넘어가세요.</>}
      guideLabel={en ? 'Guide 12.1 Narrowing candidates by requirement (Korean)' : 'Guide 12.1 요구값으로 후보 좁히기'}
    >
      {failed && (
        <div role="alert" className="rounded border border-rose-200 bg-rose-50 p-2 text-[12px] text-rose-800 mb-2">
          {en ? 'The material list did not load.' : '재료 목록을 불러오지 못했습니다.'} <button type="button" className="underline font-semibold" onClick={retry}>{en ? 'Retry' : '다시 시도'}</button>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
        <div>
          <label htmlFor="mt-now" className={Lab}>{en ? 'Metal you use now' : '지금 쓰는 금속'}</label>
          <input id="mt-now" list="mt-now-list" className={In + ' w-full'} value={query} disabled={!metals.length} placeholder={metals.length ? (en ? 'e.g. AA 6061 — T6' : '예: AA 6061 — T6') : failed ? (en ? 'no list' : '목록 없음') : (en ? 'loading…' : '불러오는 중…')} onChange={(e) => choose(e.target.value)} />
          <datalist id="mt-now-list">{incumbents.map((m) => <option key={m.id} value={m.name} />)}</datalist>
        </div>
        <Select id="mt-base" label={en ? 'Base metal of the LPBF candidates' : 'LPBF 후보의 기지 금속'} value={base} onChange={(v) => patch({ base: v })}
          options={[['all', en ? 'All' : '모두'], ...METAL_BASES.map((b) => [b, (en ? BASE_LABEL_EN : BASE_LABEL)[b]] as const)]} />
      </div>
      {source === 'example' && !query && <p className="text-[11px] text-amber-700 mb-2">{en ? <>The requirements below (yield 800, elongation 10) are <b>only an example</b>. Pick a metal or enter your drawing values.</> : <>아래 요구값(항복 800 · 연신 10)은 화면을 보이기 위한 <b>예시</b>입니다. 금속을 고르거나 도면 값을 넣으세요.</>}</p>}
      {query && !picked && metals.length > 0 && (
        <div className="rounded border border-amber-200 bg-amber-50 p-2 text-[12px] text-amber-900 mb-2" role="alert">
          {en ? <>This name is not in the list. The requirements below are <b>not for this metal</b>.</> : <>목록에 이 이름이 없습니다. 아래 요구값은 <b>이 금속의 값이 아닙니다</b>.</>}
          {suggestions.length > 0
            ? <span className="flex flex-wrap gap-1 mt-1">{suggestions.map((n) => { const ys = propValue(incumbents.find((m) => m.name === n) as Material, 'yield_strength'); return <button key={n} type="button" onClick={() => choose(n)} className="px-1.5 py-0.5 rounded border border-amber-300 bg-white hover:border-amber-500">{n}{ys != null && <span className="text-muted-foreground"> · {en ? 'yield' : '항복'} {Math.round(ys)}</span>}</button>; })}</span>
            : (en ? ' Type part of the name (e.g. 6061, 718, 316L) and pick from the list, or enter your drawing values.' : ' 이름 일부(예: 6061, 718, 316L)를 넣어 목록에서 고르거나, 도면 값을 직접 넣으세요.')}
        </div>
      )}
      {picked && (
        <div className="text-[11px] text-foreground/80 mb-2 space-y-1">
          <p>{en ? 'Reference' : '기준'}: <Link href={`/?d=${picked.id}`} className="text-accent hover:underline">{picked.name}</Link> · {picked.subcategory}{picked.process ? ` · ${picked.process}` : ''}</p>
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={en ? 'Fill the requirements from' : '요구값을 채우는 기준'}>
            <span>{en ? 'Fill with:' : '요구값 채우기:'}</span>
            <Chip on={source === 'typical'} onClick={() => patch({ req: isTool && hvNow != null ? typicalOf(picked) : { ...req, ...typicalOf(picked) }, source: 'typical' })}>{en ? 'Typical values' : '대표값'}{isTool && hvNow != null ? (en ? ' (hardness)' : ' (경도)') : ''}</Chip>
            {specs.map((s, i) => <Chip key={s.spec} on={source === 'spec' && s === spec} onClick={() => patch({ req: { ...req, yield_strength: s.yield_strength, uts: s.uts, elongation: s.elongation }, source: 'spec', spec: i })}>{s.spec} {en ? 'minimum' : '최소값'}</Chip>)}
            {isTool && hvNow != null && req.uts == null && <Chip on={false} onClick={() => patch({ req: { ...req, ...tensileOf(picked) } })}>{en ? '+ strength · elongation' : '+ 강도·연신'}</Chip>}
            {kNow != null && (kNow >= 100 || isTool) && req.thermal_conductivity == null && <Chip on={false} onClick={() => patch({ req: { ...req, thermal_conductivity: kNow } })}>{en ? '+ conductivity' : '+ 열전도도'} {kNow}</Chip>}
          </div>
          {isTool && hvNow != null && <p>{en ? <>Only <b>hardness</b> is filled because this is a tool steel. For a mould, compare thermal conductivity too, and read hot strength from the temperature curve in the detail page. LPBF maraging steel softens at a lower temperature even with the same hardness at room temperature.</> : <>공구강이라 <b>경도</b>만 채웠습니다. 금형이면 열전도도도 견주고, 뜨거운 상태의 강도는 상세의 온도 곡선에서 보세요. LPBF 마레이징강은 상온 경도가 같아도 더 낮은 온도에서 물러집니다.</>}</p>}
          {source === 'typical' && spec && TENSILE.every((k) => propValue(picked, k) === spec[k]) && <p>{en ? <>The typical values of this material equal the specification minimum.</> : <>이 재료의 대표값은 규격 최소값과 같습니다.</>}</p>}
          {source === 'typical' && !(isTool && hvNow != null) && !(spec && TENSILE.every((k) => propValue(picked, k) === spec[k])) && <p className="text-amber-700">{en ? <>These are <b>typical values</b>, higher than the specification minimum. Left as they are, usable candidates fail too. {spec ? 'Switch to the specification minimum.' : 'The app has no specification minimum for this metal, so enter the minimum from your drawing or standard.'}</> : <>지금 값은 <b>대표값</b>이라 규격 최소값보다 높습니다. 그대로 쓰면 쓸 수 있는 후보까지 떨어집니다. {spec ? '규격 최소값으로 바꿔 보세요.' : '이 금속은 앱에 규격 최소값 자료가 없으니 도면이나 규격의 최소값으로 고치세요.'}</>}</p>}
          {kNow != null && kNow >= 100 && req.thermal_conductivity == null && <p>{en ? <>If the part carries heat or current, add the conductivity requirement ({kNow} W/m·K). Without it, steels and titanium that conduct poorly also pass.</> : <>열이나 전기를 나르는 부품이면 열전도도 요구({kNow} W/m·K)도 넣으세요. 넣지 않으면 열을 잘 못 나르는 강·티타늄도 통과합니다.</>}</p>}
          {source === 'spec' && spec && <p>{en ? <>For {spec.form_en}. Source: <a href={spec.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{spec.src_en}</a>. {specs.length > 1 && 'The minimum changes with size, so choose by the section of the stock, not of the part. '}This is not the standard itself; check the revision your drawing cites before ordering.</> : <>{spec.form} 기준. 출처: <a href={spec.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{spec.src}</a>. {specs.length > 1 && '치수에 따라 최소값이 다르니 부품이 아니라 원소재의 단면으로 고르세요. '}규격 원문이 아니므로 발주 전에 도면이 인용한 개정판으로 확인하세요.</>}</p>}
          {source === 'spec' && spec?.note && <p className="text-amber-700">{en ? spec.note_en ?? spec.note : spec.note}</p>}
          <p data-testid="mt-family">{family.length
            ? <><b>{en ? `${family.length} LPBF entries of the same alloy` : `같은 합금의 LPBF 자료 ${family.length}개`}</b> — {family.map((m, i) => <span key={m.id}>{i > 0 && ' · '}<Link href={`/?d=${m.id}`} className="text-accent hover:underline">{m.name.split(' — ')[1] ?? m.name}</Link></span>)}. {en ? 'Treat a different heat treatment as a different material. If none of these has the heat treatment of your part, the numbers here cannot decide it — ask the supplier for values from LPBF coupons given that treatment.' : '열처리가 다르면 다른 재료로 보세요. 지금 부품과 같은 열처리가 이 가운데 없으면 앱의 숫자로는 정할 수 없고, 그 열처리를 한 LPBF 시편의 값을 업체에 요청해야 합니다.'}</>
            : en ? <><b>This app has no LPBF data for this alloy.</b> Every candidate below is a different alloy.</> : <><b>이 합금의 LPBF 자료는 이 앱에 없습니다.</b> 아래 후보는 모두 다른 합금입니다.</>}</p>
        </div>
      )}
      <fieldset className="mb-2">
        <legend className={Lab}>{en ? <>Requirements (density: maximum; hardness: minimum and maximum; the rest: minimum)</> : <>요구값 (밀도는 상한, 경도는 하한과 상한, 나머지는 하한)</>}</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MATCH_PROPS.map((p) => {
            const bad = issueOf(issues, p.key);
            return (
              <div key={p.key}>
                <label htmlFor={`mt-${p.key}`} className="text-[10.5px] text-muted-foreground block mb-0.5">{en ? p.labelEn : p.label} {p.dir === 'min' ? '≥' : '≤'} ({p.unit})</label>
                <input id={`mt-${p.key}`} type="number" min="0" step="any" aria-invalid={bad ? true : undefined} className={In + ' w-full' + (bad ? ' border-rose-400' : '')} value={req[p.key] ?? ''} onChange={(e) => setOne(p.key, e.target.value)} />
              </div>
            );
          })}
          <div>
            <label htmlFor="mt-hardness_max" className="text-[10.5px] text-muted-foreground block mb-0.5">{en ? <>Maximum hardness ≤ (HV)</> : <>경도 상한 ≤ (HV)</>}</label>
            <input id="mt-hardness_max" type="number" min="0" step="any" aria-invalid={issueOf(issues, 'hardness_max') ? true : undefined} className={In + ' w-full' + (issueOf(issues, 'hardness_max') ? ' border-rose-400' : '')} value={req.hardness_max ?? ''} onChange={(e) => setOne('hardness_max', e.target.value)} />
          </div>
        </div>
      </fieldset>
      <div className="text-[11px] text-muted-foreground mb-2 space-y-1">
        <p className="flex flex-wrap items-center gap-1">
          <span>{en ? 'Hardness in HRC:' : '경도를 HRC 로 알고 있으면'}</span>
          <label htmlFor="mt-hrc">{en ? 'min' : '하한'}</label>
          <input id="mt-hrc" type="number" min="20" max="68" step="any" className={In + ' w-16'} onChange={(e) => setHrc('hardness', e.target.value)} />
          <label htmlFor="mt-hrc-max">{en ? 'max' : '상한'}</label>
          <input id="mt-hrc-max" type="number" min="20" max="68" step="any" className={In + ' w-16'} onChange={(e) => setHrc('hardness_max', e.target.value)} />
          <span>{en ? <>→ entered above as HV (steel only, ASTM E140). For a limit such as ‘36 or less’, fill only the max box.</> : <>→ 위 칸에 HV 로 들어갑니다(강 전용, ASTM E140). ‘36 이하’처럼 상한만 있는 요구는 상한 칸에만 넣으세요.</>}</span>
        </p>
        {req.max_service_temp != null && <p>{en ? <>Maximum service temperature does not mean the same thing in every source: for some materials it is the oxidation limit, for others the strength limit. For candidates that pass, read the strength at temperature and the creep data in the detail page.</> : <>최고 사용온도는 자료마다 뜻이 다릅니다. 산화를 견디는 한계인 재료도 있고 강도를 지키는 한계인 재료도 있습니다. 통과한 후보는 상세의 온도별 강도와 크리프를 꼭 보세요.</>}</p>}
      </div>
      <label className="flex items-start gap-1.5 text-[11.5px] mb-3 cursor-pointer">
        <input type="checkbox" className="mt-0.5" checked={weak} onChange={(e) => patch({ weak: e.target.checked })} />
        <span>{en ? <>Compare strength and elongation in the <b>weaker direction</b> (the lower of horizontal XY and vertical Z)</> : <>강도와 연신을 <b>약한 방향</b>(가로 XY · 세로 Z 가운데 낮은 값)으로 비교</>}</span>
      </label>
      <Issues issues={issues} translated />
      {active.length === 0 && <p className="text-[12px] text-amber-700">{en ? <>Enter at least one requirement to compare.</> : <>요구값을 하나 이상 넣으면 비교합니다.</>}</p>}
      {!issues.length && active.length > 0 && metals.length > 0 && (
        <>
          <p className="text-[12px] mb-1" role="status">{en ? <><b className={passed ? 'text-emerald-700' : 'text-rose-700'}>{passed}</b> of {pool.length} LPBF states meet every requirement.</> : <>LPBF 상태 {pool.length}개 가운데 <b className={passed ? 'text-emerald-700' : 'text-rose-700'}>{passed}개</b>가 요구값을 모두 넘습니다.</>}</p>
          {passed === 0 && <p className="text-[11.5px] text-amber-700 mb-1">{en ? <>No candidate passes. Look at <b>materials that miss only one box</b>, and first check that the requirement is really the minimum you need.</> : <>통과한 후보가 없습니다. 아래 표에서 <b>모자란 칸이 하나뿐인 재료</b>를 보고, 그 요구가 정말 필요한 최소값인지 먼저 확인하세요.</>}</p>}
          <div className="overflow-x-auto scroll-hint-self">
            <table className="w-full text-[11.5px] border border-border">
              <thead className="bg-muted/50 text-left">
                <tr><th className="p-1.5 font-semibold sticky left-0 bg-muted max-w-[150px] sm:max-w-none sm:min-w-[180px]">{en ? <>LPBF material — state</> : <>LPBF 재료 — 상태</>}</th>{active.map((p) => <th key={p.key} className="p-1.5 font-semibold text-right whitespace-nowrap">{en ? p.labelEn : p.label}<span className="block font-normal text-muted-foreground">{p.min != null && p.max != null ? `${p.min}~${p.max}` : p.min != null ? `≥ ${p.min}` : `≤ ${p.max}`} {p.unit}</span></th>)}</tr>
              </thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border">
                {shown.map((r) => {
                  if (r.item.cau) flags.cau = true;
                  return (
                  <tr key={r.item.id}>
                    <td className="p-1.5 sticky left-0 bg-card max-w-[150px] sm:max-w-none"><Link href={`/?d=${r.item.id}`} className="text-accent hover:underline">{r.item.name}</Link>{r.item.cau && <span className="text-amber-700" title={en ? 'Read the limitations in the detail page first' : '상세의 사용 한계·주의를 먼저 읽으세요'}> ⚠</span>}</td>
                    {active.map((p) => {
                      const cell = r.cells[p.key];
                      if (p.key === 'hardness' && cell?.value == null) flags.hv = true;
                      const cls = cell?.pass == null ? 'text-muted-foreground' : cell.pass ? 'text-emerald-700' : 'text-rose-700 font-semibold';
                      const lo = cell?.pass === true && below(r.item, p.key);
                      const generic = p.key === 'thermal_conductivity' && cell?.value != null && r.item.tcg;
                      const calc = p.key === 'thermal_conductivity' && cell?.value != null && r.item.tcd;
                      const noDir = weak && cell?.value != null && ['yield_strength', 'uts', 'elongation'].includes(p.key) && r.item.wk?.[p.key] == null;
                      const paper = p.key === 'fatigue_strength' && cell?.pass === true && r.item.fl && r.item.fl[0] < (p.min as number) ? r.item.fl : null;
                      const notLpbf = p.key === 'fatigue_strength' && cell?.value != null && r.item.fno;
                      const hvEst = p.key === 'hardness' && cell?.value != null ? hardnessEstimate(r.item) : null;
                      if (paper) flags.fl = true; if (notLpbf) flags.fno = true; if (hvEst) flags.hvEst = true;
                      if (lo) flags.lo = true; if (generic) flags.tcg = true; if (calc) flags.tcd = true; if (noDir) flags.dir = true;
                      return (
                        <td key={p.key} className={`p-1.5 text-right font-mono whitespace-nowrap ${cls}`} title={hvEst ? `${hvEst.value} ${hvEst.scale} → ${hvEst.table}` : undefined}>
                          {cell?.value == null ? (en ? 'no data' : '값 없음') : `${cell.pass ? '✓' : '✗'} ${hvEst ? '≈' : ''}${p.unit === 'MPa' ? Math.round(cell.value) : Number(cell.value.toFixed(2))}`}
                          {generic && '*'}{calc && '†'}{noDir && '°'}{notLpbf && '‡'}
                          {paper && <span className="block text-[10px] text-amber-700">△ {en ? 'papers' : '논문'} {rangeText(paper)}</span>}
                          {lo && <span className="block text-[10px] text-amber-700">△ {en ? 'low' : '최저'} {p.unit === 'MPa' ? Math.round(r.item.lo?.[p.key] as number) : r.item.lo?.[p.key]}</span>}
                        </td>
                      );
                    })}
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {rows.length > limit && <button type="button" className="mt-1 text-[11px] text-accent hover:underline" onClick={() => setLimit((n) => n + 24)}>{en ? `Show ${rows.length - limit} more` : `${rows.length - limit}개 더 보기`}</button>}
          <div className="text-[10.5px] text-muted-foreground mt-1 space-y-0.5">
            <p>{en ? <>Order: fewest boxes not shown to pass (short + no data), then smallest shortfall. It is not a ranking of quality.</> : <>순서: 넘는다고 확인되지 않은 칸(미달 + 값 없음)이 적은 것 → 모자란 비율이 작은 것. 좋은 순위가 아닙니다.</>}</p>
            {flags.hv && <p>{en ? <><b>Hardness ‘no data’</b>: the sources give no hardness. For a steel, estimate it from the UTS with the hardness converter and confirm it on the certificate.</> : <><b>경도 ‘값 없음’</b>: 자료에 경도가 없는 재료입니다. 강이면 상세의 인장강도를 경도 변환 도구에 견줘 어림하고, 성적서로 확인하세요.</>}</p>}
            {flags.hvEst && <p>{en ? <><b>Hardness ≈</b>: the source gives HRC, HRB or HB. The value is an HV estimate from the nearest ASTM E140 table, and titanium, cobalt and austenitic stainless have no table of their own. Check the original value in the detail page.</> : <><b>경도 ≈</b>: 원자료가 HRC · HRB · HB 라 가까운 ASTM E140 표로 HV 를 어림한 값입니다. 티타늄 · 코발트 · 오스테나이트계 스테인리스는 전용 표가 없어 강 표를 빌렸습니다. 원래 값은 상세에서 확인하세요.</>}</p>}
            {flags.cau && <p>{en ? <><b className="text-amber-700">⚠</b> Click the name and read ‘Limitations’ first. The sources mix different conditions, or the state is hard to use as it is.</> : <><b className="text-amber-700">⚠</b> 이름을 눌러 상세의 ‘사용 한계 · 주의’를 먼저 읽으세요. 자료가 서로 다른 조건을 섞고 있거나 그대로 쓰기 어려운 상태입니다.</>}</p>}
            {flags.lo && <p>{en ? <><b className="text-amber-700">△ low</b>: the typical value passes, but at least one manufacturer value is below the requirement. It can fall short depending on machine, layer thickness and direction.</> : <><b className="text-amber-700">△ 최저</b>: 대표값은 넘지만 제조사 값 가운데 요구값에 못 미치는 것이 있습니다. 장비·층 두께·방향에 따라 떨어질 수 있습니다.</>}</p>}
            {flags.fl && <p>{en ? <><b className="text-amber-700">△ papers</b>: the typical value passes, but papers that tested LPBF coupons measured less than the requirement. Do not count this as meeting the fatigue requirement; read the test conditions in the detail page. An unmachined surface lowers it further.</> : <><b className="text-amber-700">△ 논문</b>: 대표값은 넘지만 LPBF 시편을 시험한 논문 값이 요구값에 못 미칩니다. 이 후보는 피로 요구를 만족한다고 보지 말고 상세의 시험 조건을 읽으세요. 표면을 가공하지 않으면 더 낮아집니다.</>}</p>}
            {flags.fno && <p>{en ? <><b>‡</b> Not tested on LPBF coupons: a wrought handbook value or an estimate. Do not accept a part for fatigue on this number.</> : <><b>‡</b> LPBF 시편을 시험한 값이 아니라 가공재 핸드북 값이거나 추정한 값입니다. 피로 합격 여부를 이 값으로 정하지 마세요.</>}</p>}
            {flags.tcg && <p>{en ? <><b>*</b> One value for the alloy, not split by heat-treated state. For aluminium and copper, the as-built state is usually lower.</> : <><b>*</b> 열처리 상태를 구분하지 않은 합금 대표값입니다. 알루미늄·구리에서는 As-built 가 이보다 낮은 것이 보통입니다.</>}</p>}
            {flags.tcd && <p>{en ? <><b>†</b> Converted from electrical conductivity, not measured (Guide 12.6).</> : <><b>†</b> 전기전도도에서 환산한 값입니다(측정값 아님, 가이드 12.6).</>}</p>}
            {flags.dir && <p>{en ? <><b>°</b> No value by direction, so the typical value was used.</> : <><b>°</b> 방향별 값이 없어 대표값으로 비교했습니다.</>}</p>}
          </div>
        </>
      )}
    </ToolCard>
  );
}

export function LpbfWindow() {
  const [P, setP] = useState(175);
  const [v, setV] = useState(1025);
  const [h, setH] = useState(97.5);
  const [t, setT] = useState(30);
  const [width, setWidth] = useState(Number.NaN) /* 예시 값을 넣어 두면 재지도 않은 용융풀로 '붙는다'가 나온다 */;
  const [D, setD] = useState(Number.NaN);
  const inp = { P, v, h, t, W: width, D };
  const measured = Number.isFinite(width) || Number.isFinite(D);
  const issues = validateLpbfWindow(inp).filter((i) => measured || (i.field !== 'W' && i.field !== 'D'));
  const e = issues.some((i) => i.field !== 'W' && i.field !== 'D') ? null : lpbfEnergy(inp);
  const r = issues.length || !measured ? null : lpbfWindow(inp);
  const example = () => { setP(150); setV(800); setH(100); setT(30); setWidth(109); setD(97); };
  return (
    <ToolCard
      title="LPBF 공정 지표 (에너지 밀도 · 겹침 · 빌드레이트)"
      intro={<>E = P/(v·h·t). 겹침은 (h/W)² + (t/D)² ≤ 1 (Tang 외 2017). W·D 는 자기 장비에서 <b>단일 트랙 단면</b>을 재서 넣습니다. 비워 두면 에너지 밀도와 빌드레이트만 계산합니다. 처음 값은 Read 외(2015)의 AlSi10Mg 시편입니다.</>}
      note={<>에너지 밀도가 같아도 결과는 다를 수 있습니다. 같은 장비·합금 안에서 조건을 견줄 때만 쓰세요. 합금마다 얼마가 보통인지는 가이드 13.5 에 논문 값으로 적었습니다. 겹침 식은 융합 불량만 보며 키홀·볼링·균열은 판정하지 않습니다. 깊이 D 는 <b>분말층 윗면</b>부터입니다. 논문이나 단면에서 기판 윗면 아래로 쟀다면 층 두께를 더해 넣으세요.</>}
      guideLabel="Guide 13.5 에너지 지표와 겹침 판정식"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="lw-P" label="출력 P (W)" value={P} onChange={setP} issue={issueOf(issues, 'P')} />
        <NumField id="lw-v" label="속도 v (mm/s)" value={v} onChange={setV} issue={issueOf(issues, 'v')} />
        <NumField id="lw-h" label="해치 간격 h (µm)" value={h} onChange={setH} issue={issueOf(issues, 'h')} />
        <NumField id="lw-t" label="층 두께 t (µm)" value={t} onChange={setT} issue={issueOf(issues, 't')} />
        <NumField id="lw-W" label="용융풀 폭 W (µm)" value={width} onChange={setWidth} issue={issueOf(issues, 'W')} />
        <NumField id="lw-D" label="깊이 D (µm, 층 윗면부터)" value={D} onChange={setD} issue={issueOf(issues, 'D')} />
      </div>
      <button type="button" className="mb-2 px-2 py-1 rounded border border-border text-[11px] hover:border-accent" onClick={example}>실측 예 넣기 — 316L 단일 트랙 (Kamath 외 2014, 150 W · 800 mm/s)</button>
      {e && (
        <div className={Out + ' mb-1'}>
          <div>에너지 밀도 E = <b>{e.ved.toFixed(1)}</b> J/mm³</div>
          <div>빌드레이트 = <b>{e.rate.toFixed(2)}</b> mm³/s = {e.rateCm3h.toFixed(1)} cm³/h (레이저 1대)</div>
          {!measured && <div className="text-muted-foreground">겹침과 해치 상한은 용융풀 폭 W 와 깊이 D 를 재서 넣어야 나옵니다.</div>}
        </div>
      )}
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>겹침 값 = <b className={r.fused ? 'text-emerald-700' : 'text-rose-700'}>{r.overlap.toFixed(2)}</b> — {r.fused ? '1 이하라 이웃 트랙·아래 층과 붙는다고 예측' : '1 을 넘어 융합 불량을 예측'}</div>
          <div>{r.hMax == null ? '용융풀이 층 두께만큼도 깊지 않아 해치를 좁혀도 아래 층과 붙지 않습니다.' : <>이 용융풀의 해치 상한 ≈ <b>{r.hMax.toFixed(0)}</b> µm</>}</div>
        </div>
      )}
    </ToolCard>
  );
}

/** 층 두께·빌드레이트를 함께 채우는 EOS 데이터시트 값(레이저 1대). */
const RATE_SETS: ReadonlyArray<readonly [string, number, number]> = [
  ['AlSi10Mg · 30 µm (M 290)', 30, 5.1], ['AlSi10Mg · 60 µm (M 290)', 60, 10.5], ['316L · 40 µm (M 290)', 40, 3.7], ['17-4PH · 40 µm (M 290)', 40, 3.3],
  ['1.2709 (MS1) · 40 µm (M 290)', 40, 4.2], ['Inconel 718 · 40 µm (M 290)', 40, 4.2], ['Ti-6Al-4V · 30 µm (M 290)', 30, 5], ['Ti-6Al-4V · 60 µm (M 290)', 60, 9], ['CuCrZr · 80 µm (M 400)', 80, 10.9],
];
/* 바로 아래 비용 카드가 '가져오기'로 읽는 마지막 결과. */
let lastBuild: { volume: number; hours: number; parts: number } | null = null;

export function BuildTime() {
  const [one, setOne] = useState(100);
  const [parts, setParts] = useState(1);
  const volume = one * parts;
  const [height, setHeight] = useState(60);
  const [t, setT] = useState(40);
  const [rate, setRate] = useState(4.2);
  const [recoat, setRecoat] = useState(10);
  const [lasers, setLasers] = useState(1);
  const inp = { volume, height, t, rate, recoat, lasers };
  const issues = validateBuildTime(inp).filter((i) => i.field !== 'volume');
  if (!Number.isFinite(one) || one <= 0) issues.push({ field: 'volume', msg: '부품 하나의 부피는 0 보다 커야 합니다.' });
  if (!Number.isInteger(parts) || parts < 1) issues.push({ field: 'parts', msg: '한 판의 부품 수는 1 이상의 정수여야 합니다.' });
  const r = issues.length ? null : buildTime(inp);
  const share = r ? r.recoatH / r.totalH * 100 : 0;
  const hours = r?.totalH;
  useEffect(() => { lastBuild = hours == null ? null : { volume, hours: Number(hours.toFixed(1)), parts }; }, [volume, hours, parts]);
  const set = RATE_SETS.find(([, tt, rr]) => tt === t && rr === rate)?.[0] ?? '';
  return (
    <ToolCard
      title="빌드 시간 어림"
      intro={<>녹이는 시간(부피 ÷ 빌드레이트)과 층마다 드는 시간(층 수 × 도포)을 더합니다. 파라미터 세트를 고르면 EOS 데이터시트의 층 두께와 빌드레이트가 들어갑니다. 도포 시간 10 s 는 가정입니다.</>}
      note={<>여러 레이저가 쉬지 않고 일한다고 본 <b>하한</b>입니다. 윤곽·스킨 스캔, 레이저 이동, 예열·냉각, 분말 회수와 열처리는 들어 있지 않습니다. 부피에는 지지대도 넣으세요. 부품 수만큼 판에 들어가는지는 따로 보세요 — M 290 의 빌드 공간은 250 × 250 × 325 mm 입니다.</>}
      guideLabel="Guide 12.5 빌드 시간과 비용"
    >
      <div className="mb-2">
        <label htmlFor="bt-set" className={Lab}>파라미터 세트 (EOS 데이터시트)</label>
        <select id="bt-set" className={In + ' w-full'} value={set} onChange={(e) => { const s = RATE_SETS.find(([n]) => n === e.target.value); if (s) { setT(s[1]); setRate(s[2]); } }}>
          <option value="">직접 입력</option>
          {RATE_SETS.map(([n, , rr]) => <option key={n} value={n}>{n} — {rr} mm³/s</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="bt-vol" label="부품 하나의 부피 (cm³, 지지대 포함)" value={one} onChange={setOne} issue={issueOf(issues, 'volume')} />
        <NumField id="bt-parts" label="한 판의 부품 수" value={parts} onChange={setParts} issue={issueOf(issues, 'parts')} />
        <NumField id="bt-h" label="빌드 높이 (mm)" value={height} onChange={setHeight} issue={issueOf(issues, 'height')} />
        <NumField id="bt-t" label="층 두께 (µm)" value={t} onChange={setT} issue={issueOf(issues, 't')} />
        <NumField id="bt-rate" label="빌드레이트 (mm³/s·레이저)" value={rate} step="0.1" onChange={setRate} issue={issueOf(issues, 'rate')} />
        <NumField id="bt-rc" label="층당 도포 시간 (s)" value={recoat} onChange={setRecoat} issue={issueOf(issues, 'recoat')} />
        <NumField id="bt-n" label="레이저 수" value={lasers} onChange={setLasers} issue={issueOf(issues, 'lasers')} />
      </div>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>합계 ≈ <b className="text-base">{r.totalH.toFixed(1)} h</b> (층 {r.layers.toLocaleString()}개)</div>
          {parts > 1 && <div>한 판에 녹일 부피 {volume.toLocaleString()} cm³ · 부품 하나당 {(r.totalH / parts).toFixed(1)} h</div>}
          <div>녹이기 {r.meltH.toFixed(1)} h + 도포 {r.recoatH.toFixed(1)} h</div>
          <div className="flex h-2.5 rounded overflow-hidden border border-border" role="img" aria-label={`도포가 전체의 ${share.toFixed(0)} %`}>
            <span className="bg-orange-500" style={{ width: `${100 - share}%` }} /><span className="bg-sky-500" style={{ width: `${share}%` }} />
          </div>
          {buildTimeWarnings(inp).map((w) => <div key={w} className="text-[11.5px] text-amber-700">{w}</div>)}
          <div className="text-[11px] text-muted-foreground"><span className="text-orange-700">■ 녹이기</span> · <span className="text-sky-700">■ 도포 {share.toFixed(0)} %</span> — {share > 50 ? '높이를 낮추거나 한 판에 더 채우는 쪽이 잘 듣습니다.' : '부피를 줄이거나 빌드레이트를 올리는 쪽이 잘 듣습니다.'}</div>
        </div>
      )}
    </ToolCard>
  );
}

const won = (v: number) => `${Math.round(v).toLocaleString('ko-KR')}원`;
const COST_LABEL = { machine: '장비 시간', powder: '분말', fixed: '판 준비·분리', post: '후처리·검사' } as const;
const COST_COLOR = { machine: 'bg-orange-500', powder: 'bg-sky-500', fixed: 'bg-violet-500', post: 'bg-emerald-500' } as const;

/** 밀도 g/cm³ 와 분말 단가(원/kg). 단가는 아래 주의에 적은 공개 달러 가격을 1달러 1,400원으로 셈한 연습 값. */
const COST_ALLOYS: ReadonlyArray<readonly [string, number, number]> = [['Inconel 718', 8.19, 130000], ['316L', 7.99, 70000], ['Ti-6Al-4V', 4.43, 180000], ['AlSi10Mg', 2.67, 53000]];

export function PartCost() {
  const [volume, setVolume] = useState(100);
  const [density, setDensity] = useState(8.19);
  const [powder, setPowder] = useState(130000);
  const [loss, setLoss] = useState(10);
  const [hours, setHours] = useState(10.8);
  const [machine, setMachine] = useState(100000);
  const [fixed, setFixed] = useState(300000);
  const [parts, setParts] = useState(1);
  const [post, setPost] = useState(200000);
  const inp = { volume, density, powder, loss, hours, machine, fixed, parts, post };
  const issues = validatePartCost(inp);
  const r = issues.length ? null : partCost(inp);
  const keys = ['machine', 'powder', 'fixed', 'post'] as const;
  const top = r ? keys.reduce((a, b) => (r.items[b] > r.items[a] ? b : a)) : 'machine';
  return (
    <ToolCard
      title="LPBF 부품 비용 어림"
      intro={<>한 판에 드는 분말·장비 시간·준비 비용을 부품 수로 나누고 부품마다 드는 후처리를 더합니다. 처음 값은 위 도구와 같은 Inconel 718 100 cm³ 부품이고, <b>단가는 모두 연습용 가정</b>입니다. 업체 견적의 숫자로 바꿔 넣으세요.</>}
      note={<>LPBF 용 분말은 봉재보다 훨씬 비쌉니다. 10 kg 소량 공개 가격으로 316L 은 kg당 약 $35~68, Inconel 718 은 $83~100, Ti-6Al-4V 는 약 $127, AlSi10Mg 는 약 $38 입니다(2026-12, additiveplus.com · aometal.com). 합금 버튼은 이 가격을 1달러 1,400원으로 셈해 넣습니다. 재료 상세의 원소재 단가는 봉·판 기준이라 여기에 그대로 넣으면 안 됩니다. 이윤·개발비·불량률은 들어 있지 않습니다.</>}
      guideLabel="Guide 12.5 빌드 시간과 비용"
    >
      <div className="flex flex-wrap items-center gap-1 mb-2 text-[11px]" role="group" aria-label="합금의 밀도와 분말 단가 넣기">
        <span>밀도·분말 단가 넣기:</span>
        {COST_ALLOYS.map(([n, rho, won]) => <Chip key={n} on={density === rho && powder === won} onClick={() => { setDensity(rho); setPowder(won); }}>{n}</Chip>)}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="pc-vol" label="한 판의 녹일 부피 (cm³, 모든 부품 합)" value={volume} onChange={setVolume} issue={issueOf(issues, 'volume')} />
        <NumField id="pc-rho" label="밀도 (g/cm³)" value={density} step="0.01" onChange={setDensity} issue={issueOf(issues, 'density')} />
        <NumField id="pc-h" label="빌드 시간 (h)" value={hours} step="0.1" onChange={setHours} issue={issueOf(issues, 'hours')} />
        <NumField id="pc-powder" label="분말 단가 (원/kg)" value={powder} step="1000" onChange={setPowder} issue={issueOf(issues, 'powder')} />
        <NumField id="pc-loss" label="분말 손실 (%)" value={loss} onChange={setLoss} issue={issueOf(issues, 'loss')} />
        <NumField id="pc-machine" label="장비 시간 단가 (원/h)" value={machine} step="1000" onChange={setMachine} issue={issueOf(issues, 'machine')} />
        <NumField id="pc-parts" label="한 판의 부품 수" value={parts} onChange={setParts} issue={issueOf(issues, 'parts')} />
        <NumField id="pc-fixed" label="판마다 드는 비용 (원)" value={fixed} step="1000" onChange={setFixed} issue={issueOf(issues, 'fixed')} />
        <NumField id="pc-post" label="부품마다 드는 비용 (원)" value={post} step="1000" onChange={setPost} issue={issueOf(issues, 'post')} />
      </div>
      <p className="text-[10.5px] text-muted-foreground -mt-1 mb-2">판마다: 준비·예열, 분말 회수, Stress relief, 판에서 분리. 부품마다: 지지대 제거, 열처리·HIP, 절삭, 검사.</p>
      <button type="button" className="mb-2 px-2 py-1 rounded border border-border text-[11px] hover:border-accent" onClick={() => { if (lastBuild) { setVolume(lastBuild.volume); setHours(lastBuild.hours); setParts(lastBuild.parts); } }}>위 ‘빌드 시간 어림’의 부피·시간·부품 수 가져오기</button>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>부품 하나 ≈ <b className="text-base">{won(r.total)}</b> (분말 {r.mass.toFixed(2)} kg/판{parts > 1 && `, 부품 하나의 부피 ${(volume / parts).toFixed(1)} cm³ 로 계산`})</div>
          <div className="flex h-2.5 rounded overflow-hidden border border-border" role="img" aria-label={keys.map((k) => `${COST_LABEL[k]} ${(r.items[k] / r.total * 100).toFixed(0)} %`).join(', ')}>
            {keys.map((k) => <span key={k} className={COST_COLOR[k]} style={{ width: `${r.items[k] / r.total * 100}%` }} />)}
          </div>
          <ul className="text-[11.5px] grid grid-cols-1 sm:grid-cols-2 gap-x-3">
            {keys.map((k) => <li key={k} className="flex items-center gap-1"><span className={`inline-block w-2 h-2 ${COST_COLOR[k]}`} />{COST_LABEL[k]} {won(r.items[k])} ({(r.items[k] / r.total * 100).toFixed(0)} %)</li>)}
          </ul>
          <div className="text-[11px] text-muted-foreground">{top === 'machine' ? '장비 시간이 가장 큽니다. 한 판에 더 채우거나 높이를 낮추면 잘 듣습니다.' : top === 'fixed' ? '판 준비 비용이 가장 큽니다. 한 판에 여러 개를 채우세요.' : top === 'post' ? '후처리가 가장 큽니다. 지지대와 절삭할 면을 줄이는 설계가 먼저입니다.' : '분말이 가장 큽니다. 속을 비우거나 격자로 바꿔 부피를 줄이세요.'}</div>
        </div>
      )}
    </ToolCard>
  );
}
