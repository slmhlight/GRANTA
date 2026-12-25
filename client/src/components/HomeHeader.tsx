/*
 * R157b — Home 의 top header bar.
 * Home.tsx 의 inline <header> (lines ~683-996) 에서 추출. Behavior identical.
 *
 * 구성:
 *  - Logo + Stats badge (단일 텍스트 + hover breakdown)
 *  - Search input (모바일 펼침 토글 + recent searches dropdown)
 *  - View mode toggle (Table / Cards / Ashby)
 *  - Export CSV / ? help / Wizard / Tools / Favorites / Guide / KO-EN / SI-IMP / Scenario compare / Compare
 *  - 백업/복원 hidden file input
 */
import type { Dispatch, RefObject, SetStateAction } from 'react';
import {
  Search,
  Table2,
  LayoutGrid,
  BarChart3,
  X,
  Database,
  Download,
  GitCompareArrows,
  GraduationCap,
  Wrench,
} from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { HomeFavoritesDropdown } from '@/components/HomeFavoritesDropdown';
import { exportMaterialsToCSV, generateCSVFilename } from '@/lib/csv-export';
import type { Material } from '@/lib/materials';
import type { FilterState } from '@/hooks/useMaterialFilter';
import type { ScenarioKey } from '@/lib/scenario-presets';
import type { Lang } from '@/lib/i18n';
import type { UnitSystem } from '@/lib/unit-convert';
import { SvgBracket, SvgManifold, SvgShaft, SvgPrecision, SvgMarine, SvgLowcost, SvgSpring, SvgHeatsink, SvgWear, SvgMedical, SvgCryogenic, SvgElectrical, SvgPressureVesselSmall, SvgGear, SvgFastener, SvgDieMold } from '@/pages/guide/svgs';
import { useL } from '@/lib/i18n';

type ViewMode = 'table' | 'cards' | 'ashby';

interface HomeHeaderProps {
  /* i18n */
  t: (key: string) => string;
  lang: Lang;
  setLang: (l: Lang) => void;
  unitSystem: UnitSystem;
  toggleUnitSystem: () => void;
  /* 데이터 */
  materials: Material[];
  filtered: Material[];
  metalCount: number;
  polymerCount: number;
  ceramicCount: number;
  compositeCount: number;
  amCount: number;
  /* 검색 */
  searchOpen: boolean;
  setSearchOpen: Dispatch<SetStateAction<boolean>>;
  filters: FilterState;
  updateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  recentSearches: string[];
  recentOpen: boolean;
  setRecentOpen: Dispatch<SetStateAction<boolean>>;
  pushRecent: (q: string) => void;
  /* View mode */
  viewMode: ViewMode;
  setViewMode: Dispatch<SetStateAction<ViewMode>>;
  /* Compare */
  compareList: string[];
  handleOpenCompare: () => void;
  /* 즐겨찾기 dropdown */
  favorites: Set<string>;
  setSelectedMaterial: (m: Material) => void;
  toggleFavorite: (id: string) => void;
  /* Guide sheet */
  guideHeaderOpen: boolean;
  setGuideHeaderOpen: Dispatch<SetStateAction<boolean>>;
  openScenarioFromGuide: (k: ScenarioKey) => void;
  /* Scenario compare */
  setScenarioCompareOpen: Dispatch<SetStateAction<boolean>>;
  /* Onboarding */
  setTourOpen: Dispatch<SetStateAction<boolean>>;
  /* 백업/복원 */
  backupFileRef: RefObject<HTMLInputElement | null>;
  importAllState: (file: File) => void;
}

