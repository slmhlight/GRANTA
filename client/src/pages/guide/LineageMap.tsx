/*
 * 재료 개발 계보 지도 (Guide Ch.10 · family 페이지 공용).
 * 위→아래 시대 띠, 왼→오 열(개요: family / family 페이지: 갈래), 맨 아래 LPBF 도착점.
 * 개요는 핵심 노드만 보이고 "전체"로 펼친다 — 숨긴 노드를 건너는 연결은 하나로 접어 그린다.
 * 노드·칩을 고르면 이어진 갈래만 진하게 하고, 아래 패널에 개발 사유·근거 인용·DB 재료 링크를 연다.
 * 개요(family 8열)는 viewBox 960, family 페이지(갈래 열)는 720 — 넓은 화면에서는 본문 폭 밖으로 넓히고, 좁은 화면은 가로 스크롤.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useLocation } from 'wouter';
import {
  LINEAGE, ROUTE_LABEL, computeLayout, familyColumns, branchColumns, lineageFocus, lineageLabel, lineageNode, lpbfGroup,
  membersByBase, materialsByProcess, hasLpbf, explorerHref, familyHref, nodeHref, fitText, wrapLabel, NAME_PX, nameWidth,
  type LineageEdge, type LpbfGroup, type LineageFamily, type LineageNode,
} from '@/lib/alloy-lineage';
import { GlossaryText } from './components';

const W_OVERVIEW = 960;
const W_FAMILY = 720;
/** 연도·부제·연결 라벨·시대 라벨 — 개요(960)가 xl 화면 프레임(약 920px)에 줄어도 10px 이상 남는 크기. */
const SMALL_PX = 10.5;
const ERA_FILL = 'oklch(0.975 0.004 250)';
const ROUTE_STROKE: Record<string, string> = { direct: 'oklch(0.55 0.14 220)', cast: 'oklch(0.55 0.12 170)', am: 'oklch(0.6 0.15 50)' };

const edgeKey = (e: LineageEdge) => `${e.from}>${e.to}`;

const CORE_COUNT = LINEAGE.nodes.filter((n) => n.core).length;

