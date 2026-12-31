/*
 * AM Materials Explorer — Material Detail Panel
 * Range-aware: shows typical value + min–max range (n data points) and clickable
 * source citations (verified datasheet URLs where available).
 */

import { X, Plus, Check, ExternalLink, Layers, Atom, Wrench, FlaskConical, BookText, Coins, Thermometer, Star, AlertTriangle, Pin, Lightbulb, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { Material, PropertyRange, MaterialSource } from '@/lib/materials';
import { MECHANICAL_PROPERTIES, PHYSICAL_PROPERTIES, COST_PROPERTIES, propValue, propRange, hardnessEstimate } from '@/lib/materials';
import { htGlossaryFor } from '@/lib/ht-glossary';
import { htAlloySpecificFor } from '@/lib/ht-alloy-specific';
import { computeCET, cetPreheatTemp, computeCEIIW, computePcm, computeSchaeffler, machiningCostBand, htCostBand } from '@/lib/welding-machinability';
import { resolveMachinability, resolvePolymerMachinability, resolveConditionNote, resolveMachiningGuidance, machinabilitySources, resolveInsights, insightPickMatches, resolveHtGuidanceTexts, resolveWeldGuidance, resolveWeldConditionNote, machinabilityConditionMult } from '@/lib/process-guidance';
/* R222c — recharts(~150KB)는 아래에서 lazy 로드 (elev-temp/creep 데이터 있는 재료의 탭이 열릴 때만). */
import { resolveCoatingPlan, PURPOSE_LABEL } from '@/lib/coatings';
/* H6 E15 — 부식 카드: 그룹 SSOT(corrosion-guidance.json) + 빌드 스탬프 profiles.corr + PREN. */
import { resolveCorrosionPlan, VERDICT_LABEL, RISK_LABEL, prenBand } from '@/lib/corrosion-guidance';
/* R157b — MaterialDetail 의 sub-components 분리. */
import { SourcesList } from '@/components/material-detail/SourcesList';
import { RangeRow, fmt } from '@/components/material-detail/RangeRow';
import { LiteratureValues, NonLpbfNote } from '@/components/material-detail/LiteratureValues';
import { nonLpbfCurve, summarizeLiterature } from '@/lib/am-literature';
import { MeasurementNotes } from '@/components/material-detail/MeasurementNotes';
import { CompositionDisplay } from '@/components/material-detail/CompositionDisplay';
import { Field } from '@/components/material-detail/Field';
import { LpbfHeatTreatment } from '@/components/material-detail/LpbfHeatTreatment';
/* R160 — Spec badge popover. */
import { SpecBadgeList } from '@/components/material-detail/SpecBadgeList';
/* R161 — Similar / alternative materials card → Composition tab. */
import { SimilarMaterialsCard } from '@/components/material-detail/SimilarMaterialsCard';
import { WikiBacklinksCard } from '@/components/material-detail/WikiBacklinksCard';
import { StoryLinkedText } from '@/components/material-detail/StoryLinkedText';
import { LineageLink } from '@/components/material-detail/LineageLink';
import { TermText } from '@/components/TermLink';
import { cycleEn, noteEn, svhcEn } from '@/lib/material-notes-en';
import { KoreanNotesNotice } from '@/components/KoreanContentNotice';
import { useWikiRefs } from '@/hooks/useWikiRefs';
import { buildAutolinkMap } from '@/lib/wiki-link';
/* R177 — Recommendation text renderer (ASCII table → real <table>). */
import { RecText, joinRecs } from '@/components/material-detail/RecText';
import { useT, useLang, useL, useLabel } from '@/lib/i18n';
import { familyColor, CONFIDENCE, CONFIDENCE_ORDER } from '@/lib/material-colors';
import { formatPrice, loadUnitSystem } from '@/lib/unit-convert';
import { useUnitSystem, displayNumber, displayUnit } from '@/lib/unit-context';   // AUD F01 잔여 — 온도 곡선 표
import { splitDesignations, SPEC_ORG_META } from '@/lib/spec-matcher';
import { RefText } from '@/lib/ref-link';
import { useState as useStateRD, useEffect as useEffectRD, useMemo as useMemoRD, useRef as useRefRD, lazy as lazyRD, Suspense as SuspenseRD, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { RadarChart, RadarConfig, DEFAULT_RADAR_AXES, type RadarAxis, type NormalizeBase } from '@/components/RadarChart';

/* R222c — recharts 차트 lazy 분리 (named export → default 변환). 메인 청크에서 recharts 제거. */
const TempCurveChart = lazyRD(() => import('@/components/TempCurveChart').then(m => ({ default: m.TempCurveChart })));
const CreepRuptureChart = lazyRD(() => import('@/components/CreepRuptureChart').then(m => ({ default: m.CreepRuptureChart })));

interface MaterialDetailProps {
  material: Material | null;
  compareList: string[];
  onToggleCompare: (id: string) => void;
  onClose: () => void;
  /** R227/E14 — 링크로 다른 재료를 열었을 때 이전 재료로 돌아가는 back-stack. 있으면 헤더에 ← 버튼. */
  onBack?: () => void;
  dragHandleProps?: { onPointerDown?: (e: ReactPointerEvent<HTMLElement>) => void }; // when floating, makes the header a drag handle
  floating?: boolean;
  /** R53a — Radar normalize 에 사용할 전체 dataset. 없으면 'set' base 만 동작. */
  allMaterials?: Material[];
  /** R69 A — 즐겨찾기. favorites set + toggle callback. */
  favorites?: Set<string>;
  onToggleFavorite?: (id: string) => void;
  /** R148 — 유사 재료 추천 클릭 시 해당 material 로 detail panel 전환. */
  onSelectMaterial?: (id: string) => void;
  /** R204 #1 — PC 에서 detail popup 을 multi-stack. pin 시 floating popup 으로 분리. */
  onPin?: (m: Material) => void;
  isPinned?: boolean;
  /** R227/E14 — 활성 탭 제어(용어/canonical 페이지로 갔다가 뒤로가기 시 탭 복원). 없으면 비제어(기본 물성). */
  tab?: string;
  onTabChange?: (tab: string) => void;
  /** R227/E14 — 접히는 섹션(스토리·절삭성·용접성 등) 펼침 상태. null=기본값, 문자열('story.mach')=복원값. */
  openSectionsCsv?: string | null;
  onOpenSectionsChange?: (csv: string) => void;
}

/** 접힘 섹션 중 기본 펼침(open) 상태인 것들의 key. */
const DEFAULT_OPEN_SECTIONS = ['ins', 'poly'];

// R157b — fmt → components/material-detail/RangeRow.tsx (export 됨, RangeRow 와 함께 사용).

const signedPct = (factor: number) => { const p = Math.round((factor - 1) * 100); return `${p > 0 ? '+' : ''}${p}%`; };

const TIER_BADGE: Record<string, { label: string; cls: string; warn?: boolean; tip?: string }> = {
  curated:   { label: 'Curated · multi-vendor', cls: 'bg-accent/15 text-accent border-accent/30' },
  am_vendor: { label: 'AM vendor data',          cls: 'bg-violet-500/15 text-violet-600 border-violet-500/30' },
  reference: { label: 'Reference data',          cls: 'bg-amber-500/15 text-amber-600 border-amber-500/30' },
  /* R202 #1 — Generic tier 에 'verify before design' 경고. 일부 entries 는 CSV mock 데이터에서
     handbook 값으로 R199 override 됐지만 원본 CSV 의 신뢰도 낮음. */
  generic: {
    label: 'Generic reference',
    cls: 'bg-amber-50 text-amber-700 border-amber-300',
    warn: true,
    tip: 'Generic tier — 일부 properties 는 CSV-derived (mock 가능). 설계 적용 전 vendor datasheet 로 검증 필수. R199 audit override 적용된 entries 는 신뢰도 ↑.',
  },
};

/** R144c — Spec badge colors by issuing organization. */
const SPEC_BADGE_COLOR: Record<string, { color: string; bg: string }> = {
  AMS: { color: '#1d4ed8', bg: '#dbeafe' },
  ASTM: { color: '#7c2d12', bg: '#fed7aa' },
  ASME: { color: '#7e22ce', bg: '#e9d5ff' },
  DNV: { color: '#0c4a6e', bg: '#bae6fd' },
  EN: { color: '#166534', bg: '#bbf7d0' },
  DIN: { color: '#365314', bg: '#d9f99d' },
  JIS: { color: '#9f1239', bg: '#fecdd3' },
  MIL: { color: '#1e293b', bg: '#cbd5e1' },
  UNS: { color: '#92400e', bg: '#fde68a' },
  API: { color: '#075985', bg: '#bae6fd' },
  NACE: { color: '#854d0e', bg: '#fef08a' },
  OTHER: { color: '#475569', bg: '#e2e8f0' },
};

// R157b — RangeRow → components/material-detail/RangeRow.tsx 로 이동.

// R157b — SourcesList → components/material-detail/SourcesList.tsx 로 이동.

// R157b — ELEMENT_COLORS, elementColor, parseCompValue, buildCompSlices, CompSlice →
//         components/material-detail/composition.ts 로 이동.

// R157b — CompositionDonut → components/material-detail/CompositionDonut.tsx 로 이동.

// R157b — CompositionDisplay → components/material-detail/CompositionDisplay.tsx 로 이동.
// R157b — Field → components/material-detail/Field.tsx 로 이동.

export function MaterialDetail({ material, compareList, onToggleCompare, onClose, onBack, dragHandleProps, floating, allMaterials, favorites, onToggleFavorite, onSelectMaterial, onPin, isPinned, tab, onTabChange, openSectionsCsv, onOpenSectionsChange }: MaterialDetailProps) {
  const t = useT();
  /* AUD F01 잔여 (2026-09-22) — 온도 곡선 표(°C·MPa·GPa)도 단위계를 따른다. 값 SSOT 는 SI, 표시만 변환. */
  const { lang } = useLang();   // AUD-3 F23 잔여 — 상세의 남은 한국어(경고·레이더 설명·범례)
  const L = useL();
  const lb = useLabel();
  const nt = (s: string) => L(s, noteEn(s));
  const sysUnits = useUnitSystem();
  const tempCol = (v: number | null | undefined, key: string) => { const d = displayNumber(key, v, sysUnits); return d == null ? '—' : (sysUnits === 'imperial' ? +d.toFixed(key === 'temp' ? 0 : 1) : d); };
  // R227/E14 — 접힘 섹션 펼침 상태. null/undefined=기본값, 문자열=복원값(라우트 왕복에도 URL 로 보존).
  const [openSecs, setOpenSecs] = useStateRD<Set<string>>(() =>
    openSectionsCsv != null
      ? new Set(openSectionsCsv.split('.').filter(Boolean))
      : new Set(DEFAULT_OPEN_SECTIONS)
  );
  const openSecsRef = useRefRD(openSecs);
  openSecsRef.current = openSecs;
  const isSecOpen = (k: string) => openSecs.has(k);
  const toggleSec = (k: string, open: boolean) => {
    const cur = openSecsRef.current;
    if (cur.has(k) === open) return; // 변화 없음(마운트 시 native toggle 노이즈 차단)
    const next = new Set(cur);
    if (open) next.add(k); else next.delete(k);
    setOpenSecs(next);
    onOpenSectionsChange?.(Array.from(next).join('.'));
  };
  // R227/E14/H2 — 위키 상호참조(backlink) 데이터. 실패 시 null → 카드 숨김(비치명적).
  const wikiLookups = useWikiRefs();
  // R227/E14/H2b — 스토리 본문 인라인 auto-link 조회 맵(빌드 allowlist). null 이면 평문 렌더.
  const wikiAutolink = useMemoRD(() => (wikiLookups ? buildAutolinkMap(wikiLookups) : null), [wikiLookups]);
  // R53a — Radar axes + normalize base (localStorage 저장)
  const [radarAxes, setRadarAxes] = useStateRD<RadarAxis[]>(() => {
    try {
      const s = localStorage.getItem('am_radar_axes');
      if (s) { const parsed = JSON.parse(s); if (Array.isArray(parsed) && parsed.length >= 3) return parsed; }
    } catch { /* ignore */ }
    return DEFAULT_RADAR_AXES;
  });
  const [radarBase, setRadarBase] = useStateRD<NormalizeBase>(() => {
    try {
      const s = localStorage.getItem('am_radar_base');
      if (s === 'category' || s === 'family2' || s === 'family3') return s as NormalizeBase;
    } catch { /* ignore */ }
    return 'family3';
  });
  const updateAxes = (a: RadarAxis[]) => { setRadarAxes(a); try { localStorage.setItem('am_radar_axes', JSON.stringify(a)); } catch { /* ignore */ } };
  const updateBase = (b: NormalizeBase) => { setRadarBase(b); try { localStorage.setItem('am_radar_base', b); } catch { /* ignore */ } };

  /* R202 #10 — ESC 키로 detail panel 닫기 */
  useEffectRD(() => {
    if (!material) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [material, onClose]);

  if (!material) return null;

  const isCompared = compareList.includes(material.id);
  const tier = material.tier ? TIER_BADGE[material.tier] : null;
  const sources: MaterialSource[] = material.sources ?? (material.source ? [{ label: material.source, url: null, verified: false }] : []);
  const ranges = material.ranges ?? {};
  const meta = material.meta ?? {};
  const manufacturers = material.manufacturers ?? (material.manufacturer ? [material.manufacturer] : []);
  const processes = material.processes ?? (material.process ? [material.process] : []);

  const famColor = familyColor(material);
  return (
    <div className="h-full w-full bg-background overflow-hidden flex flex-col">
      {/* Family color bar at very top */}
      <div className="h-1.5 flex-shrink-0" style={{ background: famColor }} />
      {/* Header (drag handle when floating) */}
      <div {...dragHandleProps} className={`flex items-start justify-between p-4 border-b border-border/50 flex-shrink-0 ${floating ? 'cursor-move select-none' : ''}`}>
        <div className="flex-1 min-w-0 flex items-start gap-2">
          {onBack && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onBack(); }}
              className="flex-shrink-0 -ml-1 mt-0.5 p-1 rounded hover:bg-violet-100 text-violet-700 transition-colors"
              title={L('이전 재료로 돌아가기', 'Back to the previous material')}
              aria-label={L('뒤로', 'Back')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ring-1 ring-background" style={{ background: famColor }} />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground leading-tight">{material.name}</h2>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{material.subcategory}</p>
            {tier && (
              <span
                className={`inline-flex items-center gap-1 mt-1.5 text-[10px] px-1.5 py-0.5 rounded border font-medium ${tier.cls}`}
                title={tier.tip && lb(tier.tip)}
              >
                {tier.warn && <AlertTriangle className="w-3 h-3" />}
                {tier.label}
              </span>
            )}
            {/* R144c — Spec badges (AMS / ASTM / UNS …). R160 — popover 로 확장 (클릭 시 org/description/url 표시). */}
            {material.meta?.specs && material.meta.specs.length > 0 && (
              <SpecBadgeList specs={material.meta.specs} colorMap={SPEC_BADGE_COLOR} maxInline={8} />
            )}
          </div>
        </div>
        <div className="flex items-start gap-1 flex-shrink-0">
          {/* R204 #1 — Pin 버튼: 클릭 시 floating multi-popup 으로 분리 (PC desktop 만, 이미 pinned 면 숨김) */}
          {onPin && floating && !isPinned && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onPin(material); }}
              className="ml-1 p-1 hover:bg-muted rounded transition-colors"
              title={L('이 detail 을 별도 popup 으로 핀 (여러 재료 동시 비교 가능)', 'Pin this panel as a separate popup (keep several materials open)')}
              aria-label="Pin detail panel"
            >
              <Pin className="w-4 h-4 text-muted-foreground hover:text-sky-600" />
            </button>
          )}
          {/* Pinned indicator (already in stack) */}
          {isPinned && (
            <span className="ml-1 p-1" title={L('핀 상태 (별도 popup)', 'Pinned (separate popup)')}>
              <Pin className="w-4 h-4 text-sky-600 fill-sky-100" />
            </span>
          )}
          {/* R69 A — 즐겨찾기 ⭐ 토글 */}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(material.id)}
              className="ml-1 p-1 hover:bg-muted rounded transition-colors"
              title={favorites?.has(material.id) ? L('즐겨찾기 해제', 'Remove from favorites') : L('즐겨찾기 추가', 'Add to favorites')}
              aria-label="Toggle favorite"
            >
              <Star className={`w-4 h-4 ${favorites?.has(material.id) ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} />
            </button>
          )}
          <button onClick={onClose} className="p-1 hover:bg-muted rounded transition-colors" aria-label={L('상세 패널 닫기', 'Close detail panel')} title={L('닫기 (Esc)', 'Close (Esc)')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 border-b border-border/50">
          <Button onClick={() => onToggleCompare(material.id)} variant={isCompared ? 'default' : 'outline'} size="sm" className="w-full">
            {isCompared ? <><Check className="w-3 h-3 mr-1" />In Compare</> : <><Plus className="w-3 h-3 mr-1" />Add to Compare</>}
          </Button>
        </div>

        <Tabs
          {...(onTabChange ? { value: tab || 'properties', onValueChange: onTabChange } : { defaultValue: 'properties' })}
          className="w-full"
        >
          <TabsList className="w-full justify-start rounded-none border-b border-border/50 bg-background p-0 h-auto sticky top-0 z-10 shadow-sm">
            <TabsTrigger value="properties" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-accent/5 data-[state=active]:text-accent data-[state=active]:font-semibold px-3 py-2">
              <Layers className="w-3 h-3 mr-1" />{t('detail.properties')}
            </TabsTrigger>
            <TabsTrigger value="composition" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-accent/5 data-[state=active]:text-accent data-[state=active]:font-semibold px-3 py-2">
              <Atom className="w-3 h-3 mr-1" />{t('detail.composition')}
            </TabsTrigger>
            <TabsTrigger value="process" className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-accent/5 data-[state=active]:text-accent data-[state=active]:font-semibold px-3 py-2">
              <Wrench className="w-3 h-3 mr-1" />{t('detail.process')}
            </TabsTrigger>
          </TabsList>

          {/* Properties */}
          <TabsContent value="properties" className="p-4 space-y-4">
            {/* R209 C-9 — generic tier 경고를 inline 으로 (title 툴팁은 터치기기에서 안 보임). 행동지침 명시. */}
            {material.tier === 'generic' && (
              <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-amber-800">
                  {lang === 'en' ? (
                    <><b>Generic reference</b> — some properties are auto-aggregated (CSV-derived). <b>Verify against a vendor datasheet or handbook before design use.</b> The confidence dot next to each value (legend below) shows the source grade.</>
                  ) : (
                    <><b>Generic reference</b> — 일부 물성은 자동 집계(CSV-derived) 값입니다. <b>설계 적용 전 vendor datasheet / 핸드북으로 검증</b>하세요. 각 값 옆 신뢰도 점(아래 범례)으로 {L('출처', 'Source')} 등급 확인 가능.</>
                  )}
                </p>
              </div>
            )}
            {/* R53a — Radar chart (단일 alloy, normalize base 선택). 모바일·데스크탑 가로 정렬. */}
            <div className="rounded border border-border/50 bg-muted/10 p-3 flex flex-col sm:flex-row sm:items-start sm:gap-4">
              <div className="flex-shrink-0">
                <RadarChart
                  series={[{ id: material.id, name: material.name, color: familyColor(material), material }]}
                  axes={radarAxes}
                  allMaterials={allMaterials}
                  normalizeBase={radarBase === 'set' ? 'family3' : radarBase}
                  size={200}
                />
              </div>
              <div className="flex-1 mt-2 sm:mt-0">
                <p className="text-[11px] font-semibold text-foreground/80 mb-1">{material.name} — {lang === 'en' ? 'multi-axis profile' : '다축 성능'}</p>
                <p className="text-[10px] text-muted-foreground mb-2">{lang === 'en'
                  ? 'Each axis is a 0–1 score within the normalization base (1 = best in that base). Change axes / base with the ⚙ button.'
                  : '각 축은 normalize base 안에서 0~1 점수 (1 = base 내 최고). 축 / 정규화 기준은 ⚙ 버튼에서 변경.'}</p>
                <RadarConfig
                  axes={radarAxes}
                  onAxesChange={updateAxes}
                  normalizeBase={radarBase === 'set' ? 'family3' : radarBase}
                  onNormalizeChange={updateBase}
                />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground/60 -mt-1">{lang === 'en' ? 'Value = typical · sub-line = min–max across' : '값 = 대표값 · 아랫줄 = 최소–최대 (범위:'} {meta.datasheets ? `${lang === 'en' ? '' : '제조사 자료 '}${meta.datasheets.length}${lang === 'en' ? ' datasheets' : '건'}` : (lang === 'en' ? 'conditions' : '조건')}{lang === 'en' ? '' : ')'}</p>
            {/* 신뢰도 뱃지 범례 — R210 B5: CONFIDENCE 단일 소스에서 매핑 (RangeRow·ComparePanel 과 색 일치). */}
            <div className="rounded border border-border/50 bg-muted/20 p-2 text-[10px] flex flex-wrap gap-x-3 gap-y-1 items-center">
              <span className="text-foreground/70 font-semibold">{t('detail.confidence')}:</span>
              {CONFIDENCE_ORDER.map((lv) => (
                <span key={lv} className="inline-flex items-center gap-1">
                  <span className={`inline-block w-1.5 h-1.5 rounded-full ${CONFIDENCE[lv].twDot}`} />
                  <span className={CONFIDENCE[lv].twText}>{lv === 'measured' ? 'n=N' : (lang === 'en' ? CONFIDENCE[lv].labelEn : CONFIDENCE[lv].label)}</span>
                  {lv === 'measured' && <> {t('detail.confidence.measured')}</>}
                  {lv === 'class' && <> {t('detail.confidence.class')}</>}
                  {lv === 'derived' && <> {t('detail.confidence.derived')}</>}
                </span>
              ))}
              {/* R67 #11 — MMPDS A/B basis 안내 link → Guide datasheet section */}
              <Link href="/guide/ch19#19.2" className="ml-auto text-accent hover:underline">{lang === 'en' ? 'What A/B basis means →' : 'A/B basis 의미 →'}</Link>
            </div>
            {(() => {
              /* R112 — Category-aware property filter. polymer 만 Tg/HDT 표시, metal/ceramic/composite 에서는 hide. */
              const cat = material.category || '';
              const isPolymer = cat === 'Polymer';
              const filterByCat = (p: { key: string }) => {
                // Polymer 한정 물성
                if (p.key === 'glass_transition_temp' || p.key === 'hdt_182') return isPolymer;
                // melting_point: polymer 는 hide (대신 Tg 가 의미 있음), metal/ceramic 만 표시
                if (p.key === 'melting_point' && isPolymer) return false;
                // electrical_conductivity: polymer 는 비전도성 → hide
                if (p.key === 'electrical_conductivity' && isPolymer) return false;
                // fracture_toughness: polymer 는 다른 단위 → hide (Charpy impact 로 대체)
                if (p.key === 'fracture_toughness' && isPolymer) return false;
                return true;
              };
              const mechProps = MECHANICAL_PROPERTIES.filter(filterByCat);
              const physProps = PHYSICAL_PROPERTIES.filter(filterByCat);
              /* R209 C-16 — 데이터 있는 행 우선, 빈 항목은 접이식 요약으로 묶어 정보 위계 정리.
                 RangeRow 의 typical 판정과 동일 로직으로 partition. */
              /* 값 유무 판정은 공용 리더(propValue) — 이 판정이 RangeRow 의 typical 판정과
                 갈라지면 "빈 항목" 으로 접힌 행에 값이 표시되는 모순이 생긴다. */
              const hasData = (key: string) => propValue(material, key) != null;
              const renderSection = (icon: ReactNode, title: string, props: typeof mechProps) => {
                const present = props.filter((p) => hasData(p.key as string));
                const empty = props.filter((p) => !hasData(p.key as string));
                return (
                  <div>
                    <h3 className="text-xs font-semibold text-foreground/70 mb-2 flex items-center gap-1">{icon}{title}</h3>
                    <div className="space-y-1">
                      {present.map((prop) => {
                        const lit = material.literature?.find((r) => r.property === prop.key && r.temp_C == null);
                        const s = lit && summarizeLiterature(lit, propValue(material, prop.key as string));
                        return <RangeRow key={prop.key} propKey={String(prop.key)} label={prop.label} unit={prop.unit} range={propRange(material, prop.key as string)} fallback={propValue(material, prop.key as string)} literature={s && { range: s.range, above: s.verdict === 'above' || s.aboveAsBuilt }} hvEstimate={prop.key === 'hardness' ? hardnessEstimate(material) : null} />;
                      })}
                    </div>
                    <MeasurementNotes props={present} />
                    {empty.length > 0 && (
                      <details className="mt-1 group">
                        <summary className="text-[10px] text-muted-foreground/60 cursor-pointer hover:text-muted-foreground list-none flex items-center gap-1 select-none">
                          <span className="transition-transform group-open:rotate-90">▸</span>
                          {empty.length}{t('detail.section.noData')}
                        </summary>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 pl-3">
                          {empty.map((prop) => (
                            <span key={prop.key} className="text-[10px] text-muted-foreground/50">{prop.label} <span className="font-mono">—</span></span>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>
                );
              };
              return (
                <>
                  {material.process === 'LPBF' && meta.limitations && (
                    <p className="rounded border border-amber-400/40 bg-amber-50/60 p-2 text-[11px] leading-relaxed" data-testid="lpbf-caution"><b className="text-amber-700">{L('⚠ 사용 한계 · 주의:', '⚠ Limits and cautions:')}</b> {nt(meta.limitations)}</p>
                  )}
                  {renderSection(<FlaskConical className="w-3 h-3" />, t('detail.section.mechanical'), mechProps)}
                  {meta.directions && (
                    <p className="text-[10.5px] leading-relaxed text-muted-foreground" data-testid="direction-pointer">{L(<>강도와 연신은 <b>가로(XY)와 세로(Z)를 섞은</b> 값입니다. 시편 값과 견줄 때는 {t('detail.process')} 탭의 ‘방향별 값’에서 같은 방향을 보세요</>, <>Strength and elongation here <b>mix horizontal (XY) and vertical (Z)</b> results. To compare with a coupon, use the same direction under ‘Values by direction’ in the {t('detail.process')} tab</>)}{meta.directions.xy?.ys != null && meta.directions.z?.ys != null && <> {L('(항복: XY', '(yield: XY')} {Math.round(meta.directions.xy.ys)} · Z {Math.round(meta.directions.z.ys)} MPa)</>}.</p>
                  )}
                  {material.category === 'Metal' && propValue(material, 'fatigue_strength') != null && (
                    <p className="text-[10.5px] leading-relaxed text-muted-foreground" data-testid="fatigue-note">{material.process !== 'LPBF' && !['measured', 'handbook'].includes(propRange(material, 'fatigue_strength')?.confidence ?? 'measured') && <b className="text-amber-800">{t('detail.fatigueDerived')} </b>}{t('detail.fatigueNote')}</p>
                  )}
                  <NonLpbfNote material={material} />
                  <LiteratureValues material={material} elevated={false} />
                  {renderSection(<Layers className="w-3 h-3" />, t('detail.section.physical'), physProps)}
                </>
              );
            })()}
            {COST_PROPERTIES.some(p => material[p.key as keyof Material] != null) && (
              <div>
                <h3 className="text-xs font-semibold text-foreground/70 mb-2 flex items-center gap-1">
                  <Coins className="w-3 h-3" />{t('detail.section.cost')}
                  {/* R146 — verified date badge if measured + recent. */}
                  {material.meta?.price_verified_date ? (
                    <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200" title={`Source: ${material.meta?.price_verified_source}`}>
                      ✓ verified {material.meta.price_verified_date as string}
                    </span>
                  ) : material.meta?.price_date ? (
                    <span className="text-[10px] font-normal text-muted-foreground" data-testid="price-date">{L(`${material.meta.price_date} 어림`, `rough, ${material.meta.price_date}`)}</span>
                  ) : (
                    <span className="text-[10px] font-normal text-muted-foreground/60">{t('detail.section.costEstimate')}</span>
                  )}
                </h3>
                <div className="space-y-1">
                  {COST_PROPERTIES.map(prop => (
                    <RangeRow key={prop.key} propKey={String(prop.key)} label={prop.label} unit={prop.unit} range={propRange(material, prop.key as string)} fallback={propValue(material, prop.key as string)} />
                  ))}
                </div>
                {material.process === 'LPBF' && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-amber-800">
                    {L(<>원소재 단가는 <b>봉·판 시세</b>, 납품 단가는 <b>분말 판매가</b>로 어림한 값입니다. 공개 가격이 없는 분말은 비슷한 분말에서 어림했습니다. 장비 시간이 빠져 있으니 견적에 쓰지 마세요.</>, <>Rough figures: the raw price follows <b>bar and plate prices</b>, the delivered price follows <b>powder list prices</b>, or a similar powder where none is published. Machine time is not included, so do not quote from them.</>)} <Link href="/tools?calc=partcost" className="text-accent hover:underline whitespace-nowrap">{L('LPBF 부품 비용 어림 →', 'Estimate an LPBF part cost →')}</Link>
                  </p>
                )}
              </div>
            )}
            {/* R112 — 제조성/HT/용접성 종합 카드는 Process 탭으로 이동. Properties 탭은 순수 물성만. */}
            {material.elevated_temp && material.elevated_temp.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-foreground/70 mb-2 flex items-center gap-1"><Thermometer className="w-3 h-3" />{t('detail.tempCurve.title')}</h3>
                <SuspenseRD fallback={<div className="h-[200px]" />}>
                  <TempCurveChart series={[{ name: material.name, color: '#0066CC', points: material.elevated_temp }]} mode="single" height={200} />
                </SuspenseRD>
                <table className="w-full text-[11px] mt-2">
                  <thead><tr className="text-muted-foreground"><th className="text-left font-normal py-0.5">Temp ({displayUnit('temp', '°C', sysUnits)})</th><th className="text-right font-normal">σy ({displayUnit('yield_strength', 'MPa', sysUnits)})</th><th className="text-right font-normal">UTS ({displayUnit('uts', 'MPa', sysUnits)})</th><th className="text-right font-normal">E ({displayUnit('modulus', 'GPa', sysUnits)})</th></tr></thead>
                  <tbody>
                    {material.elevated_temp.map((e) => (
                      <tr key={e.temp} className="border-t border-border/30">
                        <td className="py-0.5 font-mono">{tempCol(e.temp, 'temp')}{displayUnit('temp', '°C', sysUnits)}</td>
                        <td className="text-right font-mono">{tempCol(e.ys, 'yield_strength')}</td>
                        <td className="text-right font-mono">{tempCol(e.uts, 'uts')}</td>
                        <td className="text-right font-mono text-emerald-700">{tempCol(e.E, 'modulus')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* H6 G3-1 — 곡선 출처 명시 (원칙 3). "개별 인용 미기재" 는 재검증 대기의 정직한 표기. */}
                {material.elevated_temp_src && (
                  <p className="text-[10px] text-muted-foreground mt-1">{L(<>출처: {nt(material.elevated_temp_src)}</>, <>Source: {noteEn(material.elevated_temp_src)}</>)}</p>
                )}
                {nonLpbfCurve(material) && <p className="text-[10.5px] text-amber-800 mt-1" data-testid="non-lpbf-curve"><b>{lang === 'en' ? 'This curve' : '이 곡선'}</b>: {t(`detail.origin.${nonLpbfCurve(material)}`)}</p>}
                <div className="mt-1.5"><LiteratureValues material={material} elevated /></div>
                {/* AUD Q01 (2026-09-22) — 곡선은 합금(계열) 대표 곡선이라 이 entry 의 조건(열처리·방향·제품형태)과 다를 수 있다.
                    상온(≤30°C) 곡선값이 이 entry 의 상온 대표값과 10% 넘게 다르면 그 사실을 숫자로 밝힌다 — 곡선을 이 조건의 실측으로 읽지 않도록. */}
                {(() => {
                  const rt = material.elevated_temp.find((e) => e.temp <= 30) ?? material.elevated_temp[0];
                  const diffs: string[] = [];
                  for (const [k, cv, lab] of [['yield_strength', rt?.ys, 'σy'], ['uts', rt?.uts, 'UTS'], ['modulus', rt?.E, 'E']] as Array<[string, number | null | undefined, string]>) {
                    const rec = propValue(material, k);
                    if (typeof cv !== 'number' || rec == null || rec <= 0) continue;
                    const dev = Math.abs(cv - rec) / rec;
                    if (dev > 0.10) diffs.push(`${lab} ${tempCol(cv, k)} vs ${tempCol(rec, k)} (${Math.round(dev * 100)}%)`);
                  }
                  return diffs.length > 0 ? (
                    <p className="text-[10px] text-amber-700 mt-1" data-testid="temp-curve-condition-note">
                      {t('detail.tempCurve.conditionNote')} {diffs.join(' · ')}
                    </p>
                  ) : null;
                })()}
                <p className="text-[10.5px] mt-1"><Link href="/guide/ch7#7.4" className="text-accent hover:underline whitespace-nowrap">{lang === 'en' ? 'From temperature to service life →' : '온도에서 수명 어림하기 →'}</Link></p>
              </div>
            )}
            {/* R20: Creep rupture (log–log, one line per temperature) */}
            {material.creep_rupture && material.creep_rupture.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-foreground/70 mb-2 flex items-center gap-1">
                  <Thermometer className="w-3 h-3" />{t('detail.creep.title')}
                  <span className="ml-auto text-[10px] text-muted-foreground">{material.creep_rupture.length} {t('detail.creep.dataPts')}</span>
                </h3>
                <SuspenseRD fallback={<div className="h-[200px]" />}>
                  <CreepRuptureChart points={material.creep_rupture} height={200} />
                </SuspenseRD>
                <p className="text-[10px] text-muted-foreground mt-1">{t(/Nickel|Cobalt/.test(material.subcategory) && material.process !== 'LPBF' ? 'detail.creep.source' : 'detail.creep.sourceGeneric')} <Link href="/tools?calc=lmp" className="text-accent hover:underline whitespace-nowrap">{lang === 'en' ? 'Larson-Miller calculator →' : 'Larson-Miller 로 옮기기 →'}</Link></p>
                {material.process === 'LPBF' && <p className="text-[11px] text-amber-800 mt-1" data-testid="creep-lpbf"><b>{L('LPBF 에 그대로 쓰지 마세요.', 'Do not apply this to LPBF directly.')}</b>{L(' 같은 온도와 응력에서도 LPBF 재료는 열처리에 따라 훨씬 일찍 파단할 수 있습니다. ', ' At the same temperature and stress, LPBF material can rupture much earlier depending on its heat treatment. ')}<Link href="/guide/ch17#17.6" className="text-accent hover:underline">{L('17.6 고온 시험의 Inconel 718 예 →', '17.6 Inconel 718 example of high-temperature tests (Korean) →')}</Link></p>}
              </div>
            )}
            <div>
              <h3 className="text-xs font-semibold text-foreground/70 mb-2 flex items-center gap-1">
                <BookText className="w-3 h-3" />{t('detail.section.sources')}
                <span className="ml-auto text-[10px] font-normal text-muted-foreground">{sources.length}</span>
              </h3>
              <SourcesList sources={sources} />
            </div>
          </TabsContent>

          {/* Composition */}
          <TabsContent value="composition" className="p-4 space-y-4">
            <CompositionDisplay material={material} />
            {/* R161 — 유사 · 대체 재료 추천 + 각 추천 reason chip. Properties tab 에서 이동. */}
            {allMaterials && allMaterials.length > 0 && (
              <SimilarMaterialsCard
                material={material}
                allMaterials={allMaterials}
                onSelectMaterial={onSelectMaterial}
              />
            )}
            {/* R226j/E9 → R226k 이동 — 재료 선택 인사이트: 유사재료 카드 바로 아래(조성 탭), "어떤 경우 어떤 재료가 유리한가" (m.profiles.insight → selection-insights.json) */}
            {(() => {
              const ins = resolveInsights(material);
              if (!ins) return null;
              return (
                <details className="rounded-lg border-2 border-indigo-200 bg-indigo-50/40 p-3" open={isSecOpen('ins')} onToggle={(e) => toggleSec('ins', e.currentTarget.open)}>
                  <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none text-indigo-900">
                    <span className="flex items-center gap-1.5"><Lightbulb className="w-3.5 h-3.5" />{L('선택 인사이트 · ', 'Selection insight · ')}{lb(ins.title)}</span>
                    <span className="text-[10px] font-normal opacity-60">{ins.picks.length}{L(' 시나리오', ' cases')}</span>
                  </summary>
                  <div className="mt-2"><KoreanNotesNotice /></div>
                  <p className="text-[11px] mt-2 text-foreground/75 leading-relaxed"><TermText text={ins.intro} /></p>
                  <div className="mt-2 space-y-1.5">
                    {ins.picks.map((p, i) => {
                      const hit = insightPickMatches(material, p);
                      return (
                        <div key={i} className={`text-[11px] leading-relaxed rounded-md px-2 py-1.5 border ${hit ? 'bg-indigo-100 border-indigo-300' : 'bg-white/60 border-border/50'}`}>
                          <div className="flex items-baseline gap-1 flex-wrap">
                            <span className="text-foreground/60">{p.when}</span>
                            <span className={`font-bold ${hit ? 'text-indigo-800' : 'text-foreground'}`}>→ {p.use}</span>
                            {hit && <span className="text-[9px] font-bold text-indigo-700 border border-indigo-400 rounded px-1">{L('현재 재료', 'this material')}</span>}
                          </div>
                          <div className="text-foreground/70 mt-0.5">{p.why}</div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] mt-2 pt-1.5 border-t border-indigo-200 text-foreground/55">
                    <b>{L('출처', 'Source')}</b>: {ins.sources.join(' · ')}{L(' — 일반 관행 요약이며 개별 설계 검증을 대체하지 않음.', ' — a summary of common practice; it does not replace design verification.')}
                  </p>
                </details>
              );
            })()}
          </TabsContent>

          {/* Process */}
          <TabsContent value="process" className="p-4 space-y-3">
            <KoreanNotesNotice />
            {/* R112 — 공정 평가 3 종합 카드 (Machinability / Heat Treatment / Weldability). 각각 단일 카드로 통합 + 경고 색상. */}
            {(() => {
              // R226j/C6 — 절삭성은 m.profiles (stable_id 기반 빌드 스탬프) 조회 — 런타임 name-regex 없음.
              const mach = resolveMachinability(material);
              // R125 — Ceramic / Composite 에서 가공·HT 카드 hide (Si3N4 등 가공 불가 재료에 부적절한 카드 제거)
              // R226r — 열처리(조건)별 가공비 보정: ferrous 경화군은 htc 로 machining_cost_factor 상향 (경화=고비용)
              const machAdj = machinabilityConditionMult(material);
              const adjMcf = (material.machining_cost_factor != null && machAdj.applies)
                ? material.machining_cost_factor * machAdj.cost : material.machining_cost_factor;
              /* LPBF 재료의 가공비 배율은 합금을 가리지 않는 고정값(1.8)이라, 띄우면 잘 깎이는 알루미늄도 '매우 어려움' 이 된다. 열처리 배율도 실제 단계 수·분위기와 어긋난다. */
              const isLpbf = material.process === 'LPBF';
              const machCost = isLpbf ? null : machiningCostBand(adjMcf, material.category);
              // R226i — 폴리머는 금속 tool-life 모델 대신 카테고리 전용 정성 절삭성
              const polyMach = resolvePolymerMachinability(material);
              // R226j — 조건(variation)별 가공 노트 + 가족별 가공 가이드
              const condNote = resolveConditionNote(material);
              const machGuidance = resolveMachiningGuidance(material);
              const htCost = isLpbf ? null : htCostBand(material.ht_cost_factor, material.category);
              const cet = computeCET(material);
              const ce_iiw = computeCEIIW(material);
              const pcm = computePcm(material);
              const sch = computeSchaeffler(material);
              /* R173 — Metal 이고 weldability rating 있으면 (quantitative metric 없어도) 카드 표시.
                 AA 7075/Ti-6Al-4V/Inconel 718 등 비철금속이 CE_IIW 미적용이라 weldability 카드 누락 fix. */
              const hasWeldFallback = material.category === 'Metal' && !!material.weldability;
              if (!mach && !machCost && !polyMach && !htCost && !cet && !ce_iiw && !pcm && !sch && !hasWeldFallback) return null;
              const bandColor = (b: string) => ({
                easy: 'text-emerald-700 bg-emerald-50 border-emerald-300',
                normal: 'text-foreground bg-muted/40 border-border',
                hard: 'text-amber-700 bg-amber-50 border-amber-300',
                very_hard: 'text-rose-700 bg-rose-50 border-rose-300',
                low: 'text-emerald-700 bg-emerald-50 border-emerald-300',
                med: 'text-amber-700 bg-amber-50 border-amber-300',
                high: 'text-rose-700 bg-rose-50 border-rose-300',
              } as Record<string, string>)[b] || '';
              // Weldability — worst band 기준 (CE_IIW vs CET vs Pcm 중 가장 보수적)
              const weldBands = [ce_iiw?.band, cet?.band, pcm?.band].filter(Boolean) as string[];
              const weldWorst = weldBands.includes('high') ? 'high' : weldBands.includes('med') ? 'med' : weldBands.length ? 'low' : null;
              // R226k — HT 주의사항·합금별 용접 권고 (ID 조회; 구 인라인 name-regex 83블록 대체)
              const htGuidanceTexts = resolveHtGuidanceTexts(material);
              const weldGuidance = resolveWeldGuidance(material, !!weldWorst);
              // R226r — 용접성 rating 은 조성기반(조건무관)이나, 경화/시효/냉간 상태는 HAZ 연화 유발 → 조건별 HAZ 노트
              const weldCondNote = resolveWeldConditionNote(material);
              /* R113 + R152b — 3 카드 모두 collapsible (mobile 가독성). default: Machinability open · HT/Weld closed.
                 R152b: 폭 좁은 detail panel (좌측 floating popup 430px 또는 모바일) 에서 2-column 이 텍스트
                 wrap 으로 가독성 ↓ → 항상 1 column stack 으로 변경. */
              return (
                <div className="grid grid-cols-1 gap-3">
                  {/* 카드 1 — 절삭성 + 가공비 통합 (default open) */}
                  {/* R226v — 절삭성 데이터가 전무한 금속: pop>2.0 이면 "미확보" 명시 (1.0 표시가 '가공 용이'로 오독되던 문제),
                      pop≤2.0 이면 카드 자체 생략. 대상: AHSS 판재(TWIP/DP — 절삭 아닌 성형 재료)·전기강판·Nitinol 등. */}
                  {material.category === 'Metal' && !mach && !machCost && (material.popularity ?? 0) > 2.0 && (
                    <div className="rounded-lg border border-dashed border-border bg-muted/30 p-3 text-[11px] text-foreground/70 leading-relaxed">
                      <span className="font-semibold flex items-center gap-1.5 text-foreground/80"><Wrench className="w-3.5 h-3.5" />{L('Machinability · 절삭성', 'Machinability')}</span>
                      <p className="mt-1">{L(<>절삭성 등급 <b>데이터 미확보</b> — 등급이 없다는 뜻이며 "가공이 쉽다"는 뜻이 아닙니다. 판재 성형 전용 강재(AHSS 등)·전기강판처럼 절삭 등급이 통용되지 않는 재료이거나, 신뢰할 수 있는 출처를 아직 확보하지 못한 경우입니다.</>, <><b>No machinability rating on file</b>. This does not mean the material is easy to machine. Either ratings are not used for it (forming-only sheet such as AHSS, electrical steel) or no reliable source has been found yet.</>)}</p>
                    </div>
                  )}
                  {(mach || machCost || polyMach) && (
                    <details className={`rounded-lg border-2 p-3 ${bandColor((polyMach?.band || machCost?.band || mach?.band) as string)}`} open={isSecOpen('mach')} onToggle={(e) => toggleSec('mach', e.currentTarget.open)}>
                      <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none">
                        <span className="flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5" />{L('Machinability · 절삭성', 'Machinability')}</span>
                        <span className="text-[10px] font-normal opacity-70">
                          {mach && `${mach.rating}%`}{machCost && ` · ×${machCost.factor.toFixed(2)}`}{(mach || machCost) && ' · '}<b>{lb(polyMach?.label || machCost?.label || mach?.label || '')}</b>
                        </span>
                      </summary>
                      <div className="space-y-1.5 text-[12px] mt-2 pt-2 border-t border-current/15">
                        {mach && (
                          <div className="flex items-baseline justify-between gap-2">
                            <b>{L('절삭성 rating', 'Machinability rating')}</b>
                            <span className="font-mono">{mach.rating}% · <b>{lb(mach.label)}</b>{mach.conditionAdjusted && <span className="text-[10px] font-normal opacity-70">{L(' (연질 ', ' (soft condition ')}{mach.baseRating}%)</span>}</span>
                          </div>
                        )}
                        {/* R226r — 열처리 조건 보정 설명: 같은 합금이라도 어닐 vs 경화(Q&T/시효/냉간)로 가공성 상이 */}
                        {mach?.conditionAdjusted && (
                          <p className="text-[10px] leading-relaxed text-foreground/70">
                            {L(<>ⓘ 이 열처리 조건에서 경도↑ → 절삭성 {mach.baseRating}%→{mach.rating}% 보정 (가공비도 상향). 어닐/용체화 상태로 가공 후 열처리·연삭이 통상 순서.</>, <>ⓘ This heat treatment raises hardness, so the rating is adjusted {mach.baseRating}%→{mach.rating}% (machining cost goes up too). Normal practice is to machine in the annealed or solution-treated state, then heat-treat and grind.</>)}
                          </p>
                        )}
                        {machCost && (
                          <div className="flex items-baseline justify-between gap-2">
                            <b>{L('가공비 가중치', 'Machining cost factor')}</b>
                            <span className="font-mono">×{machCost.factor.toFixed(2)} · {L(machCost.detail, signedPct(machCost.factor))} · <b>{lb(machCost.label)}</b></span>
                          </div>
                        )}
                        {mach && <p className="text-[11px] leading-relaxed mt-1 text-foreground/80"><TermText text={mach.note} /></p>}
                        {machCost && machCost.band !== mach?.band && <p className="text-[11px] leading-relaxed text-foreground/80">{machCost.note}</p>}
                        {/* R226i — 폴리머 전용 정성 절삭성 (금속 rating/가공비 대신) */}
                        {polyMach && (
                          <div className="flex items-baseline justify-between gap-2">
                            <b>{L('절삭성 (정성)', 'Machinability (qualitative)')}</b>
                            <span className="font-mono"><b>{lb(polyMach.label)}</b></span>
                          </div>
                        )}
                        {polyMach && <p className="text-[11px] leading-relaxed mt-1 text-foreground/80"><TermText text={polyMach.note} /></p>}
                        {/* R226j — 조건(variation)별 가공 노트: 같은 합금이라도 HT 조건 entry(고유 ID)마다 다른 안내 */}
                        {condNote && (
                          <p className="text-[11px] leading-relaxed mt-1 pt-1.5 border-t border-current/10">
                            <b>{L(<>이 조건{material.heat_treatment ? ` (${material.heat_treatment})` : ''}:</>, <>This condition{material.heat_treatment ? ` (${material.heat_treatment})` : ''}:</>)}</b> {condNote}
                          </p>
                        )}
                        {/* R226j/C6 — 가공 주의사항/권장 방법: m.profiles.mach → machining-guidance.json (구 R175/R176/R177 인라인 name-regex 21블록 이관) */}
                        {machGuidance && (
                          <div className="mt-2 pt-2 border-t border-current/15">
                            <p className="text-[11px] font-semibold leading-relaxed mb-1">{L('⚠ 가공 주의사항 / 권장 방법:', '⚠ Machining cautions / recommended practice:')}</p>
                            <RecText className="text-[11px] leading-relaxed">{machGuidance}</RecText>
                          </div>
                        )}
                        {/* R226j — 출처는 콘텐츠 SSOT(process-profiles.json)에서 카테고리별 도출 */}
                        <p className="text-[10px] mt-2 pt-1.5 border-t border-current/10 text-foreground/60">
                          <b>{L('출처 / 기준', 'Source / basis')}</b>: {machinabilitySources(material).join(' · ')}{material.category !== 'Polymer' && machCost ? L(' · raw 단가 × cost factor = 가공 후 추정 단가 (vendor 견적과 ±20-30% 차이)', ' · raw price × cost factor = estimated machined price (within about ±20–30% of vendor quotes)') : ''}.
                        </p>
                      </div>
                    </details>
                  )}
                  {/* R140 — 카드 2: 재료명에 HT 가 이미 반영된 경우 alloy-specific 설명 표시.
                      예: "17-4 PH H900" → 1170 MPa peak strength + 482°C aged 1h + landing gear use case.
                      미매칭 (specific HT 없거나 generic alloy) 시 기존 HT 가중치 카드 표시. */}
                  {(() => {
                    // R226j — family 식별은 빌드 스탬프 m.profiles.ht (name-regex 스캔 제거)
                    const alloyHt = htAlloySpecificFor(material.name, material.heat_treatment, material.profiles?.ht);
                    if (alloyHt) {
                      const { family, description } = alloyHt;
                      return (
                        <details className="rounded-lg border-2 border-sky-300 bg-sky-50 p-3" open={isSecOpen('htc')} onToggle={(e) => toggleSec('htc', e.currentTarget.open)}>
                          <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none text-sky-800">
                            <span className="flex items-center gap-1.5"><Thermometer className="w-3.5 h-3.5" />Heat Treatment · {description.code}</span>
                            <span className="text-[10px] font-normal opacity-70">{family.familyName}</span>
                          </summary>
                          <div className="space-y-2 text-[12px] mt-2 pt-2 border-t border-sky-300/40">
                            {isLpbf && <LpbfHeatTreatment material={material} />}
                            {isLpbf && <p className="text-[10.5px] text-foreground/70 pt-1.5 border-t border-sky-300/40">{L(<>아래는 같은 이름의 열처리를 설명하는 <b>합금 계열의 일반 자료</b>입니다. 단조·주조재의 조건과 숫자가 섞여 있으니 이 재료의 값으로 쓰지 마세요.</>, <>The text below is <b>general information on the alloy family</b> for a heat treatment of the same name. It mixes in wrought and cast conditions, so do not use its numbers for this material.</>)}</p>}
                            <div className="font-semibold text-sky-900">{description.title}</div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wide text-sky-700/70 mb-0.5">{L('공정 / Process', 'Process')}</div>
                              <div className="text-[11px] font-mono leading-relaxed text-foreground/90 bg-white/60 rounded px-2 py-1">{description.process}</div>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wide text-sky-700/70 mb-0.5">{L('결과 물성 / Resulting', 'Resulting properties')}</div>
                              <div className="text-[11px] font-mono leading-relaxed text-foreground/90 bg-white/60 rounded px-2 py-1">{description.resulting}</div>
                            </div>
                            <div>
                              <div className="text-[10px] uppercase tracking-wide text-sky-700/70 mb-0.5">{L('적용 / Use case', 'Use case')}</div>
                              <div className="text-[11px] leading-relaxed text-foreground/80">{description.useCase}</div>
                            </div>
                            {description.caveat && (
                              <div className="rounded border border-amber-300 bg-amber-50 px-2 py-1.5">
                                <div className="text-[10px] uppercase tracking-wide text-amber-700 mb-0.5">{L('⚠ 주의 / Caveat', '⚠ Caveat')}</div>
                                <div className="text-[11px] leading-relaxed text-amber-900">{description.caveat}</div>
                              </div>
                            )}
                            {/* D8 확장(2026-09-22) — alloy-specific 카드가 있으면 AM 후처리·계열 HT 주의사항(htGuidanceTexts)이
                                통째로 사라지던 공백: Ti-6Al-4V (AM)·AlSi10Mg·718·K-500 처럼 조건 설명이 있는 AM 합금이 정작
                                후처리 절차(SR→HIP→STA 순서·분위기)를 못 받았다. 조건 설명 아래에 같은 텍스트를 붙인다. */}
                            {htGuidanceTexts.length > 0 && (
                              <div className="rounded border border-sky-300/60 bg-white/60 px-2 py-1.5">
                                <div className="text-[10px] uppercase tracking-wide text-sky-700/70 mb-0.5">{L('후처리 · 열처리 주의사항 / Post-process guidance', 'Post-process and heat-treatment guidance')}</div>
                                <RecText className="text-[11px] leading-relaxed">{htGuidanceTexts.join('\n\n')}</RecText>
                              </div>
                            )}
                            <p className="text-[10px] mt-2 pt-1.5 border-t border-sky-300/40 text-foreground/60">
                              <b>{L('출처', 'Source')}</b>: {description.source}
                              {htCost && L(` · HT 가공비 가중치: ×${htCost.factor.toFixed(2)} (${htCost.label})`, ` · HT cost factor: ×${htCost.factor.toFixed(2)} (${lb(htCost.label)})`)}
                            </p>
                          </div>
                        </details>
                      );
                    }
                    // Fallback: 기존 HT 가중치 카드 (specific HT 매칭 안 됨)
                    // R226v — htf 정확히 1.0 은 htCostBand 가 null (미산출 vs 진짜 불요 구분 불가·정보량 0).
                    //          단 HT 주의사항(htGuidanceTexts)이 있으면 가이드만으로 카드 유지 (Ti64 AM·AlSi10Mg 등 34건 손실 방지).
                    if (!htCost && htGuidanceTexts.length === 0) return null;
                    return (
                      <details className={`rounded-lg border-2 p-3 ${htCost ? bandColor(htCost.band) : 'border-border bg-muted/30'}`} open={isSecOpen('ht')} onToggle={(e) => toggleSec('ht', e.currentTarget.open)}>
                        <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none">
                          <span className="flex items-center gap-1.5"><Thermometer className="w-3.5 h-3.5" />{L('Heat Treatment · 열처리', 'Heat Treatment')}</span>
                          <span className="text-[10px] font-normal opacity-70">{htCost ? <>×{htCost.factor.toFixed(2)} · <b>{lb(htCost.label)}</b></> : <b>{L('주의사항', 'Cautions')}</b>}</span>
                        </summary>
                        <div className="space-y-1.5 text-[12px] mt-2 pt-2 border-t border-current/15">
                          {htCost && (
                            <div className="flex items-baseline justify-between gap-2">
                              <b>{L('HT 가중치', 'HT cost factor')}</b>
                              <span className="font-mono">×{htCost.factor.toFixed(2)} · {L(htCost.detail, signedPct(htCost.factor))} · <b>{lb(htCost.label)}</b></span>
                            </div>
                          )}
                          {(() => {
                            const f = htCost?.factor;
                            const atmosphere = f == null ? null : f >= 1.5 ? 'Vacuum / Inert gas (Ar/N₂)' : f >= 1.2 ? L('Inert gas 또는 controlled air', 'Inert gas or controlled air') : 'Air / open furnace';
                            const steps = f == null ? null : f >= 1.5 ? '3-5 step (solution → quench → multi-stage aging + HIP/coating)' : f >= 1.2 ? L('2 step (Q+T 또는 solution+aging)', '2 steps (Q+T or solution + aging)') : f >= 1.05 ? L('1 step (stress relief 또는 anneal)', '1 step (stress relief or anneal)') : 'None';
                            const hours = f == null ? null : f >= 1.5 ? '8-24h' : f >= 1.2 ? '4-8h' : f >= 1.05 ? '1-3h' : '0h';
                            const ksRef = f != null && f >= 1.2 ? L('KS D 0040 (열처리 일반) · KS D 3866 (구조용 강)', 'KS D 0040 (heat treatment, general) · KS D 3866 (structural steel)') : null;
                            return (
                              <>
                                {htCost && (
                                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] mt-1">
                                    <div><span className="text-foreground/60">{L('분위기:', 'Atmosphere:')}</span> <b>{atmosphere}</b></div>
                                    <div><span className="text-foreground/60">{L('총 시간:', 'Total time:')}</span> <b>{hours}</b></div>
                                    <div className="col-span-2"><span className="text-foreground/60">{L('단계:', 'Steps:')}</span> <b>{steps}</b></div>
                                  </div>
                                )}
                                {htCost && <p className="text-[11px] leading-relaxed mt-1 text-foreground/80">{htCost.note}</p>}
                                {/* R226k — HT 주의사항: m.profiles.htg / htc → ht-guidance.json (구 인라인 12블록 이관) */}
                                {htGuidanceTexts.length > 0 && (
                                  <div className={htCost ? 'mt-2 pt-2 border-t border-current/15' : ''}>
                                    <p className="text-[11px] font-semibold leading-relaxed mb-1">{L('⚠ 열처리 주의사항:', '⚠ Heat-treatment cautions:')}</p>
                                    <RecText className="text-[11px] leading-relaxed">{htGuidanceTexts.join('\n\n')}</RecText>
                                  </div>
                                )}
                                <p className="text-[10px] mt-2 pt-1.5 border-t border-current/10 text-foreground/60">
                                  <b>{L('출처 / 기준', 'Source / basis')}</b>: ASM Handbook Vol.4 Heat Treating{ksRef && ` · ${ksRef}`}{L(' · AMS spec (alloy 별)', ' · AMS spec (by alloy)')}{htCost ? L(' · 분위기/단계/시간은 factor 기반 휴리스틱 (vendor 견적 별도 필요)', ' · atmosphere, steps and time are estimated from the cost factor (get a vendor quote)') : ''}.
                                </p>
                              </>
                            );
                          })()}
                        </div>
                      </details>
                    );
                  })()}
                  {/* 카드 3 — 용접성 종합 (R173: 항상 펼침 + 비철금속도 qualitative weldability 표시).
                      R172 — `md:col-span-2` 제거: R152b 이전 2-col 디자인 잔재. 현재 grid-cols-1 만 사용.
                      R173: (1) 항상 `open` (Mach/HT 카드와 일관성 — 이전 high 일 때만 open 은 버그)
                            (2) ce_iiw/cet/pcm/sch 가 모두 null 인 Al/Cu/Ti/Mg/Ni-superalloy 같은 비철금속도
                                qualitative weldability (material.weldability) 표시 — 카드 누락 fix. */}
                  {(material.category === 'Metal' && (ce_iiw || cet || pcm || sch || material.weldability)) && (
                    <details className={`rounded-lg border-2 p-3 ${bandColor(weldWorst || (material.weldability === 'Poor' ? 'high' : material.weldability === 'Fair' ? 'med' : 'low'))}`} open={isSecOpen('weld')} onToggle={(e) => toggleSec('weld', e.currentTarget.open)}>
                      <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none">
                        <span className="flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5" />{L('Weldability · 용접성 종합', 'Weldability')}
                          {weldWorst === 'high' && <span className="text-rose-700">⚠</span>}
                          {!weldWorst && material.weldability === 'Poor' && <span className="text-rose-700">⚠</span>}
                        </span>
                        <span className="text-[10px] font-normal opacity-70">
                          {weldWorst === 'high' ? L('⚠ 위험', '⚠ High risk') : weldWorst === 'med' ? L('주의', 'Caution') : weldWorst === 'low' ? L('✓ 우수', '✓ Good') : material.weldability && `${material.weldability}`}
                          {(ce_iiw || cet || pcm || sch) ? ' · CE+CET+Pcm+Schaeffler' : ' · qualitative (handbook)'}
                        </span>
                      </summary>
                      <div className="space-y-1 text-[12px] mt-2 pt-2 border-t border-current/15">
                        {ce_iiw && (
                          <div className="flex items-baseline justify-between gap-2 py-0.5 border-b border-current/10">
                            <b>{L('CE_IIW (일반)', 'CE_IIW (general)')}</b>
                            <span className="font-mono">{ce_iiw.ce.toFixed(2)} · <b>{lb(ce_iiw.label)}</b></span>
                          </div>
                        )}
                        {cet && (
                          <div className="flex items-baseline justify-between gap-2 py-0.5 border-b border-current/10">
                            <b>CET (HSLA)</b>
                            <span className="font-mono">{cet.cet.toFixed(2)} · <b>{lb(cet.label)}</b></span>
                          </div>
                        )}
                        {cet && (() => {
                          const at = (d: number) => { const t = cetPreheatTemp(cet.cet, d); return t == null ? null : t <= 20 ? L('불요', 'none') : `${Math.round(t / 10) * 10} °C`; };
                          const t20 = at(20), t50 = at(50);
                          return t20 && t50 ? (
                            <p className="text-[10.5px] leading-relaxed text-foreground/70">{L(`예열 어림 (EN 1011-2, 수소 5 mL/100 g · 입열 1 kJ/mm): 판 20 mm ${t20} · 판 50 mm ${t50}. 판이 두껍고 수소가 많을수록 올라갑니다.`, `Preheat estimate (EN 1011-2, hydrogen 5 mL/100 g, heat input 1 kJ/mm): ${t20} at 20 mm plate, ${t50} at 50 mm. It rises with thickness and hydrogen.`)}</p>
                          ) : null;
                        })()}
                        {pcm && (
                          <div className="flex items-baseline justify-between gap-2 py-0.5 border-b border-current/10">
                            <b>{L('Pcm (저합금)', 'Pcm (low-alloy)')}</b>
                            <span className="font-mono">{pcm.pcm.toFixed(3)} · <b>{lb(pcm.label)}</b></span>
                          </div>
                        )}
                        {sch && (
                          <div className="flex items-baseline justify-between gap-2 py-0.5 border-b border-current/10">
                            <b>{L('Schaeffler (스테인리스)', 'Schaeffler (stainless)')}</b>
                            <span className="font-mono">Cr<sub>eq</sub>{sch.cr_eq.toFixed(1)} · Ni<sub>eq</sub>{sch.ni_eq.toFixed(1)} · <b>{sch.phase}</b></span>
                          </div>
                        )}
                        {/* R173 — 비철금속 fallback: ce_iiw/cet/pcm/sch 모두 null 이면 qualitative rating + alloy 별 권고 */}
                        {!ce_iiw && !cet && !pcm && !sch && material.weldability && (
                          <div className="flex items-baseline justify-between gap-2 py-0.5 border-b border-current/10">
                            <b>Weldability rating</b>
                            <span className="font-mono"><b>{material.weldability}</b> (ASM Vol.6 handbook)</span>
                          </div>
                        )}
                        {/* R226r — 조건(HT)별 HAZ 주의: 용접성 rating 은 조성기반(조건무관)이나 경화/시효/냉간 상태는 HAZ 연화 유발 */}
                        {weldCondNote && (
                          <div className="mt-2 pt-2 border-t border-current/15">
                            <p className="text-[11px] leading-relaxed text-foreground/80">
                              <b>{L(<>이 조건{material.heat_treatment ? ` (${material.heat_treatment})` : ''}:</>, <>This condition{material.heat_treatment ? ` (${material.heat_treatment})` : ''}:</>)}</b> {weldCondNote}
                            </p>
                          </div>
                        )}
                        {ce_iiw && <p className="text-[10.5px] leading-relaxed text-foreground/70 pt-1">{L('탄소당량은 조성으로만 셈한 균열 위험입니다. 조성이 상한(≤)으로 적힌 강은 그 상한으로 계산해 실제보다 높게 나옵니다. 성적서의 분석값으로 다시 셈하세요.', 'Carbon equivalent estimates cracking risk from composition alone. Where the composition is a maximum (≤), that maximum is used and the result is on the high side. Recalculate with the analysis on your mill certificate.')}</p>}
                        <div className="mt-2 pt-2 border-t-2 border-current/30">
                          <p className="text-[11px] font-semibold leading-relaxed mb-1">{L('권고 절차:', 'Recommended procedure:')}</p>
                          <RecText className="text-[11px] leading-relaxed">
                            {weldWorst === 'high' && L('⚠ 균열 위험이 높습니다. Pre-heat 200°C+ · low-H 용접봉 · interpass temp 통제 · PWHT 필수.', '⚠ High cracking risk. Preheat 200 °C or more, low-hydrogen electrodes, interpass temperature control and PWHT are required.')}
                            {weldWorst === 'med' && L('주의 필요. Pre-heat 100-200°C · 두꺼운 plate 에서 low-H 권장.', 'Take care. Preheat 100–200 °C; low-hydrogen electrodes recommended for thick plate.')}
                            {weldWorst === 'low' && (cet && cetPreheatTemp(cet.cet, 20) != null
                              ? L('✓ 얇은 판은 일반 절차로 용접합니다. 두꺼운 판은 위의 예열 어림을 확인하세요.', '✓ Thin plate welds with normal procedures. For thick plate, check the preheat estimate above.')
                              : L('✓ 일반 절차로 용접합니다. 두꺼운 판은 예열이 필요한지 따로 확인하세요.', '✓ Normal procedures work. For thick plate, check separately whether preheat is needed.'))}
                          </RecText>
                          {/* R226k — 합금별 용접 권고: m.profiles.wg → welding-guidance.json (구 인라인 71블록 이관; nonferrous 는 CE 지표 없을 때만).
                              W20 — 텍스트는 계열 공통 + 이 재료 grade 전용(by_grade) 이 이미 합쳐져 형제 grade 는 표시되지 않음. */}
                          {weldGuidance && (
                            <div className="mt-2">
                              <RecText className="text-[11px] leading-relaxed">{weldGuidance}</RecText>
                            </div>
                          )}
                          {sch && <p className="text-[11px] leading-relaxed text-foreground/80 mt-1"><TermText text={sch.note} /></p>}
                          <p className="text-[10px] mt-2 pt-1.5 border-t border-current/10 text-foreground/60">
                            <b>{L('출처 / 기준', 'Source / basis')}</b>: {(ce_iiw || cet || pcm || sch) ? 'IIW Doc IX-535-67 (CE_IIW) · IIW IX-1086-87 (CET, Thyssen) · JIS (Pcm, Ito-Bessyo 1969) · AWS A3.0 / Schaeffler 1949 · ASM Vol.6 Welding' : 'ASM Vol.6 Welding · AWS D1.2 (Al) / D1.6 (stainless) / D17.1 (aerospace) · Handbook qualitative rating'}
                          </p>
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              );
            })()}

            {/* H6 E15: Corrosion 카드 — 용접성 다음 위치 + 기본 접힘 (사용자 지시).
                그룹 SSOT(빌드 스탬프 profiles.corr → corrosion-guidance.json) · 매체 6축 고정
                (대기·해수·염수·염화물·강산·약산·알칼리) · 단일 등급이 모드별 취약(Cl-SCC·공식·입계)을
                가리지 않도록 모드 캐비엇 병기. 역할 분리: 이 카드=성격/취약 모드 · 코팅 카드=표면 대책. */}
            {(() => {
              const cp = resolveCorrosionPlan(material);
              if (!cp) return null;
              /* E15n — 폴리머는 전기화학 부식이 없으므로 카드 자체를 "내약품성" 으로 명명하고
               * 금속식 매체(대기/해수/염수/강산/약산/알칼리) 축 표를 표시하지 않는다 (사용자 지시).
               * 수지별 실판정은 개별 노트({t,src})와 재질×약품 매트릭스 원칙이 담당. */
              const isPolymerChem = cp.groupKey === 'polymer';
              return (
                <details className="rounded-lg border-2 border-cyan-300 bg-cyan-50/40 p-3" open={isSecOpen('corr')} onToggle={(e) => toggleSec('corr', e.currentTarget.open)}>
                  <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none text-cyan-900">
                    <span className="flex items-center gap-1.5"><FlaskConical className="w-3.5 h-3.5" />{isPolymerChem ? L('Chemical Resistance · 내약품성', 'Chemical Resistance') : L(`Corrosion · 내식성 — ${cp.group.title}`, `Corrosion — ${lb(cp.group.title)}`)}</span>
                    <span className="text-[10px] font-normal opacity-70">
                      {cp.rating ?? ''}{cp.pren ? ` · PREN ≈ ${cp.pren.value}` : ''} ▸
                    </span>
                  </summary>
                  <div className="mt-2 pt-2 border-t border-cyan-600/15">
                    <p className="text-[11px] font-semibold text-cyan-800 mb-1 flex items-center gap-2 flex-wrap">
                      {cp.rating && <span className="text-[9px] px-1 rounded bg-cyan-600/15 text-cyan-800 border border-cyan-600/30">{L('종합 ', 'Overall ')}{cp.rating}</span>}
                      {cp.pren && (
                        <span
                          className="text-[9px] px-1 rounded bg-cyan-600/15 text-cyan-800 border border-cyan-600/30"
                          title={L(`PREN = Cr + 3.3·Mo + 16·N — 염화물 공식(pitting) 저항 지표.${cp.pren.nMissing ? ' N 조성 미기재 → 0 가정(하한값).' : ''}`, `PREN = Cr + 3.3·Mo + 16·N — index of resistance to chloride pitting.${cp.pren.nMissing ? ' N is not listed, so 0 is assumed (lower bound).' : ''}`)}
                        >
                          PREN ≈ {cp.pren.value}{cp.pren.nMissing ? L(' (N=0 하한)', ' (N=0, lower bound)') : ''} · {lb(prenBand(cp.pren.value))}
                        </span>
                      )}
                    </p>
                    {/* H6 E15c/E15f/E15h — 합금 개별 노트(텍스트가 합금 지정으로 시작 — 라벨 불요) + 노트별 출처 */}
                    {cp.alloyNote && (
                      <p className="text-[10.5px] leading-snug mb-1.5 rounded bg-cyan-600/10 border border-cyan-600/25 px-1.5 py-1">
                        <span className="text-foreground/85">{cp.alloyNote.t}</span>{' '}
                        <span className="text-[9px] text-foreground/45 whitespace-nowrap">{L('— 출처: ', '— Source: ')}{cp.alloyNote.src}</span>
                      </p>
                    )}
                    <p className="text-[10px] text-foreground/75 mb-1.5 leading-relaxed">{cp.group.intro}</p>
                    {/* E15i — 합금 보정 적용 표 (그룹 기본과 다른 축은 원값→보정값·근거 병기).
                        E15n — 폴리머는 축 표 비표시: 수용액 매체 축은 금속 프레임 — 수지는 노트·매트릭스 원칙으로. */}
                    <div className="space-y-0.5 mb-1.5">
                      {!isPolymerChem && cp.media.map((md, i) => {
                        const v = VERDICT_LABEL[md.verdict];
                        return (
                          <p key={i} className="text-[10.5px] leading-snug">
                            <span className="text-foreground/80">{lb(md.env)}</span>
                            {' — '}<b className={v.cls}>{lb(v.label)}</b>
                            {md.adj && (
                              <span className="text-[9px] text-cyan-800 bg-cyan-600/10 rounded px-1 ml-1 whitespace-nowrap" title={L(`그룹 기본 ${VERDICT_LABEL[md.adj.from].label} → ${v.label} · ${md.adj.why} (${md.adj.src})`, `Group default ${lb(VERDICT_LABEL[md.adj.from].label)} → ${lb(v.label)} · ${md.adj.why} (${md.adj.src})`)}>
                                {L('합금 보정: ', 'Alloy-adjusted: ')}{lb(VERDICT_LABEL[md.adj.from].label)}→{lb(v.label)}
                              </span>
                            )}
                            {/* 보정 시 그룹 원주석은 숨김(타 합금 언급으로 모순 가능) — 보정 사유·출처만 표기 */}
                            {!md.adj && md.note && <span className="text-muted-foreground"> · {md.note}</span>}
                            {md.adj && <span className="text-[9px] text-foreground/45"> · {md.adj.why} — {md.adj.src}</span>}
                          </p>
                        );
                      })}
                    </div>
                    {cp.group.modes.length > 0 && (
                      <div className="space-y-0.5 border-t border-cyan-600/15 pt-1.5">
                        {cp.group.modes.map((mo, i) => {
                          const r = RISK_LABEL[mo.risk];
                          return (
                            <p key={i} className="text-[10.5px] leading-snug">
                              <span className={mo.risk === 'high' ? 'text-rose-700' : 'text-foreground/80'}>{mo.risk === 'high' ? '⚠ ' : ''}{mo.mode}</span>
                              {L(' — 위험도 ', ' — risk ')}<b className={r.cls}>{lb(r.label)}</b>
                              {mo.note && <span className="text-muted-foreground"> · {mo.note}</span>}
                            </p>
                          );
                        })}
                      </div>
                    )}
                    {cp.group.caution && <p className="text-[10px] text-amber-700 mt-1.5">⚠ {cp.group.caution}</p>}
                    {cp.conditionNotes.map((n, i) => <p key={i} className="text-[10px] text-amber-700 mt-1">⚠ {n}</p>)}
                    {/* E15n' — 폴리머엔 비표시: 도금·아노다이즈는 금속 표면 대책 (역할 분리 포인터는 금속 전용) */}
                    {!isPolymerChem && <p className="text-[10px] text-foreground/60 mt-1.5">{L(<>표면 대책(도금·아노다이즈 등)은 아래 <b>권장 후공정</b> 카드 참조.</>, <>For surface protection (plating, anodizing, …) see the <b>recommended post-processing</b> card below.</>)}</p>}
                    <p className="text-[9px] text-muted-foreground mt-1.5 pt-1 border-t border-cyan-600/15"><b>{L('출처', 'Source')}</b>: {cp.group.sources.join(' · ')}{L(' — 일반 관행 요약, 설계 검증 대체 불가.', ' — a summary of common practice, not design verification.')}</p>
                  </div>
                </details>
              );
            })()}

            {/* R113 — Polymer 한정 카드 (Flame UL94 / UV / Moisture / Tg / HDT). Metal/Ceramic/Composite hide. */}
            {material.category === 'Polymer' && (() => {
              const meta = material.meta || {};
              const flame = meta.flame_ul94;
              const uv = meta.uv_resistance;
              const moisture = meta.moisture_24h;
              const tg = material.ranges?.glass_transition_temp?.typical;
              const hdt = material.ranges?.hdt_182?.typical;
              if (!flame && !uv && moisture == null && tg == null && hdt == null) return null;
              const flameColor = flame === 'V-0' ? 'text-emerald-700 bg-emerald-50 border-emerald-300'
                : flame === 'V-1' ? 'text-emerald-600 bg-emerald-50 border-emerald-200'
                : flame === 'V-2' ? 'text-amber-700 bg-amber-50 border-amber-300'
                : 'text-rose-700 bg-rose-50 border-rose-300';
              const uvColor = uv === 'Excellent' ? 'text-emerald-700' : uv === 'Good' ? 'text-emerald-600' : uv === 'Fair' ? 'text-amber-700' : 'text-rose-700';
              const moistColor = (moisture ?? 0) < 0.5 ? 'text-emerald-700' : (moisture ?? 0) < 1.5 ? 'text-amber-700' : 'text-rose-700';
              return (
                <details open={isSecOpen('poly')} onToggle={(e) => toggleSec('poly', e.currentTarget.open)} className="rounded-lg border-2 border-violet-300 bg-violet-50/50 p-3">
                  <summary className="text-[12px] font-bold flex items-center justify-between cursor-pointer select-none list-none text-violet-900">
                    <span className="flex items-center gap-1.5"><FlaskConical className="w-3.5 h-3.5" />Polymer-specific Properties</span>
                    <span className="text-[10px] font-normal opacity-70">UL94 · UV · Moisture · Tg · HDT</span>
                  </summary>
                  <div className="space-y-1.5 text-[12px] mt-2 pt-2 border-t border-violet-300/50">
                    {flame && (
                      <div className="flex items-baseline justify-between gap-2 p-1.5 rounded border">
                        <b className="text-foreground/80">{L('난연성 UL94', 'Flammability UL94')}</b>
                        <span className={`px-1.5 py-0.5 rounded text-[11px] font-mono border ${flameColor}`}>{flame}</span>
                      </div>
                    )}
                    {uv && (
                      <div className="flex items-baseline justify-between gap-2">
                        <b className="text-foreground/80">{L('UV 내성', 'UV resistance')}</b>
                        <span className={`text-[11px] font-mono ${uvColor}`}>{uv}</span>
                      </div>
                    )}
                    {moisture != null && (
                      <div className="flex items-baseline justify-between gap-2">
                        <b className="text-foreground/80">{L('수분 흡수 (24h, dry as molded)', 'Moisture absorption (24 h, dry as molded)')}</b>
                        <span className={`text-[11px] font-mono ${moistColor}`}>{moisture}%</span>
                      </div>
                    )}
                    {tg != null && (
                      <div className="flex items-baseline justify-between gap-2">
                        <b className="text-foreground/80">Glass Transition Tg</b>
                        <span className="text-[11px] font-mono">{tg}°C</span>
                      </div>
                    )}
                    {hdt != null && (
                      <div className="flex items-baseline justify-between gap-2">
                        <b className="text-foreground/80">HDT @ 1.82 MPa</b>
                        <span className="text-[11px] font-mono">{hdt}°C</span>
                      </div>
                    )}
                    <p className="text-[10px] mt-2 pt-1.5 border-t border-violet-300/30 text-foreground/60">
                      <b>{L('출처 / 기준', 'Source / basis')}</b>: UL94 (Flame), ISO 4892 (UV), ISO 62 (Moisture 24h DAM), ISO 11357 (Tg DSC), ISO 75-A (HDT 1.82 MPa). {L('polymers-data 19종 vendor handbook + 94종 family typical.', '19 polymers from vendor handbooks, 94 from family typical values.')}
                    </p>
                  </div>
                </details>
              );
            })()}

            {/* R76 → R87 — History·개발 스토리. R174: 기본 접힘 (collapse) — 사용자 요청.
                긴 story 가 detail panel 의 상단 영역을 차지하던 issue 해소. 클릭 시만 펼침. */}
            {(material.story || material.story_v2 || material.industry_note) && (
              <details className="rounded border p-3" style={{ background: `${famColor}10`, borderColor: `${famColor}55` }} open={isSecOpen('story')} onToggle={(e) => toggleSec('story', e.currentTarget.open)}>
                <summary className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none" style={{ color: famColor }}>
                  <BookText className="w-3.5 h-3.5" />
                  {t('detail.history') || 'History · 개발 스토리'}
                  <span className="ml-auto text-[10px] font-normal opacity-60">{L('▸ 클릭하여 펼침', '▸ click to expand')}</span>
                </summary>
                {material.industry_note && (() => {
                  /* R217 — industry_note 가독성: '<규격 designations> — <설명>' 구조를 분리.
                     규격 코드(UNS/EN/AMS/별칭)는 mono chip, 설명은 prose. em-dash 없으면 통째로 prose. */
                  const note = material.industry_note;
                  const split = note.indexOf(' — ');
                  const designations = split > 0 ? note.slice(0, split) : '';
                  const desc = split > 0 ? note.slice(split + 3) : note;
                  return (
                    <div className="mt-2">
                      <div className="flex items-center gap-1 text-[10.5px] font-semibold mb-1.5" style={{ color: famColor }}>
                        <span>📌</span><span>{t('detail.history.standard') || 'Industry standard'}</span>
                      </div>
                      {designations && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {designations.split(' / ').map((d, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap" style={{ background: `${famColor}1f`, color: famColor }}>{d.trim()}</span>
                          ))}
                        </div>
                      )}
                      <p className="text-[11.5px] text-foreground/80 leading-relaxed whitespace-pre-wrap"><TermText text={desc} /></p>
                    </div>
                  );
                })()}
                {/* R226t/E13 — v2 구조화 스토리 (sections+timeline) 우선, 없으면 legacy blob 문단 */}
                {material.story_v2?.sections ? (() => {
                  const SEC_LABEL: Record<string, string> = {
                    hook: '', origin: L('개발 배경', 'Origin'), breakthrough: L('기술적 돌파', 'Breakthrough'), adoption: L('최초 적용·확산', 'First use and spread'), today: L('오늘날', 'Today'), fun_fact: L('여담', 'Side note'),
                  };
                  const ORDER = ['hook', 'origin', 'breakthrough', 'adoption', 'today', 'fun_fact'] as const;
                  const secs = material.story_v2.sections;
                  const tl = material.story_v2.timeline;
                  return (
                    <div className="mt-2 space-y-2.5 text-[11.5px] text-foreground/85 leading-relaxed">
                      {secs.hook && <p className="font-semibold text-foreground/95 italic"><StoryLinkedText text={secs.hook} map={wikiAutolink} byKey={wikiLookups?.byKey ?? null} selfKey={material.story_key} onSelectMaterial={onSelectMaterial} /></p>}
                      {tl && tl.length > 0 && (
                        <div className="rounded border px-2 py-1.5 space-y-1" style={{ borderColor: `${famColor}40`, background: `${famColor}0a` }}>
                          {tl.map((e, i) => (
                            <div key={i} className="flex gap-2 text-[10.5px] leading-snug">
                              <span className="font-mono font-bold whitespace-nowrap" style={{ color: famColor }}>{e.year}</span>
                              <span className="text-foreground/80">{e.event}{typeof e.ref === 'number' && <sup className="opacity-60"> [{e.ref}]</sup>}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {ORDER.filter((k) => k !== 'hook' && secs[k]).map((k) => (
                        <div key={k}>
                          <p className="text-[10px] font-semibold uppercase tracking-wide mb-0.5" style={{ color: famColor }}>{SEC_LABEL[k]}</p>
                          <p className="whitespace-pre-wrap"><StoryLinkedText text={secs[k] as string} map={wikiAutolink} byKey={wikiLookups?.byKey ?? null} selfKey={material.story_key} onSelectMaterial={onSelectMaterial} /></p>
                        </div>
                      ))}
                    </div>
                  );
                })() : material.story && (
                  <div className="mt-2 space-y-2 text-[11.5px] text-foreground/85 leading-relaxed">
                    {material.story.split('\n\n').map((para, i) => (
                      <p key={i} className="whitespace-pre-wrap"><StoryLinkedText text={para} map={wikiAutolink} byKey={wikiLookups?.byKey ?? null} selfKey={material.story_key} onSelectMaterial={onSelectMaterial} /></p>
                    ))}
                  </div>
                )}
                <LineageLink storyKey={material.story_key} color={famColor} />
                {Array.isArray(material.story_refs) && material.story_refs.length > 0 && (
                  <div className="mt-2 pt-2 border-t" style={{ borderColor: `${famColor}33` }}>
                    <p className="text-[10px] font-semibold mb-1" style={{ color: famColor }}>{L('출처 · References', 'References')}</p>
                    <ul className="text-[10px] text-foreground/65 space-y-0.5 leading-snug list-disc list-inside">
                      {material.story_refs.map((r, i) => (
                        <li key={i} className="whitespace-pre-wrap"><RefText text={String(r)} /></li>
                      ))}
                    </ul>
                  </div>
                )}
              </details>
            )}
            {/* R227/E14 — "함께 언급되는 재료"(위키 backlink) — 개발 배경(스토리) 바로 아래(공정 탭). 물성 거리와 다른 서술축. */}
            {allMaterials && allMaterials.length > 0 && (
              <WikiBacklinksCard
                material={material}
                allMaterials={allMaterials}
                lookups={wikiLookups}
                onSelectMaterial={onSelectMaterial}
              />
            )}
            {/* R148 / R161 — 유사 · 대체 재료 추천 Composition tab 으로 이동. 여기는 빈 자리. */}
            {material.aliases && material.aliases.length > 0 && (() => {
              /* E5 (H6 W4-3a) — UNS 를 다른 별칭과 분리. UNS 는 조성으로 정의된 '같은 합금' 보증이고,
                 나머지는 지역 규격명·상품명·근사대응('≈')이라 신뢰도가 다르다 — 같은 모양으로 늘어놓지 않는다. */
              const { uns, equivalent, approx } = splitDesignations(material.aliases);
              return (
                <Field label="Designations / a.k.a. (ISO·ASTM·JIS·DIN·KS·UNS)">
                  <div className="flex flex-col gap-1.5">
                    {uns.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className="text-[9px] px-1 py-0.5 rounded font-semibold tracking-wide"
                          style={{ color: SPEC_ORG_META.UNS.color, background: SPEC_ORG_META.UNS.bg }}
                          title={L(SPEC_ORG_META.UNS.description, 'Unified Numbering System — one alloy number across standards (Sxxxxx stainless, Nxxxxx Ni, …)')}
                        >UNS</span>
                        {uns.map((u) => (
                          <span
                            key={u}
                            className="text-[10px] px-1.5 py-0.5 rounded font-mono border"
                            style={{ color: SPEC_ORG_META.UNS.color, background: SPEC_ORG_META.UNS.bg, borderColor: SPEC_ORG_META.UNS.color + '55' }}
                            title={L('Unified Numbering System — 조성으로 정의된 합금 통일 번호', 'Unified Numbering System — an alloy number defined by composition')}
                          >{u}</span>
                        ))}
                      </div>
                    )}
                    {equivalent.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {equivalent.map((a) => (
                          <span key={a} className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border/40 font-mono" title={L('같은 합금의 다른 규격 표기', 'The same alloy in another standard')}>{a}</span>
                        ))}
                      </div>
                    )}
                    {/* E6 (H6 W4-3b) — '≈' 는 같은 합금이 아니다. 회색 배지로 나란히 놓으면
                        "A36 = SS400" 으로 읽힌다 — 치환 판단이 걸린 정보라 갈라서 표기한다. */}
                    {approx.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 pt-0.5 border-t border-border/30">
                        <span
                          className="text-[9px] px-1 py-0.5 rounded font-semibold bg-orange-100 text-orange-800 border border-orange-300"
                          title={L('근사 대응 — 조성·보증치가 비슷하지만 동일 규격이 아닙니다. 치환하려면 해당 규격 원문을 확인하세요.', 'Approximate equivalent — similar composition and guaranteed values, but not the same specification. Check the standard before substituting.')}
                        >{L('≈ 근사', '≈ approx.')}</span>
                        {approx.map((a) => (
                          <span
                            key={a}
                            className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-orange-50 text-orange-900 border border-orange-200"
                            title={L('근사 대응 — 같은 합금이 아닙니다. 조성·보증 최소값이 다를 수 있어 그대로 치환하면 안 됩니다.', 'Approximate equivalent — not the same alloy. Composition and guaranteed minimums can differ, so do not substitute directly.')}
                          >{a}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </Field>
              );
            })()}
            {material.families && material.families.length > 0 && (
              <Field label="Families">
                <div className="flex flex-wrap gap-1">
                  {material.families.map((f) => (
                    <span key={f} className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/30">{f}</span>
                  ))}
                </div>
              </Field>
            )}
            {material.heat_treatment && (() => {
              /* R140 — alloy-specific HT 우선, 없으면 generic glossary. R226j — ID 기반 family. */
              const alloyHt = htAlloySpecificFor(material.name, material.heat_treatment, material.profiles?.ht);
              const g = htGlossaryFor(material.heat_treatment);
              return (
                <Field label="Condition / heat treatment">
                  <span>{nt(material.heat_treatment)}</span>
                  {alloyHt && material.process !== 'LPBF' ? (
                    <span
                      className="ml-1.5 text-[10px] text-sky-700 italic"
                      title={L(`${alloyHt.description.title}\n공정: ${alloyHt.description.process}\n결과: ${alloyHt.description.resulting}\n적용: ${alloyHt.description.useCase}${alloyHt.description.caveat ? `\n⚠ ${alloyHt.description.caveat}` : ''}\n출처: ${alloyHt.description.source}`, `${alloyHt.description.title}\nProcess: ${alloyHt.description.process}\nResult: ${alloyHt.description.resulting}\nUse: ${alloyHt.description.useCase}${alloyHt.description.caveat ? `\n⚠ ${alloyHt.description.caveat}` : ''}\nSource: ${alloyHt.description.source}`)}
                    >— {alloyHt.description.title}</span>
                  ) : g ? (
                    <span className="ml-1.5 text-[10px] text-muted-foreground italic" title={g.short}>— {L(g.effect, g.effectEn)}</span>
                  ) : null}
                </Field>
              );
            })()}
            {(material.corrosion_resistance || material.machinability || material.weldability) && (
              <Field label="Fabrication & durability">
                <div className="space-y-0.5 text-[11px]">
                  {material.corrosion_resistance != null && material.corrosion_resistance !== '' && <div>Corrosion: <span className="font-medium text-foreground">{String(material.corrosion_resistance)}</span> <Link href="/guide/ch3#3.2" className="text-accent hover:underline whitespace-nowrap">{lang === 'en' ? 'By environment →' : '환경별 적합 합금 →'}</Link></div>}
                  {material.machinability && !resolveMachinability(material) && <div>Machinability: <span className="font-medium text-foreground">{material.machinability}</span></div>}
                  {material.weldability && material.profiles?.weld !== 'ce' && <div>Weldability: <span className="font-medium text-foreground">{material.weldability}</span></div>}
                </div>
              </Field>
            )}
            <Field label="Process">
              <div className="flex flex-wrap items-center gap-1">
                {processes.length ? processes.map(p => (
                  <Badge key={p} variant="secondary" className="bg-accent/10 text-accent border-accent/30">{p}</Badge>
                )) : <span className="text-muted-foreground italic">Not available</span>}
                {/* W4-5 — 공정을 알려주고 끝내지 않는다. AM 은 방향·후처리에 따라 물성이 갈리므로
                    "무엇을 조심해야 하는지" 로 가는 길을 붙인다. */}
                {processes.length > 0 && (
                  <Link href="/guide/ch11" className="text-[10px] text-accent hover:underline whitespace-nowrap" title={L('AM(적층제조) 특화 주의사항 — 빌드 방향·후처리·이방성', 'AM-specific cautions — build direction, post-processing, anisotropy (Korean)')}>
                    {L('공정 주의사항 →', 'Process cautions →')}
                  </Link>
                )}
                {material.process === 'LPBF' && (
                  <Link href="/guide/ch14" className="text-[10px] text-accent hover:underline whitespace-nowrap">{L('합금별 열처리 →', 'Heat treatment by alloy →')}</Link>
                )}
              </div>
            </Field>
            <Field label="Manufacturer / Vendor">{manufacturers.length ? manufacturers.join(', ') : '—'}</Field>
            {material.machines && material.machines.length > 0 && <Field label="Machines">{material.machines.join(', ')}</Field>}
            {/* F2 (2026-09-20) — 'Heat treatments' 목록 블록(meta.heat_treatments)은 초기 커밋부터 있었지만 그 키를 가진
                재료가 한 건도 없어 한 번도 렌더되지 않았다. any 를 걷어내자 드러나 삭제 — 열처리 설명은 HT 가이드 카드가 담당. */}
            {meta.applications && <Field label="Applications">{nt(String(meta.applications))}</Field>}
            {/* W4-2b (C-4) — 복합재 적층 정보. 섬유 체적분율·적층 방향이 바뀌면 같은 소재라도
                물성이 통째로 달라진다(UD 0° 와 quasi-iso 는 다른 재료에 가깝다). 데이터는 있는데
                표시가 없어서, 표의 숫자가 **어느 적층 기준인지** 알 수 없었다. */}
            {(meta.fiber_vf != null || meta.ply_direction) && (
              <Field label={L('Layup / 적층', 'Layup')}>
                <span className="flex flex-wrap items-center gap-2">
                  {meta.fiber_vf != null && (
                    <span className="text-[11px]" title={L('섬유 체적분율 (Vf) — 이 값이 다르면 강성·강도가 비례해 달라집니다.', 'Fiber volume fraction (Vf) — stiffness and strength scale with it.')}>
                      Vf <b className="font-mono">{(meta.fiber_vf * 100).toFixed(0)}%</b>
                    </span>
                  )}
                  {meta.ply_direction && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-mono" title={L('적층 방향 — 표의 물성은 이 방향 기준입니다. 방향이 다르면 값이 크게 달라집니다.', 'Ply direction — the listed properties are for this direction. Other directions differ greatly.')}>
                      {meta.ply_direction}
                    </span>
                  )}
                </span>
              </Field>
            )}
            {/* W4-2b (C-3) — 재료 자체의 한계·주의. 세라믹의 열충격 한계·지르코니아 저온열화처럼
                "이 값을 쓸 때 걸리는 조건" 이라, 물성표만 보고 고르면 놓치는 정보다. */}
            {meta.limitations && (
              <div className="mt-2 rounded border border-amber-400/40 bg-amber-50/60 p-2 text-[11px] leading-relaxed">
                <b className="text-amber-700">{L('⚠ 사용 한계 · 주의:', '⚠ Limits and cautions:')}</b> {nt(meta.limitations)}
              </div>
            )}
            {(meta.anisotropy || meta.anisotropic) && (
              <div className={`mt-2 rounded border p-2 text-[12px] leading-relaxed ${meta.anisotropy_reduced ? 'border-emerald-400/40 bg-emerald-50/60' : 'border-amber-400/40 bg-amber-50/60'}`}>
                <b className={meta.anisotropy_reduced ? 'text-emerald-700' : 'text-amber-700'}>{meta.anisotropy_reduced ? L('ℹ HIP 처리 — 이방성 감소:', 'ℹ HIP — reduced anisotropy:') : L('⚠ AM 이방성 주의:', '⚠ AM anisotropy:')}</b> {(meta.anisotropy_note && nt(meta.anisotropy_note) || L('빌드 방향(가로 XY · 세로 Z)에 따라 항복·연신·피로가 다릅니다. 데이터시트의 방향과 열처리 조건을 확인하세요.', 'Yield, elongation and fatigue depend on build direction (horizontal XY, vertical Z). Check the direction and heat treatment in the datasheet.'))}
              </div>
            )}
            {meta.directions && (
              <div className="mt-2 rounded border border-border p-2 text-[11.5px]" data-testid="directions">
                <p className="font-semibold mb-1">{L('방향별 값 ', 'Values by direction ')}<span className="font-normal text-muted-foreground">{L('(제조사 자료의 가운데값)', '(median of manufacturer data)')}</span></p>
                <table className="w-full">
                  <thead><tr className="text-muted-foreground"><th className="text-left font-normal">{L('당기는 방향', 'Pull direction')}</th><th className="text-right font-normal">{L('항복 MPa', 'Yield MPa')}</th><th className="text-right font-normal">{L('인장 MPa', 'UTS MPa')}</th><th className="text-right font-normal">{L('연신 %', 'Elongation %')}</th></tr></thead>
                  <tbody>
                    {([['xy', L('가로 (XY)', 'Horizontal (XY)')], ['z', L('세로 (Z, 쌓는 방향)', 'Vertical (Z, build direction)')]] as const).map(([k, label]) => {
                      const d = meta.directions?.[k];
                      return d && (
                        <tr key={k} className="border-t border-border/30"><td className="py-0.5">{label}</td>{[d.ys, d.uts, d.el].map((v, i) => <td key={i} className="text-right font-mono">{v == null ? '—' : i < 2 ? Math.round(v) : v}</td>)}</tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="text-[10.5px] text-muted-foreground mt-1">{L('장비와 층 두께가 다른 자료가 섞여 있어 두 줄의 차이가 모두 방향 때문은 아닙니다. 같은 자료 안의 방향 차이는 출처에서 확인하세요. 물성 탭의 대표값은 다른 자료까지 묶은 값이라 이 표와 다를 수 있습니다.', 'The data come from different machines and layer thicknesses, so direction does not explain the whole gap. Check the source for a comparison within one dataset. The Properties tab pools more data and can differ from this table.')}</p>
              </div>
            )}
            {meta.datasheets && (
              <details open className="mt-2 rounded border border-border p-2 text-[11px]" data-testid="datasheets">
                <summary className="font-semibold cursor-pointer select-none">{L(<>이 상태에 묶인 제조사 자료 {meta.datasheets.length}건 </>, <>{meta.datasheets.length} manufacturer datasheets for this condition </>)}<span className="font-normal text-muted-foreground">{L('— 열처리와 값을 여기서 확인하세요', '— check the heat treatment and values here')}</span></summary>
                <div className="overflow-auto max-h-72 mt-1">
                  <table className="w-full">
                    <thead><tr className="text-muted-foreground text-left"><th className="font-normal pr-2">{L('장비 · 층 두께', 'Machine · layer')}</th><th className="font-normal pr-2">{L('자료가 적은 열처리', 'Heat treatment as stated')}</th><th className="font-normal text-right pr-2">{L('가로 XY', 'Horizontal XY')}</th><th className="font-normal text-right">{L('세로 Z', 'Vertical Z')}</th></tr></thead>
                    <tbody>
                      {meta.datasheets.map((s, i) => {
                        const cell = (v: (number | null)[] | null, low?: number) => (v ? <>{v.map((x) => (x == null ? '—' : Math.round(x * 10) / 10)).join(' / ')}{low != null && v[0] != null && low < v[0] && <span className="block text-[10px] text-amber-700">{L('항복 최저 ', 'lowest yield ')}{low}</span>}</> : '—');
                        return (
                          <tr key={i} className="border-t border-border/30 align-top">
                            <td className="py-0.5 pr-2">{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{s.by} {s.on || L('(장비 표기 없음)', '(machine not stated)')}</a> : `${s.by} ${s.on || L('(장비 표기 없음)', '(machine not stated)')}`}{s.t ? ` · ${s.t} µm` : ''}</td>
                            <td className="py-0.5 pr-2">{s.post.replace(/_/g, ' ')}{s.cycle ? <span className="block text-[10.5px] text-foreground/80">{L(s.cycle, cycleEn(s.cycle))}</span> : !/as.?built/i.test(s.post) && <span className="block text-[10.5px] text-muted-foreground">{L('자료에 온도·시간 없음', 'no temperature or time given')}</span>}</td>
                            <td className="py-0.5 pr-2 text-right font-mono whitespace-nowrap">{cell(s.xy, s.lxy)}</td>
                            <td className="py-0.5 text-right font-mono whitespace-nowrap">{cell(s.z, s.lz)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="text-[10.5px] text-muted-foreground mt-1">{L('항복 / 인장 (MPa) / 연신 (%). ‘자료에 온도·시간 없음’이라고 적힌 줄은 제조사에 열처리 조건을 물어보세요. 상태 이름이 같아도 자료마다 열처리가 다를 수 있으니, 사양서에는 이름이 아니라 온도와 시간을 적습니다.', 'Yield / UTS (MPa) / elongation (%). For rows marked ‘no temperature or time given’, ask the manufacturer for the cycle. The same condition name can hide different treatments, so write temperature and time in your specification, not just the name.')}</p>
              </details>
            )}
            {material.process === 'LPBF' && !meta.directions && <p className="mt-2 text-[11px] text-muted-foreground" data-testid="no-directions">{L('방향별 값: 가로와 세로를 구분한 자료가 없거나 두 방향이 같게 적혀 있습니다. 증인 시편으로 확인하세요.', 'Values by direction: no datasheet separates horizontal and vertical, or both are listed as equal. Check with witness coupons.')}</p>}
            {/* AUD-3 D05 — 규제 자료 부족은 '통과' 가 아니다. 판정하지 않았다는 사실을 밝힌다. */}
            {material.rohs_compliant == null && (
              <div className="mt-2 rounded border border-border bg-muted/40 p-2 text-[11px] leading-relaxed" data-testid="rohs-unknown">
                <p className="font-semibold text-foreground/80 mb-0.5">{t('detail.regulated.rohsUnknown')}</p>
                <p className="text-[10px] text-muted-foreground">{t('detail.regulated.unknownNote')}</p>
              </div>
            )}
            {/* R17: RoHS / SVHC 우려 — 자동 검출된 항목 노출. */}
            {(material.rohs_compliant === false || (material.svhc_concerns && material.svhc_concerns.length > 0)) && (
              <div className="mt-2 rounded border border-rose-400/40 bg-rose-50/60 p-2 text-[11px] leading-relaxed">
                <p className="font-semibold text-rose-700 mb-1">{t('detail.regulated.title')} ({material.rohs_compliant === false ? t('detail.regulated.rohsFail') : t('detail.regulated.svhc')})</p>
                <ul className="list-disc pl-4 space-y-0.5 text-rose-900">
                  {(material.svhc_concerns || []).map((c, i) => <li key={i}>{L(c, svhcEn(c))}</li>)}
                </ul>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {t('detail.regulated.note')}{' '}
                  {/* W4-5 — 규제 표시만으로는 무엇을 해야 하는지 알 수 없다. 인증·시험 챕터로 잇는다. */}
                  <Link href="/guide/ch18#18.6" className="text-accent hover:underline whitespace-nowrap" title={L('인증·가공·시제품 시험 — 규제 대응과 인증 절차', 'Certification, machining and prototype tests — compliance steps (Korean)')}>{L('인증·시험 가이드 →', 'Certification and testing guide →')}</Link>
                </p>
              </div>
            )}
            {/* R226s/E10: 권장 후공정 — 합금 그룹별 목적·근거 기반 추천 (빌드 스탬프 profiles.cg → coating-recommendations.json) */}
            {(() => {
              const plan = resolveCoatingPlan(material);
              if (!plan || (!plan.recs.length && !plan.intro && !plan.notes.length)) return null;
              return (
                <div className="mt-3 rounded border border-accent/30 bg-accent/5 p-2.5">
                  <p className="text-[11px] font-semibold text-accent mb-1 uppercase tracking-wide">{t('detail.coatings.title')} · {lb(plan.title)}</p>
                  {plan.intro && <p className="text-[10px] text-foreground/75 mb-1.5 leading-relaxed">{plan.intro}</p>}
                  <div className="space-y-2">
                    {plan.recs.map((r) => {
                      const c = r.coating;
                      return (
                        <div key={c.id} className="text-[11px] leading-snug border-b border-accent/15 pb-1.5 last:border-0">
                          <p className="font-semibold text-foreground flex items-center gap-1.5 flex-wrap" title={`${c.applications}${c.limitations ? `\n한계: ${c.limitations}` : ''}`}>
                            <span className="text-[9px] px-1 rounded bg-accent/15 text-accent border border-accent/30 font-semibold whitespace-nowrap">{lb(PURPOSE_LABEL[r.purpose] || r.purpose)}</span>
                            {L(c.nameKo, lb(c.name))}
                          </p>
                          <p className="text-[10px] text-foreground/85 mt-0.5"><b>{L('언제:', 'When:')}</b> {r.when}</p>
                          <p className="text-[10px] text-foreground/70 mt-0.5">{r.why}</p>
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-muted-foreground mt-0.5">
                            {c.thicknessMicrons[1] > 0 && <span>{L('두께 ', 'Thickness ')}{c.thicknessMicrons[0]}-{c.thicknessMicrons[1]}μm</span>}
                            {c.surfaceHardnessHV && <span>HV ≈ {c.surfaceHardnessHV}</span>}
                            {c.frictionCoef != null && <span>μ ≈ {c.frictionCoef}</span>}
                            {c.fatigueGainPct != null && c.fatigueGainPct !== 0 && <span className={c.fatigueGainPct > 0 ? 'text-emerald-700' : 'text-rose-700'}>{L('Δ피로 ', 'Δfatigue ')}{c.fatigueGainPct > 0 ? '+' : ''}{c.fatigueGainPct}%</span>}
                            {c.corrosionUpgrade !== 'none' && <span>{L('내식 ', 'Corrosion ')}{c.corrosionUpgrade}</span>}
                            <span>{L('비용 ×', 'Cost ×')}{c.costFactor}</span>
                          </div>
                          {r.caution && <p className="text-[10px] text-amber-700 mt-0.5">⚠ {r.caution}</p>}
                        </div>
                      );
                    })}
                  </div>
                  {plan.notes.length > 0 && (
                    <ul className="mt-1.5 space-y-0.5">
                      {plan.notes.map((n, i) => <li key={i} className="text-[10px] text-foreground/70 leading-relaxed">ⓘ {n}</li>)}
                    </ul>
                  )}
                  <p className="text-[9px] text-muted-foreground mt-1.5 pt-1 border-t border-accent/15"><b>{L('출처', 'Source')}</b>: {plan.sources.join(' · ')}</p>
                </div>
              );
            })()}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
