/*
 * Guide 페이지 공용 UI 컴포넌트 — 챕터·카드·강조 박스 등.
 * Guide.tsx 가 너무 커져 분리. svg 들은 ./svgs.tsx 로 별도 분리.
 */
import { useState, useEffect, useContext, createContext, Fragment, cloneElement, isValidElement, type ReactNode } from 'react';
import { Link, useParams } from 'wouter';
import { ExternalLink, Play, Settings, ChevronDown, ChevronRight } from 'lucide-react';
import type { ScenarioKey } from '@/lib/scenario-presets';
import { linkifyTerms } from '@/lib/glossary-link';
import { StandardText } from '@/lib/ref-link';
import { splitGuideText } from '@/lib/standard-link';
import { glossarySlugFor } from '@/lib/property-glossary';
import { MEASUREMENT_SECTION, PROPERTY_MEASUREMENT } from '@/lib/property-measurement';
import { linkify, type AutolinkMap } from '@/lib/wiki-link';
import { TermLink } from '@/components/TermLink';

/* R227/E14 — 가이드 본문 합금명 자동링크용 재료 autolink 맵(wiki-index). Guide 가 Provider 로 주입. */
export const GuideMaterialMapContext = createContext<AutolinkMap | null>(null);
/* H6 W16 — authored 명시링크 [[key|label]] 해석용 엔티티 byKey 맵(wiki-index).
 * linkify 는 파서를 기구현(스토리 경로) — 글로서리/가이드 렌더 경로에도 전달해 활성화.
 * 미로드 시 null → [[…]] 는 라벨 평문 강등 (비치명적, linkify 자체 규칙). */
export type WikiByKey = Map<string, { id: string; rep_id: string | null; display: string }>;
export const GuideWikiByKeyContext = createContext<WikiByKey | null>(null);

/** R61 #4 — 약어/기호 풀이 사전. F 컴포넌트가 자식 텍스트를 lookup → title 자동 부여.
 *  hover 시 native browser tooltip 으로 풀이 표시. 모바일에서는 첫 등장 시 한 번 해설.
 *  정확 일치 외에 prefix/substring 도 시도 — "σy ≥ 250 MPa" 같이 단위가 붙어도 매칭. */
const SYM_GLOSSARY: Record<string, string> = {
  'σy': '항복강도 (Yield Strength) — 영구 변형이 시작되는 응력',
  'σ_y': '항복강도 (Yield Strength) — 영구 변형이 시작되는 응력',
  'UTS': '인장강도 (Ultimate Tensile Strength) — 파단 직전의 최대 응력',
  'σu': '인장강도 (Ultimate Tensile Strength) — 파단 직전의 최대 응력',
  'E': '영률·탄성계수 (Young\'s Modulus) — 응력 ÷ 변형률, 강성의 척도',
  'ρ': '밀도 (Density) — 단위 부피당 질량 [g/cm³]',
  'KIC': '파괴인성 (Fracture Toughness K_IC) — 균열 진전 저항',
  'K_IC': '파괴인성 (Fracture Toughness K_IC) — 균열 진전 저항',
  'K': '열전도도 (Thermal Conductivity) — 단위 시간·면적·온도구배당 열류',
  'k': '열전도도 (Thermal Conductivity) — 단위 시간·면적·온도구배당 열류',
  'HV': 'Vickers 경도 — 다이아몬드 압자 압흔 면적 기준',
  'HRC': 'Rockwell C 경도 — HV 와 비례식 없음(ASTM E140 표 보간: HRC 30 ≈ HV 302 · HRC 55 ≈ HV 595)',
  'CTE': '열팽창계수 (Coefficient of Thermal Expansion) — 온도 변화당 길이 변화율',
  'σf': '피로한도 (Fatigue Strength) — 무한수명 응력진폭 한계',
  'σ_f': '피로한도 (Fatigue Strength) — 무한수명 응력진폭 한계',
  'σh': 'Hoop stress (원주응력) — 압력용기 σ = PD/2t',
  'σ_h': 'Hoop stress (원주응력) — 압력용기 σ = PD/2t',
  'I': '단면 2차모멘트 — 굽힘 강성의 단면 의존 항',
  'Z': '단면계수 — 굽힘 응력 σ = M/Z',
  'J': '비틀림 상수 — 비틀림 강성 θ = TL/GJ. 원형 단면에서만 극관성모멘트 J_p = π d⁴/32 와 같음',
  'M': '성능지수 (Material Index) — Ashby 방법, 클수록 우수',
  'F': '집중 하중 (Force, N)',
  'L': '길이 (m 또는 mm)',
  'SF': '안전계수 (Safety Factor)',
};
function lookupSym(text: string): string | undefined {
  const trimmed = text.trim();
  if (SYM_GLOSSARY[trimmed]) return SYM_GLOSSARY[trimmed];
  // 단위 등 뒤붙은 경우 ("σy ≥ 250 MPa" → σy 매칭)
  const first = trimmed.split(/[\s≥≤=≈]/)[0];
  if (first && SYM_GLOSSARY[first]) return SYM_GLOSSARY[first];
  // 분수 (E^½/ρ → 첫 ρ/M 등) — first symbol 만 hover
  return undefined;
}