/** family 를 주면 그 family 의 갈래 열로 모든 노드를, 안 주면 family 열 개요(핵심/전체 토글)를 그린다. */
export function LineageMap({ family, initialSelected = null }: { family?: string; initialSelected?: string | null }) {
  const [coreOnly, setCoreOnly] = useState(!family);
  const W = family ? W_FAMILY : W_OVERVIEW;
  const layout = useMemo(
    () => computeLayout(family ? branchColumns(family) : familyColumns(), W, { coreOnly: !family && coreOnly }),
    [family, coreOnly, W],
  );
  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [, navigate] = useLocation();
  const focus = selected ? lineageFocus(selected) : null;
  const edges = layout.edges;
  const panelRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState(false);
  const pick = (id: string) => { setPicked(selected !== id); setSelected(selected === id ? null : id); };
  /* 지도가 화면보다 길어 아래 패널이 열려도 보이지 않는다 — 직접 고른 때만 패널이 보일 만큼 내린다. */
  useEffect(() => {
    if (!picked || !selected) return;
    panelRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [picked, selected]);
  const onKey = (id: string) => (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') { setSelected(null); return; }
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(id); }
  };

  // 같은 노드에서 나가는 우회선끼리 겹치지 않게 조금씩 비켜 둔다.
  const railOffset = new Map<string, number>();
  const seen = new Map<string, number>();
  for (const e of edges) {
    if (layout.adjacent.has(edgeKey(e))) continue;
    const side = e.to.startsWith('lpbf:') ? 'R' : 'L';
    const k = `${e.from}|${side}`;
    const n = seen.get(k) ?? 0;
    seen.set(k, n + 1);
    railOffset.set(edgeKey(e), n);
  }

  return (
    <div className="my-4" data-testid="lineage-map">
      {!family && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px]" role="group" aria-label="지도 범위">
          <button type="button" aria-pressed={coreOnly} onClick={() => setCoreOnly(true)}
            className={`px-2.5 py-1 rounded-full border ${coreOnly ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-border hover:border-accent/50'}`}>
            핵심 갈래 {CORE_COUNT}
          </button>
          <button type="button" aria-pressed={!coreOnly} onClick={() => setCoreOnly(false)}
            className={`px-2.5 py-1 rounded-full border ${!coreOnly ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-border hover:border-accent/50'}`}>
            전체 {LINEAGE.nodes.length}
          </button>
          <span className="text-muted-foreground">열 제목을 누르면 그 family 의 갈래별 지도로 갑니다.</span>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-border bg-card xl:-mx-24" data-testid="lineage-map-frame">
        <svg viewBox={`0 0 ${W} ${layout.height}`} className={`block w-full xl:min-w-0 ${family ? 'min-w-[720px]' : 'min-w-[960px]'}`} role="group" aria-label="재료 개발 계보 흐름도">
          {layout.eras.map((era, i) => (
            <g key={era.label}>
              {i % 2 === 0 && <rect x={0} y={era.y} width={W} height={era.h} fill={ERA_FILL} />}
            </g>
          ))}
          <rect x={0} y={layout.lpbfTop} width={W} height={layout.height - layout.lpbfTop} fill="oklch(0.97 0.02 220)" />
          <text x={6} y={layout.lpbfTop + 18} fontSize={11} fontWeight={700} fill="oklch(0.4 0.12 220)">LPBF 로 만드는 재료</text>
          {layout.columns.map((c) => {
            const head = (
              <text x={c.x + c.w / 2} y={18} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="oklch(0.22 0.055 250)">
                {fitText(c.label, c.w - 6, 11.5)}
              </text>
            );
            if (!c.href) return <g key={c.key}>{head}</g>;
            const href = c.href;
            return (
              <g
                key={c.key}
                role="link"
                tabIndex={0}
                aria-label={`${c.label} 계보 페이지`}
                className="cursor-pointer focus:outline-none [&:hover_text]:fill-[oklch(0.5_0.16_220)] [&:focus_text]:fill-[oklch(0.5_0.16_220)]"
                onClick={() => navigate(href)}
                onKeyDown={(ev) => { if (ev.key === 'Enter') navigate(href); }}
              >
                <rect x={c.x + 2} y={4} width={c.w - 4} height={20} fill="transparent" />
                {head}
              </g>
            );
          })}

          {/* 연결 */}
          {edges.map((e) => {
            const a = layout.boxes.get(e.from)!, b = layout.boxes.get(e.to)!;
            const k = edgeKey(e);
            const hot = !!focus && focus.has(e.from) && focus.has(e.to);
            const dim = !!focus && !hot;
            const toLp = e.to.startsWith('lpbf:');
            const ca = layout.colOf.get(e.from)!, cb = layout.colOf.get(e.to)!;
            const off = (railOffset.get(k) ?? 0) * 1.5;
            let d: string;
            let label: { x: number; y: number } | null = null;
            if (layout.adjacent.has(k)) {
              const x = a.x + a.w / 2;
              /* 첫 열에서는 이름이 다음 시대 이름과 같은 줄에 놓일 수 있다 — 그 줄 위로 올린다. */
              const mid = (a.y + a.h + b.y) / 2 + 4;
              const era = ca === 0 ? layout.eras.find((r) => mid > r.y - 2 && mid < r.y + 26) : undefined;
              label = { x, y: era ? era.y - 3 : mid };
              /* 선이 이름을 지나가지 않게 이름 자리에서 끊는다. */
              d = e.label ? `M${x},${a.y + a.h} V${label.y - 9.5} M${x},${label.y + 3.5} V${b.y}` : `M${x},${a.y + a.h} V${b.y}`;
            } else if (ca !== cb) {
              // 열을 건널 때: 출발 열의 가장자리 틈으로 내려가, 도착 노드 위 빈 줄(또는 칩 높이)에서 옆으로.
              const col = layout.columns[ca];
              const right = cb > ca;
              const rx = right ? col.x + col.w - 2 - off : col.x + 2 + off;
              const sx = right ? a.x + a.w : a.x;
              d = toLp
                ? `M${sx},${a.y + a.h / 2} H${rx} V${b.y + b.h / 2} H${right ? b.x : b.x + b.w}`
                : `M${sx},${a.y + a.h / 2} H${rx} V${b.y - 9} H${b.x + b.w / 2} V${b.y}`;
            } else if (toLp) {
              const rx = a.x + a.w + 3 + off;
              d = `M${a.x + a.w},${a.y + a.h / 2} H${rx} V${b.y + b.h / 2} H${b.x + b.w}`;
            } else {
              const lx = a.x - 3 - off;
              d = `M${a.x},${a.y + a.h / 2} H${lx} V${b.y + b.h / 2} H${b.x}`;
            }
            const stroke = e.kind === 'next' ? 'oklch(0.55 0.03 250)' : e.kind === 'redesign' ? ROUTE_STROKE.am : ROUTE_STROKE.direct;
            return (
              <g key={k} opacity={dim ? 0.12 : hot ? 1 : e.kind === 'next' ? 0.9 : 0.45}>
                <path d={d} fill="none" stroke={stroke} strokeWidth={hot ? 2.2 : 1.3} strokeDasharray={e.kind === 'redesign' ? '5 4' : e.via ? '1.5 3' : undefined}>
                  <title>{`${lineageLabel(e.from)} → ${lineageLabel(e.to)}${e.label ? ` · ${e.label}` : ''}${e.via ? ` (${e.via.map(lineageLabel).join(' → ')} 경유)` : ''}`}</title>
                </path>
                {label && e.label && (
                  <text x={label.x} y={label.y} textAnchor="middle" fontSize={SMALL_PX} fill={hot ? 'oklch(0.22 0.055 250)' : 'oklch(0.45 0.04 250)'} fontWeight={hot ? 700 : 400}>
                    {fitText(e.label, a.w - 4, SMALL_PX)}
                  </text>
                )}
              </g>
            );
          })}

          {/* 시대 이름 — 옆 연결선이 지나가는 자리라 띠 색 바탕을 깔고 선 위에 그린다. */}
          {layout.eras.map((era, i) => (
            <g key={era.label}>
              <rect x={8} y={era.y + 1} width={era.label.length * 6.6 + 4} height={14} fill={i % 2 === 0 ? ERA_FILL : 'var(--card)'} />
              <text x={10} y={era.y + 12} fontSize={SMALL_PX} fill="oklch(0.48 0.04 250)">{era.label}</text>
            </g>
          ))}

          {/* 노드 */}
          {LINEAGE.nodes.filter((n) => layout.boxes.has(n.id)).map((n) => {
            const bx = layout.boxes.get(n.id)!;
            const sel = selected === n.id;
            const dim = !!focus && !focus.has(n.id);
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-pressed={sel}
                aria-label={`${n.year_label ?? n.year} ${n.name}`}
                className="cursor-pointer focus:outline-none [&:focus_rect]:stroke-[oklch(0.62_0.17_220)] [&:hover_rect]:stroke-[oklch(0.62_0.17_220)]"
                opacity={dim ? 0.38 : 1}
                onClick={() => pick(n.id)}
                onKeyDown={onKey(n.id)}
              >
                <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={5}
                  fill={sel ? 'oklch(0.95 0.03 220)' : n.kind === 'event' ? 'oklch(0.93 0.008 250)' : 'oklch(1 0 0)'}
                  stroke={sel ? 'oklch(0.62 0.17 220)' : 'oklch(0.82 0.015 250)'} strokeWidth={sel ? 2.2 : 1.1}
                  strokeDasharray={n.kind === 'event' ? '4 3' : undefined} />
                <title>{`${n.year_label ?? n.year} ${n.name} — ${n.sub}${hasLpbf(n) ? ' · LPBF 재료 있음' : ''}`}</title>
                <text x={bx.x + 5} y={bx.y + 12} fontSize={SMALL_PX} fill="oklch(0.45 0.04 250)">
                  {fitText(String(n.year_label ?? n.year), bx.w - 10 - (hasLpbf(n) ? 31 : 0), SMALL_PX)}
                </text>
                {hasLpbf(n) && (
                  <g data-lpbf-badge="">
                    <rect x={bx.x + bx.w - 32} y={bx.y + 3} width={29} height={12} rx={3} fill="oklch(0.93 0.04 220)" />
                    <text x={bx.x + bx.w - 17.5} y={bx.y + 12} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="oklch(0.42 0.13 220)">LPBF</text>
                  </g>
                )}
                <text x={bx.x + 5} y={bx.y + 26} fontSize={NAME_PX} fontWeight={700} fill="oklch(0.18 0.05 250)">
                  {wrapLabel(n.name, nameWidth(bx.w), NAME_PX).map((line, li) => (
                    <tspan key={li} x={bx.x + 5} dy={li ? 13 : 0}>{line}</tspan>
                  ))}
                </text>
                <text x={bx.x + 5} y={bx.y + bx.h - 4} fontSize={SMALL_PX} fill="oklch(0.45 0.04 250)">{fitText(n.sub, bx.w - 8, SMALL_PX)}</text>
              </g>
            );
          })}

          {/* LPBF 도착점 칩 */}
          {LINEAGE.families.flatMap((f) => f.lpbf_groups.filter((g) => layout.boxes.has(`lpbf:${g.story}`)).map((g) => {
            const id = `lpbf:${g.story}`;
            const bx = layout.boxes.get(id)!;
            const sel = selected === id;
            const dim = !!focus && !focus.has(id);
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-pressed={sel}
                aria-label={`LPBF ${g.label}`}
                className="cursor-pointer focus:outline-none [&:focus_rect]:stroke-[3px]"
                opacity={dim ? 0.35 : 1}
                onClick={() => pick(id)}
                onKeyDown={onKey(id)}
              >
                <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={11}
                  fill={sel ? 'oklch(0.9 0.06 220)' : 'oklch(0.95 0.03 220)'} stroke={ROUTE_STROKE[g.route]}
                  strokeWidth={sel ? 2.2 : 1.1} strokeDasharray={g.route === 'am' ? '4 3' : undefined} />
                <text x={bx.x + bx.w / 2} y={bx.y + 15} textAnchor="middle" fontSize={11} fontWeight={700} fill="oklch(0.36 0.12 220)">
                  {fitText(g.label, bx.w - 8, 11)}
                </text>
              </g>
            );
          }))}
        </svg>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11.5px] text-muted-foreground" aria-label="범례">
        <li className="inline-flex items-center gap-1.5"><span className="inline-block w-4 h-2.5 rounded-sm border border-border bg-card" />합금</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block w-4 h-2.5 rounded-sm border border-dashed border-border bg-muted" />공정·사건</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block w-5 border-t-2" style={{ borderColor: 'oklch(0.55 0.03 250)' }} />후속 합금</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block w-5 border-t-2" style={{ borderColor: ROUTE_STROKE.direct }} />LPBF 로 이어짐</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block w-5 border-t-2 border-dashed" style={{ borderColor: ROUTE_STROKE.am }} />그대로 인쇄 어려움 · AM 용 설계</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block px-1 rounded-sm text-[9px] font-bold" style={{ background: 'oklch(0.93 0.04 220)', color: 'oklch(0.42 0.13 220)' }}>LPBF</span>같은 합금의 LPBF 재료 있음</li>
        {!family && coreOnly && (
          <li className="inline-flex items-center gap-1.5"><span className="inline-block w-5 border-t-2 border-dotted" style={{ borderColor: 'oklch(0.55 0.03 250)' }} />숨긴 노드를 거쳐 이어짐</li>
        )}
      </ul>
      <div ref={panelRef} className="scroll-mt-16 scroll-mb-4"><LineagePanel selected={selected} /></div>
    </div>
  );
}

