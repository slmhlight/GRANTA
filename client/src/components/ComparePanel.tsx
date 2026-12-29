/*
 * AM Materials Explorer — Compare Panel
 * Rows = materials, columns = properties (chosen from a dropdown). Shows typical + min–max range,
 * an in-cell horizontal bar (value vs column max) for visual comparison, and click-to-sort headers.
 */

import { useState, useMemo, useRef } from 'react';
import { useT, useLang, useL } from '@/lib/i18n';
import { X, SlidersHorizontal, ArrowUp, ArrowDown, Download, FileImage, Hexagon, Table as TableIcon, ChevronDown, ChevronUp, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { compareValue, compareBound, hardnessEstimate, propRange } from '@/lib/materials';
import type { Material, PropertyRange } from '@/lib/materials';
import { ALL_NUMERIC_PROPERTIES } from '@/lib/materials';
import { familyColor, propColor, CONFIDENCE, CONFIDENCE_ORDER, type ConfidenceLevel } from '@/lib/material-colors';
import { formatPrice, type UnitSystem } from '@/lib/unit-convert';
import { useUnitSystem, displayNumber, displayUnit } from '@/lib/unit-context';   // AUD F01
import { machiningCostBand, htCostBand, computeCEIIW, computeCET, computePcm } from '@/lib/welding-machinability';
import { resolveMachinability, resolvePolymerMachinability } from '@/lib/process-guidance';
import { RadarChart, RadarConfig, DEFAULT_RADAR_AXES, type RadarAxis } from '@/components/RadarChart';
import GoodmanChart from '@/components/GoodmanChart';
// R21: Compare 패널에서 온도-강도 그래프 제거. MaterialDetail 의 단일 차트만 유지.

const PALETTE = ['#0066CC', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#ca8a04', '#db2777', '#4f46e5', '#65a30d'];

interface ComparePanelProps {
  materials: Material[];
  /** 범위·출처까지 받았는가 — 받는 중에는 빈칸 섞인 CSV 를 내보내지 않는다. */
  detailsReady?: boolean;
  onRemove: (id: string) => void;
  onClose: () => void;
  onClear?: () => void; // 전체 비우기
  onSelect?: (m: Material) => void; // click a row → open its detail + locate it on the chart
}

const DEFAULT_COLS = ['density', 'yield_strength', 'uts', 'elongation', 'modulus', 'hardness', 'price_per_kg', 'total_cost_estimate', 'popularity'];
/* R209 C-1 — (lang === 'en' ? 'lower is better' : '작을수록 우수') 물성 (AshbyChartPlotly PROP_DIR 과 동일). 인-셀 막대를 역전. */
type WeightKey = 'strength' | 'stiffness' | 'light' | 'cheap';
const WEIGHT_FACTORS: { key: WeightKey; label: string; en: string }[] = [
  { key: 'strength', label: '강도 σy', en: 'Strength σy' },
  { key: 'stiffness', label: '강성 E', en: 'Stiffness E' },
  { key: 'light', label: '경량 1/ρ', en: 'Light 1/ρ' },
  { key: 'cheap', label: '저가 1/$', en: 'Low price 1/$' },
];
const LOWER_IS_BETTER = new Set(['density', 'price_per_kg', 'price_per_cm3', 'delivered_price_per_kg', 'total_cost_estimate', 'machining_cost_factor', 'ht_cost_factor']);
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) < 10 ? 2 : 1));
/* 물성 읽기는 lib/materials 의 공용 리더 하나로 — 구현이 갈라져 있던 동안 표·카드는
   평면값을, 이 비교판은 ranges 를 읽어 같은 재료가 화면마다 다른 숫자로 보였다. 비교판은 재료끼리 견주는 자리라
   비교용 리더를 쓴다 — 경도는 HV 축이고, HB·HRB·HRC 로 실린 값은 HV 로 어림해 ≈ 로 표시한다. */
const typOf = compareValue;
/** HV 로 어림한 경도의 원자료 표기 — '84 HRB → ASTM E140-12b Table 2'. 어림값이 아니면 null. */
const hvSource = (m: Material, k: string): string | null => {
  const e = k === 'hardness' ? hardnessEstimate(m) : null;
  return e ? `${e.value} ${e.scale} → ${e.table}` : null;
};

type Sort = { key: string; dir: 'asc' | 'desc' } | null;

