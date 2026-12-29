/*
 * family 계보 페이지 — /guide/lineage/:family
 * 그 family 만 그린 지도 + 세대 표(연도·합금·갈라진 이유·근거) + 해설 + LPBF 재료 전부의 상태별 탐색기 링크.
 * 가이드 사이드바(Ch.10 활성)를 재사용해 챕터 네비를 유지한다.
 */
import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { ArrowLeft, GraduationCap, ChevronRight, GitBranch } from 'lucide-react';
import { GuideSidebar } from './GuideSidebar';
import { TOC } from './toc';
import { useReadChapters, GlossaryText, GuideMaterialMapContext, GuideWikiByKeyContext } from './components';
import { LineageMap, NodeMaterials } from './LineageMap';
import { useWikiRefs } from '@/hooks/useWikiRefs';
import { buildAutolinkMap } from '@/lib/wiki-link';
import { usePageMeta } from '@/lib/page-meta';
import { explorerHref as explorerHomeHref } from '@/lib/explorer-return';
import { KoreanContentNotice } from '@/components/KoreanContentNotice';
import {
  LINEAGE, ROUTE_LABEL, lineageFamily, lineageLabel, membersByBase, explorerHref, familyHref, hasLpbf,
  type LineageEdge, type LineageNode,
} from '@/lib/alloy-lineage';

/** 같은 페이지 안의 앵커 — 노드 카드 또는 LPBF 묶음. */
const anchorOf = (id: string) => (id.startsWith('lpbf:') ? `#lp-${id.slice(5)}` : `#node-${id}`);

function EdgeLine({ e, other }: { e: LineageEdge; other: string }) {
  return (
    <li>
      <a href={anchorOf(other)} className="font-semibold text-accent hover:underline">{lineageLabel(other)}</a>
      {e.label && <span className="text-muted-foreground"> — {e.label}</span>}
      {e.evidence && <span className="block text-[12px] text-muted-foreground">“{e.evidence.quote}” · {e.evidence.story_display}</span>}
    </li>
  );
}

function NodeCard({ node: n }: { node: LineageNode }) {
  const incoming = LINEAGE.edges.filter((e) => e.to === n.id);
  const outgoing = LINEAGE.edges.filter((e) => e.from === n.id);
  return (
    <article id={`node-${n.id}`} className="rounded-lg border border-border p-3 scroll-mt-16 space-y-2 text-[13px]">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-mono text-[12px] text-accent">{n.year_label ?? n.year}</span>
        <h4 className="text-[14.5px] font-bold">{n.name}</h4>
        <span className="text-[12px] text-muted-foreground">{n.sub}</span>
        {n.kind === 'event' && <span className="text-[10.5px] px-1.5 py-0.5 rounded border border-dashed border-border text-muted-foreground">공정·사건</span>}
        {hasLpbf(n) && <span className="text-[10.5px] px-1.5 py-0.5 rounded border border-accent/50 text-accent font-semibold">LPBF 재료 있음</span>}
      </header>
      <p className="leading-relaxed text-foreground/90"><GlossaryText>{n.why}</GlossaryText></p>
      <p className="text-[12px] text-muted-foreground">
        근거: “{n.quote}” ·{' '}
        {n.rep_id ? <Link href={explorerHref(n.rep_id)} className="text-accent hover:underline">{n.story_display}</Link> : n.story_display}
      </p>
      {(incoming.length > 0 || outgoing.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-2">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground">어디서 왔나</p>
            {incoming.length
              ? <ul className="space-y-1">{incoming.map((e) => <EdgeLine key={e.from} e={e} other={e.from} />)}</ul>
              : <p className="text-[12px] text-muted-foreground">계보의 출발점</p>}
          </div>
          {outgoing.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground">이어진 갈래</p>
              <ul className="space-y-1">{outgoing.map((e) => <EdgeLine key={e.to} e={e} other={e.to} />)}</ul>
            </div>
          )}
        </div>
      )}
      <NodeMaterials node={n} />
    </article>
  );
}

