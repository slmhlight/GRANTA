/*
 * 사례 시작 다이얼로그 — Guide에서 "이 사례로 앱 시작"을 누르면 열림.
 * 사례별 configurator의 입력 필드 + 단면 선택 + 라이브 미리보기를 보여주고,
 * "적용"하면 /?p=KEY&f.X=Y 형태로 Home에 baseline + 오버라이드 전달.
 */
import { useMemo, useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Play, Sigma, ChevronDown, ChevronRight } from 'lucide-react';
import { SCENARIO_PRESETS, encodeFiltersToParams, indexKeyFromHint, axisVerdict, channelWeakAxis, AXIS_VERDICT_KEY, type ScenarioKey, type ConfigField, type CrossSection } from '@/lib/scenario-presets';
import { useT, useL, useLabel } from '@/lib/i18n';

/** 접을 수 있는 그룹 — defaultOpen 첫 그룹은 열려, 나머지는 닫혀 시작.
 *  count: 접힌 상태에서도 "이 그룹에 N개 입력이 있다"는 뱃지를 띄움 (NB3). */
function CollapsibleGroup({ title, defaultOpen, count, children }: { title: string; defaultOpen?: boolean; count?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="rounded border border-border/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 bg-muted/30 hover:bg-muted/50 text-left transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-accent/80">{title}</span>
          {count !== undefined && count > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/15 text-accent font-mono">{count}</span>
          )}
        </span>
        {open ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
      {open && <div className="px-2.5 pb-2.5">{children}</div>}
    </div>
  );
}