function GroupLinks({ group, family }: { group: LpbfGroup; family: LineageFamily }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link href={`${familyHref(family.id)}#lp-${group.story}`} className="text-[12.5px] font-semibold text-accent hover:underline py-1">
        {group.label}
      </Link>
      <span className="text-[10.5px] px-1.5 py-0.5 rounded border border-border text-muted-foreground">{ROUTE_LABEL[group.route]}</span>
      {membersByBase(group.members).map(({ base, items }) => (
        <Link key={base} href={explorerHref(items[0].id)} className="text-[11.5px] px-2 py-1 rounded-full border border-accent/40 bg-accent/5 text-foreground hover:bg-accent/10" title={`탐색기에서 ${base} 보기 (${items.length}개 상태)`}>
          {base}
        </Link>
      ))}
    </div>
  );
}

const lineageFamilyShort = (id: string) => LINEAGE.families.find((f) => f.id === id)?.short ?? id;

/** 노드 story 의 DB 재료 — 공정별 줄, 같은 합금(base)은 칩 하나(첫 상태로 이동). */
export function NodeMaterials({ node }: { node: LineageNode }) {
  if (!node.materials.length) return null;
  return (
    <div className="space-y-1" data-testid="node-materials">
      <p className="text-[11px] font-semibold text-muted-foreground">DB 의 같은 합금 재료</p>
      {materialsByProcess(node.materials).map(({ process, items }) => (
        <div key={process} className="flex flex-wrap items-center gap-1.5">
          <span className={`text-[10.5px] px-1.5 py-0.5 rounded border ${process === 'LPBF' ? 'border-accent/50 text-accent font-semibold' : 'border-border text-muted-foreground'}`}>{process}</span>
          {membersByBase(items).map(({ base, items: st }) => (
            <Link key={base} href={explorerHref(st[0].id)} className="text-[11.5px] px-2 py-0.5 rounded-full border border-border hover:border-accent/50 hover:bg-accent/5"
              title={`탐색기에서 ${base} 보기${st.length > 1 ? ` (${st.length}개 상태)` : ''}`}>
              {base}{st.length > 1 ? ` ×${st.length}` : ''}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

export function LineagePanel({ selected }: { selected: string | null }) {
  if (!selected) {
    return <p className="mt-3 text-[12.5px] text-muted-foreground" data-testid="lineage-panel">노드나 LPBF 칩을 누르면 그 합금이 나온 이유, 근거, DB 에 있는 같은 합금의 재료, 이어지는 갈래가 여기에 열립니다.</p>;
  }
  const incoming = LINEAGE.edges.filter((e) => e.to === selected);
  const outgoing = LINEAGE.edges.filter((e) => e.from === selected);
  const node = lineageNode(selected);
  const lp = lpbfGroup(selected);
  const source = node ?? lp?.group;
  return (
    <div className="mt-3 rounded-lg border border-border bg-muted/30 p-3 space-y-2 text-[13px]" data-testid="lineage-panel" aria-live="polite">
      {node && (
        <>
          <p>
            <span className="font-mono text-accent mr-2">{node.year_label ?? node.year}</span><b className="text-[15px]">{node.name}</b>
            <span className="text-muted-foreground"> · {node.sub}</span>
          </p>
          <p className="leading-relaxed" data-testid="lineage-why"><GlossaryText>{node.why}</GlossaryText></p>
          <blockquote className="border-l-2 border-accent/40 pl-2 text-[12.5px] text-foreground/80">“{node.quote}”</blockquote>
          <NodeMaterials node={node} />
          <Link href={nodeHref(node)} className="inline-block text-[12px] text-accent hover:underline">{lineageFamilyShort(node.family)} 계보 페이지에서 이 노드 보기 →</Link>
        </>
      )}
      {lp && (
        <>
          <p><b className="text-[15px]">LPBF · {lp.group.label}</b> <span className="text-muted-foreground">— {lp.family.display}</span></p>
          <GroupLinks group={lp.group} family={lp.family} />
        </>
      )}
      {source && (
        <p className="text-[12px] text-muted-foreground">
          근거 스토리: {source.rep_id
            ? <Link href={`${explorerHref(source.rep_id)}&dt=process&dx=story`} className="text-accent hover:underline">{source.story_display}</Link>
            : source.story_display}
        </p>
      )}
      {incoming.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground">어디서 왔나</p>
          <ul className="space-y-1">
            {incoming.map((e) => (
              <li key={edgeKey(e)}>
                <b>{lineageLabel(e.from)}</b>{e.label ? ` — ${e.label}` : ''}
                {e.evidence && <span className="block text-[12px] text-muted-foreground">“{e.evidence.quote}” · {e.evidence.story_display}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {node && outgoing.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground">이어진 갈래</p>
          <ul className="space-y-1.5">
            {outgoing.map((e) => {
              const g = lpbfGroup(e.to);
              return (
                <li key={edgeKey(e)}>
                  {g ? <GroupLinks group={g.group} family={g.family} /> : <b>{lineageLabel(e.to)}</b>}
                  {e.label && <span className="text-muted-foreground"> — {e.label}</span>}
                  {e.evidence && <span className="block text-[12px] text-muted-foreground">“{e.evidence.quote}” · {e.evidence.story_display}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
