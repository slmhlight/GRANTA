/*
 * B5 — 두 사례 동시 비교 Sheet.
 *
 * 사용자가 두 개의 설계 사례 (예: bracket vs gear)를 나란히 입력하고 산출 결과를 비교.
 * 각 panel 은 사례 picker + ScenarioConfigurator 입력 + 산출 결과를 자체 카드로 렌더.
 * 두 결과의 filter intersection 을 "두 사례 모두 적용" 으로 한 번에 Home 에 전달.
 */
import { useMemo, useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Sigma, GitCompareArrows } from 'lucide-react';
import { SCENARIO_PRESETS, encodeFiltersToParams, FILTER_RANGE_KEYS, FILTER_LIST_KEYS, axisVerdict, AXIS_VERDICT_KEY, type ScenarioKey, type ConfigField, type CrossSection, type ScenarioResult } from '@/lib/scenario-presets';
import type { FilterRangeKey, FilterListKey } from '@/lib/filter-state';
import type { FilterState } from '@/hooks/useMaterialFilter';
import { useT, useL, useLabel } from '@/lib/i18n';

/** 사례 panel 한 칸 — picker + 입력 + summary. Compare sheet 안에 2 개 렌더.
 *  R19: onResultChange 추가 — 라이브 compute 결과를 부모에게 전달해 교집합 적용에 사용. */