/** 인라인 수식/기호 강조. R61 #4 — 약어이면 hover 풀이 (점선 밑줄 신호). */
export function F({ children }: { children: React.ReactNode }) {
  const text = typeof children === 'string' ? children : '';
  const tip = text ? lookupSym(text) : undefined;
  if (tip) {
    return (
      <abbr title={tip} className="font-mono text-[0.95em] text-accent whitespace-nowrap cursor-help no-underline border-b border-dotted border-accent/40">
        {children}
      </abbr>
    );
  }
  return <span className="font-mono text-[0.95em] text-accent whitespace-nowrap">{children}</span>;
}

/** 강조 박스 — info / warn / tip / why 4 톤 */
export function Note({ children, tone = 'info', title }: { children: React.ReactNode; tone?: 'info' | 'warn' | 'tip' | 'why'; title?: string }) {
  const cfg = {
    info: { cls: 'border-accent/30 bg-accent/5', label: '참고', icon: 'ℹ️' },
    warn: { cls: 'border-amber-400/40 bg-amber-50', label: '주의', icon: '⚠️' },
    tip: { cls: 'border-emerald-400/40 bg-emerald-50/60', label: '핵심', icon: '💡' },
    why: { cls: 'border-violet-400/40 bg-violet-50/60', label: '왜 그런가요?', icon: '🔎' },
  }[tone];
  return (
    <div className={`rounded-lg border ${cfg.cls} p-3 my-3`}>
      <div className="text-[11px] font-semibold uppercase tracking-wide opacity-70 mb-1">{cfg.icon} {title ?? cfg.label}</div>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}

/** 외부 링크 (실제 산업 예시) */
export function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-2 inline-flex items-center gap-0.5">
      {children}<ExternalLink className="w-3 h-3 inline" />
    </a>
  );
}

/** 용어 카드 — 새로운 용어 한 줄 정의 */
export function Term({ word, children }: { word: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 rounded border border-border bg-muted/30 px-2 py-0.5 text-[12px]">
      <b className="text-foreground">{word}</b>
      <span className="text-muted-foreground">— {children}</span>
    </span>
  );
}

/* R227/E14/H4b — 가이드 본문 기술용어 자동링크(React 트리 재귀).
 * children 의 문자열 leaf 만 용어 링크로 치환. F(수식)·ExtLink·Term·H3·코드·헤딩·기존 링크는 스킵
 * (오탐/중첩 방지). SVG 글자는 HTML 링크를 넣으면 화면에서 사라지므로 스킵. 챕터당 첫 등장 1회(seen 공유). DOM 변형 아님 → React 재렌더 안전. */
