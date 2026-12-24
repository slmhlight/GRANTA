/*
 * R227/E14/H7 — 챕터별 상세 목차(sub-TOC)와 절 앵커 이동.
 * 활성 챕터(<section id={section}>)의 h3 소제목을 스캔해 앵커 목차를 렌더.
 * h3 에 id 가 없으면 슬러그로 부여(스크롤 타깃). 섹션 2개 미만이면 숨김.
 * 주소의 #16.5.1 처럼 절 번호나 제목을 적은 해시도 받는다 — 도구·용어·검색이 이 형식으로 링크한다.
 */
import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';

const slug = (s: string) =>
  s.trim().toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sec';

export interface SectionItem { id: string; text: string }

export function scanSections(section: string): SectionItem[] {
  const root = document.getElementById(section);
  if (!root) return [];
  return Array.from(root.querySelectorAll('h3')).map((h, i) => {
    const text = (h.textContent || '').trim() || `섹션 ${i + 1}`;
    if (!h.id) h.id = `s-${slug(text)}-${i}`;
    h.classList.add('scroll-mt-20');
    return { id: h.id, text };
  });
}

/** 해시가 가리키는 제목 — id, 절 번호(16.3 은 첫 하위 절도), 제목 글자 순으로 찾는다. */
export function resolveSection(items: SectionItem[], hash: string): string | undefined {
  let key = hash.replace(/^#/, '');
  try { key = decodeURIComponent(key); } catch { /* 깨진 % 표기는 적힌 그대로 비교한다 */ }
  if (!key) return undefined;
  return (items.find((it) => it.id === key)
    ?? items.find((it) => it.text === key || it.text.startsWith(`${key} `) || it.text.startsWith(`${key}.`)))?.id;
}

/** 검색이 거는 노트·단계 제목(h3 가 아님) — 그 글자를 담은 가장 짧은 요소를 찾아 id 를 준다. */
function resolveText(section: string, hash: string): string | undefined {
  const root = document.getElementById(section);
  let key = hash.replace(/^#/, '');
  try { key = decodeURIComponent(key); } catch { return undefined; }
  if (!root || key.length < 2) return undefined;
  const squeeze = (s: string | null) => (s || '').replace(/\s+/g, '');
  const want = squeeze(key);
  let best: HTMLElement | undefined, len = want.length + 12;   // 제목 앞의 그림글자·번호만큼의 여유
  root.querySelectorAll<HTMLElement>('p, div, h4, summary, button').forEach((e) => {
    const t = squeeze(e.textContent);
    if (t.length < len && t.includes(want)) { best = e; len = t.length; }
  });
  if (!best) return undefined;
  if (!best.id) best.id = `t-${slug(key)}`;
  best.classList.add('scroll-mt-20');
  return best.id;
}

let release: (() => void) | undefined;
/** 제목으로 옮긴 뒤 그림이 늦게 떠서 높이가 바뀌면 다시 맞춘다. 사용자가 직접 움직이면 놓는다. */
export function goToSection(id: string) {
  release?.();
  const el = document.getElementById(id);
  if (!el) return;
  const align = () => el.scrollIntoView({ block: 'start' });
  align();
  const root = el.closest('section');
  if (!root || typeof ResizeObserver === 'undefined') return;
  const ro = new ResizeObserver(align);
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  release = () => { ro.disconnect(); inputs.forEach((e) => window.removeEventListener(e, release!, true)); release = undefined; };
  // capture — 검색에서 Enter 로 왔을 때 그 keydown 이 아직 올라오는 중이라, 버블 단계로 걸면 곧바로 놓아 버린다.
  inputs.forEach((e) => window.addEventListener(e, release!, { passive: true, capture: true }));
  ro.observe(root);
}

export function SectionLinks({ items, onPick, className }: { items: SectionItem[]; onPick?: () => void; className?: string }) {
  return (
    <ol className={className}>
      {items.map((it) => (
        <li key={it.id} className="break-inside-avoid">
          <a
            href={`#${it.id}`}
            onClick={(e) => { e.preventDefault(); history.replaceState(null, '', `#${it.id}`); onPick?.(); goToSection(it.id); }}
            className="block text-[12.5px] leading-snug text-foreground/75 hover:text-accent hover:underline underline-offset-2 py-0.5"
          >
            {it.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function ChapterSubToc({ section }: { section: string }) {
  const [items, setItems] = useState<SectionItem[]>([]);
  /* 휴대폰에서는 절 40여 줄이 첫 화면을 덮는다 — 접어 두고 누르면 편다. */
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // 챕터 콘텐츠가 마운트된 뒤 h3 스캔 (라우팅 전환 후 살짝 지연 허용).
    const scan = () => { const list = scanSections(section); setItems(list); return list; };
    const jump = () => {
      const { hash } = window.location;
      if (!hash) return;
      const id = resolveSection(scanSections(section), hash) ?? resolveText(section, hash);
      if (id) goToSection(id); else window.scrollTo(0, 0);
    };
    scan();
    jump();
    const t = setTimeout(scan, 150); // 지연 렌더(차트 등) 대비 한 번 더
    /* wouter 의 <Link> 는 pushState 로 옮기므로 hashchange 가 나지 않는다 — 라우터가 쏘는 'pushState' 를 함께 듣는다. */
    window.addEventListener('hashchange', jump);
    window.addEventListener('pushState', jump);
    return () => { clearTimeout(t); window.removeEventListener('hashchange', jump); window.removeEventListener('pushState', jump); release?.(); };
  }, [section]);

  if (items.length < 2) return null;

  return (
    <nav className="rounded-lg border border-accent/25 bg-accent/5 p-3 mb-6" aria-label="이 챕터의 목차">
      <p className="hidden md:flex text-[11px] font-bold uppercase tracking-wide text-accent mb-1.5 items-center gap-1.5">
        <List className="w-3.5 h-3.5" /> 이 챕터의 목차
      </p>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="md:hidden w-full text-[12px] font-bold text-accent flex items-center gap-1.5">
        <List className="w-3.5 h-3.5" /> 이 챕터의 목차 ({items.length}개 절) <ChevronDown className={`ml-auto w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <SectionLinks items={items} className={`space-y-0.5 sm:columns-2 sm:gap-4 md:block ${open ? 'mt-1.5' : 'hidden'}`} />
    </nav>
  );
}