function NumberInput({ field, value, onChange, error }: { field: Extract<ConfigField, { type: 'number' }>; value: number; onChange: (v: number) => void; error?: string }) {
  const lb = useLabel();
  return (
    <div className="text-sm">
      <label className="flex items-center justify-between gap-3">
        <span className="flex-1 min-w-0">
          <span className="text-foreground">{lb(field.label)}</span>
          {field.unit && <span className="text-muted-foreground ml-1 text-[11px]">({lb(field.unit)})</span>}
          {field.help && <span className="block text-[11px] text-muted-foreground">{lb(field.help)}</span>}
        </span>
        <input
          type="number"
          value={value}
          min={field.min} max={field.max} step={field.step ?? 1}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-24 h-7 text-right font-mono text-sm rounded border ${error ? 'border-rose-500 bg-rose-50 ring-1 ring-rose-300' : 'border-border bg-background'} px-2 focus:outline-none focus:ring-1 focus:ring-accent`}
          aria-invalid={!!error}
        />
      </label>
      {/* NB14: 인라인 검증 — 빨간 메시지로 즉각 피드백, summary 패널만 보지 않아도 알 수 있음. */}
      {error && <p className="mt-0.5 text-[11px] text-rose-600 flex items-start gap-1 ml-1"><span>⚠</span><span>{lb(error)}</span></p>}
    </div>
  );
}

function SelectInput({ field, value, onChange }: { field: Extract<ConfigField, { type: 'select' }>; value: string; onChange: (v: string) => void }) {
  const lb = useLabel();
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="flex-1 min-w-0">
        <span className="text-foreground">{lb(field.label)}</span>
        {field.help && <span className="block text-[11px] text-muted-foreground">{lb(field.help)}</span>}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-44 h-7 text-sm rounded border border-border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-accent"
      >
        {field.options.map((o) => <option key={o.value} value={o.value}>{lb(o.label)}</option>)}
      </select>
    </label>
  );
}

/** R35b — 다중 선택 체크박스 (제조 공정 multi-select). 빈 배열 = 전체 허용. */
function MultiSelectInput({ field, value, onChange }: { field: Extract<ConfigField, { type: 'multiselect' }>; value: string[]; onChange: (v: string[]) => void }) {
  const L = useL();
  const lb = useLabel();
  const toggle = (val: string) => {
    if (value.includes(val)) onChange(value.filter((x) => x !== val));
    else onChange([...value, val]);
  };
  return (
    <div className="text-sm">
      <div className="flex items-center justify-between mb-1">
        <span className="text-foreground">{lb(field.label)}</span>
        {value.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/15 text-accent font-mono">{value.length}{L(' 선택', ' selected')}</span>
        )}
      </div>
      {field.help && <p className="text-[11px] text-muted-foreground mb-1.5">{lb(field.help)}</p>}
      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-0.5">
        {field.options.map((o) => (
          <label key={o.value} className="flex items-center gap-1.5 text-[12px] cursor-pointer rounded px-1.5 py-1 hover:bg-muted/40">
            <input type="checkbox" checked={value.includes(o.value)} onChange={() => toggle(o.value)} className="accent-accent flex-shrink-0" />
            <span className="leading-tight">{lb(o.label)}</span>
          </label>
        ))}
      </div>
      {value.length === 0 && <p className="text-[10px] text-muted-foreground italic mt-1">{L('선택 없음 — 모든 공정 허용', 'Nothing selected — all processes allowed')}</p>}
    </div>
  );
}

/** 하중 방향 화살표 — 강축은 위에서 아래(↓), 약축은 좌에서 우(→). 둘 다 빨강·굵게.
 *  중립축은 axis에 직각이므로 라벨로 함께 표시. */
function LoadArrow({ axis, cx, cy, h }: { axis?: 'strong' | 'weak'; cx: number; cy: number; h: number }) {
  if (!axis) return null;
  const strong = axis !== 'weak';
  if (strong) {
    // 수직 하중 (↓) — 단면 위쪽에서
    const x = cx, y0 = cy - h / 2 - 20, y1 = cy - h / 2 - 4;
    return (
      <g className="stroke-rose-500" strokeWidth="2.4" fill="none">
        <line x1={x} y1={y0} x2={x} y2={y1} />
        <polyline points={`${x - 4},${y1 - 6} ${x},${y1} ${x + 4},${y1 - 6}`} />
        <text x={x + 8} y={y0 + 10} fontSize="11" className="fill-rose-500 stroke-none font-bold">F</text>
      </g>
    );
  } else {
    // 수평 하중 (→) — 단면 왼쪽에서
    const y = cy, x0 = cx - h / 2 - 22, x1 = cx - h / 2 - 6;
    return (
      <g className="stroke-rose-500" strokeWidth="2.4" fill="none">
        <line x1={x0} y1={y} x2={x1} y2={y} />
        <polyline points={`${x1 - 6},${y - 4} ${x1},${y} ${x1 - 6},${y + 4}`} />
        <text x={x0 - 4} y={y + 4} fontSize="11" textAnchor="end" className="fill-rose-500 stroke-none font-bold">F</text>
      </g>
    );
  }
}

/** 중립축 라벨 — 현재 활성 축에 "x (강축)" 또는 "y (약축)" 표기 (NB9). */
function AxisLabel({ axis, hasAxes, isWeakOrientation, x = 100 }: { axis?: 'strong' | 'weak'; hasAxes?: boolean; isWeakOrientation: boolean; x?: number }) {
  const L = useL();
  if (!hasAxes) return null;
  // 단면은 y 10 아래에만 그려지므로 이름은 그 위 여백(viewBox 가 -14 부터)에 둔다.
  // AUD F17 — 중립축 라벨도 방향만 표기 (강·약 판정은 치수로 계산한 배지가 담당).
  const text = axis === 'weak' ? L('y (b 방향 하중)', 'y (load along b)') : L('x (h 방향 하중)', 'x (load along h)');
  if (isWeakOrientation) {
    return <text x={x + 6} y="-4" fontSize="9" className="fill-emerald-600 font-bold">{text}</text>;
  }
  return <text x="4" y="-4" fontSize="9" className="fill-emerald-600 font-bold">{text}</text>;
}

/** 단면 SVG 큰 미리보기 — 현재 선택한 단면·치수·하중 방향을 시각화.
 *  R29 — 가시성 개선: stroke 두꺼움(1.6→2.2), 색상 진하게(/15→/25), 텍스트 진하게(/70→full),
 *        라벨 배경 white pill 로 둘러 대비 향상, 그리드 dash 약화. */
function SectionPreview({ id, dims, axis, hasAxes }: { id: string; dims: Record<string, number>; axis?: 'strong' | 'weak'; hasAxes?: boolean }) {
  const L = useL();
  const stroke = 'stroke-accent';
  const fill = 'fill-accent/25';
  const txt = 'fill-foreground';
  const label = (x: number, y: number, t: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} fontSize="10" textAnchor={anchor} className={`${txt} stroke-background font-semibold`} strokeWidth="3" paintOrder="stroke fill">{t}</text>
  );
  const dash = 'stroke-foreground/30';
  switch (id) {
    case 'rect': {
      const b = dims.b ?? 20, h = dims.h ?? 10;
      const scale = Math.min(110 / b, 76 / h);
      const W = b * scale, H = h * scale;
      const x0 = 100 - W / 2, y0 = 60 - H / 2;
      const isWeak = hasAxes && axis === 'weak';
      return (
        <svg viewBox="0 -14 230 146" className="w-full h-full">
          <rect x={x0} y={y0} width={W} height={H} className={`${fill} ${stroke}`} strokeWidth="2.2" />
          {/* 중립축: 강축이면 수평, 약축이면 수직 (하중에 직각). */}
          {isWeak
            ? <line x1="100" y1="-12" x2="100" y2={y0 + H + 3} strokeDasharray="3 2" className={dash} strokeWidth="1" />
            : <line x1="4" y1="60" x2="196" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />}
          <text x={isWeak ? 94 : 4} y={isWeak ? -4 : 56} fontSize="9" textAnchor={isWeak ? 'end' : 'start'} className={txt}>{L<React.ReactNode>('중립축', isWeak ? 'neutral axis' : <><tspan x="4">neutral</tspan><tspan x="4" dy="14">axis</tspan></>)}</text>
          <AxisLabel axis={axis} hasAxes={hasAxes} isWeakOrientation={!!isWeak} />
          {label(100, y0 + H + 14, `b = ${b} mm`)}
          {label(x0 + W + 6, isWeak ? 63 : 55, `h = ${h} mm`, 'start')}
          <LoadArrow axis={hasAxes ? axis : undefined} cx={100} cy={60} h={isWeak ? W : H} />
        </svg>
      );
    }
    case 'sq': {
      const a = dims.a ?? 12;
      const scale = 100 / a; const A = a * scale;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <rect x={100 - A / 2} y={60 - A / 2} width={A} height={A} className={`${fill} ${stroke}`} strokeWidth="2.2" />
          <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />
          {label(100, 60 + A / 2 + 14, `a = ${a} mm`)}
        </svg>
      );
    }
    case 'circ': {
      const d = dims.d ?? 10;
      const scale = 100 / d; const r = d * scale / 2;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <circle cx="100" cy="60" r={r} className={`${fill} ${stroke}`} strokeWidth="2.2" />
          <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />
          {label(100, 60 + r + 14, `d = ${d} mm`)}
        </svg>
      );
    }
    case 'tube': {
      const D = dims.D ?? 20, di = dims.d ?? 16;
      const scale = 100 / D; const R = D * scale / 2; const ri = di * scale / 2;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <circle cx="100" cy="60" r={R} className={`${fill} ${stroke}`} strokeWidth="2.2" />
          <circle cx="100" cy="60" r={ri} className="fill-background stroke-accent" strokeWidth="1.4" />
          <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />
          {label(100, 60 + R + 14, `D = ${D}, d = ${di} mm`)}
        </svg>
      );
    }
    case 'box': {
      const B = dims.B ?? 30, H = dims.H ?? 20, b = dims.bi ?? 24, h = dims.hi ?? 14;
      const scale = Math.min(120 / B, 100 / H); const W = B * scale, He = H * scale, w = b * scale, he2 = h * scale;
      const x0 = 100 - W / 2, y0 = 60 - He / 2;
      const isWeak = hasAxes && axis === 'weak';
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <rect x={x0} y={y0} width={W} height={He} className={`${fill} ${stroke}`} strokeWidth="2.2" />
          <rect x={100 - w / 2} y={60 - he2 / 2} width={w} height={he2} className="fill-background stroke-accent" strokeWidth="1.4" />
          {isWeak
            ? <line x1="100" y1="-12" x2="100" y2="106" strokeDasharray="3 2" className={dash} strokeWidth="1" />
            : <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />}
          <AxisLabel axis={axis} hasAxes={hasAxes} isWeakOrientation={!!isWeak} />
          {label(100, y0 + He + 14, `B=${B}·H=${H}·b=${b}·h=${h}`)}
          <LoadArrow axis={hasAxes ? axis : undefined} cx={100} cy={60} h={isWeak ? W : He} />
        </svg>
      );
    }
    case 'ibeam': {
      const bf = dims.bf ?? 80, tf = dims.tf ?? 10, tw = dims.tw ?? 6, h = dims.h ?? 120;
      const scale = 100 / Math.max(bf, h); const BF = bf * scale, TF = tf * scale, TW = tw * scale, H = h * scale;
      const xc = 100;
      const isWeak = hasAxes && axis === 'weak';
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <g className={`${fill} ${stroke}`} strokeWidth="2">
            <rect x={xc - BF / 2} y={60 - H / 2} width={BF} height={TF} />
            <rect x={xc - TW / 2} y={60 - H / 2 + TF} width={TW} height={H - 2 * TF} />
            <rect x={xc - BF / 2} y={60 + H / 2 - TF} width={BF} height={TF} />
          </g>
          {isWeak
            ? <line x1="100" y1="-12" x2="100" y2="106" strokeDasharray="3 2" className={dash} strokeWidth="1" />
            : <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />}
          <AxisLabel axis={axis} hasAxes={hasAxes} isWeakOrientation={!!isWeak} />
          {label(100, 60 + H / 2 + 14, `bf=${bf}·h=${h}·tf=${tf}·tw=${tw}`)}
          <LoadArrow axis={hasAxes ? axis : undefined} cx={100} cy={60} h={isWeak ? BF : H} />
        </svg>
      );
    }
    case 'channel': {
      const bf = dims.bf ?? 50, tf = dims.tf ?? 8, tw = dims.tw ?? 6, h = dims.h ?? 100;
      const scale = 90 / Math.max(bf, h); const BF = bf * scale, TF = tf * scale, TW = tw * scale, H = h * scale;
      const xL = 100 - BF / 2;
      const isWeak = hasAxes && axis === 'weak';
      /* 좌우가 다른 단면이라 약축 중립축은 폭 가운데가 아니라 도심을 지난다. */
      const xc = xL + channelWeakAxis({ bf, tf, tw, h }).xc * scale;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <g className={`${fill} ${stroke}`} strokeWidth="2">
            <rect x={xL} y={60 - H / 2} width={TW} height={H} />
            <rect x={xL} y={60 - H / 2} width={BF} height={TF} />
            <rect x={xL} y={60 + H / 2 - TF} width={BF} height={TF} />
          </g>
          {isWeak
            ? <line x1={xc} y1="-12" x2={xc} y2="106" strokeDasharray="3 2" className={dash} strokeWidth="1" />
            : <line x1="20" y1="60" x2="180" y2="60" strokeDasharray="3 2" className={dash} strokeWidth="1" />}
          <AxisLabel axis={axis} hasAxes={hasAxes} isWeakOrientation={!!isWeak} x={xc} />
          {label(100, 60 + H / 2 + 14, `bf=${bf}·h=${h}·tf=${tf}·tw=${tw}`)}
          <LoadArrow axis={hasAxes ? axis : undefined} cx={100} cy={60} h={isWeak ? BF : H} />
        </svg>
      );
    }
    case 'tsec': {
      const bf = dims.bf ?? 80, tf = dims.tf ?? 10, tw = dims.tw ?? 8, hw = dims.hw ?? 80;
      const Htot = tf + hw;
      const scale = 100 / Math.max(bf, Htot); const BF = bf * scale, TF = tf * scale, TW = tw * scale, HW = hw * scale;
      const yTop = 60 - Htot * scale / 2;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <g className={`${fill} ${stroke}`} strokeWidth="2">
            <rect x={100 - BF / 2} y={yTop} width={BF} height={TF} />
            <rect x={100 - TW / 2} y={yTop + TF} width={TW} height={HW} />
          </g>
          {label(100, yTop + Htot * scale + 14, `bf=${bf}·tf=${tf}·tw=${tw}·hw=${hw}`)}
        </svg>
      );
    }
    case 'angle': {
      const a = dims.a ?? 50, t = dims.t ?? 6;
      const scale = 90 / a; const A = a * scale, T = t * scale;
      const x0 = 100 - A / 2, y0 = 60 - A / 2;
      return (
        <svg viewBox="0 -14 200 146" className="w-full h-full">
          <g className={`${fill} ${stroke}`} strokeWidth="2">
            <polygon points={`${x0},${y0} ${x0 + T},${y0} ${x0 + T},${y0 + A - T} ${x0 + A},${y0 + A - T} ${x0 + A},${y0 + A} ${x0},${y0 + A}`} />
          </g>
          {label(100, y0 + A + 14, `a=${a}·t=${t} mm`)}
        </svg>
      );
    }
    default:
      return null;
  }
}

/** 단면 SVG 미니 아이콘 (선택자 버튼용) */
function SectionIcon({ id }: { id: string }) {
  const c = 'stroke-accent';
  const fc = `fill-accent/15 ${c}`;
  switch (id) {
    case 'rect':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><rect x="10" y="6" width="10" height="18" className={fc} strokeWidth="2"/></svg>;
    case 'sq':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><rect x="9" y="9" width="12" height="12" className={fc} strokeWidth="2"/></svg>;
    case 'circ':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><circle cx="15" cy="15" r="9" className={fc} strokeWidth="2"/></svg>;
    case 'tube':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><circle cx="15" cy="15" r="11" className={fc} strokeWidth="2"/><circle cx="15" cy="15" r="6" className="fill-background stroke-accent" strokeWidth="1.3"/></svg>;
    case 'box':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><rect x="6" y="6" width="18" height="18" className={fc} strokeWidth="2"/><rect x="11" y="11" width="8" height="8" className="fill-background stroke-accent" strokeWidth="1.3"/></svg>;
    case 'ibeam':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><g className={fc} strokeWidth="1.4"><rect x="6" y="4" width="18" height="4"/><rect x="13" y="8" width="4" height="14"/><rect x="6" y="22" width="18" height="4"/></g></svg>;
    case 'channel':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><g className={fc} strokeWidth="1.4"><rect x="6" y="4" width="6" height="22"/><rect x="12" y="4" width="14" height="4"/><rect x="12" y="22" width="14" height="4"/></g></svg>;
    case 'tsec':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><g className={fc} strokeWidth="1.4"><rect x="4" y="6" width="22" height="5"/><rect x="13" y="11" width="4" height="13"/></g></svg>;
    case 'angle':
      return <svg viewBox="0 0 30 30" className="w-7 h-7"><g className={fc} strokeWidth="1.4"><polygon points="6,4 11,4 11,21 26,21 26,26 6,26"/></g></svg>;
    default:
      return null;
  }
}

export function ScenarioDialog({ scenarioKey, open, onOpenChange }: { scenarioKey: ScenarioKey | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const L = useL();
  const lb = useLabel();
  const t = useT();
  const [, navigate] = useLocation();
  const scenario = scenarioKey ? SCENARIO_PRESETS[scenarioKey] : null;
  const cfg = scenario?.configurator;

  // 입력 상태 — 사례가 바뀌면 default 로 초기화. R35b — multiselect (string[]) 도 포함.
  // deps 는 cfg 만으로 충분 — cfg 는 scenarioKey 로 결정되는 모듈 상수라 변경 시점이 같다.
  const initialValues: Record<string, number | string | string[]> = useMemo(() => {
    const v: Record<string, number | string | string[]> = {};
    if (!cfg) return v;
    for (const f of cfg.fields) v[f.id] = f.default;
    if (cfg.sections) for (const f of cfg.sections[0].dimFields) v[f.id] = f.default;
    return v;
  }, [cfg]);
  const [values, setValues] = useState<Record<string, number | string | string[]>>(initialValues);
  const [sectionId, setSectionId] = useState<string>(cfg?.sections?.[0]?.id ?? '');
  /* 사례가 바뀌면 입력값을 default 로 리셋 — cfg·initialValues 는 scenarioKey 에 매인 값이라
     의존성을 그것들로 적어도 발화 시점은 같다. */
  useEffect(() => { setValues(initialValues); setSectionId(cfg?.sections?.[0]?.id ?? ''); }, [initialValues, cfg]);

  const section: CrossSection | undefined = cfg?.sections?.find((s) => s.id === sectionId);

  // 라이브 계산
  const result = useMemo(() => {
    if (!cfg) return null;
    try { return cfg.compute(values, section); }
    catch { return null; }
  }, [cfg, values, section]);

  const apply = () => {
    if (!scenarioKey || !result) return;
    const qs = encodeFiltersToParams(result.filters);
    const idxKey = indexKeyFromHint(scenario?.indexHint);
    const idxQ = idxKey ? `&idx=${encodeURIComponent(idxKey)}` : '';
    navigate(`/?p=${scenarioKey}${qs ? `&${qs}` : ''}${idxQ}`);
    onOpenChange(false);
  };

  if (!scenario || !cfg) return null;

  // 그룹별 필드 정렬
  const grouped: Record<string, ConfigField[]> = {};
  for (const f of cfg.fields) {
    const g = f.group || '기본';
    (grouped[g] = grouped[g] || []).push(f);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[760px] flex flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border/60 pb-3">
          <SheetTitle className="flex items-center gap-2 pr-8"><Sigma className="w-4 h-4 text-accent" /> {lb(scenario.label)}</SheetTitle>
          <SheetDescription>{lb(cfg.description)}</SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 flex-1 min-h-0 overflow-y-auto px-4 py-3">
          {/* 왼쪽: 입력 (그룹별 접기) */}
          <div className="space-y-2">
            {Object.entries(grouped).map(([g, fs], gi) => (
              <CollapsibleGroup key={g} title={lb(g)} defaultOpen={gi === 0} count={fs.length}>
                <div className="space-y-2 pt-1">
                  {fs.map((f) => {
                    if (f.type === 'number') return <NumberInput key={f.id} field={f} value={Number(values[f.id] ?? f.default)} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} error={result?.fieldErrors?.[f.id]} />;
                    if (f.type === 'select') return <SelectInput key={f.id} field={f} value={String(values[f.id] ?? f.default)} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />;
                    // R35b — multiselect (제조 공정 다중 체크박스)
                    const curr = values[f.id];
                    const arr = Array.isArray(curr) ? curr : (f.default as string[]);
                    return <MultiSelectInput key={f.id} field={f} value={arr} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />;
                  })}
                </div>
              </CollapsibleGroup>
            ))}

            {cfg.sections && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-accent/80 mb-2">{t('scenario.section')}</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {cfg.sections.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => {
                        setSectionId(s.id);
                        // 단면 전환 시 그 단면의 dimField default 적용 + axis 도 strong 으로 리셋
                        setValues((p) => {
                          /* 상태와 **같은** 타입이어야 한다 — 좁게 적어 두면 multiselect 필드가
                             담긴 `...p` 를 담지 못한다고 말하는 셈이다(런타임엔 그대로 살아 있다). */
                          const np: Record<string, number | string | string[]> = { ...p, _axis: 'strong' };
                          for (const f of s.dimFields) np[f.id] = f.default;
                          return np;
                        });
                      }}
                      className={`flex flex-col items-center gap-0.5 p-1.5 rounded border text-[10px] transition-colors ${sectionId === s.id ? 'border-accent bg-accent/10 text-foreground' : 'border-border text-muted-foreground hover:border-accent/50'}`}
                      title={lb(s.label)}
                    >
                      <SectionIcon id={s.id} />
                      <span className="truncate w-full text-center">{lb(s.label).split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
                {section && (
                  <>
                    {/* 강·약축 토글 — hasAxes 단면만 노출. 시각 토글 + 즉시 미리보기 갱신. */}
                    {section.hasAxes && (
                      <div className="mt-3 rounded border border-accent/30 bg-accent/5 p-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-accent/80 mb-1.5">{t('scenario.loadDirection')}</p>
                        <div className="flex gap-1.5">
                          {(() => {
                            /* AUD F17 — 두 방향의 I 를 현재 치수로 계산해 실제 강·약축 배지를 붙인다 (이름은 방향만). */
                            const dims = Object.fromEntries(section.dimFields.map((f) => [f.id, Number(values[f.id] ?? f.default)]));
                            const vS = axisVerdict(section, dims, 'strong')!, vW = axisVerdict(section, dims, 'weak')!;   // 판정 SSOT (요약과 같은 함수)
                            const fmtI = (v: number) => (v >= 1e5 ? `${(v / 1e4).toFixed(1)}×10⁴` : v.toFixed(0));
                            return [
                              { v: 'strong', label: t('scenario.axisH'), sub: `I = ${fmtI(vS.iMine)} mm⁴ · ${t(AXIS_VERDICT_KEY[vS.verdict])}`, strong: vS.verdict !== 'weak' },
                              { v: 'weak', label: t('scenario.axisB'), sub: `I = ${fmtI(vW.iMine)} mm⁴ · ${t(AXIS_VERDICT_KEY[vW.verdict])}`, strong: vW.verdict === 'strong' },
                            ].map((opt) => (
                              <button
                                key={opt.v}
                                type="button"
                                aria-pressed={(String(values._axis ?? 'strong')) === opt.v}
                                onClick={() => setValues((p) => ({ ...p, _axis: opt.v }))}
                                className={`flex-1 text-left px-2 py-1.5 rounded border text-[11px] transition-colors ${(String(values._axis ?? 'strong')) === opt.v ? 'border-accent bg-accent/15 text-foreground' : 'border-border text-muted-foreground hover:border-accent/50'}`}
                              >
                                <div className="font-semibold">{opt.label}</div>
                                <div className={`text-[10px] ${opt.strong ? 'text-emerald-700' : 'opacity-80'}`}>{opt.sub}</div>
                              </button>
                            ));
                          })()}
                        </div>
                      </div>
                    )}
                    {/* 선택된 단면의 큰 미리보기 — 입력 치수 + 하중 방향이 변하면 그림도 갱신 */}
                    <div className="mt-2 bg-muted/30 rounded-lg border border-border h-[160px] p-1">
                      <SectionPreview id={section.id} dims={Object.fromEntries(section.dimFields.map((f) => [f.id, Number(values[f.id] ?? f.default)]))} axis={String(values._axis ?? 'strong') as 'strong' | 'weak'} hasAxes={!!section.hasAxes} />
                    </div>
                    <div className="mt-2 space-y-2">
                      {section.dimFields.map((f) => f.type === 'number'
                        ? <NumberInput key={f.id} field={f} value={Number(values[f.id] ?? f.default)} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />
                        : null)}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 오른쪽: 라이브 미리보기 */}
          <div className="bg-muted/30 rounded-lg p-3 border border-border">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">📐 {t('scenario.result')}</p>
            {result ? (
              <dl className="text-sm space-y-1.5">
                {result.summary.map((s, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-2 border-b border-border/40 pb-1.5 last:border-0">
                    <dt className="text-foreground/70">{L(s.label, s.labelEn ?? lb(s.label))}</dt>
                    <dd className="font-mono font-semibold text-foreground text-right">{L(s.value, s.valueEn ?? lb(s.value))}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground italic">{t('scenario.fillValues')}</p>
            )}
            {result?.note && <p className="mt-2 text-[11.5px] leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1.5" data-testid="scenario-note">{L(result.note, result.noteEn)}</p>}
            {/* Sprint 3 B10 — Apply 전 어떤 필터가 활성화되는지 미리보기. */}
            {result?.filters && Object.keys(result.filters).length > 0 && (
              <div className="mt-3 pt-2 border-t border-border/40">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-accent/80 mb-1.5">{L('적용될 필터 (', 'Filters to apply (')}{Object.keys(result.filters).length})</p>
                <ul className="text-[11px] space-y-1">
                  {Object.entries(result.filters).slice(0, 8).map(([k, v]) => {
                    const labelOf = (key: string) => {
                      const map: Record<string, string> = {
                        yieldStrengthRange: 'σy', utsRange: 'UTS', modulusRange: 'E', elongationRange: 'El.',
                        densityRange: 'ρ', hardnessRange: 'Hardness', thermalConductivityRange: 'k', maxServiceTempRange: 'T_max',
                        thermalExpansionRange: 'CTE', fatigueStrengthRange: 'σ_f', impactStrengthRange: 'Impact',
                        pricePerKgRange: 'Price', meltingPointRange: 'T_m', specificHeatRange: 'C_p',
                        electricalConductivityRange: 'σ_elec', fractureToughnessRange: 'K_IC',
                        categories: 'Category', subcategories: 'Family', processes: 'Process',
                        heatTreatments: L('열처리', 'Heat treatment'), manufacturers: 'Manufacturer', compositions: 'Composition',
                      };
                      return map[key] || key;
                    };
                    const fmt = (val: unknown): string => {
                      if (Array.isArray(val)) {
                        if (val.length === 2 && typeof val[0] === 'number') return `${val[0]} – ${val[1]}`;
                        return val.slice(0, 2).join(', ') + (val.length > 2 ? ` +${val.length - 2}` : '');
                      }
                      return String(val);
                    };
                    return (
                      <li key={k} className="flex items-baseline justify-between gap-2">
                        <span className="text-foreground/60">{labelOf(k)}</span>
                        <span className="font-mono text-foreground text-right truncate max-w-[60%]">{fmt(v)}</span>
                      </li>
                    );
                  })}
                  {Object.keys(result.filters).length > 8 && (
                    <li className="text-[10px] text-muted-foreground italic">+ {Object.keys(result.filters).length - 8}{L(' 개 더', ' more')}</li>
                  )}
                </ul>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground mt-3 pt-2 border-t border-border/40">
              {t('scenario.appliesToFilter')}
              {scenario.indexHint && <span className="block mt-1">{t('scenario.recommendedIndex')}: <span className="font-mono text-accent">{lb(scenario.indexHint)}</span></span>}
            </p>
          </div>
        </div>

        <SheetFooter className="border-t border-border/60 mt-0 flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-4">
          {/* R63 B — 기본값 그대로 적용 가능 안내. 비전공자가 모든 필드 채워야 한다 오해 방지. */}
          <p className="text-[11px] text-muted-foreground sm:max-w-[55%]">
            {L(<>💡 입력 값을 비워두면 default 가 사용됩니다. <b className="text-foreground/70">기본값 그대로 적용</b> 만 해도 추천 필터·차트가 셋업됩니다.</>, <>💡 Empty fields use their defaults. <b className="text-foreground/70">Applying the defaults as they are</b> already sets up the recommended filters and chart.</>)}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>{t('scenario.cancel')}</Button>
            <Button onClick={apply} className="gap-1.5"><Play className="w-3.5 h-3.5" /> {t('scenario.apply')}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
