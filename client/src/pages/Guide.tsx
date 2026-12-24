/*
 * 재료 선택 가이드 (한국어) — 기계공학 1학년부터 따라올 수 있도록
 * 교과서식으로 풀어 쓴 도움말 페이지. 챕터 단위 구성 + 카드형 시각 자료.
 *
 * 내용은 정립된 공학 지식 (Ashby, "Materials Selection in Mechanical Design";
 * Ansys Granta EduPack 교육자료; 일반 재료역학) 기반. 워크드 예제의 수치는
 * 방법을 보여주기 위한 예시이며 특정 재료의 측정값이 아님.
 */
import { Link, useParams, useLocation } from 'wouter';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, GraduationCap, ListChecks, Sigma, BookOpen, Compass, Rocket, ChevronDown, Search, X } from 'lucide-react';
import { searchGuide, searchTokens, type GuideIndexEntry } from './guide/index-entries';
import { GuideSearchHit, KIND_BADGE } from './guide/GuideSearchHit';
// A-5 — 재료 수 동적화 (하드코딩 stale 방지: 총계·카테고리 수는 빌드 산출물 SSOT 에서)
import BM from '../../public/build-meta.json';
import type { ScenarioKey } from '@/lib/scenario-presets';
import { ScenarioDialog } from '@/components/ScenarioDialog';
import { GlossaryBrowser } from '@/components/GlossaryBrowser';
import { GLOSSARY } from '@/lib/glossary';
import { GuideSidebar } from './guide/GuideSidebar';
import { ChapterSubToc } from './guide/ChapterSubToc';
import { PARTS, TOC } from './guide/toc';
// C1: Guide 페이지 구성요소를 ./guide/{components,svgs}.tsx 로 분리해 파일 사이즈 축소.
import { Chapter, useReadChapters, GuideMaterialMapContext, GuideWikiByKeyContext } from './guide/components';
import { useWikiRefs } from '@/hooks/useWikiRefs';
import { buildAutolinkMap } from '@/lib/wiki-link';
import {
  SvgBracket, SvgManifold, SvgShaft, SvgPrecision, SvgMarine, SvgLowcost, SvgSpring, SvgHeatsink,
  SvgWear, SvgMedical, SvgCryogenic, SvgElectrical,
  SvgPressureVesselSmall, SvgGear, SvgFastener, SvgDieMold,
} from './guide/svgs';
/* F1 — 챕터 본문은 ./guide/chapters/*. **함수로 넘긴다**: <Chapter> 가 라우트 불일치 시
   null 이라 호출 자체가 안 되고(이전엔 본문이 전부 구성됐다), 호출하면 완성된 트리를
   돌려주므로 GlossaryText 의 자동링크 walker 도 그대로 동작한다. 컴포넌트로 감싸면 후자가 깨진다. */
import ch1Body from './guide/chapters/ch1';
import ch2Body from './guide/chapters/ch2';
import ch3Body from './guide/chapters/ch3';
import ch4Body from './guide/chapters/ch4';
import ch5Body from './guide/chapters/ch5';
import ch6Body from './guide/chapters/ch6';
import ch7Body from './guide/chapters/ch7';
import ch8Body from './guide/chapters/ch8';
import ch9Body from './guide/chapters/ch9';
import ch10Body from './guide/chapters/ch10';
import ch11Body from './guide/chapters/ch11';
import ch12Body from './guide/chapters/ch12';
import ch13Body from './guide/chapters/ch13';
import ch14Body from './guide/chapters/ch14';
import ch15Body from './guide/chapters/ch15';
import ch16Body from './guide/chapters/ch16';
import ch17Body from './guide/chapters/ch17';
import ch18Body from './guide/chapters/ch18';
import ch19Body from './guide/chapters/ch19';
import { usePageMeta } from '@/lib/page-meta';   // AUD R13
import { explorerHref } from '@/lib/explorer-return';   // AUD R15
import { KoreanContentNotice } from '@/components/KoreanContentNotice';   // AUD F23 잔여 — 한국어 전용 문서 표시

/* ─────────────────────────────────────────────────────────────────────────────
 * 메인 페이지
 * ────────────────────────────────────────────────────────────────────────── */

// R227/E14/H7 — TOC 는 guide/toc.ts SSOT (Guide·사이드바·용어 페이지 공유).

/** 사례 타일 — R61 #3 자주 쓰는 6 + 점진 공개 10. 첫 시각 부담 ↓. */
type ScenarioTile = { key: ScenarioKey; title: string; sub: string; svg: () => React.ReactElement };
const POPULAR_TILES: ScenarioTile[] = [
  { key: 'bracket', title: '구조 브래킷', sub: '경량 + 고강성', svg: SvgBracket },
  { key: 'heatsink', title: '히트싱크', sub: '방열', svg: SvgHeatsink },
  { key: 'fatigue', title: '회전·진동축', sub: '피로 한도', svg: SvgShaft },
  { key: 'corrosion', title: '해양·화학', sub: '내식 환경', svg: SvgMarine },
  { key: 'wear', title: '내마모', sub: '경도 + 접촉', svg: SvgWear },
  { key: 'electrical', title: '전기 전도체', sub: '버스바·접점', svg: SvgElectrical },
];
const EXTRA_TILES: ScenarioTile[] = [
  { key: 'hightemp', title: '고온 부품', sub: '배기 · 터빈', svg: SvgManifold },
  { key: 'precision', title: '정밀 마운트', sub: '저 CTE', svg: SvgPrecision },
  { key: 'lowcost', title: '저원가 양산', sub: '가성비', svg: SvgLowcost },
  { key: 'spring', title: '스프링 · 힌지', sub: '탄성 에너지', svg: SvgSpring },
  { key: 'medical', title: '의료 임플란트', sub: '생체적합', svg: SvgMedical },
  { key: 'cryogenic', title: '극저온', sub: 'LNG · 우주', svg: SvgCryogenic },
  { key: 'pressure_vessel', title: '압력용기', sub: '탱크·실린더', svg: SvgPressureVesselSmall },
  { key: 'gear', title: '기어', sub: '동력 전달', svg: SvgGear },
  { key: 'fastener', title: '체결구', sub: '볼트·스터드', svg: SvgFastener },
  { key: 'die_mold', title: '다이·금형', sub: '사출·단조·절삭', svg: SvgDieMold },
];
const SCENARIO_TILES = [...POPULAR_TILES, ...EXTRA_TILES];