function ScenarioColumn({ panelKey, label, scenarioKey, onScenarioChange, onResultChange }: {
  panelKey: 'L' | 'R';
  label: string;
  scenarioKey: ScenarioKey | null;
  onScenarioChange: (k: ScenarioKey | null) => void;
  onResultChange?: (r: ScenarioResult | null) => void;
}) {
  const L = useL();
  const lb = useLabel();
  const t = useT();
  const scenario = scenarioKey ? SCENARIO_PRESETS[scenarioKey] : null;
  const cfg = scenario?.configurator;
  /* 사례 입력의 default 묶음. deps 는 cfg 만으로 충분하다 — cfg 는 scenarioKey 로 결정되는
     모듈 상수(SCENARIO_PRESETS)라 scenarioKey 를 같이 적어도 재계산 시점이 달라지지 않는다. */
  const initialValues = useMemo(() => {
    const v: Record<string, number | string | string[]> = {};
    if (!cfg) return v;
    for (const f of cfg.fields) v[f.id] = f.default;
    if (cfg.sections) for (const f of cfg.sections[0].dimFields) v[f.id] = f.default;
    return v;
  }, [cfg]);
  const [values, setValues] = useState<Record<string, number | string | string[]>>(initialValues);
  const [sectionId, setSectionId] = useState<string>(cfg?.sections?.[0]?.id ?? '');
  /* 사례가 바뀌면 입력값을 default 로 리셋. initialValues·cfg 는 scenarioKey 에 매인 값이라
     의존성을 그것들로 적어도 발화 시점은 같고, 규칙이 요구하는 대로 정직해진다. */
  useEffect(() => { setValues(initialValues); setSectionId(cfg?.sections?.[0]?.id ?? ''); }, [initialValues, cfg]);
  const section: CrossSection | undefined = cfg?.sections?.find((s) => s.id === sectionId);
  const result = useMemo(() => {
    if (!cfg) return null;
    try { return cfg.compute(values, section); }
    catch { return null; }
  }, [cfg, values, section]);
  // R19 — result 변경 시 부모에게 전달 (교집합 적용에 사용).
  useEffect(() => { onResultChange?.(result); }, [result, onResultChange]);

  // Picker for either side
  return (
    <div className="flex-1 min-w-0 flex flex-col border border-border/60 rounded-lg overflow-hidden bg-card">
      <div className="px-3 py-2 border-b border-border/60 bg-muted/30 flex items-center gap-2 flex-shrink-0">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-accent">{label}</span>
        <Select value={scenarioKey ?? ''} onValueChange={(v) => onScenarioChange(v ? (v as ScenarioKey) : null)}>
          <SelectTrigger className="h-7 text-xs flex-1 min-w-0">
            <SelectValue placeholder={t('scenario.compare.pick')} />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(SCENARIO_PRESETS) as [ScenarioKey, typeof SCENARIO_PRESETS[ScenarioKey]][]).map(([k, s]) => (
              <SelectItem key={k} value={k} className="text-xs">{lb(s.label)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {!scenario || !cfg ? (
        <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground p-6 text-center">
          {t('scenario.compare.empty')}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <p className="text-[11px] text-muted-foreground leading-relaxed">{lb(cfg.description)}</p>
          {/* 입력 — Compare 모드에서는 그룹 접기 없이 모두 표시 (단순화) */}
          <div className="space-y-2">
            {cfg.fields.map((f) => (
              <CompactInput key={f.id} field={f} value={values[f.id]} error={result?.fieldErrors?.[f.id]} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />
            ))}
            {cfg.sections && (
              <div>
                <label className="text-[10px] text-muted-foreground block mb-1">{t('scenario.section')}</label>
                <Select value={sectionId} onValueChange={(v) => {
                  setSectionId(v);
                  setValues((p) => {
                    const np: Record<string, number | string | string[]> = { ...p, _axis: 'strong' };
                    const s = cfg.sections!.find((x) => x.id === v);
                    if (s) for (const f of s.dimFields) np[f.id] = f.default;
                    return np;
                  });
                }}>
                  <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {cfg.sections.map((s) => <SelectItem key={s.id} value={s.id} className="text-xs">{lb(s.label)}</SelectItem>)}
                  </SelectContent>
                </Select>
                {section && (
                  <div className="mt-2 space-y-1.5">
                    {section.dimFields.map((f) => f.type === 'number'
                      ? <CompactInput key={f.id} field={f} value={values[f.id]} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />
                      : null)}
                    {section.hasAxes && (
                      <div className="flex gap-1.5 mt-2">
                        {(['strong', 'weak'] as const).map((ax) => {
                          /* AUD F17 — 방향 이름 + 현재 치수로 계산한 강·약축 배지 (ScenarioDialog 와 같은 규칙). */
                          const dims = Object.fromEntries(section.dimFields.map((f) => [f.id, Number(values[f.id] ?? (f.type === 'number' ? f.default : 0))]));
                          const badge = t(AXIS_VERDICT_KEY[axisVerdict(section, dims, ax)!.verdict]);   // 판정 SSOT (ScenarioDialog·요약과 같은 함수)
                          return (
                            <button key={ax} type="button" aria-pressed={String(values._axis ?? 'strong') === ax} onClick={() => setValues((p) => ({ ...p, _axis: ax }))} className={`flex-1 text-[10px] px-2 py-1 rounded border ${String(values._axis ?? 'strong') === ax ? 'border-accent bg-accent/15 text-foreground' : 'border-border text-muted-foreground'}`}>
                              {ax === 'strong' ? t('scenario.axisH') : t('scenario.axisB')} <span className="opacity-75">· {badge}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Summary card */}
          <div className="bg-emerald-50/40 rounded-lg border border-emerald-200 p-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 mb-1.5">📐 {t('scenario.compare.summary')}</p>
            {result ? (
              <dl className="text-[11px] space-y-1">
                {result.summary.map((s, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-2 border-b border-emerald-200/40 pb-1 last:border-0">
                    <dt className="text-foreground/70 leading-tight">{L(s.label, s.labelEn ?? lb(s.label))}</dt>
                    <dd className="font-mono text-foreground text-right leading-tight">{L(s.value, s.valueEn ?? lb(s.value))}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground italic">{t('scenario.compare.invalid')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** ScenarioColumn 안에서 쓰는 콤팩트 입력 — 라벨 위 / 입력 아래 stacking. */
function CompactInput({ field, value, error, onChange }: { field: ConfigField; value: number | string | string[] | undefined; error?: string; onChange: (v: number | string | string[]) => void }) {
  const lb = useLabel();
  if (field.type === 'select') {
    return (
      <label className="block text-[11px]">
        <span className="text-muted-foreground block leading-tight">{lb(field.label)}</span>
        <select value={String(value ?? field.default)} onChange={(e) => onChange(e.target.value)} className="mt-0.5 w-full h-7 text-[11px] rounded border border-border bg-background px-1.5">
          {field.options.map((o) => <option key={o.value} value={o.value}>{lb(o.label)}</option>)}
        </select>
      </label>
    );
  }
  // R35b — multiselect (제조 공정 등). 콤팩트 — wrap 가능한 grid 1 column.
  if (field.type === 'multiselect') {
    const arr = Array.isArray(value) ? value : (field.default as string[]);
    const toggle = (val: string) => onChange(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
    return (
      <div className="block text-[11px]">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-muted-foreground leading-tight">{lb(field.label)}</span>
          {arr.length > 0 && <span className="text-[9px] px-1 rounded bg-accent/15 text-accent font-mono">{arr.length}</span>}
        </div>
        <div className="space-y-0.5">
          {field.options.map((o) => (
            <label key={o.value} className="flex items-center gap-1.5 text-[10.5px] cursor-pointer hover:bg-muted/40 rounded px-1">
              <input type="checkbox" checked={arr.includes(o.value)} onChange={() => toggle(o.value)} className="accent-accent flex-shrink-0 w-3 h-3" />
              <span className="leading-tight">{lb(o.label)}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }
  return (
    <label className="block text-[11px]">
      <span className="text-muted-foreground block leading-tight">
        {lb(field.label)}{field.unit && <span className="text-[10px] ml-1">({lb(field.unit)})</span>}
      </span>
      <input
        type="number"
        value={Number(value ?? field.default)}
        min={field.min} max={field.max} step={field.step ?? 1}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-0.5 w-full h-7 text-right font-mono text-[11px] rounded border ${error ? 'border-rose-500 bg-rose-50' : 'border-border bg-background'} px-2 focus:outline-none focus:ring-1 focus:ring-accent`}
      />
      {error && <p className="text-[10px] text-rose-600 mt-0.5">⚠ {lb(error)}</p>}
    </label>
  );
}

/** 두 filter 의 교집합 — 두 사례 모두 만족하는 후보만 남기기 위해 더 엄격한 쪽을 채택. */
function intersectFilters(a: Partial<FilterState>, b: Partial<FilterState>): Partial<FilterState> {
  const out: Partial<FilterState> = { ...a };
  /* 키가 런타임 문자열이라 값 이동 한 번은 타입을 벗어나야 하는데, **그 한 줄에만** 좁힌다.
     제네릭 K 로 받으면 양쪽이 같은 필드 타입이라 캐스트 없이 통과한다. */
  const copy = <K extends keyof FilterState>(k: K) => { out[k] = b[k]; };
  const isRange = (k: keyof FilterState): k is FilterRangeKey => (FILTER_RANGE_KEYS as readonly string[]).includes(k);
  const isList = (k: keyof FilterState): k is FilterListKey => (FILTER_LIST_KEYS as readonly string[]).includes(k);

  for (const k of Object.keys(b) as (keyof FilterState)[]) {
    if (!a[k]) { copy(k); continue; }
    if (!b[k]) continue;
    if (isRange(k)) {
      // 범위 [min, max] 교집합 — 더 큰 min, 더 작은 max
      const av = a[k], bv = b[k];
      if (av && bv) out[k] = [Math.max(av[0], bv[0]), Math.min(av[1], bv[1])];
    } else if (isList(k)) {
      // 문자열 배열 (categories/processes/corrosion) — 교집합
      const av = a[k], bv = b[k];
      if (av && bv) out[k] = av.filter((x) => bv.includes(x));
    }
  }
  return out;
}

export function ScenarioCompareSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const t = useT();
  const [, navigate] = useLocation();
  const [leftKey, setLeftKey] = useState<ScenarioKey | null>(null);
  const [rightKey, setRightKey] = useState<ScenarioKey | null>(null);
  /** R19 — 라이브 compute 결과를 부모에서 보관해 교집합 적용 시 정확한 filters 사용. */
  const [leftResult, setLeftResult] = useState<ScenarioResult | null>(null);
  const [rightResult, setRightResult] = useState<ScenarioResult | null>(null);

  const applyOne = (key: ScenarioKey | null, result: { filters: Partial<FilterState> } | null) => {
    if (!key) return;
    // 사용자 입력으로 산출된 result.filters 가 있으면 그것을, 없으면 baseline.
    const filters = result?.filters ?? SCENARIO_PRESETS[key].filters ?? {};
    const qs = encodeFiltersToParams(filters);
    navigate(`/?p=${key}${qs ? `&${qs}` : ''}`);
    onOpenChange(false);
  };
  const applyLeft = () => applyOne(leftKey, leftResult);
  const applyRight = () => applyOne(rightKey, rightResult);

  /** R22 — 교집합 미리 계산해 sheet 안에 카운트 표시 + 빈 categories 경고 감지. */
  const intersectedFilters = useMemo(() => {
    if (!leftKey || !rightKey) return null;
    const a = leftResult?.filters ?? SCENARIO_PRESETS[leftKey].filters ?? {};
    const b = rightResult?.filters ?? SCENARIO_PRESETS[rightKey].filters ?? {};
    return intersectFilters(a, b);
  }, [leftKey, rightKey, leftResult, rightResult]);
  /** 빈 categories/processes/corrosion 등 (사례 충돌) 검출. */
  const intersectEmpty = useMemo(() => {
    if (!intersectedFilters) return false;
    for (const k of ['categories', 'processes', 'corrosion', 'subcategories'] as const) {
      const v = intersectedFilters[k];
      if (Array.isArray(v) && v.length === 0) return k;
    }
    return false;
  }, [intersectedFilters]);

  const applyBoth = () => {
    if (!leftKey || !rightKey || !intersectedFilters) return;
    const qs = encodeFiltersToParams(intersectedFilters);
    // R22 — p2= 로 우측 사례도 URL 에 보존. Home effect 가 secondary label 도 banner 에 표시.
    navigate(`/?p=${leftKey}&p2=${rightKey}${qs ? `&${qs}` : ''}`);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[1100px] flex flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border/60 pb-3">
          <SheetTitle className="flex items-center gap-2 pr-8">
            <GitCompareArrows className="w-4 h-4 text-accent" /> {t('scenario.compare.title')}
          </SheetTitle>
          <SheetDescription>
            {t('scenario.compare.description')}
            <span className="block mt-1 text-[11px]">{t('scenario.compare.bothNote')}</span>
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-full">
            <ScenarioColumn panelKey="L" label={t('scenario.compare.left')} scenarioKey={leftKey} onScenarioChange={setLeftKey} onResultChange={setLeftResult} />
            <ScenarioColumn panelKey="R" label={t('scenario.compare.right')} scenarioKey={rightKey} onScenarioChange={setRightKey} onResultChange={setRightResult} />
          </div>
          {/* R22: 교집합 사전 미리보기 — 라이브 카운트 + 빈 categories 경고. */}
          {leftKey && rightKey && intersectedFilters && (
            <div className="mt-3 rounded border border-accent/30 bg-accent/5 p-2.5 text-[12px]">
              <p className="font-semibold text-accent mb-1">{t('scenario.compare.preview')}</p>
              <div className="space-y-0.5 text-[11px] text-foreground/80">
                {Object.entries(intersectedFilters).map(([k, v]) => {
                  if (!v) return null;
                  if (Array.isArray(v) && typeof v[0] === 'number') {
                    const hi = v[1] as number;
                    return <div key={k}><span className="font-mono">{k}</span>: <span className="font-mono">[{v[0]}, {hi >= 99999 ? '∞' : hi}]</span></div>;
                  }
                  if (Array.isArray(v) && v.length > 0) {
                    return <div key={k}><span className="font-mono">{k}</span>: {(v as string[]).join(' · ')}</div>;
                  }
                  return null;
                })}
              </div>
              {intersectEmpty && (
                <p className="mt-2 text-[11px] text-rose-700 font-medium">⚠ {intersectEmpty}{t('scenario.compare.emptyWarn')}</p>
              )}
            </div>
          )}
        </div>
        <SheetFooter className="border-t border-border/60 mt-0 flex-row justify-between gap-2 p-3 sm:p-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-shrink-0">{t('scenario.cancel')}</Button>
          <div className="flex gap-1.5 flex-wrap justify-end">
            <Button variant="outline" onClick={applyLeft} disabled={!leftKey} className="gap-1 text-xs">
              <Play className="w-3 h-3" /> {t('scenario.compare.applyLeft')}
            </Button>
            <Button variant="outline" onClick={applyRight} disabled={!rightKey} className="gap-1 text-xs">
              <Play className="w-3 h-3" /> {t('scenario.compare.applyRight')}
            </Button>
            <Button onClick={applyBoth} disabled={!leftKey || !rightKey} className="gap-1.5 text-xs">
              <Sigma className="w-3.5 h-3.5" /> {t('scenario.compare.applyBoth')}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