export function HomeHeader({
  t,
  lang,
  setLang,
  unitSystem,
  toggleUnitSystem,
  materials,
  filtered,
  metalCount,
  polymerCount,
  ceramicCount,
  compositeCount,
  amCount,
  searchOpen,
  setSearchOpen,
  filters,
  updateFilter,
  recentSearches,
  recentOpen,
  setRecentOpen,
  pushRecent,
  viewMode,
  setViewMode,
  compareList,
  handleOpenCompare,
  favorites,
  setSelectedMaterial,
  toggleFavorite,
  guideHeaderOpen,
  setGuideHeaderOpen,
  openScenarioFromGuide,
  setScenarioCompareOpen,
  setTourOpen,
  backupFileRef,
  importAllState,
}: HomeHeaderProps) {
  const L = useL();
  return (
    <header className="flex-shrink-0 h-12 flex items-center gap-3 px-4 border-b border-border bg-[oklch(0.22_0.055_250)] text-sidebar-foreground z-20">
      {/* Logo — R80: 모바일 hidden (좁은 헤더 공간 절약, 사용자가 가장 왼쪽 아이콘 제거 요청). */}
      <div className="hidden md:flex items-center gap-2.5 mr-2">
        <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
          <Database className="w-4 h-4 text-white" />
        </div>
        <div className="hidden sm:block">
          <p className="text-[13px] font-bold tracking-tight text-white leading-none">AM Materials</p>
          <p className="text-[9px] text-sidebar-foreground/50 uppercase tracking-widest leading-none mt-0.5">Explorer</p>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-5 bg-sidebar-border hidden sm:block" />

      {/* R81 — 모바일 search icon 을 헤더 왼쪽으로 이동 (왼쪽 정렬 일관). 검색 펼침 시는 헤더 전체 차지. */}
      {!searchOpen && (
        <button
          onClick={() => setSearchOpen(true)}
          className="md:hidden p-1.5 rounded hover:bg-white/10 text-sidebar-foreground"
          aria-label={t('header.search.placeholder')}
          title={t('header.search.placeholder')}
        >
          <Search className="w-4 h-4" />
        </button>
      )}

      {/* Stats — R82: 5색 chip 산만함 → 단일 텍스트 + hover tooltip breakdown 으로 통일. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button className="hidden md:flex h-7 px-2.5 items-center gap-1.5 text-[11px] rounded border border-sidebar-border/60 text-sidebar-foreground/70 hover:text-white hover:border-sidebar-border transition-colors cursor-default">
            <Database className="w-3 h-3 text-sidebar-foreground/50" />
            <span className="font-mono font-semibold text-white">{materials.length.toLocaleString()}</span>
            <span className="text-sidebar-foreground/50">{t('header.materials')}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          <div className="space-y-0.5 font-mono">
            <div className="flex justify-between gap-3"><span className="text-background/70">Metal</span><span>{metalCount.toLocaleString()}</span></div>
            <div className="flex justify-between gap-3"><span className="text-background/70">Polymer</span><span>{polymerCount.toLocaleString()}</span></div>
            <div className="flex justify-between gap-3"><span className="text-background/70">Ceramic</span><span>{ceramicCount}</span></div>
            <div className="flex justify-between gap-3"><span className="text-background/70">Composite</span><span>{compositeCount}</span></div>
            <div className="flex justify-between gap-3 pt-0.5 border-t border-border/30 mt-0.5"><span className="text-background/70">AM process</span><span>{amCount}</span></div>
          </div>
        </TooltipContent>
      </Tooltip>

      {/* Search — R49c: 모바일 기본 icon-only, 클릭 시 헤더 전체로 확장. 데스크탑은 항상 input. R81: 모바일 icon 은 헤더 왼쪽으로 분리됐고, 여기는 펼침 상태 input + 데스크탑 input 만 담당. */}
      <div className="flex-1 ml-auto mr-2 flex items-center justify-end min-w-0">
        <div className={`relative w-full max-w-md transition-all duration-200 ease-out ${searchOpen ? 'block opacity-100' : 'hidden md:block md:opacity-100'}`}>
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-sidebar-foreground/40 pointer-events-none" />
          <Input
            data-search-input="1"
            aria-label={t('header.search.placeholder')}
            /* R170 — 모바일 iOS Safari auto-zoom 방지: 16px 강제. sm+ 부터 desktop 디자인 12px. */
            className="h-9 sm:h-7 pl-8 pr-8 text-base sm:text-xs bg-[oklch(0.28_0.06_250)] border-sidebar-border text-sidebar-foreground placeholder:text-sidebar-foreground/40 focus-visible:ring-accent"
            placeholder={t('header.search.placeholder')}
            value={filters.search}
            onChange={e => updateFilter('search', e.target.value)}
            autoFocus={searchOpen}
            onFocus={() => setRecentOpen(recentSearches.length > 0)}
            onBlur={() => {
              if (filters.search.trim().length >= 2) pushRecent(filters.search);
              if (!filters.search) setSearchOpen(false);
              setTimeout(() => setRecentOpen(false), 200);
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== 'ArrowDown') return;
              if (e.key === 'Enter') pushRecent(filters.search);
              setRecentOpen(false);
              /* 첫 결과로 초점을 옮긴다 — 예전에는 초점이 사라져 결과까지 Tab 을 70번 눌러야 했다. */
              const first = document.querySelector<HTMLElement>('[data-result]');
              if (first) { e.preventDefault(); first.focus({ preventScroll: true }); } else if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          {/* Sprint2 A7 — 최근 검색 dropdown (input focus + 검색 비었을 때만) */}
          {recentOpen && !filters.search && recentSearches.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded shadow-lg z-50 max-h-64 overflow-auto">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground px-3 py-1 border-b border-border/50">{L('최근 검색', 'Recent searches')}</div>
              {recentSearches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); updateFilter('search', s); setRecentOpen(false); }}
                  className="w-full flex items-center gap-2 text-left px-3 py-1.5 text-xs hover:bg-muted/40 text-foreground"
                >
                  <Search className="w-3 h-3 text-muted-foreground" /> {s}
                </button>
              ))}
            </div>
          )}
          {(filters.search || searchOpen) && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sidebar-foreground/40 hover:text-sidebar-foreground"
              onClick={() => { updateFilter('search', ''); setSearchOpen(false); }}
              aria-label="Close search"
            >
              <X className="w-4 h-4 sm:w-3 sm:h-3" />
            </button>
          )}
        </div>
      </div>

      {/* View mode toggle — R171: 모바일 hide (하단 nav 의 "뷰" cycle 가 대체). md+ 만 표시. */}
      <div className="hidden md:flex items-center gap-0.5 bg-[oklch(0.16_0.045_250)] rounded-md p-0.5 ring-1 ring-inset ring-sidebar-border/40 shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)]">
        {([
          { mode: 'table' as ViewMode, icon: Table2, label: 'Table' },
          { mode: 'cards' as ViewMode, icon: LayoutGrid, label: 'Cards' },
          { mode: 'ashby' as ViewMode, icon: BarChart3, label: 'Ashby' },
        ] as const).map(({ mode, icon: Icon, label }) => (
          <Tooltip key={mode}>
            <TooltipTrigger asChild>
              {/* AUD F25 — 아이콘 전용 버튼에 접근성 이름·선택 상태 (툴팁은 hover 전용이라 이름이 되지 않는다). */}
              <button
                className={`w-7 h-6 flex items-center justify-center rounded transition-all ${
                  viewMode === mode
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-sidebar-foreground/50 hover:text-sidebar-foreground'
                }`}
                onClick={() => setViewMode(mode)}
                aria-label={`${label} view`}
                aria-pressed={viewMode === mode}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">{label} view</TooltipContent>
          </Tooltip>
        ))}
      </div>

      {/* Export CSV button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="h-7 w-7 flex items-center justify-center rounded border border-sidebar-border text-sidebar-foreground/60 hover:text-sidebar-foreground hover:border-accent transition-colors"
            onClick={() => {
              /* AUD N03/F01 — 화면과 같은 리더(propValue)·같은 단위계로 내보낸다. */
              const filename = generateCSVFilename(unitSystem);
              exportMaterialsToCSV(filtered, filename, { unitSystem });
            }}
            title={`Export filtered results to CSV (${unitSystem === 'si' ? 'SI' : 'Imperial'} units)`}
            aria-label={`Export filtered results to CSV (${unitSystem === 'si' ? 'SI' : 'Imperial'} units)`}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Export to CSV ({filtered.length} items · {unitSystem === 'si' ? 'SI: MPa·GPa·g/cm³' : 'Imperial: ksi·Msi·lb/in³'})</TooltipContent>
      </Tooltip>

      {/* R61 #5 — 헤더 ? 도움말 버튼: 모바일·데스크탑 공통 Onboarding 재시작 trigger.
                   ?(Shift+/) 키 단축키와 동일 동작이지만, 모바일은 키보드 없으므로 필수. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="hidden md:flex h-7 w-7 items-center justify-center rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-xs font-bold"
            aria-label={lang === 'en' ? 'Show onboarding tour' : '온보딩 다시 보기'}
          >
            ?
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">{lang === 'en' ? 'Onboarding tour (6 steps)' : '온보딩 다시 보기 (6단계)'}</TooltipContent>
      </Tooltip>
      {/* R186 — Wizard 영구 제거. Guide 학습 권장. */}
      {/* R67 Sprint B — Engineering Tools link. 6 계산기 페이지. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href="/tools"
            aria-label="Engineering Tools"
            className="h-7 px-2 flex items-center gap-1 rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-[11px] font-medium"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Tools</span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">Engineering Tools — Kt · Galvanic · Buckling · CTE · Hardness · Pressure</TooltipContent>
      </Tooltip>
      {/* R71 D — 백업/복원 hidden file input */}
      <input
        ref={backupFileRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        aria-label={L('백업 파일 선택', 'Choose a backup file')}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) importAllState(f); e.target.value = ''; }}
      />
      {/* R157b — Favorites dropdown → HomeFavoritesDropdown 컴포넌트로 추출. */}
      <HomeFavoritesDropdown
        favorites={favorites}
        materials={materials}
        setSelectedMaterial={setSelectedMaterial}
        toggleFavorite={toggleFavorite}
      />

      {/* 가이드 — 시트로 빠른 열람 + 사례 시작. R171: 모바일 hide (하단 nav 의 "가이드" 가 동일 sheet 제공). */}
      <Sheet open={guideHeaderOpen} onOpenChange={setGuideHeaderOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger
              className="hidden md:flex h-7 px-2 items-center gap-1.5 rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-[11px] font-medium"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{t('header.guide')}</span>
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">{t('header.guide.tooltip')}</TooltipContent>
        </Tooltip>
        <SheetContent side="right" className="w-[420px] sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-accent" />{L(' 가이드 · 사례 빠른 시작', ' Guide · quick start from a case')}</SheetTitle>
            {/* AUD R16 — Radix Dialog 의 Description 경고 정리: 설명 문단을 SheetDescription 으로 (aria-describedby 자동 연결). */}
            <SheetDescription className="text-xs text-muted-foreground text-left">{L('자기 상황에 맞는 사례를 골라 다이얼로그로 시작. 깊이 학습하려면 전체 가이드.', 'Pick a case to start in a dialog. The full guide (Korean) covers the theory.')}</SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'bracket' as ScenarioKey, title: L('구조 브래킷', 'Structural bracket'), sub: L('경량 + 고강성', 'light + stiff'), Svg: SvgBracket },
                { key: 'hightemp' as ScenarioKey, title: L('고온 부품', 'High-temperature part'), sub: L('배기·터빈', 'exhaust, turbine'), Svg: SvgManifold },
                { key: 'fatigue' as ScenarioKey, title: L('회전·진동축', 'Rotating shaft'), sub: L('피로 한도', 'fatigue limit'), Svg: SvgShaft },
                { key: 'precision' as ScenarioKey, title: L('정밀 마운트', 'Precision mount'), sub: L('저 CTE', 'low CTE'), Svg: SvgPrecision },
                { key: 'corrosion' as ScenarioKey, title: L('해양·화학', 'Marine / chemical'), sub: L('내식 환경', 'corrosive service'), Svg: SvgMarine },
                { key: 'lowcost' as ScenarioKey, title: L('저원가 양산', 'Low-cost volume'), sub: L('가성비', 'value for money'), Svg: SvgLowcost },
                { key: 'spring' as ScenarioKey, title: L('스프링·힌지', 'Spring / hinge'), sub: L('탄성 에너지', 'elastic energy'), Svg: SvgSpring },
                { key: 'heatsink' as ScenarioKey, title: L('히트싱크', 'Heat sink'), sub: L('방열', 'heat removal'), Svg: SvgHeatsink },
                { key: 'wear' as ScenarioKey, title: L('내마모', 'Wear resistance'), sub: L('경도 + 접촉', 'hardness + contact'), Svg: SvgWear },
                { key: 'medical' as ScenarioKey, title: L('의료 임플란트', 'Medical implant'), sub: L('생체적합', 'biocompatible'), Svg: SvgMedical },
                { key: 'cryogenic' as ScenarioKey, title: L('극저온', 'Cryogenic'), sub: L('LNG · 우주', 'LNG, space'), Svg: SvgCryogenic },
                { key: 'electrical' as ScenarioKey, title: L('전기 전도체', 'Electrical conductor'), sub: L('버스바·접점', 'busbar, contacts'), Svg: SvgElectrical },
                { key: 'pressure_vessel' as ScenarioKey, title: L('압력용기', 'Pressure vessel'), sub: L('탱크·실린더', 'tank, cylinder'), Svg: SvgPressureVesselSmall },
                { key: 'gear' as ScenarioKey, title: L('기어', 'Gear'), sub: L('동력 전달', 'power transmission'), Svg: SvgGear },
                { key: 'fastener' as ScenarioKey, title: L('체결구', 'Fastener'), sub: L('볼트·스터드', 'bolt, stud'), Svg: SvgFastener },
                { key: 'die_mold' as ScenarioKey, title: L('다이·금형', 'Die / mold'), sub: L('사출·단조·절삭', 'molding, forging, cutting'), Svg: SvgDieMold },
              ].map((tile) => (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() => openScenarioFromGuide(tile.key)}
                  className="group rounded border border-border bg-card hover:border-accent hover:shadow-sm hover:bg-accent/5 transition-all p-2 text-left flex items-center gap-2.5"
                >
                  <div className="w-12 h-10 flex-shrink-0 rounded bg-muted/40 border border-border/60 p-0.5 flex items-center justify-center group-hover:border-accent/40 transition-colors">
                    <tile.Svg />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground truncate leading-tight">{tile.title}</p>
                    <p className="text-[10px] text-muted-foreground truncate leading-tight">{tile.sub}</p>
                  </div>
                </button>
              ))}
            </div>
            <Link href="/guide" className="block text-center text-xs font-medium px-3 py-2 rounded border border-accent text-accent hover:bg-accent/10 transition-colors mt-3">
              {L('전체 가이드 페이지 열기 →', 'Open the full guide (Korean) →')}
            </Link>
          </div>
        </SheetContent>
      </Sheet>

      {/* R31 — KO / EN 언어 토글. R80: 모바일 hidden (하단 Settings 시트에서 처리). */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
            className="hidden md:block h-7 px-2 rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-[11px] font-mono font-semibold"
          >
            {lang === 'ko' ? '한' : 'EN'}
          </button>
        </TooltipTrigger>
        {/* AUD F23 — 번역 범위를 밝힌다: UI(헤더·필터·표·상세 배지·계산기 라벨)는 EN, 학습 가이드·글로서리·산업 노트 본문은 한국어. */}
        <TooltipContent side="bottom" className="text-xs">{lang === 'ko' ? '언어 전환 — 한국어 / EN (UI 전환; 가이드·글로서리 본문은 한국어)' : 'Switch language — English UI (header, filters, table, badges). Guide, glossary and industry notes are written in Korean.'}</TooltipContent>
      </Tooltip>

      {/* R27 — SI / Imperial 단위 토글. R80: 모바일 hidden. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={toggleUnitSystem}
            className="hidden md:block h-7 px-2 rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-[11px] font-mono font-semibold"
          >
            {unitSystem === 'si' ? 'SI' : 'IMP'}
          </button>
        </TooltipTrigger>
        {/* AUD F01 — 토글의 적용 범위를 그대로 적는다: 표·카드·상세·비교·CSV 는 변환, 필터 슬라이더·Ashby 축은 SI 고정. */}
        <TooltipContent side="bottom" className="text-xs">{lang === 'ko' ? '단위 전환' : 'Switch units'} — {unitSystem === 'si' ? 'SI (MPa·GPa·°C·g/cm³)' : 'Imperial (ksi·Msi·°F·lb/in³)'}<br />{lang === 'ko' ? '적용: 표·카드·상세·비교·CSV. 필터 슬라이더·Ashby 축은 SI 고정.' : 'Applies to table, cards, detail, compare, CSV. Filter sliders & Ashby axes stay SI.'}</TooltipContent>
      </Tooltip>

      {/* B5: 사례 비교 — 두 사례 동시 입력 + 산출 비교 + 교집합 적용 */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={() => setScenarioCompareOpen(true)}
            className="hidden lg:flex h-7 px-2 items-center gap-1.5 rounded border border-sidebar-border text-sidebar-foreground/70 hover:text-white hover:border-accent transition-colors text-[11px] font-medium"
          >
            <GitCompareArrows className="w-3.5 h-3.5" />
            {t('header.scenarioCompare')}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">{t('header.scenarioCompare.tooltip')}</TooltipContent>
      </Tooltip>

      {/* Compare button — R171: 모바일 hide (하단 nav 의 "Compare" 가 동일 기능 + count badge). */}
      {compareList.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="hidden md:flex h-7 px-2.5 text-[11px] bg-transparent border-sidebar-border text-sidebar-foreground hover:bg-[oklch(0.28_0.06_250)] gap-1.5"
          onClick={handleOpenCompare}
          data-compare-toggle
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Compare
          <Badge className="h-4 w-4 p-0 text-[9px] flex items-center justify-center bg-accent text-white border-0 rounded-full">
            {compareList.length}
          </Badge>
        </Button>
      )}

      {/* R80 — 모바일 sidebar toggle 제거. 필터는 하단 nav 의 첫 버튼으로 통일 (왼쪽에서 sidebar 가 슬라이드되는 동작과 일관). */}
    </header>
  );
}