export default function GuideLineagePage() {
  const { family: familyId } = useParams<{ family: string }>();
  const family = lineageFamily(familyId);
  const { isRead } = useReadChapters();
  usePageMeta(family ? `${family.display} 계보 · Guide` : '재료 개발 계보 · Guide', family ? family.hook : null);
  const wikiLookups = useWikiRefs();
  const materialMap = useMemo(() => (wikiLookups ? buildAutolinkMap(wikiLookups) : null), [wikiLookups]);
  const nodes = LINEAGE.nodes.filter((n) => n.family === familyId).sort((a, b) => a.year - b.year);

  // SPA 이동으로 #lp-<story> 에 들어오면 브라우저가 스스로 스크롤하지 않는다.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ block: 'start' });
  }, [familyId]);

  return (
    <GuideMaterialMapContext.Provider value={materialMap}>
    <GuideWikiByKeyContext.Provider value={wikiLookups?.byKey ?? null}>
    <div className="min-h-screen bg-background text-foreground" lang="ko">
      <header className="sticky top-0 z-20 h-12 flex items-center gap-2 sm:gap-3 px-2 sm:px-4 border-b border-border bg-[oklch(0.22_0.055_250)] text-sidebar-foreground">
        <Link href={explorerHomeHref()} className="flex items-center gap-1 text-xs sm:text-sm hover:text-white text-sidebar-foreground/80 whitespace-nowrap">
          <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">탐색기</span>
        </Link>
        <div className="w-px h-5 bg-sidebar-border hidden sm:block" />
        <Link href="/guide" className="flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-white whitespace-nowrap">
          <GraduationCap className="w-4 h-4 text-accent" /> 재료 선택 가이드
        </Link>
        <Link href="/guide/ch10" className="ml-auto flex items-center gap-1 text-[12px] text-sidebar-foreground/80 hover:text-white whitespace-nowrap">
          <GitBranch className="w-3.5 h-3.5" /> 재료 개발 계보
        </Link>
      </header>
      <KoreanContentNotice what="alloy lineage page" />

      <div className="flex">
        <GuideSidebar toc={TOC} section="ch10" isRead={isRead} />
        <div className="mx-auto max-w-3xl px-5 py-10 flex-1 min-w-0">
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground mb-4">
            <Link href="/guide/ch10" className="hover:text-accent">재료 개발 계보</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground/70">{family ? family.display : familyId}</span>
          </div>

          {!family ? (
            <div className="rounded-lg border border-border bg-muted/30 p-6 text-center">
              <p className="text-sm text-muted-foreground">“{familyId}” 계보를 찾을 수 없습니다.</p>
              <Link href="/guide/ch10" className="inline-block mt-3 text-sm text-accent hover:underline">← 재료 개발 계보로</Link>
            </div>
          ) : (
            <article>
              <h1 className="text-2xl font-bold tracking-tight">{family.display} 계보</h1>
              <p className="mt-2 text-[14px] text-foreground/80">{family.hook}</p>
              <nav className="mt-3 flex flex-wrap gap-1.5" aria-label="다른 family 계보">
                {LINEAGE.families.map((f) => (
                  <Link
                    key={f.id}
                    href={familyHref(f.id)}
                    aria-current={f.id === family.id ? 'page' : undefined}
                    className={`text-[12px] px-2.5 py-1 rounded-full border ${f.id === family.id ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-border hover:border-accent/50'}`}
                  >{f.short}</Link>
                ))}
              </nav>

              <LineageMap key={family.id} family={family.id} />

              <div className="mt-6 space-y-6">
                {family.sections.map((sec) => (
                  <section key={sec.heading}>
                    <h2 className="text-[15px] font-bold border-b border-border/60 pb-1 mb-2">{sec.heading}</h2>
                    <p className="text-[13.5px] leading-relaxed text-foreground/90"><GlossaryText>{sec.body}</GlossaryText></p>
                  </section>
                ))}
              </div>

              <h2 className="text-[15px] font-bold border-b border-border/60 pb-1 mt-8 mb-2">갈래별 합금 — 왜 나왔나</h2>
              <div className="space-y-6">
                {family.branches.map((b) => (
                  <section key={b.id} aria-label={`${b.label} 갈래`}>
                    <h3 className="text-[13.5px] font-bold text-accent mb-2">{b.label}</h3>
                    <div className="space-y-3">
                      {nodes.filter((n) => n.branch === b.id).map((n) => <NodeCard key={n.id} node={n} />)}
                    </div>
                  </section>
                ))}
              </div>

              <h2 className="text-[15px] font-bold border-b border-border/60 pb-1 mt-8 mb-2">LPBF 재료</h2>
              <p className="text-[12px] text-muted-foreground mb-3">상태 칩을 누르면 탐색기에서 그 재료의 상세가 열립니다.</p>
              <div className="space-y-3">
                {family.lpbf_groups.map((g) => (
                  <section key={g.story} id={`lp-${g.story}`} className="rounded-lg border border-border p-3 scroll-mt-16">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-[14px] font-bold">{g.label}</h3>
                      <span className="text-[10.5px] px-1.5 py-0.5 rounded border border-border text-muted-foreground">{ROUTE_LABEL[g.route]}</span>
                      <span className="text-[11.5px] text-muted-foreground">
                        스토리: {g.rep_id ? <Link href={explorerHref(g.rep_id)} className="text-accent hover:underline">{g.story_display}</Link> : g.story_display}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {membersByBase(g.members).map(({ base, items }) => (
                        <li key={base} className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
                          <span className="font-semibold mr-1">{base}</span>
                          {items.map((m) => (
                            <Link key={m.id} href={explorerHref(m.id)} className="text-[11.5px] px-2 py-1 rounded-full border border-accent/40 bg-accent/5 hover:bg-accent/10" title={`탐색기에서 ${base}${m.state ? ` — ${m.state}` : ''} 보기`}>
                              {m.state ?? '상세'}
                            </Link>
                          ))}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="mt-8 pt-3 border-t border-border flex flex-wrap gap-3 text-[12.5px]">
                <Link href="/guide/ch10" className="text-accent hover:underline">← 전체 계보 지도</Link>
                <Link href={`/guide/${family.basics}`} className="text-accent hover:underline">재료 기본기와 재료군 (이름 읽는 법 · 열처리 · 강화 방법)</Link>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
    </GuideWikiByKeyContext.Provider>
    </GuideMaterialMapContext.Provider>
  );
}