export default function Guide() {
  // R227/E14/H7 — 멀티페이지: /guide = 랜딩, /guide/:section = 단일 챕터(+사이드바).
  const routeParams = useParams<{ section?: string }>();
  const section = routeParams?.section;
  const [, navigate] = useLocation();
  // AUD R13 — 챕터별 문서 제목 (탭·히스토리·공유). 정적 HTML 메타는 build-static-routes 가 심는다.
  const tocItem = section ? TOC.find((t) => t.id === section) : undefined;
  usePageMeta(tocItem ? `${tocItem.label} · Guide` : 'Guide', tocItem ? `학습 가이드: ${tocItem.label}` : '재료 선택 학습 가이드 — 실전 사례 · Ashby 선택법 · 물성 사전 · 데이터 해석 · 글로서리');
  // R227/E14 — 가이드 본문 합금명 자동링크용 재료 맵(wiki-index). 로드 실패 시 null → 재료 링크 생략(용어는 유지).
  const wikiLookups = useWikiRefs();
  const materialMap = useMemo(() => (wikiLookups ? buildAutolinkMap(wikiLookups) : null), [wikiLookups]);
  /* 장을 옮기면 위에서부터 — 라우터는 스크롤을 건드리지 않아 앞 장에서 내려간 자리가 남는다. 뒤로 가기(popstate)는 브라우저가 되돌린다. */
  useEffect(() => {
    const top = () => { if (!window.location.hash) window.scrollTo(0, 0); };
    window.addEventListener('pushState', top);
    return () => window.removeEventListener('pushState', top);
  }, []);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || el?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  /* 랜딩의 기존 #chX 앵커(학습경로·CTA·흐름도 SVG 포함)를 위임 처리 → /guide/chX SPA 이동.
     앵커 개별 수정 없이 한 곳에서 라우팅(멀티페이지에서 챕터는 별도 페이지이므로). */
  const onLandingAnchorClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement)?.closest?.('a[href^="#ch"]') as HTMLElement | null;
    if (a) { e.preventDefault(); navigate(`/guide/${(a.getAttribute('href') || '').slice(1)}`); }
  };
  const [dialogKey, setDialogKey] = useState<ScenarioKey | null>(null);
  const openConfig = (k: ScenarioKey) => setDialogKey(k);
  // R61 #3 — 자주 쓰는 6개만 처음 노출. "더 보기" 로 나머지 10 펼침.
  const [showAllTiles, setShowAllTiles] = useState(false);
  const visibleTiles = showAllTiles ? [...POPULAR_TILES, ...EXTRA_TILES] : POPULAR_TILES;
  /* R187 — 학습 진행률 (TOC 의 chapter 별 ✓ + 전체 progress bar). */
  const { isRead: isChapterRead } = useReadChapters();
  const readCount = TOC.filter(t => isChapterRead(t.id)).length;
  const readPct = Math.round((readCount / TOC.length) * 100);
  // R66 — Guide 안 검색. sticky bar + dropdown. 결과 click → anchor scroll + chapter open.
  const [searchQ, setSearchQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  /* H8 확장 — 키보드 탐색(↑↓ Enter Esc) 활성 인덱스. 결과가 바뀌면 0 으로. */
  const [searchSel, setSearchSel] = useState(0);
  const searchResults: GuideIndexEntry[] = searchQ ? searchGuide(searchQ) : [];
  const searchTok = searchTokens(searchQ);
  const gotoEntry = (e: GuideIndexEntry) => {
    setSearchQ(''); setSearchOpen(false); setSearchSel(0);
    // W6+ — 글로서리 용어는 전용 term 페이지로 SPA 이동.
    if (e.termSlug) { navigate(`/guide/term/${e.termSlug}`); return; }
    if (e.href) { navigate(e.href); return; }
    // H6 A-1 — 멀티페이지 라우팅에서 챕터는 별도 페이지: hash+getElementById 는 랜딩/타 챕터에
    // 대상 요소가 없어 무동작이었음 → 경로 네비게이션으로 교체.
    navigate(`/guide/${e.ch}${e.section ? `#${encodeURIComponent(e.section)}` : ''}`);
  };
  return (
    <GuideMaterialMapContext.Provider value={materialMap}>
    <GuideWikiByKeyContext.Provider value={wikiLookups?.byKey ?? null}>
    <div className="min-h-screen bg-background text-foreground" lang="ko">
      <ScenarioDialog scenarioKey={dialogKey} open={dialogKey !== null} onOpenChange={(v) => { if (!v) setDialogKey(null); }} />
      {/* 상단 바 — R66 검색 + R101 모바일 layout fix (whitespace-nowrap + 모바일 라벨 축약 + min-w-0). */}
      <header className="sticky top-0 z-20 h-12 flex items-center gap-2 sm:gap-3 px-2 sm:px-4 border-b border-border bg-[oklch(0.22_0.055_250)] text-sidebar-foreground">
        <Link href={explorerHref()} className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm hover:text-white text-sidebar-foreground/80 whitespace-nowrap flex-shrink-0">
          <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">탐색기로 돌아가기</span><span className="sm:hidden">탐색</span>
        </Link>
        <div className="w-px h-5 bg-sidebar-border hidden sm:block flex-shrink-0" />
        <span className="hidden md:flex items-center gap-2 text-sm font-semibold text-white whitespace-nowrap flex-shrink-0">
          <GraduationCap className="w-4 h-4 text-accent" /> 재료 선택 가이드
        </span>
        <span className="flex md:hidden items-center text-white flex-shrink-0">
          <GraduationCap className="w-4 h-4 text-accent" />
        </span>
        {/* R186 — Wizard 영구 제거. Guide 학습 권장. */}
        <div className="ml-auto relative flex-1 max-w-[280px] sm:max-w-[360px] min-w-0">
          <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-sidebar-foreground/40 pointer-events-none" />
          <input
            ref={searchRef}
            type="text"
            value={searchQ}
            onChange={(e) => { setSearchQ(e.target.value); setSearchOpen(true); setSearchSel(0); }}
            onFocus={() => setSearchOpen(searchQ.length >= 2)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            onKeyDown={(e) => {
              /* H8 확장 — 키보드로 결과 고르기. */
              if (!searchOpen || !searchResults.length) { if (e.key === 'Escape') { setSearchQ(''); setSearchOpen(false); } return; }
              if (e.key === 'ArrowDown') { e.preventDefault(); setSearchSel((i) => (i + 1) % searchResults.length); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSearchSel((i) => (i - 1 + searchResults.length) % searchResults.length); }
              else if (e.key === 'Enter') { e.preventDefault(); gotoEntry(searchResults[Math.min(searchSel, searchResults.length - 1)]); }
              else if (e.key === 'Escape') { setSearchQ(''); setSearchOpen(false); }
            }}
            placeholder="가이드 검색 — Ashby · 안전계수 · HIP · ASTM · galvanic … (여러 단어 = AND)"
            className="w-full h-7 pl-7 pr-7 text-[12px] rounded border border-sidebar-border bg-[oklch(0.28_0.06_250)] text-white placeholder:text-sidebar-foreground/40 focus:outline-none focus:border-accent"
            aria-label="가이드 검색"
            role="combobox"
            aria-expanded={searchOpen && searchResults.length > 0}
            aria-controls="guide-search-results"
            aria-autocomplete="list"
          />
          {searchQ && (
            <button
              type="button"
              onClick={() => { setSearchQ(''); setSearchOpen(false); }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-sidebar-foreground/50 hover:text-white"
              aria-label="검색 지우기"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          {/* 검색 결과 dropdown */}
          {searchOpen && searchResults.length > 0 && (
            <div id="guide-search-results" role="listbox" className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-[400px] overflow-auto z-30">
              <div className="text-[10px] text-muted-foreground px-3 py-1.5 border-b border-border/50 flex items-center justify-between">
                <span>결과 <b className="text-foreground">{searchResults.length}</b> · ↑↓ 이동 · Enter 열기</span>
                {/* H8 확장 — 종류별 수(헤딩·노트·사례·단계·FAQ·용어) */}
                <span className="flex gap-1">
                  {(['heading', 'note', 'scenario', 'step', 'faq', 'term'] as const).map((k) => {
                    const n = searchResults.filter((r) => (r.termSlug ? 'term' : r.kind || 'heading') === k).length;
                    return n ? <span key={k} className={`px-1 rounded ${KIND_BADGE[k].cls}`}>{KIND_BADGE[k].label} {n}</span> : null;
                  })}
                </span>
              </div>
              {searchResults.map((r, i) => (
                <GuideSearchHit key={i} entry={r} tokens={searchTok} active={i === searchSel} onPick={() => gotoEntry(r)} onHover={() => setSearchSel(i)} />
              ))}
            </div>
          )}
          {searchOpen && searchQ.length >= 2 && searchResults.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-30 p-3 text-xs text-muted-foreground">
              "{searchQ}" 매칭 없음 — 다른 키워드 시도 (예: Ashby · HIP · 갈바닉 · MMPDS · ASTM E8)
            </div>
          )}
        </div>
      </header>
      <KoreanContentNotice what="learning guide" />

      <div className="flex">
        <GuideSidebar toc={TOC} section={section} isRead={isChapterRead} onSearchPick={gotoEntry} />
        <div className="mx-auto max-w-3xl px-5 py-10 flex-1 min-w-0 scroll-hint">
        {!section && (<div onClick={onLandingAnchorClick}>
        {/* Hero */}
        <div className="rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 to-emerald-500/5 p-6">
          <p className="text-[11px] tracking-[0.25em] uppercase text-accent font-bold">기계공학 1학년부터 따라올 수 있는</p>
          <h1 className="text-3xl font-bold tracking-tight mt-1">재료 선택 가이드</h1>
          <p className="text-foreground/80 mt-3 leading-relaxed">
            “이 부품이 안 부러지고, 안 휘고, 가벼웠으면 좋겠다”는 요구를 <b className="text-accent">σy ≥ 250 MPa</b>, <b className="text-accent">E ≥ 70 GPa</b> 같은 <b>숫자</b>로 바꾸고,
            그 숫자로 수백 개 재료에서 최적을 고르는 <b>방법</b>을 단계별로 익힙니다. 교과서처럼 천천히 읽고, 마지막엔 이 앱에서 바로 적용해 보세요.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              '응력 = F/A 부터 시작',
              '보 처짐과 단면의 관계',
              'Ashby 차트로 후보 좁히기',
              '실전 사례 16선 → 한 클릭 적용',
            ].map((t) => (
              <span key={t} className="text-[11px] px-2 py-1 rounded-full bg-background border border-border text-foreground/80">{t}</span>
            ))}
          </div>
          {/* 시작 팁 — 단축키·검색 패턴·언어/단위. 한 줄로 자연스럽게. */}
          <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">
            <b className="text-foreground/80">단축키</b>: <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">/</kbd> 검색 · <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">?</kbd> 온보딩 다시 보기(탐색기) · <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">c</kbd> 비교 열기(탐색기) ·
            <span className="ml-1"><b className="text-foreground/80">검색</b>은 약어·구분자 무시(<span className="font-mono">ti6al4v</span>·<span className="font-mono">316l</span>·<span className="font-mono">ss316</span>).</span>
            <span className="ml-1">우측 상단에서 <b>한/EN</b>·<b>SI/Imperial</b> 전환.</span>
          </p>
        </div>

        {/* R187 — 학습 path overview (Level 별). 초보 사용자의 첫 진입점.
         *   초급 → 중급 → 고급 학습 경로 명시. 기존 사용자는 skip 가능. */}
        <div className="mt-6 rounded-lg border-2 border-accent/30 bg-gradient-to-br from-accent/5 to-violet-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent mb-2 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" /> 학습 경로 — 처음이라면 여기서부터
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mt-3">
            {/* 초급 */}
            <div className="rounded-md border border-emerald-300 bg-emerald-50 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold">초급</span>
                <b className="text-sm text-emerald-900">실전 사례로 시작</b>
              </div>
              <p className="text-[11px] text-emerald-800/80 leading-relaxed mb-2">
                "이 부품에 어떤 재료를 써야 하나" 부터 명확히. 16 사례 중 가까운 것 선택 → 자동 필터 적용.
              </p>
              <div className="text-[10px] space-y-0.5">
                <a href="#ch4" className="block text-emerald-700 hover:underline">→ Ch.4 실전 사례</a>
                <a href="#ch1" className="block text-emerald-700 hover:underline">→ Ch.1 물성 사전</a>
                <a href="#ch3" className="block text-emerald-700 hover:underline">→ Ch.3 용도·환경별 후보 family</a>
              </div>
            </div>
            {/* 중급 */}
            <div className="rounded-md border border-violet-300 bg-violet-50 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-600 text-white font-bold">중급</span>
                <b className="text-sm text-violet-900">이론 + 계산</b>
              </div>
              <p className="text-[11px] text-violet-800/80 leading-relaxed mb-2">
                Ashby 선택법, 응력·처짐·피로 계산, 재료 계보. "왜 그 재료" 의 근거 명확화.
              </p>
              <div className="text-[10px] space-y-0.5">
                <a href="#ch2" className="block text-violet-700 hover:underline">→ Ch.2 Ashby 선택법</a>
                <a href="#ch5" className="block text-violet-700 hover:underline">→ Ch.5 요구→숫자 변환</a>
                <a href="#ch7" className="block text-violet-700 hover:underline">→ Ch.7 피로·균열·고온 수명</a>
                <a href="#ch10" className="block text-violet-700 hover:underline">→ Ch.10 재료 개발 계보</a>
              </div>
            </div>
            {/* 고급 */}
            <div className="rounded-md border border-rose-300 bg-rose-50 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold">고급</span>
                <b className="text-sm text-rose-900">LPBF 로 옮기기</b>
              </div>
              <p className="text-[11px] text-rose-800/80 leading-relaxed mb-2">
                대체 판단, 파라미터 개발, 열처리, 측정과 판정. 후보를 실제 부품으로 만드는 순서.
              </p>
              <div className="text-[10px] space-y-0.5">
                <a href="#ch11" className="block text-rose-700 hover:underline">→ Ch.11 옮기는 순서</a>
                <a href="#ch12" className="block text-rose-700 hover:underline">→ Ch.12 대체 판단과 환산</a>
                <a href="#ch14" className="block text-rose-700 hover:underline">→ Ch.14 LPBF 부품 열처리</a>
                <a href="#ch15" className="block text-rose-700 hover:underline">→ Ch.15 측정의 기초</a>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground mt-3 italic">
            💡 chapter 별 학습 목표 + 진행률은 본문 상단에 표시. 단축키 <kbd className="px-1 py-0.5 rounded bg-background border border-border font-mono text-[9px]">/</kbd> 를 누르면 가이드 검색으로 갑니다.
          </p>
        </div>

        <Link href="/tools?calc=match" data-testid="guide-lpbf" className="mt-6 block rounded-lg border-2 border-accent bg-accent/10 p-4 hover:bg-accent/15">
          <b className="text-sm text-accent">기존 금속 부품을 LPBF 로 바꾸려는 분 → 후보 찾기 도구</b>
          <span className="block text-[12px] text-foreground/80 mt-1 leading-relaxed">지금 쓰는 금속과 필요한 최소값을 넣으면 견줄 LPBF 합금과 열처리 상태가 나옵니다. 판단 순서와 예제는 Ch.12, 열처리는 Ch.14, 시험은 Ch.15~18 에 있습니다.</span>
        </Link>

        {/* R61 #2 — 3-path CTA: 5분 시작 / Ashby 방법 / 전체 목차. 첫 사용자 의도 분기. */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
          <button
            type="button"
            onClick={() => openConfig('bracket')}
            className="group rounded-lg border border-accent/40 bg-accent/5 p-4 text-left hover:border-accent hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-7 h-7 rounded-full bg-accent text-white flex items-center justify-center"><Rocket className="w-4 h-4" /></span>
              <b className="text-sm">5분 빠른 시작</b>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">대표 사례 <b className="text-foreground/80">구조 브래킷</b>으로 한 클릭 적용 → 필터·차트·Index 가 자동으로 셋업됩니다.</p>
          </button>
          <a
            href="#ch2"
            className="rounded-lg border border-border bg-card p-4 hover:border-accent hover:shadow-md transition-all block"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-7 h-7 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center"><ListChecks className="w-4 h-4" /></span>
              <b className="text-sm">30분 Ashby 방법 학습</b>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">기능·제약·목적·자유변수 4요소로 문제를 정리, 성능지수 M 도출, 차트 활용까지.</p>
          </a>
          <a
            href="#ch1"
            className="rounded-lg border border-border bg-card p-4 hover:border-accent hover:shadow-md transition-all block"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><BookOpen className="w-4 h-4" /></span>
              <b className="text-sm">참고서로 보기</b>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">물성 사전에서 시작해 계산, 재료 계보, LPBF 공정, 측정까지. 필요한 장만 골라 읽습니다.</p>
          </a>
        </div>

        {/* 빠른 접근 — 사례 타일 그리드 (다이얼로그로 곧장) */}
        <div className="mt-6">
          <div className="flex items-baseline justify-between mb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Sigma className="w-3.5 h-3.5" /> 바로 시작 — 설계 사례 선택</p>
            <a href="#ch4" className="text-[11px] text-accent hover:underline">사례 설명 자세히 →</a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {visibleTiles.map((t) => (
              <button
                type="button"
                key={t.key}
                onClick={() => openConfig(t.key)}
                className="group flex flex-col gap-1 rounded-lg border border-border bg-card p-2 text-left hover:border-accent hover:shadow-md transition-all"
                title="세부 조건 입력 다이얼로그를 엽니다"
              >
                <div className="w-full h-14 bg-muted/30 rounded border border-border/60 flex items-center justify-center p-1 group-hover:bg-accent/5 transition-colors [&_text]:hidden">
                  <t.svg />
                </div>
                <span className="text-sm font-semibold text-foreground leading-tight px-1">{t.title}</span>
                <span className="text-[11px] text-muted-foreground px-1">{t.sub}</span>
              </button>
            ))}
          </div>
          {/* R61 #3 — 6 자주 쓰는 + 더보기 10. 점진 공개로 첫 시각 부담 ↓ */}
          {!showAllTiles && (
            <button
              type="button"
              onClick={() => setShowAllTiles(true)}
              className="mt-2 w-full text-[11px] py-1.5 rounded border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-accent flex items-center justify-center gap-1"
            >
              <ChevronDown className="w-3 h-3" />
              산업 특화 + 기계요소 {EXTRA_TILES.length}개 더 보기
            </button>
          )}
          <p className="text-[11px] text-muted-foreground mt-2">타일을 누르면 치수·하중·재료 조건 다이얼로그가 열리고, <b className="text-foreground/80">적용 전 어떤 필터가 켜질지 미리보기</b>도 함께 표시됩니다. 기초가 필요하면 아래 목차에서 챕터로.</p>
        </div>

        {/* R65 A — 설계 의사결정 흐름도. "지금 어느 단계에 있나" 큰 그림 + 챕터 anchor 링크. */}
        <div className="mt-6 rounded-lg border border-accent/30 bg-accent/5 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-3 flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" /> 설계 → 재료 선택 의사결정 흐름</p>
          <div className="overflow-x-auto"><svg viewBox="0 0 768 200" className="w-full min-w-[680px] h-auto">
            {/* R188 — sub label 단축 (box 92px width 가독성 확보, AS9100·ISO 13485 → AS9100 / ISO 등). */}
            {[
              { x: 8,   label: '① 요구 정의', sub: '기능·하중·환경', href: '#ch5', n: 5 },
              { x: 118, label: '② Family 매핑', sub: '경량→Al/Ti', href: '#ch3', n: 3 },
              { x: 228, label: '③ Ashby 좁히기', sub: '필터+Index M', href: '#ch2', n: 2 },
              { x: 338, label: '④ Compare', sub: 'CSV·Radar', href: '#ch2', n: 2 },
              { x: 448, label: '⑤ 검증', sub: '데이터시트', href: '#ch19', n: 19 },
              { x: 558, label: '⑥ 시제품 시험', sub: '인장·피로', href: '#ch17', n: 17 },
              { x: 668, label: '⑦ 인증·양산', sub: 'AS9100·ISO', href: '#ch18', n: 18 },
            ].map((s, i) => (
              <g key={i}>
                <a href={s.href}>
                  <rect x={s.x} y="58" width="92" height="60" rx="6" fill="oklch(0.99 0.005 250)" stroke="oklch(0.55 0.12 220)" className="hover:fill-accent/10" />
                  <text className="svg-text-bg-sm" x={s.x + 46} y="78" textAnchor="middle" fontSize="11" fontWeight="bold" fill="oklch(0.3 0.04 250)">{s.label}</text>
                  <text className="svg-text-bg-sm" x={s.x + 46} y="94" textAnchor="middle" fontSize="9" fill="oklch(0.5 0.04 250)">{s.sub}</text>
                  <text className="svg-text-bg-sm" x={s.x + 46} y="110" textAnchor="middle" fontSize="8" fontWeight="bold" fill="oklch(0.55 0.12 220)">Ch.{s.n} →</text>
                </a>
                {i < 6 && (
                  <line x1={s.x + 92} y1="88" x2={s.x + 110} y2="88" stroke="oklch(0.55 0.12 220)" strokeWidth="1.5" markerEnd="url(#arrow)" />
                )}
              </g>
            ))}
            {/* Feedback loop */}
            <path d="M 700 130 Q 700 170 380 170 Q 60 170 60 130" fill="none" stroke="oklch(0.55 0.12 30 / 0.6)" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#arrowRed)" />
            <text className="svg-text-bg-sm" x="380" y="186" textAnchor="middle" fontSize="9" fill="oklch(0.5 0.12 30)" fontStyle="italic">반복 — 시험 결과로 후보 재조정</text>
            <defs>
              <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="oklch(0.55 0.12 220)" /></marker>
              <marker id="arrowRed" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="oklch(0.55 0.12 30)" /></marker>
            </defs>
            <text className="svg-text-bg-sm" x="380" y="20" textAnchor="middle" fontSize="10" fontWeight="bold" fill="oklch(0.3 0.04 250)">전체 7단계 — 박스 클릭으로 해당 챕터로</text>
            <text className="svg-text-bg-sm" x="380" y="38" textAnchor="middle" fontSize="9" fill="oklch(0.5 0.04 250)">앱은 ②~④ 단계 자동화. ①·⑤·⑥·⑦ 은 가이드 + 외부 검증.</text>
          </svg></div>
          <p className="text-[11.5px] text-foreground/80 mt-2">기존 금속 부품을 LPBF 로 바꾸는 일이라면 ②~④ 대신 <Link href="/tools?calc=match" className="text-accent hover:underline">LPBF 대체 후보 비교</Link>로 후보를 뽑고, 열처리와 시험은 <Link href="/guide/ch11" className="text-accent hover:underline">Ch.11</Link>의 순서를 따릅니다.</p>
        </div>

        {/* 학습 흐름 — R187: 진행률 indicator 추가 */}
        <div className="mt-6 rounded-lg border border-border bg-card p-4">
          <div className="flex items-baseline justify-between mb-3 gap-2 flex-wrap">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Compass className="w-3.5 h-3.5" /> 목차 — 고르기에서 판정까지</p>
            {/* R187 — 전체 진행률 progress bar */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-foreground">{readCount} / {TOC.length}</span>
              <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${readPct}%` }} />
              </div>
              <span className="text-[10px] text-muted-foreground">{readPct}%</span>
            </div>
          </div>
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2" data-testid="guide-toc">
            {PARTS.map((part, pi) => (
              <section key={part}>
                <h2 className="text-[12px] font-bold text-foreground/80 mb-1.5">{pi + 1}부 · {part}</h2>
                <ol className="space-y-1.5">
                  {TOC.filter((t) => t.part === pi + 1).map((t) => {
                    const read = isChapterRead(t.id);
                    return (
                      <li key={t.id} className="flex items-center gap-2">
                        <span className={`text-[10px] w-6 flex-shrink-0 text-center rounded font-bold py-0.5 ${read ? 'bg-emerald-100 text-emerald-700' : 'bg-accent/15 text-accent'}`}>
                          {read ? '✓' : t.n}
                        </span>
                        <a href={`#${t.id}`} className={`text-sm hover:text-accent hover:underline underline-offset-2 ${read ? 'text-foreground/60' : 'text-foreground'}`}>
                          {t.label}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>
        </div>)}
        {section && (<>
        {!tocItem && (
          <p className="mt-14 text-sm" role="alert">이 주소의 장은 없습니다. <Link href="/guide" className="text-accent hover:underline">가이드 홈의 목차</Link>에서 고르세요.</p>
        )}
        {section !== 'chGloss' && <ChapterSubToc section={section} />}
        <Chapter
          n={1}
          id="ch1"
          title="물성 사전 — 재료가 말하는 언어"
          learn={[
            '각 물성이 “어떤 설계 요구”와 짝지어지는지 한 카드에서 본다',
            '단위(MPa, GPa, %)의 의미와 일반 범위(강철 vs 알루미늄 vs 폴리머)',
            '나중에 차트의 X·Y 축이나 좌측 필터에서 바로 알아본다',
          ]}
          prereq={<>고등학교 물리의 힘·면적·압력 개념(P = F/A)을 알면 충분합니다.</>}
        >
          {() => ch1Body()}
        </Chapter>

        <Chapter
          n={2}
          id="ch2"
          title="Ashby 재료 선택법"
          learn={[
            '문제를 “기능 · 제약 · 목적 · 자유변수” 4가지로 정리',
            '성능지수(material index)가 무엇이고 왜 거듭제곱이 분수가 되는지',
            'Ashby 차트의 한계선과 등지수선을 이 앱에서 그대로 다루기',
          ]}
        >
          {() => ch2Body()}
        </Chapter>

        <Chapter
          n={3}
          id="ch3"
          title="용도와 환경으로 후보 family 찾기"
          learn={[
            '도메인 (구조·고온·내식·전기·내마모·생체) → 우선 검토 family 30초 매핑',
            '환경 조건 (부식·고온·저온·방사선·마모) 별 적합 합금 + 회피 합금',
            '“어디서 시작할지” 모를 때 첫 후보군 4-5개로 좁히는 도구',
          ]}
        >
          {() => ch3Body()}
        </Chapter>

        <Chapter
          n={4}
          id="ch4"
          title="실전 사례 — 따라 하기 16선과 산업 사례 7선"
          learn={[
            '구조·열·피로·내환경·원가 등 16 사례의 “요구→숫자→앱 단계→유력 재료군”을 버튼 하나로 앱에 적용',
            'LPBF 로 바꿔 성공한 부품은 무엇 때문에 이겼는지 (연료 노즐 · 브래킷 · 연소실 · 금형)',
            '규정, 물량, 접촉면처럼 물성표에 없는 요구가 답을 정한 사례',
          ]}
        >
          {() => ch4Body(openConfig)}
        </Chapter>

        <Chapter
          n={5}
          id="ch5"
          title="설계 요구를 숫자로 바꾸기 — 응력 · 처짐 · 안전계수"
          learn={[
            '응력 σ = F/A 한 줄에서 “필요 항복강도”를 산출한다',
            '처짐 식으로 “필요 탄성계수 E”를 산출한다',
            '산업·조건·규격별 안전계수 SF 선택 — 가장 자주 막히는 단계',
          ]}
          prereq={<>벡터·힘·기본 적분(약간) — 모르면 결과 식만 외우고 넘어가도 됩니다.</>}
        >
          {() => ch5Body()}
        </Chapter>

        <Chapter
          n={6}
          id="ch6"
          title="모양과 하중 — 단면 · 보 · 비틀림 · 좌굴 · 압력 용기"
          learn={[
            '6가지 단면의 단면적·2차모멘트·단면계수와, 왜 I빔·박스·관이 무게당 가장 뻣뻣한지',
            '6가지 하중·지지조건의 최대 처짐과 최대 모멘트 공식',
            '비틀림 응력, 가는 기둥의 좌굴, 복합 하중의 von Mises 등가응력, 압력 용기의 후프 응력',
          ]}
        >
          {() => ch6Body()}
        </Chapter>

        <Chapter
          n={7}
          id="ch7"
          title="오래 버티기 — 피로 · 노치 · 균열 · 고온 수명"
          learn={[
            '반복 하중에서 S-N 곡선과 평균응력 보정으로 견디는 응력을 구한다',
            '노치와 As-built 표면이 피로를 얼마나 깎는지',
            '균열이 있을 때 몇 mm 까지 버티고, 거기까지 몇 번 걸리는지',
            '높은 온도에서 짧은 시험으로 긴 수명을 어림하는 법',
          ]}
          prereq={<>Ch.5 의 응력과 안전계수를 알고 오면 됩니다.</>}
        >
          {() => ch7Body()}
        </Chapter>

        <Chapter
          n={8}
          id="ch8"
          title="흔한 설계 실수 10선 — 실패에서 배우기"
          learn={[
            '강도·인성 trade-off 무시, 표면 거칠기 영향, 노치 효과 같은 빈번한 실수',
            '갈바닉 부식·H 취화 등 환경 간섭 무시 사례',
            'AM 빌드 방향·용접성·표준 적합성 누락',
          ]}
        >
          {() => ch8Body()}
        </Chapter>

        <Chapter
          n={9}
          id="ch9"
          title="재료 family 기본론 (Steel · Al · Ti · Ni · Cu · KS 강종)"
          learn={[
            '강(Steel) — AISI/SAE 4-digit numbering, 4단계 열처리, Stainless 5 family',
            '알루미늄 — Wrought 4-digit + Temper code (F/O/H/T/W), Aging(시효) 석출상',
            '타이타늄 — β-transus, α/β/α+β 5 family, MA/BA/STA 모드',
            '니켈 슈퍼합금 — γ/γ\'/γ″ 강화, TCP phase 회피, coating',
            '구리 — UNS·JIS·KS 매핑, temper code, 부식 환경 분류',
            '한국 KS 강종 — Hyundai Steel + POSCO 카탈로그 정리',
          ]}
        >
          {() => ch9Body()}
        </Chapter>

        <Chapter
          n={10}
          id="ch10"
          title="재료 개발 계보 — 대체 후보는 같은 가계도 안에 있다"
          learn={[
            '합금 하나하나가 앞 합금의 어떤 한계(녹·공식·용접·고온)를 풀려고 태어났는지',
            '기존 부품 소재의 부모·형제·후손 가운데 LPBF 재료로 들어와 있는 것은 무엇인지',
            'LPBF 로 그대로 찍히지 않는 합금은 왜 그렇고, 무엇으로 갈아타는지',
          ]}
        >
          {() => ch10Body()}
        </Chapter>

        <Chapter
          n={11}
          id="ch11"
          title="LPBF 로 옮기는 순서 — 세 관문 · 빌드 방향 · 후처리"
          learn={[
            '재료를 골랐다고 끝이 아니라 파라미터·열처리·측정의 세 관문이 남는 까닭',
            '같은 합금이라도 빌드 방향(가로 XY · 세로 Z)에 따라 σy·연신·피로가 다르고, 약한 쪽은 합금마다 다르다',
            'Stress relief 에서 검사까지 후처리의 순서와, 절삭·용접·주조와 견준 LPBF 의 가능성',
          ]}
        >
          {() => ch11Body()}
        </Chapter>

        <Chapter
          n={12}
          id="ch12"
          title="대체 판단과 환산 — 후보 · 결함 · 비용 · 단위"
          learn={[
            '요구값으로 대체 후보를 좁히고, 대표값과 규격 최소값을 구분하는 법',
            '남은 결함과 응력비가 피로에 주는 영향, 빌드 시간과 비용 어림',
            '축 · 브래킷 · 금형 · 구리 부품 · CT 기공 · 수량별 비용, 여섯 질문을 처음부터 끝까지 푼 예',
            '게이지 길이·전도도·경도 눈금·단위가 다른 숫자를 나란히 놓는 법',
          ]}
        >
          {() => ch12Body()}
        </Chapter>

        <Chapter
          n={13}
          id="ch13"
          title="LPBF 공정 파라미터 개발"
          learn={[
            '레이저 출력·속도·해치·층 두께가 기공·균열을 만드는 원리',
            '새 재료·장비에서 공정 창을 찾아 고정하는 12단계',
            '균열이 잘 나는 합금을 다루는 법과 업체에 물을 것',
          ]}
        >
          {() => ch13Body()}
        </Chapter>

        <Chapter
          n={14}
          id="ch14"
          title="LPBF 부품 열처리"
          learn={[
            'As-built 조직이 단조·주조품과 왜 다르고, 열처리가 무엇을 바꾸는지',
            'H900 · T6 · STA 같은 상태 이름과 합금별 LPBF 전용 경로',
            '기존 열처리 사양을 LPBF 부품에 맞게 옮겨 쓰고 확인하는 법',
          ]}
        >
          {() => ch14Body()}
        </Chapter>

        <Chapter
          n={15}
          id="ch15"
          title="측정의 기초 — 방법 고르기 · 통계 · 시편"
          learn={[
            '질문에서 시작해 어떤 방법으로 잴지 고르는 법',
            '같은 합금인데 숫자가 달라지는 여섯 가지 이유와, 시편 수로 정해지는 확신의 정도',
            '시편의 방향·위치·개수를 정하고 빌드 한 번에서 여러 답을 얻는 순서',
          ]}
          prereq={<>평균과 제곱근 계산이면 충분합니다.</>}
        >
          {() => ch15Body()}
        </Chapter>

        <Chapter
          n={16}
          id="ch16"
          title="재료 속 들여다보기 — 조성 · 조직 · 기공 · 분말"
          learn={[
            '조성, 상, 결정립을 재는 방법과 각 방법이 못 보는 것',
            '밀도와 기공률 숫자를 믿어도 되는 범위 — 기준 밀도, 문턱값, voxel',
            '부수지 않고 결함을 찾는 다섯 방법과 탐지 확률(POD) 읽는 법',
            '분말 lot 을 받아 확인하고 재사용을 관리하는 법',
          ]}
          prereq={<>Ch.15 의 표에서 필요한 방법을 찾아 해당 절만 읽어도 됩니다.</>}
        >
          {() => ch16Body()}
        </Chapter>

        <Chapter
          n={17}
          id="ch17"
          title="성능과 표면 시험 — 기계 · 열 · 표면 · 응력 · 부식"
          learn={[
            '인장·경도·충격·피로·크리프 시험에서 LPBF 라서 맞춰야 하는 조건',
            '당기는 속도, 열팽창 · 비열 · 녹는 온도 읽기, 거칠기의 컷오프, 잔류응력의 깊이처럼 숫자를 바꾸는 측정 조건',
            '부식 시험의 지표가 서로 다른 말을 할 때 읽는 법',
          ]}
          prereq={<>Ch.15 의 시편 방향 표기를 먼저 보세요.</>}
        >
          {() => ch17Body()}
        </Chapter>

        <Chapter
          n={18}
          id="ch18"
          title="판정과 보고 — 합격 · 파손 분석 · 인증"
          learn={[
            '데이터시트와 비교해도 되는지 묻는 여섯 가지 질문과, 어긋날 때 원인을 좁히는 표',
            '그대로 쓰는 시험 계획표와 합금별 측정 묶음',
            '부러진 면을 읽고 파손 원인을 찾는 순서',
            '보고서에 꼭 적을 것과 산업별 인증 규격',
          ]}
        >
          {() => ch18Body()}
        </Chapter>

        <Chapter
          n={19}
          id="ch19"
          title="데이터시트와 앱 데이터 읽기 — 신뢰도 · 출처 · FAQ"
          learn={[
            '값은 “대표값 + 범위”이며 조건에 따라 달라진다',
            'confidence 4 라벨 (measured / handbook / class / derived) 의미',
            'datasheet typical · minimum · A-basis · B-basis 의 차이',
            '데이터 출처 (ASM · MMPDS · vendor) 어디서 어디까지 + 첫 사용자 FAQ',
          ]}
        >
          {() => ch19Body()}
        </Chapter>

        <Chapter
          n={20}
          id="chGloss"
          title="기술용어 사전 (글로서리)"
          learn={[
            `금속·재료 전문용어 ${Object.keys(GLOSSARY.terms).length}종의 표준 정의 (미세조직·강화·열처리·부식·파괴·성형·AM·상)`,
            '용어 검색 + 관련 용어 상호참조 — 스토리·상세 본문에 등장하는 용어의 뜻을 한 곳에서',
            '각 정의는 표준 교과서·핸드북(ASM·Callister·Ashby 등) 기반이며 출처를 표기',
          ]}
        >
          <GlossaryBrowser />
        </Chapter>
        </>)}
        </div>
      </div>
    </div>
    </GuideWikiByKeyContext.Provider>
    </GuideMaterialMapContext.Provider>
  );
}