const GLOSSARY_SKIP_TAGS = new Set(['a', 'button', 'code', 'abbr', 'sup', 'kbd', 'pre', 'h1', 'h2', 'h3', 'h4', 'style', 'script', 'svg']);
function glossarySkip(type: unknown): boolean {
  /* H6 W1-7/B-4 — wouter Link 는 함수형이라 문자열 태그 집합('a')에 안 걸린다.
   * 재귀가 Link children 까지 내려가면 <a> 안에 TermLink/<Link> 가 중첩(불법 HTML·수화 오류) →
   * 컴포넌트 타입으로 직접 스킵. */
  if (type === F || type === ExtLink || type === Term || type === H3 || type === Link) return true;
  return typeof type === 'string' && GLOSSARY_SKIP_TAGS.has(type);
}
interface GlossaryCtx { termSeen: Set<string>; matSeen: Set<string>; stdSeen: Set<string>; matMap: AutolinkMap | null; byKey: WikiByKey | null }

/** 문자열 leaf → 재료 링크(violet, /?d=repId) + 규격·장·절 링크 + 기술용어 링크(teal, popover) 합성.
 *  H6 W16 — byKey 전달로 authored [[key|label]] 도 해석 (byKey 없이도 linkify 가 라벨 평문 강등). */
function renderGlossaryString(str: string, ctx: GlossaryCtx, keyPrefix: string): ReactNode {
  const matNodes = ctx.matMap || ctx.byKey ? linkify(str, ctx.matMap, ctx.byKey, null, ctx.matSeen) : [{ t: 'text' as const, s: str }];
  const out: ReactNode[] = [];
  matNodes.forEach((mn, mi) => {
    if (mn.t === 'link') {
      out.push(
        <Link
          key={`${keyPrefix}-m${mi}`}
          href={`/?d=${encodeURIComponent(mn.repId)}`}
          title={`${mn.display} — 탐색기에서 보기`}
          className="text-violet-700 no-underline border-b border-dotted border-violet-300 hover:bg-violet-50 hover:border-violet-500"
        >{mn.s}</Link>,
      );
    } else {
      splitGuideText(mn.s, ctx.stdSeen).forEach((g, gi) => {
        const key = `${keyPrefix}-m${mi}g${gi}`;
        if (g.kind === 'standard') {
          out.push(<a key={key} href={g.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-2">{g.s}</a>);
        } else if (g.kind === 'guide') {
          out.push(<Link key={key} href={g.href} className="text-accent hover:underline">{g.s}</Link>);
        } else {
          linkifyTerms(g.s, ctx.termSeen).forEach((p, pi) =>
            out.push(
              p.t === 'term'
                ? <TermLink key={`${key}t${pi}`} slug={p.slug} short={p.short}>{p.s}</TermLink>
                : <Fragment key={`${key}t${pi}`}>{p.s}</Fragment>,
            ),
          );
        }
      });
    }
  });
  return out.length === 1 ? out[0] : <>{out}</>;
}

function processGlossary(node: ReactNode, ctx: GlossaryCtx, keyPrefix: string): ReactNode {
  if (typeof node === 'string') return renderGlossaryString(node, ctx, keyPrefix);
  if (Array.isArray(node)) return node.map((c, i) => <Fragment key={`${keyPrefix}-${i}`}>{processGlossary(c, ctx, `${keyPrefix}-${i}`)}</Fragment>);
  if (isValidElement(node)) {
    if (glossarySkip(node.type)) return node;
    const kids = (node.props as { children?: ReactNode })?.children;
    if (kids == null) return node;
    return cloneElement(node, undefined, processGlossary(kids, ctx, keyPrefix));
  }
  return node;
}
/** 가이드 챕터 본문을 감싸 기술용어(teal) + 합금명(violet) 자동링크.
 *  excludeTermSlug: 현재 용어 페이지 자신은 링크 제외(자기링크 방지). */
export function GlossaryText({ children, excludeTermSlug }: { children: ReactNode; excludeTermSlug?: string }) {
  const matMap = useContext(GuideMaterialMapContext);
  const byKey = useContext(GuideWikiByKeyContext);   // H6 W16 — authored [[key|label]]
  const ctx: GlossaryCtx = { termSeen: new Set(excludeTermSlug ? [excludeTermSlug] : []), matSeen: new Set(), stdSeen: new Set(), matMap, byKey };
  return <>{processGlossary(children, ctx, 'g')}</>;
}

/** R187 — Chapter 진행률 indicator helpers (localStorage 'am_guide_read_v3' = chapter id Set). */
const GUIDE_READ_KEY = 'am_guide_read_v3';
/* 장 구성이 바뀌기 전에 저장된 읽음 표시 — 같은 id 가 지금은 다른 장이라 옛 키마다 한 번 옮긴다. */
const GUIDE_READ_KEY_V1 = 'am_guide_read';
const GUIDE_READ_KEY_V2 = 'am_guide_read_v2';
const V1_TO_V2: Record<string, string> = {
  ch7: 'ch1', ch6: 'ch2', ch10: 'ch3', ch1: 'ch4', ch2: 'ch5', ch3: 'ch6', ch4: 'ch7', ch5: 'ch8', ch11: 'ch9',
  ch9: 'ch10', ch12: 'ch11', ch14: 'ch12', ch8: 'ch13', ch15: 'ch14', ch16: 'ch15', ch17: 'ch16', chGloss: 'chGloss',
};
/* 지금의 장 ← 그 내용이 들어 있던 옛 장들. 옛 장을 모두 읽었을 때만 읽음으로 옮긴다. 새로 쓴 장은 비워 둔다. */
const V3_FROM_V2: Record<string, string[]> = {
  ch1: ['ch4'], ch2: ['ch2'], ch3: ['ch3'], ch4: ['ch1'], ch5: ['ch5'], ch6: ['ch6', 'ch7', 'ch8'], ch8: ['ch9'], ch9: ['ch14'],
  ch10: ['ch15'], ch11: ['ch10'], ch12: ['ch16'], ch13: ['ch16'], ch14: ['ch16'], ch19: ['ch13'], chGloss: ['chGloss'],
};
function migrateReadChapters() {
  const ls = window.localStorage;
  const ids = (key: string): string[] | null => {
    const raw = ls.getItem(key);
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  };
  const v1 = ids(GUIDE_READ_KEY_V1);
  const v2 = ids(GUIDE_READ_KEY_V2) ?? v1?.map((id) => V1_TO_V2[id]).filter(Boolean);
  if (!v2) return;
  if (!ls.getItem(GUIDE_READ_KEY)) {
    ls.setItem(GUIDE_READ_KEY, JSON.stringify(Object.keys(V3_FROM_V2).filter((id) => V3_FROM_V2[id].every((o) => v2.includes(o)))));
  }
  ls.removeItem(GUIDE_READ_KEY_V1);
  ls.removeItem(GUIDE_READ_KEY_V2);
}
function loadReadChapters(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    migrateReadChapters();
    const raw = window.localStorage.getItem(GUIDE_READ_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch { return new Set(); }
}
function saveReadChapters(s: Set<string>) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(GUIDE_READ_KEY, JSON.stringify(Array.from(s))); } catch {}
}
/* R187 — Custom event 로 same-window cross-component state sync.
 * (localStorage 'storage' event 는 다른 window 만 fire 함. 같은 window 의 hook 인스턴스 간 sync 위해 custom event.) */
const GUIDE_READ_EVENT = 'guide-read-change';
export function useReadChapters(): { read: Set<string>; toggle: (id: string) => void; isRead: (id: string) => boolean } {
  const [read, setRead] = useState<Set<string>>(() => loadReadChapters());
  useEffect(() => {
    const refresh = () => setRead(loadReadChapters());
    const onStorage = (e: StorageEvent) => { if (e.key === GUIDE_READ_KEY) refresh(); };
    window.addEventListener('storage', onStorage);
    window.addEventListener(GUIDE_READ_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(GUIDE_READ_EVENT, refresh);
    };
  }, []);
  const toggle = (id: string) => {
    const next = new Set(loadReadChapters());
    if (next.has(id)) next.delete(id); else next.add(id);
    saveReadChapters(next);
    setRead(next);
    // Sync 다른 hook 인스턴스
    window.dispatchEvent(new CustomEvent(GUIDE_READ_EVENT));
  };
  const isRead = (id: string) => read.has(id);
  return { read, toggle, isRead };
}

/** 챕터 인트로 — 번호 배지 + 제목 + "이 챕터에서 배우는 것" */
/** R61 #11 — 모바일 (<sm) 에서는 chapter 가 collapsed 시작, 데스크탑은 항상 펼쳐짐.
 *  hash navigation (#ch2 등) 시 해당 챕터 자동 펼침.
 *  R187 — 학습 진행률 tracking: 'Mark as read' 버튼 + ✓ badge. */
/* children 이 **함수**로 올 수 있다 (F1).
   이 컴포넌트는 라우트가 다른 챕터면 아래에서 `return null` 하는데, JSX 로 받으면 본문 트리는
   부모가 **이미 다 만들어서** 넘긴 뒤다 — /guide/ch4 한 페이지에 모든 챕터 본문이 전부 구성되고
   나머지는 그대로 버려졌다. 함수로 받으면 early return 이후에만 호출하므로 그 낭비가 사라진다.
   **트리로 받아야 하는 이유도 같이 있다**: 아래 GlossaryText 가 완성된 element 트리를 걸어가며
   문자열 잎을 용어·합금 링크로 바꾼다. 그래서 본문은 컴포넌트(<Body/>)가 아니라 **호출하면
   트리를 돌려주는 순수 함수**여야 한다 — 컴포넌트로 감싸면 walker 가 children 을 못 봐서
   자동링크가 통째로 사라진다(실제로 한 번 그렇게 깨뜨려 보고 확인했다). */
export function Chapter({ n, id, title, learn, prereq, children }: { n: number; id: string; title: string; learn: string[]; prereq?: React.ReactNode; children?: React.ReactNode | (() => React.ReactNode) }) {
  /* R227/E14/H7 — 멀티페이지 라우팅. /guide/:section 이면 매칭 챕터만 렌더(나머지 null).
     section 미설정(/guide 랜딩)이면 종전대로 전부 렌더 → 하위호환. */
  const routeParams = useParams<{ section?: string }>();
  const routedSection = routeParams?.section;
  const isMobileInit = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
  const [isMobile, setIsMobile] = useState(() => isMobileInit);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const on = () => setIsMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const [open, setOpen] = useState(() => {
    if (typeof window === 'undefined') return n === 1;
    if (window.location.hash === `#${id}`) return true;
    return !window.matchMedia('(max-width: 639px)').matches || n === 1;
  });
  useEffect(() => {
    const onHash = () => { if (window.location.hash === `#${id}`) setOpen(true); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [id]);
  const effectiveOpen = routedSection ? true : (isMobile ? open : true); // 라우팅 단일 챕터는 항상 펼침
  // R187 — 진행률 hook
  const { isRead, toggle } = useReadChapters();
  const read = isRead(id);
  /* R188 — 학습 완료 chapter 의 'Review' toggle. learn section 을 collapse/expand.
   * Read 가 false 일 때 항상 expanded (initial 학습 mode).
   * Read 가 true 일 때 default collapsed (이미 학습 — review 시 expand). */
  const [reviewOpen, setReviewOpen] = useState(false);
  const learnVisible = !read || reviewOpen;
  // R227/E14/H7 — 라우팅: 다른 섹션이면 이 챕터는 렌더 안 함 (모든 hook 호출 이후이므로 안전).
  if (routedSection && routedSection !== id) return null;
  const body = typeof children === 'function' ? children() : children;
  return (
    <section id={id} className="scroll-mt-24 mt-14">
      <div className="border-b-2 border-accent/30 pb-4 mb-5">
        <div className="flex items-baseline gap-3">
          <span className="text-[10px] tracking-[0.2em] uppercase text-accent font-bold">CHAPTER {n}</span>
          {/* R187 — Read badge */}
          {read && (
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 font-semibold">
              ✓ 학습 완료
            </span>
          )}
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <button
            type="button"
            onClick={() => isMobile && setOpen(o => !o)}
            className="sm:cursor-default flex-1 text-left flex items-baseline gap-2"
            aria-expanded={effectiveOpen}
          >
            {isMobile && (effectiveOpen ? <ChevronDown className="w-4 h-4 text-accent flex-shrink-0 self-center" /> : <ChevronRight className="w-4 h-4 text-accent flex-shrink-0 self-center" />)}
            <h2 className="text-2xl font-bold text-foreground mt-1 tracking-tight">{title}</h2>
          </button>
          {/* R188 — Review toggle (학습 완료 chapter 만) + Mark as read toggle */}
          <div className="flex-shrink-0 flex items-center gap-1.5">
            {read && (
              <button
                type="button"
                onClick={() => setReviewOpen(v => !v)}
                className="text-[11px] px-2.5 py-1 rounded border font-medium transition-colors bg-violet-50 border-violet-300 text-violet-700 hover:bg-violet-100"
                title="이 chapter 의 학습 목표 다시 보기"
              >
                {reviewOpen ? '↑ 핵심 숨기기' : '↓ 핵심 다시 보기'}
              </button>
            )}
            <button
              type="button"
              onClick={() => toggle(id)}
              className={`text-[11px] px-2.5 py-1 rounded border font-medium transition-colors ${
                read
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-background border-border text-muted-foreground hover:border-accent hover:text-accent'
              }`}
              title={read ? '학습 완료 표시 취소' : '이 chapter 를 학습 완료로 표시 (localStorage 저장)'}
            >
              {read ? '✓ 읽음' : '읽음 표시'}
            </button>
          </div>
        </div>
        {effectiveOpen && learnVisible && (
          <>
            <div className={`mt-3 rounded-md border px-3 py-2 ${read ? 'bg-violet-50/50 border-violet-200' : 'bg-accent/5 border-accent/20'}`}>
              <p className={`text-[11px] font-semibold uppercase tracking-wide mb-1 ${read ? 'text-violet-700' : 'text-accent'}`}>
                {read ? '핵심 요약 (Review)' : '이 챕터에서 배우는 것'}
              </p>
              <ul className="list-disc pl-5 text-sm space-y-0.5 text-foreground/85">
                {learn.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            </div>
            {prereq && (
              <p className="mt-2 text-[12px] text-muted-foreground italic">선수 지식: <GlossaryText>{prereq}</GlossaryText></p>
            )}
          </>
        )}
      </div>
      {effectiveOpen && (routedSection ? <GlossaryText>{body}</GlossaryText> : body)}
    </section>
  );
}

/** 소제목 */
export function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-bold text-foreground mt-8 mb-2 flex items-center gap-2">{children}</h3>;
}

/** 물성 카드 (물성 사전) — 작은 아이콘 슬롯 포함. propKey 는 측정 규격과 용어 문서를 찾는 열쇠다. */
export function PropCard({ propKey, name, unit, icon, intuition, useFor, range }: { propKey: string; name: string; unit: string; icon?: React.ReactNode; intuition: string; useFor: string; range: string }) {
  const measure = PROPERTY_MEASUREMENT[propKey];
  const term = glossarySlugFor(propKey);
  return (
    <div className="rounded-lg border border-border bg-card p-4 hover:border-accent/40 transition-colors">
      <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2 mb-2">
        <div className="min-w-0">
          <p className="font-bold text-foreground">{name}</p>
          <p className="font-mono text-[11px] text-accent">{unit}</p>
        </div>
        {icon && <div className="w-28 h-20 flex-shrink-0 bg-muted/30 rounded border border-border/50 p-1.5">{icon}</div>}
      </div>
      <p className="text-[13px] leading-relaxed text-foreground/90"><b className="text-accent">물리적 의미:</b> <GlossaryText>{intuition}</GlossaryText></p>
      <p className="text-[12px] mt-2 leading-relaxed text-muted-foreground"><b className="text-foreground/80">관련 설계 요구:</b> <GlossaryText>{useFor}</GlossaryText></p>
      <p className="text-[11px] mt-2 text-muted-foreground font-mono"><b className="not-italic text-foreground/70">일반 범위:</b> {range}</p>
      {measure && (
        <div className="text-[12px] mt-2 pt-2 border-t border-border/60 leading-relaxed text-muted-foreground" data-measure={propKey}>
          <p><b className="text-foreground/80">측정:</b> {measure.std ? <StandardText text={measure.std} /> : '정해진 시험 규격 없음'}</p>
          <p className="mt-0.5"><b className="text-foreground/80">숫자를 바꾸는 것:</b> {measure.vary}</p>
          <p className="mt-1 flex flex-wrap gap-x-2">
            {term && <Link href={`/guide/term/${term}`} className="text-accent hover:underline">조건별 차이 자세히</Link>}
            {measure.sections.map((no) => <Link key={no} href={`/guide/ch${no.split('.')[0]}#${no}`} className="text-accent hover:underline">{no} {MEASUREMENT_SECTION[no]}</Link>)}
          </p>
        </div>
      )}
    </div>
  );
}

/** 워크드 예제의 한 단계 — 번호 + 식 + 설명 */
export function Step({ n, title, formula, result, note }: { n: number; title: React.ReactNode; formula?: React.ReactNode; result?: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="flex gap-3 my-2">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-accent text-white text-sm font-bold flex items-center justify-center shadow-sm">{n}</div>
      <div className="flex-1 min-w-0 border-l-2 border-accent/30 pl-3 pb-2">
        <p className="text-sm font-semibold text-foreground"><GlossaryText>{title}</GlossaryText></p>
        {formula && <p className="font-mono text-[13px] mt-1 bg-muted/40 px-2 py-1 rounded inline-block text-foreground/90">{formula}</p>}
        {result && <p className="text-sm mt-1 text-foreground/90"><b className="text-emerald-700">→</b> <GlossaryText>{result}</GlossaryText></p>}
        {note && <p className="text-[12px] mt-1 text-muted-foreground italic"><GlossaryText>{note}</GlossaryText></p>}
      </div>
    </div>
  );
}

/** 단면 형상 카드 (Chapter 6) */
export function ShapeCard({ svg, name, dims, formulas, usedFor }: { svg: React.ReactNode; name: string; dims: string; formulas: { label: string; expr: string }[]; usedFor: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="w-24 h-24 flex-shrink-0 bg-muted/30 rounded border border-border/60 flex items-center justify-center p-1">{svg}</div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-foreground">{name}</p>
          <p className="text-[11px] text-muted-foreground font-mono">{dims}</p>
        </div>
      </div>
      <div className="mt-3 space-y-1">
        {formulas.map((f, i) => (
          <div key={i} className="flex items-baseline gap-2 text-[12.5px]">
            <span className="font-mono text-accent w-12 flex-shrink-0">{f.label}</span>
            <span className="font-mono text-foreground/90">{f.expr}</span>
          </div>
        ))}
      </div>
      <p className="text-[11px] mt-3 pt-2 border-t border-border/60 text-muted-foreground"><b className="text-foreground/80">자주 쓰이는 곳:</b> <GlossaryText>{usedFor}</GlossaryText></p>
    </div>
  );
}

/** 보 하중 케이스 카드 (Chapter 7) */
export function LoadCard({ svg, name, deflection, moment, common, hint }: { svg: React.ReactNode; name: string; deflection: string; moment: string; common: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="font-bold text-foreground mb-2">{name}</p>
      <div className="bg-muted/30 rounded border border-border/60 p-2 flex items-center justify-center min-h-[88px]">{svg}</div>
      {/* R189 — label width w-16 (64px) 가 한글 "최대 처짐"/"최대 모멘트" mono 7-8글자 (~84-96px)
                보다 좁아 줄바꿈 ('최대 처\n트') 발생 → w-20 (80px) 으로 확장. */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-baseline gap-2 text-[13px]">
          <span className="font-mono text-accent w-24 flex-shrink-0 whitespace-nowrap">최대 처짐</span>
          <span className="font-mono text-foreground/90">{deflection}</span>
        </div>
        <div className="flex items-baseline gap-2 text-[13px]">
          <span className="font-mono text-accent w-24 flex-shrink-0 whitespace-nowrap">최대 모멘트</span>
          <span className="font-mono text-foreground/90">{moment}</span>
        </div>
      </div>
      <p className="text-[11px] mt-3 pt-2 border-t border-border/60 text-muted-foreground"><b className="text-foreground/80">자주 쓰이는 예:</b> <GlossaryText>{common}</GlossaryText></p>
      {hint && <p className="text-[11px] mt-1 text-amber-700">⚠ <GlossaryText>{hint}</GlossaryText></p>}
    </div>
  );
}

/** 사례별 카드 (Chapter 1) — 기존 SVG / 외부 링크 유지 */
export function Scenario({ n, title, presetKey, diagram, examples, situation, needs, steps, families, onConfigure }: {
  n: number;
  title: React.ReactNode;
  presetKey: ScenarioKey;
  diagram: React.ReactNode;
  examples: React.ReactNode;
  situation: React.ReactNode;
  needs: React.ReactNode;
  steps: React.ReactNode[];
  families: React.ReactNode;
  onConfigure: (k: ScenarioKey) => void;
}) {
  const Label = ({ children }: { children: React.ReactNode }) => (
    <span className="text-[11px] font-semibold uppercase tracking-wide text-accent/80">{children}</span>
  );
  return (
    <div className="rounded-lg border border-border bg-card p-4 my-5">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-32 h-24 bg-muted/30 rounded border border-border/60 flex items-center justify-center p-2">{diagram}</div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground"><span className="text-accent">사례 {n}.</span> {title}</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed"><GlossaryText>{situation}</GlossaryText></p>
          <p className="text-xs mt-2 leading-relaxed"><Label>실제 예시</Label> <span className="ml-1"><GlossaryText>{examples}</GlossaryText></span></p>
        </div>
      </div>
      <div className="mt-3 space-y-2 text-sm leading-relaxed">
        <div><Label>요구 → 숫자</Label><div className="mt-0.5"><GlossaryText>{needs}</GlossaryText></div></div>
        <div><Label>이 앱에서</Label><ol className="list-decimal pl-5 space-y-0.5 mt-0.5">{steps.map((s, i) => <li key={i}><GlossaryText>{s}</GlossaryText></li>)}</ol></div>
        <div><Label>유력 재료군</Label> <span><GlossaryText>{families}</GlossaryText></span></div>
      </div>
      <div className="mt-3 pt-3 border-t border-border/60 flex justify-end gap-2">
        <button type="button" onClick={() => onConfigure(presetKey)} className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded border border-accent text-accent hover:bg-accent/10 transition-colors" title="치수·하중을 입력해 정밀하게 시작">
          <Settings className="w-3 h-3" /> 세부 조건 입력
        </button>
        <Link href={`/?p=${presetKey}`} className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded bg-accent text-white hover:bg-accent/90 transition-colors" title="기본값으로 바로 시작">
          <Play className="w-3 h-3" /> 빠른 시작
        </Link>
      </div>
    </div>
  );
}