/** 비교표 CSV — 값 열에는 숫자만 둔다(범위를 같은 칸에 적으면 표 계산에서 글자로 읽힌다). 범위·표본 수·근거는 옆 열로. */
export function compareCsv(materials: Material[], props: { key: string | number | symbol; label: string; unit?: string }[], sys: UnitSystem, lang: 'ko' | 'en'): string {
  const ko = lang === 'ko';
  const num = (k: string, v: number | null | undefined) => {
    const d = displayNumber(k, v, sys);
    return d == null ? '' : String(Number(d.toPrecision(5)));
  };
  const head = ['ID', 'Material', 'Family', 'Process', ...props.flatMap((p) => {
    const n = `${p.label} (${displayUnit(p.key as string, p.unit || '', sys)})`;
    return [n, `${p.label} min`, `${p.label} max`, `${p.label} n`, `${p.label} ${ko ? '근거' : 'basis'}`];
  }), ko ? '출처' : 'Sources', ko ? '참고' : 'Note'];
  const priced = props.some((p) => /price|cost/.test(String(p.key)));
  const rows = materials.map((m) => [
    m.id, m.name, m.subcategory || '', m.process || '',
    ...props.flatMap((p) => {
      const k = p.key as string;
      const r = propRange(m, k);
      const c = r?.confidence ? CONFIDENCE[r.confidence] : null;
      const v = num(k, compareValue(m, k));
      return v === '' ? ['', '', '', '', ''] : [v, num(k, compareBound(m, k, 'min')), num(k, compareBound(m, k, 'max')), r?.n ? String(r.n) : '', c ? (ko ? c.label : c.labelEn) : ''];
    }),
    (m.sources ?? []).map((x) => (x.url ? `${x.label} ${x.url}` : x.label)).join(' | '),
    [
      priced && m.process === 'LPBF' ? (ko ? '단가는 원소재 시세나 추정이라 LPBF 부품 비용이 아님' : 'Price is a raw-stock or estimated figure, not an LPBF part cost') : '',
      props.some((p) => p.key === 'hardness') && hvSource(m, 'hardness') ? (ko ? `경도는 HV 어림값 (원자료 ${hvSource(m, 'hardness')})` : `Hardness is an HV estimate (source ${hvSource(m, 'hardness')})`) : '',
    ].filter(Boolean).join(' / '),
  ]);
  return [head, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n');
}

export function ComparePanel({ materials, detailsReady = true, onRemove, onClose, onClear, onSelect }: ComparePanelProps) {
  const L = useL();
  const t = useT();
  const { lang } = useLang();
  const sysUnits = useUnitSystem();
  /* AUD F01 — 가격 외 물성도 현재 단위계로 표시 (값 SSOT 는 SI). 표 헤더·CSV 헤더의 단위도 같이 바뀐다. */
  const dispN = (k: string, v: number | null | undefined) => displayNumber(k, v, sysUnits);
  const dispU = (k: string, u: string | undefined) => displayUnit(k, u || '', sysUnits);
  // R50d — export 대상 (table) ref + busy state.
  const tableRef = useRef<HTMLDivElement>(null);
  /* R69 G — 사용자 가중치 score. R113: 기본 비활성화 + 체크박스로 항목별 활성화. score = Σ(w_i · normalized).
     사용자 정책: "기본 비활성화, 기본 collapse, 버튼으로 활성화 및 체크박스로 가중치 활성화". */
  const [weightActive, setWeightActive] = useState(false);  // 전체 가중치 시스템 활성화 toggle
  /* 가중 점수 factor — 키를 상태 객체에서 뽑아 라벨과 한 쌍으로 둔다. 예전에는 라벨 배열이
     따로 있고 `(weights as any)[s.key]` 로 읽어서, 키 오타가 나면 슬라이더가 조용히 0 이
     됐다(NaN 도 아니고 그냥 undefined → 0). */
  const [enabledFactors, setEnabledFactors] = useState({ strength: true, stiffness: true, light: true, cheap: true });
  const [weights, setWeights] = useState({ strength: 40, stiffness: 20, light: 20, cheap: 20 });
  /* R99 — 가중치·Best-pick 섹션 접기 (모바일 세로 절약). 기본 접힘. */
  const [weightOpen, setWeightOpen] = useState(false);
  const [bestPickOpen, setBestPickOpen] = useState(false);
  /* R114 — Compare 공정 평가 row 도 기본 collapse + 5개 이하일 때만 표시 (6+ 면 너무 길어짐). */
  const [processEvalOpen, setProcessEvalOpen] = useState(false);
  /* R113 — 활성화된 항목만 wSum 계산. 비활성 항목은 0 으로 처리. */
  const effWeights = {
    strength: enabledFactors.strength ? weights.strength : 0,
    stiffness: enabledFactors.stiffness ? weights.stiffness : 0,
    light: enabledFactors.light ? weights.light : 0,
    cheap: enabledFactors.cheap ? weights.cheap : 0,
  };
  const wSum = effWeights.strength + effWeights.stiffness + effWeights.light + effWeights.cheap || 1;
  const computeScore = (m: Material): number => {
    if (!weightActive) return 0;
    const ys = typOf(m, 'yield_strength') || 0;
    const E = typOf(m, 'modulus') || 0;
    const rho = typOf(m, 'density') || 1;
    const price = typOf(m, 'price_per_kg') || 0;
    return (
      (effWeights.strength / wSum) * ys +
      (effWeights.stiffness / wSum) * E +
      (effWeights.light / wSum) * (100 / rho) +
      (effWeights.cheap / wSum) * (price > 0 ? 100 / price : 0)
    );
  };
  const [exporting, setExporting] = useState(false);
  // R53a — Radar view mode (table | radar) + radar axes + focus
  const [viewMode, setViewMode] = useState<'table' | 'radar' | 'goodman'>('table');
  /* R209 C-10 — Compare 전용 localStorage 키 (Detail 패널의 am_radar_axes 와 분리 → 한쪽 변경이 다른쪽에 전파 안 됨). */
  const [radarAxes, setRadarAxes] = useState<RadarAxis[]>(() => {
    try { const s = localStorage.getItem('am_radar_axes_compare'); if (s) { const p = JSON.parse(s); if (Array.isArray(p) && p.length >= 3) return p; } } catch { /* ignore */ }
    return DEFAULT_RADAR_AXES;
  });
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const RADAR_MAX = 20;
  const radarDisabled = materials.length > RADAR_MAX;
  const updateRadarAxes = (a: RadarAxis[]) => { setRadarAxes(a); try { localStorage.setItem('am_radar_axes_compare', JSON.stringify(a)); } catch { /* ignore */ } };
  // PALETTE - 색상 풀
  const COLORS = ['#0066CC', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#ca8a04', '#db2777', '#4f46e5', '#65a30d', '#06b6d4', '#a855f7', '#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#f97316', '#8b5cf6', '#22c55e', '#eab308'];
  const [cols, setCols] = useState<string[]>(DEFAULT_COLS);
  const [sort, setSort] = useState<Sort>(null);
  // R21: tempSeries 제거. 사용자 요청 — Compare 패널에 온도 그래프 불필요.
  const selected = ALL_NUMERIC_PROPERTIES.filter((p) => cols.includes(p.key as string));
  const toggle = (k: string) => setCols((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));

  // per-column max for the in-cell comparison bars (each property normalised independently)
  const colMax = useMemo(() => {
    const mx: Record<string, number> = {};
    for (const p of selected) {
      const k = p.key as string;
      const vals = materials.map((m) => typOf(m, k)).filter((v): v is number => v != null && v > 0);
      mx[k] = vals.length ? Math.max(...vals) : 0;
    }
    return mx;
  }, [materials, selected]);
  /* R209 C-1 — lower-is-better 막대 역전용 컬럼 최솟값. */
  const colMinMap = useMemo(() => {
    const mn: Record<string, number> = {};
    for (const p of selected) {
      const k = p.key as string;
      const vals = materials.map((m) => typOf(m, k)).filter((v): v is number => v != null && v > 0);
      mn[k] = vals.length ? Math.min(...vals) : 0;
    }
    return mn;
  }, [materials, selected]);

  const sortedMaterials = useMemo(() => {
    if (!sort) return materials;
    const arr = [...materials];
    arr.sort((a, b) => {
      if (sort.key === 'name') {
        return sort.dir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      }
      const av = typOf(a, sort.key), bv = typOf(b, sort.key);
      if (av == null && bv == null) return 0;
      if (av == null) return 1; // nulls always last
      if (bv == null) return -1;
      return sort.dir === 'asc' ? av - bv : bv - av;
    });
    return arr;
  }, [materials, sort]);

  // click cycle: none → desc → asc → none
  const onSort = (key: string) => setSort((s) => (s && s.key === key ? (s.dir === 'desc' ? { key, dir: 'asc' } : null) : { key, dir: 'desc' }));
  const SortIcon = ({ k }: { k: string }) =>
    sort?.key === k ? (sort.dir === 'desc' ? <ArrowDown className="w-3 h-3 inline ml-0.5" /> : <ArrowUp className="w-3 h-3 inline ml-0.5" />) : null;

  const exportCSV = () => {
    if (sortedMaterials.length === 0) return;
    const blob = new Blob(['\uFEFF' + compareCsv(sortedMaterials, selected, sysUnits, lang)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compare-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const [linkCopied, setLinkCopied] = useState(false);
  const copyLink = async () => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL || '/'}?cmp=${materials.map((m) => encodeURIComponent(m.id)).join('.')}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      window.prompt(lang === 'en' ? 'Copy this link' : '이 링크를 복사하세요', url);
    }
  };

  const exportPNG = async () => {
    const el = tableRef.current;
    if (!el) {
      alert((lang === 'en' ? 'Could not find the area to export — try the table view.' : '내보낼 영역을 찾을 수 없습니다. table view 에서 시도해주세요.'));
      return;
    }
    setExporting(true);
    try {
      // html2canvas v1 은 oklch·color-mix 를 못 읽는다.
      const { default: html2canvas } = await import('html2canvas-pro');
      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      const canvas = await html2canvas(el, {
        scale: isMobile ? 1.5 : 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        ...(isMobile ? { windowWidth: 1280 } : {}),
        /* 스크롤 상자를 그대로 찍으면 화면 밖의 열과 행이 잘린다 — 복제본에서만 펼친다. */
        onclone: (_doc: Document, node: HTMLElement) => {
          Object.assign(node.style, { overflow: 'visible', flex: 'none', height: 'auto', maxHeight: 'none', maxWidth: 'none' });
          if (viewMode === 'table') node.style.width = 'max-content';
          else if (isMobile) node.style.width = '1024px';
          node.querySelectorAll<HTMLElement>('.sticky').forEach((x) => { x.style.position = 'static'; });
          node.querySelectorAll<HTMLElement>('.max-h-32').forEach((x) => { x.style.maxHeight = 'none'; x.style.overflow = 'visible'; });
        },
      });
      canvas.toBlob((blob) => {
        if (!blob) {
          alert(L('PNG 생성 실패. 브라우저 호환 문제일 수 있습니다.', 'Could not create the PNG. This browser may not support it.'));
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compare-${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, 'image/png');
    } catch (err) {
      console.error('PNG export failed:', err);
      alert(L(`PNG 생성 실패: ${err instanceof Error ? err.message : (lang === 'en' ? 'Unknown error' : '알 수 없는 오류')}`, `PNG export failed: ${err instanceof Error ? err.message : 'Unknown error'}`));
    } finally {
      setExporting(false);
    }
  };

  /** R118 — PDF 출력 새 window 에 Compare 영역만 추출하여 print.
       이전 방식 (body class + @media print) 은 selector fragile 해서 동작 불안정 → 새 popup 으로 깔끔하게. */
  const exportPDF = () => {
    const panel = document.querySelector('[data-compare-panel]');
    if (!panel) {
      alert(L('Compare 패널을 찾을 수 없습니다.', 'Could not find the Compare panel.'));
      return;
    }
    const win = window.open('', '_blank', 'width=1024,height=800');
    if (!win) {
      alert((lang === 'en' ? 'The popup was blocked — please allow popups.' : '팝업이 차단되었습니다. 팝업을 허용해주세요.'));
      return;
    }
    // 현재 페이지의 stylesheet 모두 복사 (Tailwind etc.)
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map(s => s.outerHTML).join('\n');
    win.document.write(`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>Compare ${new Date().toISOString().slice(0, 10)}</title>
${styles}
<style>
  body { margin: 0; padding: 20px; background: white; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
  [data-compare-panel] { width: 100%; height: auto; border: none !important; box-shadow: none !important; }
  [data-compare-panel] button { display: none !important; }
  [data-compare-panel] [role="button"] { display: none !important; }
  /* R122 — Radar legend + 기타 overflow 제한 해제 (PDF 인쇄 시 잘림 방지) */
  [data-compare-panel] .max-h-32,
  [data-compare-panel] .max-h-40,
  [data-compare-panel] .max-h-64,
  [data-compare-panel] .overflow-y-auto,
  [data-compare-panel] .overflow-x-auto,
  [data-compare-panel] .overflow-auto {
    max-height: none !important;
    overflow: visible !important;
  }
  /* Radar SVG 자체도 최대 폭 확장 */
  [data-compare-panel] svg { max-width: 100% !important; height: auto !important; }
  @page { margin: 12mm; size: A4 landscape; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
${panel.outerHTML}
</body>
</html>`);
    win.document.close();
    // 렌더링 후 print — stylesheet load 대기
    win.addEventListener('load', () => {
      setTimeout(() => { win.focus(); win.print(); }, 200);
    }, { once: true });
    // fallback: 이미 load 된 경우
    if (win.document.readyState === 'complete') {
      setTimeout(() => { win.focus(); win.print(); }, 500);
    }
  };

  /* ───────── R69 B — Best-pick badges ───────── */
  const bestPicks = (() => {
    if (sortedMaterials.length < 2) return null;
    const pickMax = (key: string) => sortedMaterials.reduce((best, m) => {
      const v = typOf(m, key);
      const bv = best ? typOf(best, key) : null;
      if (v != null && (bv == null || v > bv)) return m;
      return best;
    }, null as Material | null);
    const pickMin = (key: string) => sortedMaterials.reduce((best, m) => {
      const v = typOf(m, key);
      const bv = best ? typOf(best, key) : null;
      if (v != null && v > 0 && (bv == null || v < bv)) return m;
      return best;
    }, null as Material | null);
    const pickRatio = (numKey: string, denKey: string) => sortedMaterials.reduce((best, m) => {
      const n = typOf(m, numKey), d = typOf(m, denKey);
      const bn = best ? typOf(best, numKey) : null, bd = best ? typOf(best, denKey) : null;
      if (n != null && d != null && d > 0 && (bn == null || bd == null || bd <= 0 || (n / d) > (bn / bd))) return m;
      return best;
    }, null as Material | null);
    return {
      strength: pickMax('yield_strength'),
      stiffness: pickMax('modulus'),
      specStrength: pickRatio('yield_strength', 'density'),
      specStiffness: pickRatio('modulus', 'density'),
      cheap: pickMin('price_per_kg'),
      hard: pickMax('hardness'),
    };
  })();

  const hasLpbf = sortedMaterials.some((m) => m.process === 'LPBF');

  return (
    <div data-compare-panel className="flex flex-col h-full bg-card border-l border-border">
      {/* R115 — Header layout 수정. X 닫기를 button group 밖으로 분리하여 모바일에서 항상 보이게 (스크롤 영역 밖). */}
      <div className="flex items-center px-3 sm:px-4 py-2 sm:py-3 border-b border-border bg-muted/30 gap-2 min-w-0">
        <span className="text-sm font-semibold flex-shrink-0 whitespace-nowrap flex items-center gap-1.5">
          {t('compare.title')} <span className="text-xs text-muted-foreground font-normal">({materials.length})</span>
          {/* R202 #4 — count guidance hint */}
          {materials.length > 10 && (
            <span
              className="text-[10px] text-amber-600 font-medium border border-amber-300 bg-amber-50 px-1.5 py-0.5 rounded-full"
              title={L(`${materials.length}개 비교 — Radar 차트 가독성이 떨어집니다 (권장 ≤ 10개). 줄이면 차트가 더 명확해집니다.`, `Comparing ${materials.length} — the radar chart gets hard to read (10 or fewer recommended).`)}
            >
              {L('⚠ 많음 (권장 ≤ 10)', '⚠ Many (≤ 10 recommended)')}
            </span>
          )}
          {materials.length >= 2 && materials.length <= 10 && viewMode === 'table' && (
            <span
              className="text-[10px] text-emerald-600 font-medium hidden md:inline"
              title={L('Radar / Goodman 차트로 시각 비교 가능', 'Radar and Goodman charts are available')}
            >
              {L('💡 차트 모드 시도', '💡 Charts')}
            </span>
          )}
        </span>
        {/* R121 — overflow-x-auto 대신 flex-wrap. 좁은 panel 폭에서 자동 2줄. radar 버튼 숨겨짐 문제 해결. */}
        <div className="flex flex-wrap items-center gap-1 flex-1 min-w-0 justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 px-2 flex-shrink-0" title={L('컬럼 선택', 'Choose columns')}><SlidersHorizontal className="w-3 h-3" /> <span className="hidden md:inline">Columns</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-80 overflow-auto">
              <DropdownMenuLabel className="text-xs">Properties (columns)</DropdownMenuLabel>
              {ALL_NUMERIC_PROPERTIES.map((p) => (
                <DropdownMenuCheckboxItem
                  key={p.key as string}
                  checked={cols.includes(p.key as string)}
                  onCheckedChange={() => toggle(p.key as string)}
                  className="text-xs"
                >
                  {p.label} <span className="text-muted-foreground ml-1">({p.unit})</span>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {/* R53a/R120 — Radar 모드 토글. PC 폭 좁을 때도 보이도록 라벨 lg:inline, 평소 icon-only. */}
          {materials.length > 0 && (
            <Button
              variant={viewMode === 'radar' ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs gap-1 px-2 flex-shrink-0"
              onClick={() => setViewMode(v => v === 'radar' ? 'table' : 'radar')}
              disabled={radarDisabled}
              title={radarDisabled ? L(`Radar 비활성 — ${materials.length} > ${RADAR_MAX} 개 (overlay 너무 복잡)`, `Radar is off — ${materials.length} > ${RADAR_MAX} (overlay too crowded)`) : viewMode === 'radar' ? L('Table 로 전환', 'Switch to table') : L('Radar 오버레이로 전환', 'Switch to radar overlay')}
            >
              {viewMode === 'radar' ? <TableIcon className="w-3 h-3" /> : <Hexagon className="w-3 h-3" />}
              <span className="hidden md:inline">{viewMode === 'radar' ? 'Table' : 'Radar'}</span>
            </Button>
          )}
          {/* R67/R120 — Goodman diagram 토글, 라벨 축약 */}
          {materials.length > 0 && (
            <Button
              variant={viewMode === 'goodman' ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs gap-1 px-2 flex-shrink-0"
              onClick={() => setViewMode(v => v === 'goodman' ? 'table' : 'goodman')}
              title={viewMode === 'goodman' ? L('Table 로 전환', 'Switch to table') : L('Goodman diagram (피로 평균응력)', 'Goodman diagram (mean stress in fatigue)')}
            >
              <span className="font-bold">⊙</span>
              <span className="hidden md:inline">Goodman</span>
            </Button>
          )}
          {/* R50d/R120 — CSV / PNG / PDF export 버튼. 좁은 폭에서 icon-only. */}
          {materials.length > 0 && (
            <>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 px-2 flex-shrink-0" onClick={copyLink} title={lang === 'en' ? 'Copy a link that opens this comparison' : '이 비교를 그대로 여는 링크 복사'} aria-label={lang === 'en' ? 'Copy comparison link' : '비교 링크 복사'}>
                <Link2 className="w-3 h-3" /> <span className="hidden md:inline">{linkCopied ? (lang === 'en' ? 'Copied' : '복사됨') : (lang === 'en' ? 'Link' : '링크')}</span>
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 px-2 flex-shrink-0" onClick={exportCSV} disabled={!detailsReady} title={detailsReady ? L('CSV 로 내보내기', 'Export as CSV') : L('범위와 출처를 받는 중입니다', 'Loading ranges and sources')}>
                <Download className="w-3 h-3" /> <span className="hidden md:inline">CSV</span>
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 px-2 flex-shrink-0" onClick={exportPNG} disabled={exporting} title={L('PNG 이미지로 내보내기', 'Export as PNG')}>
                <FileImage className="w-3 h-3" /> <span className="hidden md:inline">{exporting ? '...' : 'PNG'}</span>
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1 px-2 flex-shrink-0" onClick={exportPDF} title={L('PDF 로 출력 (인쇄 → PDF로 저장)', 'Export as PDF (Print → Save as PDF)')}>
                📄 <span className="hidden md:inline">PDF</span>
              </Button>
            </>
          )}
          {onClear && materials.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-[11px] text-muted-foreground hover:text-destructive flex-shrink-0"
              onClick={() => { if (confirm(L(`Compare 목록 ${materials.length}개 모두 비우시겠습니까?`, `Remove all ${materials.length} materials from Compare?`))) onClear(); }}
              title={L('모든 재료를 Compare 에서 제거', 'Remove every material from Compare')}
            >🗑 <span className="hidden md:inline">{t('compare.clearAll')}</span></Button>
          )}
        </div>
        {/* R115 — X 닫기를 overflow 영역 밖에 fix. 모바일·데스크탑 항상 우측 끝에 보임. */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 flex-shrink-0 ml-1 hover:bg-destructive/10 hover:text-destructive border border-transparent hover:border-destructive/30"
          onClick={onClose}
          title={L('Compare 닫기', 'Close Compare')}
          aria-label={L('Compare 닫기', 'Close Compare')}
        ><X className="w-4 h-4" /></Button>
      </div>

      <p className="text-[10px] text-muted-foreground px-4 py-1.5 border-b border-border/50">{t('compare.hint')}</p>
      {hasLpbf && <p className="text-[10.5px] text-amber-800 bg-amber-50/60 px-4 py-1.5 border-b border-border/50">{L('LPBF 재료의 단가는 봉·판 시세나 추정으로 어림한 값이고 재료마다 근거가 달라 순위를 매기지 않습니다. 부품 비용은 ', 'LPBF material prices are rough figures from bar and plate prices or estimates, and their basis differs, so they are not ranked. Compare part costs with the ')}<a href={`${(import.meta.env.BASE_URL || '/').replace(/\/$/, '')}/tools?calc=partcost`} className="text-accent underline">{L('LPBF 부품 비용 어림', 'LPBF part cost estimate')}</a>{L('으로 견주세요.', '.')}</p>}
      {/* R113 — 가중치 score: 기본 비활성 + collapse. 버튼으로 활성화 + 체크박스로 항목별 활성화. */}
      {sortedMaterials.length >= 2 && (
        <div className="border-b border-border/50 bg-sky-50/30">
          <button
            type="button"
            onClick={() => setWeightOpen(o => !o)}
            className="w-full px-4 py-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-sky-700 hover:bg-sky-100/40"
          >
            <span>
              {L('⚖ 가중치 종합 score', '⚖ Weighted score')}
              {weightActive ? <span className="ml-1 text-amber-700">{L('· ON · 합 ', '· ON · total ')}{wSum}%</span> : <span className="ml-1 text-foreground/40">{L('· OFF (기본)', '· OFF (default)')}</span>}
            </span>
            {weightOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {weightOpen && (
            <div className="px-4 pb-2">
              {/* 활성화 토글 버튼 */}
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-sky-200/60">
                <span className="text-[11px] text-foreground/70">
                  {weightActive ? (lang === 'en' ? '✓ On — adjust with sliders + checkboxes' : '✓ 활성화 — 슬라이더 + 체크박스 조정 가능') : (lang === 'en' ? '⊝ Off — show best-pick only (single axis)' : '⊝ 비활성화 — best-pick 만 표시 (단일 axis 기준)')}
                </span>
                <button
                  type="button"
                  onClick={() => setWeightActive(v => !v)}
                  className={`text-[11px] px-2 py-0.5 rounded border font-semibold transition ${weightActive
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                    : 'bg-muted text-foreground/70 border-border hover:bg-muted-foreground/10'}`}
                >
                  {weightActive ? '✓ ON' : '⊝ OFF'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-1.5">
                {WEIGHT_FACTORS.map(s => {
                  const en = enabledFactors[s.key];
                  return (
                    <div key={s.key} className={`text-[10px] min-w-0 ${weightActive && en ? 'text-foreground/80' : 'text-foreground/40'}`}>
                      <label className="flex items-center gap-1 mb-0.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={en}
                          disabled={!weightActive}
                          onChange={(e) => setEnabledFactors(f => ({ ...f, [s.key]: e.target.checked }))}
                          className="accent-sky-600 disabled:opacity-30"
                        />
                        <span className="truncate flex-1">{L(s.label, s.en)}</span>
                        <span className="font-mono flex-shrink-0">{en ? weights[s.key] : 0}%</span>
                      </label>
                      <input
                        type="range" min={0} max={100} step={5}
                        value={weights[s.key]}
                        disabled={!weightActive || !en}
                        onChange={(e) => setWeights(w => ({ ...w, [s.key]: +e.target.value }))}
                        className="w-full h-1 disabled:opacity-30"
                      />
                    </div>
                  );
                })}
              </div>
              {weightActive && (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {sortedMaterials.map(m => ({ m, score: computeScore(m) })).sort((a, b) => b.score - a.score).slice(0, 3).map((r, i) => (
                    <span key={r.m.id} className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 border min-w-0 ${
                      i === 0 ? 'bg-amber-100 text-amber-800 border-amber-300 font-semibold'
                      : 'bg-sky-50 text-sky-700 border-sky-200'
                    }`}>
                      <b>{['🥇', '🥈', '🥉'][i]}</b>
                      <span className="font-mono truncate max-w-[120px] sm:max-w-[140px]">{r.m.name}</span>
                      <span className="text-[9px] opacity-70 flex-shrink-0">({r.score.toFixed(0)})</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {/* R69 B / R99 — Best-pick badges: 접기 가능 (default 닫힘) */}
      {bestPicks && (
        <div className="border-b border-border/50 bg-amber-50/40">
          <button
            type="button"
            onClick={() => setBestPickOpen(o => !o)}
            className="w-full px-4 py-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-amber-700 hover:bg-amber-100/40"
          >
            <span>🏆 Best-pick</span>
            {bestPickOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {bestPickOpen && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5 text-[11px]">
              {[
                { l: L('최대 강도 σy', 'Highest strength σy'), m: bestPicks.strength, c: 'rose' },
                { l: L('최대 강성 E', 'Highest stiffness E'), m: bestPicks.stiffness, c: 'sky' },
                { l: L('비강도 σy/ρ', 'Specific strength σy/ρ'), m: bestPicks.specStrength, c: 'rose' },
                { l: L('비강성 E/ρ', 'Specific stiffness E/ρ'), m: bestPicks.specStiffness, c: 'sky' },
                { l: L('최저 가격', 'Lowest price'), m: hasLpbf ? null : bestPicks.cheap, c: 'emerald' },
                { l: L('최대 경도', 'Highest hardness'), m: bestPicks.hard, c: 'violet' },
              ].filter(b => b.m).map((b, i) => (
                <span key={i} className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 border min-w-0 ${
                  b.c === 'rose' ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : b.c === 'sky' ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : b.c === 'emerald' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-violet-50 text-violet-700 border-violet-200'
                }`}>
                  <b className="flex-shrink-0">{b.l}:</b> <span className="font-mono truncate max-w-[100px] sm:max-w-[120px]">{b.m!.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* R113/R114 — Compare 공정 평가 mini row (절삭성/HT/용접성).
           표시 조건: viewMode='table' + 2 ≤ N ≤ 5 (6+ 면 세로 너무 길어짐).
           기본 collapse — 헤더 버튼 클릭 시 펼침. */}
      {sortedMaterials.length >= 2 && sortedMaterials.length <= 5 && viewMode === 'table' && (() => {
        const evalDots = sortedMaterials.map(m => {
          let machBand: string | null = null;
          let htBand: string | null = null;
          let weldBand: string | null = null;
          try {
            const mach = resolveMachinability(m);   // R226j — m.profiles 조회 (regex 없음)
            // R125 — Ceramic/Composite 에서 가공·HT band null 반환
            const machC = machiningCostBand(m.machining_cost_factor, m.category);
            const ht = htCostBand(m.ht_cost_factor, m.category);
            const ce = computeCEIIW(m);
            const cet = computeCET(m);
            const pcm = computePcm(m);
            // R226i — 폴리머는 카테고리 전용 정성 절삭성 band
            const poly = resolvePolymerMachinability(m);
            machBand = machC?.band || mach?.band || poly?.band || null;
            htBand = ht?.band || null;
            const wb = [ce?.band, cet?.band, pcm?.band].filter(Boolean) as string[];
            weldBand = wb.includes('high') ? 'high' : wb.includes('med') ? 'med' : wb.length ? 'low' : null;
          } catch { /* ignore */ }
          return { m, machBand, htBand, weldBand };
        });
        const dotColor = (b: string | null): string => {
          if (!b) return 'bg-foreground/10';
          if (b === 'easy' || b === 'low') return 'bg-emerald-500';
          if (b === 'normal') return 'bg-foreground/30';
          if (b === 'hard' || b === 'med') return 'bg-amber-500';
          if (b === 'very_hard' || b === 'high') return 'bg-rose-500';
          return 'bg-foreground/10';
        };
        const hasAny = evalDots.some(d => d.machBand || d.htBand || d.weldBand);
        if (!hasAny) return null;
        return (
          <div className="border-b border-border/50 bg-violet-50/20">
            <button
              type="button"
              onClick={() => setProcessEvalOpen(o => !o)}
              className="w-full px-4 py-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-violet-700 hover:bg-violet-100/40"
            >
              <span className="flex items-center gap-2">
                <span>{L('⚙ 공정 평가', '⚙ Process rating')}</span>
                <span className="text-foreground/50 normal-case font-normal text-[9px]">{L('절삭 · HT · 용접 (🟢 우수 · 🟡 주의 · 🔴 위험 · ⚪ N/A)', 'Machining · HT · welding (🟢 good · 🟡 caution · 🔴 risk · ⚪ N/A)')}</span>
              </span>
              {processEvalOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {processEvalOpen && (
              <div className="px-4 pb-2 space-y-0.5 text-[10.5px]">
                {evalDots.map(d => (
                  <div key={d.m.id} className="flex items-center gap-2">
                    <span className="flex-1 truncate text-foreground/80">{d.m.name}</span>
                    <span className="flex items-center gap-1 flex-shrink-0">
                      <span title={L(`절삭 ${d.machBand || 'N/A'}`, `Machining ${d.machBand || 'N/A'}`)} className={`inline-block w-2.5 h-2.5 rounded-full ${dotColor(d.machBand)}`} />
                      <span title={`HT ${d.htBand || 'N/A'}`} className={`inline-block w-2.5 h-2.5 rounded-full ${dotColor(d.htBand)}`} />
                      <span title={L(`용접 ${d.weldBand || 'N/A'}`, `Welding ${d.weldBand || 'N/A'}`)} className={`inline-block w-2.5 h-2.5 rounded-full ${dotColor(d.weldBand)}`} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* R67 Sprint C — Goodman diagram view */}
      {viewMode === 'goodman' && materials.length > 0 && (
        <GoodmanChart
          materials={sortedMaterials}
          series={sortedMaterials.map((m, i) => ({
            id: m.id,
            name: m.name,
            color: familyColor(m) || PALETTE[i % PALETTE.length],
            material: m,
          }))}
        />
      )}

      {/* R53a — Radar overlay 모드 (viewMode === 'radar'). Compare 의 모든 alloy 가 같은 radar 위에 overlay.
           legend 클릭 시 focus mode (선택 1.0 / 나머지 0.15). 다시 클릭하면 해제. */}
      {viewMode === 'radar' && materials.length > 0 && !radarDisabled && (
        <div ref={tableRef} className="flex-1 overflow-auto p-4 flex flex-col items-center gap-3">
          <RadarConfig
            axes={radarAxes}
            onAxesChange={updateRadarAxes}
            normalizeBase={'set'}
            onNormalizeChange={() => {/* Compare 는 set 만 사용 */}}
            isCompareSet
          />
          <RadarChart
            series={sortedMaterials.map((m, i) => {
              // Sprint2 A5 — family color 사용 (같은 family 끼리 색 통일).
              //   같은 family 안 다중 alloy 구별 위해 인덱스 기반 lightness 변형 추가.
              const baseColor = familyColor(m);
              const familyIdx = sortedMaterials.filter((x, xi) => xi < i && familyColor(x) === baseColor).length;
              const variant = familyIdx === 0 ? baseColor : (familyIdx === 1 ? COLORS[(i + 7) % COLORS.length] : COLORS[(i + 13) % COLORS.length]);
              return { id: m.id, name: m.name, color: variant, material: m };
            })}
            axes={radarAxes}
            normalizeBase="set"
            size={Math.min(400, window.innerWidth - 64)}
            focusedId={focusedId}
            onLegendClick={(id) => setFocusedId(prev => prev === id ? null : id)}
          />
          {focusedId && (
            <button
              type="button"
              onClick={() => setFocusedId(null)}
              className="text-[11px] text-accent hover:underline"
            >
              {L('focus 해제 (모두 표시)', 'Clear focus (show all)')}
            </button>
          )}
        </div>
      )}

      {/* Comparison table: rows = materials, columns = properties.
       *   R29: sticky thead 배경 문제 fix — 모든 th 에 bg-card (이전엔 첫 th 만 bg-muted, 나머지 투명 → 스크롤 시 row 데이터 비침). */}
      {viewMode === 'table' && (
      <div ref={tableRef} className="flex-1 overflow-auto">
        <table className="text-xs border-collapse min-w-full">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-border bg-card shadow-[0_2px_4px_-2px_rgba(0,0,0,0.08)]">
              <th
                className="text-left px-3 py-2 bg-card sticky left-0 z-20 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground cursor-pointer hover:text-foreground select-none border-r border-border/40"
                onClick={() => onSort('name')}
              >
                Material <SortIcon k="name" />
              </th>
              {selected.map((p) => (
                <th
                  key={p.key as string}
                  className="text-right px-3 py-2 font-medium text-foreground min-w-[110px] cursor-pointer hover:bg-muted/40 select-none align-bottom bg-card"
                  onClick={() => onSort(p.key as string)}
                  title={`Sort by ${p.label}`}
                >
                  <span className="block whitespace-normal leading-tight">{p.label}{LOWER_IS_BETTER.has(p.key as string) && <span className="text-emerald-600 ml-0.5" title={L('작을수록 우수 — 막대 역전', 'Lower is better — bar inverted')}>↓</span>}<SortIcon k={p.key as string} /></span>
                  <span className="block text-[10px] font-normal text-muted-foreground mt-0.5 whitespace-normal leading-tight">{/USD\//.test(p.unit || '') ? (lang === 'ko' ? `₩${(sysUnits === 'imperial' ? (p.unit || '').replace('/kg', '/lb').replace('/cm³', '/in³') : (p.unit || '')).replace(/^USD/, '')}` : dispU(p.key as string, p.unit)) : dispU(p.key as string, p.unit)}</span>
                </th>
              ))}
              {selected.length === 0 && (
                <th className="px-3 py-2 bg-card">
                  {/* R63 F — empty state 강화: "어디서 추가하나요" 명시. 첫 사용자 미발견 회귀 방지. */}
                  <span className="flex items-center gap-1.5 text-xs text-amber-700 font-normal not-italic">
                    <SlidersHorizontal className="w-3.5 h-3.5 animate-pulse" />{L(<> 좌측 상단 <b>Columns</b> 에서 비교할 물성 선택 →</>, <> Choose properties to compare under <b>Columns</b> at the top →</>)}
                  </span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {sortedMaterials.map((m) => {
              const color = familyColor(m);
              return (
                <tr key={m.id} className="border-b border-border/40 hover:bg-muted/20">
                  <td className="px-3 py-2 bg-card sticky left-0 z-10 align-top border-r border-border/40" style={{ borderLeft: `3px solid ${color}` }}>
                    <div className="flex items-start gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ring-1 ring-background" style={{ background: color }} />
                      <div className="min-w-0 max-w-[150px]">
                        {onSelect ? (
                          <button type="button" onClick={() => onSelect(m)} className="font-semibold text-foreground leading-tight text-left hover:text-accent hover:underline underline-offset-2 cursor-pointer" title="Open detail & locate on chart">{m.name}</button>
                        ) : (
                          <p className="font-semibold text-foreground leading-tight">{m.name}</p>
                        )}
                        <p className="text-[10px] text-muted-foreground truncate">{(m.processes || (m.process ? [m.process] : [])).join(' / ')}</p>
                      </div>
                      <button className="ml-1 text-muted-foreground/60 hover:text-destructive transition-colors flex-shrink-0" onClick={() => onRemove(m.id)} title="Remove">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  {selected.map((p) => {
                    const k = p.key as string;
                    /* 하한·상한도 공용 리더(propBound)로 — 범위가 없으면 대표값으로 무너져
                       hasRange 가 false 가 된다(기존 `!!r && max>min` 과 동치). */
                    const lo = compareBound(m, k, 'min'), hi = compareBound(m, k, 'max');
                    const hvFrom = hvSource(m, k);
                    const typical = typOf(m, k);
                    const hasRange = lo != null && hi != null && hi > lo;
                    /* R209 C-1 — 'lower-is-better' 물성 (밀도·가격·원가)은 막대를 역전.
                       AshbyChartPlotly PROP_DIR 과 동일 기준. 안 하면 제일 무겁고 비싼 재료가 가장 긴 막대로 보임. */
                    const colMin = colMinMap[k] ?? 0;
                    const rawPct = colMax[k] > 0 ? (typical != null ? (typical / colMax[k]) * 100 : 0) : 0;
                    const invPct = (colMax[k] - colMin) > 0 && typical != null
                      ? (1 - (typical - colMin) / (colMax[k] - colMin)) * 100 : rawPct;
                    const pct = typical != null && colMax[k] > 0
                      ? Math.max(3, Math.min(100, LOWER_IS_BETTER.has(k) ? invPct : rawPct)) : 0;
                    const barColor = propColor(k);
                    const conf = propRange(m, k)?.confidence;
                    /* R210 B5 — 6단계 신뢰도 점 색상은 material-colors.ts CONFIDENCE 단일 소스에서. */
                    const dotColor = conf ? (CONFIDENCE[conf as ConfidenceLevel]?.hex ?? null) : null;
                    // R40b — price 셀은 formatPrice 로 USD/KRW + kg/lb 자동 변환.
                    const isPrice = /USD\//.test(p.unit || '') || /price/.test(k);
                    const priceUnit: 'kg' | 'cm3' = (p.unit || '').includes('cm³') || (p.unit || '').includes('cm3') || k.includes('cm3') ? 'cm3' : 'kg';
                    const typStr = isPrice && typical != null ? formatPrice(typical, lang, sysUnits, priceUnit) : (typical != null ? fmt(dispN(k, typical) ?? typical) : null);
                    const minStr = lo == null ? null : (isPrice ? formatPrice(lo, lang, sysUnits, priceUnit) : fmt(dispN(k, lo) ?? lo));
                    const maxStr = hi == null ? null : (isPrice ? formatPrice(hi, lang, sysUnits, priceUnit) : fmt(dispN(k, hi) ?? hi));
                    return (
                      <td key={k} className="px-3 py-2 align-top">
                        {typical == null ? (
                          <span className="text-muted-foreground/60 block text-right font-mono">—</span>
                        ) : (
                          <>
                            <div className="flex items-center justify-end gap-1">
                              {dotColor && <span className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dotColor }} title={L(`신뢰도: ${conf}`, `Confidence: ${conf}`)} />}
                              <span className="text-right font-mono font-medium text-foreground" title={hvFrom ? L(`HV 어림값 — 원자료 ${hvFrom}`, `HV estimate — source ${hvFrom}`) : undefined}>{hvFrom && '≈'}{typStr}</span>
                            </div>
                            <div
                              className="mt-1 h-1.5 w-full bg-muted/40 rounded-sm overflow-hidden"
                              title={LOWER_IS_BETTER.has(k) ? (lang === 'en' ? 'Longer bar = better (lower-is-better property — inverted)' : '막대가 길수록 우수 (작은 값이 좋은 물성 — 역전 표시)') : (lang === 'en' ? 'Longer bar = larger value' : '막대가 길수록 값이 큼')}
                            >
                              <div className="h-full rounded-sm" style={{ width: `${pct}%`, background: barColor, opacity: 0.85 }} />
                            </div>
                            {hasRange && <div className="text-[10px] text-muted-foreground text-right font-mono mt-0.5">{minStr}–{maxStr}</div>}
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        {materials.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 px-4 gap-3 text-center">
            <div className="text-3xl opacity-30">📊</div>
            <div>
              <p className="text-sm font-semibold text-foreground">{lang === 'ko' ? '비교할 재료를 선택하세요' : 'Select materials to compare'}</p>
              <p className="text-xs text-muted-foreground mt-1.5">{lang === 'ko' ? '테이블/Ashby 차트에서 체크박스 또는 + 버튼으로 추가' : 'Add via checkbox or + button in the table / Ashby chart'}</p>
              <p className="text-[11px] text-muted-foreground/80 mt-2">{lang === 'ko' ? <>권장: <span className="font-semibold">3~10개</span> (Radar/Goodman 차트 가독성 최적)</> : <>Recommended: <span className="font-semibold">3–10</span> (best for Radar/Goodman charts)</>}</p>
            </div>
          </div>
        )}
        {/* R210 B5 — 신뢰도 점 색상 범례. CONFIDENCE 단일 소스에서 매핑 (RangeRow·MaterialDetail 과 동일). */}
        {materials.length > 0 && (
          <div className="border-t border-border/40 px-3 py-1.5 text-[10px] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted-foreground">
            <span className="font-semibold text-foreground/70">{lang === 'ko' ? '신뢰도' : 'Confidence'}:</span>
            {CONFIDENCE_ORDER.map((lv) => (
              <span key={lv} className="inline-flex items-center gap-1"><span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: CONFIDENCE[lv].hex }} />{lang === 'ko' ? CONFIDENCE[lv].label : CONFIDENCE[lv].labelEn}</span>
            ))}
          </div>
        )}
      </div>
      )}
      {/* R53a — Radar 비활성 안내 (20+ alloy 일 때) */}
      {viewMode === 'radar' && radarDisabled && (
        <div className="flex-1 flex items-center justify-center text-center p-4">
          <div className="text-xs text-muted-foreground">
            <p className="mb-1">{L(<>Radar 오버레이는 <b>최대 {RADAR_MAX}개</b> 까지 지원</>, <>The radar overlay supports <b>up to {RADAR_MAX}</b> materials</>)}</p>
            <p>{L(<>현재 Compare 에 {materials.length}개 alloy 가 있습니다.</>, <>Compare now has {materials.length} alloys.</>)}</p>
            <p>{L('몇 개 제거 후 다시 시도해 주세요.', 'Remove some and try again.')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
