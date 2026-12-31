/* Guide ch10 — 재료 개발 계보. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { Note, H3 } from '../components';
import { LineageMap } from '../LineageMap';
import { LINEAGE, ROUTE_LABEL, lineageLabel, lineageNode, lpbfGroup, membersByBase, explorerHref, familyHref, nodeHref, type LineageRoute } from '@/lib/alloy-lineage';

const exampleHref = (id: string) => {
  const node = lineageNode(id);
  if (node) return nodeHref(node);
  const lp = lpbfGroup(id);
  return lp ? `${familyHref(lp.family.id)}#lp-${lp.group.story}` : '/guide/ch10';
};

const ROUTE_NOTE: Record<LineageRoute, string> = {
  direct: '기존 단조·주조 조성을 그대로 분말로 만들어 인쇄한다 — 비교 기준이 되는 기존 재료가 분명하다.',
  cast: '주조용 조성을 그대로 분말로 만들어 인쇄한다. Al-Si 계(AlSi10Mg · AlSi7Mg)는 레이저 용융에 잘 맞는다. γ′ 가 많은 IN738 · CM247 은 인쇄할 때와 열처리할 때 균열이 생기기 쉬워 예열과 스캔 조건 관리, HIP 를 전제로 한다(14장).',
  am: '기존 조성으로는 응고 균열이 생기거나 바라는 성질이 나오지 않아, 분말 공정이나 프린팅을 전제로 조성을 새로 짠 합금이다. 같은 이름의 단조재가 없으므로 요구 물성으로 견준다.',
};

export default function ch10Body() {
  const routes: LineageRoute[] = ['direct', 'cast', 'am'];
  return (<>
          <H3>10.1 합금은 앞 합금의 한계에서 태어난다</H3>
          <p className="text-sm leading-relaxed">기존 금속 부품을 LPBF 로 바꿀 때 첫 질문은 "이 재료의 어느 친척이 LPBF 로 만들어지는가" 다. 합금 대부분은 앞 합금이 부딪힌 한계 — 녹, 염화물 공식, 용접부 Sensitization(예민화), 고온 크리프 — 를 풀려고 태어났다. 그래서 기존 소재가 계보의 어디에 있는지 알면, 같은 문제를 이미 푼 형제·후손 가운데 LPBF 재료로 들어와 있는 것을 곧바로 찾을 수 있다.</p>
          <p className="text-sm leading-relaxed">계보는 LPBF 에서 끝나지 않는다. 내진 H형강, 초초임계 발전 배관, Al-Li 날개 외피, 단결정 터빈 블레이드처럼 오늘도 단조·압연·주조로 만드는 현역 합금까지 이어 그렸다. 기존 부품의 재료가 그런 노드라면, 그 노드가 왜 나왔는지(풀려던 문제)를 읽고 같은 갈래에서 LPBF 재료가 있는 가장 가까운 노드와 요구 물성을 비교한다.</p>
          <Note tone="tip" title="지도 읽는 법">
            <p>상자는 합금(실선)이나 공정·사건(점선), 선은 "왜 갈라졌나", 상자 귀퉁이의 LPBF 표시는 같은 합금의 LPBF 재료가 DB 에 있다는 뜻이고, 맨 아래 띠의 칩은 LPBF 재료 묶음이다. 처음에는 핵심 갈래만 보이고 "전체"를 누르면 모든 노드가 펼쳐진다. 상자를 누르면 개발 사유, 스토리 본문 인용 근거, DB 의 같은 합금 재료(단조·주조·LPBF)가 열린다. 열 제목을 누르면 그 family 의 갈래별 계보 페이지로 간다.</p>
          </Note>

          <H3>10.2 계보 지도 — {LINEAGE.families.length}개 family, 1868년부터 오늘까지</H3>
          <LineageMap />

          <H3>10.3 갈래를 만든 문제들</H3>
          <p className="text-sm leading-relaxed">지도의 갈래마다 붙은 라벨을 문제별로 모으면, 합금 설계가 되풀이해 온 답이 보인다. 맨 아래 줄이 LPBF 가 새로 만든 문제다.</p>
          <div className="overflow-x-auto my-3">
            <table className="w-full text-[12.5px] border border-border rounded">
              <thead>
                <tr className="bg-muted/60">
                  <th className="px-2 py-1.5 text-left font-semibold border-b border-border whitespace-nowrap">문제</th>
                  <th className="px-2 py-1.5 text-left font-semibold border-b border-border whitespace-nowrap">해법</th>
                  <th className="px-2 py-1.5 text-left font-semibold border-b border-border">계보의 예</th>
                </tr>
              </thead>
              <tbody>
                {LINEAGE.problems.map((p, i) => (
                  <tr key={p.problem} className={i % 2 ? 'bg-muted/20' : ''}>
                    <td className="px-2 py-1.5 border-b border-border/50 font-semibold whitespace-nowrap align-top">{p.problem}</td>
                    <td className="px-2 py-1.5 border-b border-border/50 align-top">{p.answer}</td>
                    <td className="px-2 py-1.5 border-b border-border/50 align-top">
                      <span className="flex flex-wrap gap-1">
                        {p.examples.map((x) => (
                          <Link key={x} href={exampleHref(x)} className="text-[11.5px] px-1.5 py-0.5 rounded border border-accent/30 bg-accent/5 text-accent hover:bg-accent/10">
                            {lineageNode(x) ? `${lineageNode(x)!.year_label ?? lineageNode(x)!.year} ${lineageLabel(x)}` : `LPBF ${lineageLabel(x)}`}
                          </Link>
                        ))}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <H3>10.4 family 별 계보</H3>
          <p className="text-sm leading-relaxed">family 페이지는 모두 같은 틀로 짜여 있다. 맨 위에 갈래별로 나눈 지도가 있고, 그 아래 해설이 네 단락으로 이어진다. 어디서 시작해 어떻게 갈라졌는지, 갈래마다 어떤 문제를 풀었는지, 지금 용도마다 무엇이 표준인지, 대체할 때 무엇을 봐야 하는지다. 이어서 합금마다 개발한 까닭과 근거, 앞뒤 합금, DB 재료 링크를 적은 카드가 갈래별로 놓이고, 맨 아래에 그 family 의 LPBF 재료가 열처리 상태별로 모여 있다.</p>
          <div className="grid sm:grid-cols-2 gap-2 my-3">
            {LINEAGE.families.map((f) => {
              const nMat = f.lpbf_groups.reduce((s, g) => s + g.members.length, 0);
              const nodes = LINEAGE.nodes.filter((n) => n.family === f.id).sort((a, b) => a.year - b.year);
              return (
                <Link key={f.id} href={familyHref(f.id)} className="group rounded-lg border border-border bg-card p-3 hover:border-accent/60 hover:bg-accent/5 transition-colors">
                  <p className="text-[14px] font-bold text-foreground group-hover:underline">{f.display}</p>
                  <p className="text-[12px] text-foreground/75 mt-0.5">{f.hook}</p>
                  <p className="text-[11px] text-muted-foreground mt-1.5 font-mono">
                    {nodes[0]?.year_label ?? nodes[0]?.year}–{nodes[nodes.length - 1]?.year} · 계보 {nodes.length} · LPBF {nMat}
                  </p>
                </Link>
              );
            })}
          </div>

          <H3>10.5 LPBF 가 계보에 낸 세 갈래</H3>
          <p className="text-sm leading-relaxed">LPBF 재료는 계보에 세 가지 방식으로 들어왔다. 어느 갈래인지에 따라 "기존 재료와 무엇을 비교할지" 가 달라진다. 반대로 구조강·내열강·Al-Li·단결정 주조처럼 LPBF 재료가 없는 갈래는 계보의 끝이 단조·주조에 머물러 있다 — 그런 부품은 같은 family 의 LPBF 재료 가운데 풀려던 문제가 같은 것을 고른다.</p>
          <div className="space-y-3 my-3">
            {routes.map((r) => (
              <div key={r} className="rounded-lg border border-border p-3">
                <p className="text-[13px] font-bold">{ROUTE_LABEL[r]}</p>
                <p className="text-[12px] text-muted-foreground mb-2">{ROUTE_NOTE[r]}</p>
                <span className="flex flex-wrap gap-1.5">
                  {LINEAGE.families.flatMap((f) => f.lpbf_groups.filter((g) => g.route === r).map((g) => (
                    <Link key={g.story} href={`${familyHref(f.id)}#lp-${g.story}`} className="text-[12px] px-2 py-1 rounded-full border border-accent/40 bg-accent/5 hover:bg-accent/10" title={f.display}>
                      {g.label}
                    </Link>
                  )))}
                </span>
              </div>
            ))}
          </div>

          <H3>10.6 계보로 대체 후보 찾기 — 예제 3개</H3>
          <p className="text-sm leading-relaxed">순서는 다섯 단계다. 여기서 찾는 것은 후보까지이고, 후보가 요구를 넘는지는 12장의 순서로 따로 판정한다.</p>
          <ol className="list-decimal pl-6 space-y-1 text-sm my-2">
            <li>기존 부품의 재료를 10.2 의 지도에서 찾는다. 이름이 없으면 탐색기에서 그 재료를 열어 어느 family 인지 확인한다.</li>
            <li>상자를 눌러 그 합금이 풀려던 문제를 읽는다. 부품이 그 성질을 실제로 쓰고 있는지가 후보의 범위를 정한다.</li>
            <li>상자 귀퉁이에 LPBF 표시가 있으면 같은 합금의 LPBF 재료가 첫 후보다.</li>
            <li>표시가 없으면 같은 갈래의 앞뒤 합금과 맨 아래 띠의 LPBF 묶음 가운데 같은 문제를 푼 것을 고른다.</li>
            <li>고른 후보의 열처리 상태와 시험 방향을 정해 12장의 순서대로 요구값과 견준다.</li>
          </ol>
          <div className="space-y-3 my-3 text-sm leading-relaxed">
            <div className="rounded-lg border border-border p-3">
              <p className="font-bold">① 단조 AA 7075 브래킷</p>
              <p>AA 7075 는 1943년 Alcoa 의 X-7075 로 이어진 알루미늄 최고 강도 계열이지만, LPBF 로 같은 조성을 찍으면 응고 균열이 생겨 그대로 쓰기 어렵다. 그래서 후보는 같은 문제를 Sc·Zr 결정핵 등으로 푼 AM 전용 합금(Scalmalloy·A205·Aheadd CP1·Al5x1)이다. 다만 이 앱에 실린 LPBF 알루미늄 가운데 7075-T6 의 규격 최소값(항복 455 · 인장 531 MPa · 연신 7 %)을 모두 넘는 상태는 없다. 가장 가까운 것은 Aging(시효)한 Scalmalloy 로 인장강도가 2 % 모자란다. 그 요구가 정말 필요한지 따지는 과정은 <Link href="/guide/ch12#12.8" className="text-accent hover:underline">12.8</Link>의 예 B 에 있다. 널리 쓰는 AlSi10Mg 는 항복강도가 7075-T6 의 절반 수준이라 이 자리의 후보가 아니다.</p>
              <Link href={familyHref('aluminum')} className="text-accent hover:underline text-[13px] inline-block py-1">알루미늄 계보 보기</Link>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="font-bold">② 단조 Inconel 718 · Waspaloy 부품</p>
              <p>Inconel 718 은 Waspaloy 의 용접 균열을 γ″ 석출로 넘은 합금이다. 이 앱에 실린 LPBF 718 은 Solution treatment 와 2단 Aging 을 마친 상태에서 항복 1050~1330 MPa·인장 1290~1480 MPa 로 AMS 5662 최소(1034·1276 MPa)를 넘으므로, 단조 718 부품은 이 상태의 LPBF 718 과 비교한다. Waspaloy 자리에는 크리프 강도를 유지하면서 용접·성형성을 개선한 Haynes 282 가 LPBF 재료로 들어와 있다. 다만 상온 항복은 열처리한 LPBF 282 가 711 MPa 로 단조 Waspaloy(795 MPa)보다 낮으니, 상온 강도로 정해진 부품이면 단면을 다시 계산한다.</p>
              <Link href={familyHref('nickel')} className="text-accent hover:underline text-[13px] inline-block py-1">니켈 계보 보기</Link>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="font-bold">③ CuCrZr 냉각·전극 부품</p>
              <p>CuCr1Zr 는 순동의 무름·연화를 크롬 석출로 고친 계보이고, LPBF CuCr1Zr 가 직계 후보다. 같은 묶음의 CuCr2.4 는 열처리 온도로 갈린다 — 전도도가 우선이면 700°C 상태(약 93 %IACS), 강도가 우선이면 500°C 상태(항복 725 MPa)를 본다. 로켓 연소실처럼 고온 강도가 걸리면 GRCop-42 가 같은 구리 계보의 AM 용 후속이다.</p>
              <Link href={familyHref('copper')} className="text-accent hover:underline text-[13px] inline-block py-1">구리 계보 보기</Link>
            </div>
          </div>

          <H3>10.7 계보 지도 밖의 LPBF 재료</H3>
          <p className="text-sm leading-relaxed">아래 LPBF 재료는 위 {LINEAGE.families.length}개 family 계보에 넣지 않았다. 기존 부품이 이 계열이면 탐색기에서 직접 비교한다.</p>
          <ul className="list-disc pl-6 space-y-1 text-sm my-2">
            {LINEAGE.others.map((o) => (
              <li key={o.story}>
                <b>{o.label}</b> <span className="text-muted-foreground">— {o.story_display}</span>{' '}
                {membersByBase(o.members).map(({ base, items }) => (
                  <Link key={base} href={explorerHref(items[0].id)} className="text-accent hover:underline mr-2">{base}</Link>
                ))}
              </li>
            ))}
          </ul>
  </>);
}
