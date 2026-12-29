/* Guide ch2. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, ExtLink, H3 } from '../components';
import { SvgAshbyChart, SvgFCOF } from '../svgs';
import { GuideFigure } from '../guide-figures';
import { P, UL, tbl } from '../blocks';

export default function ch2Body() {
  return (<>
          <p className={P}>재료를 고를 때 가장 흔한 실수는 "강한 재료"나 "가벼운 재료"를 먼저 떠올리는 것이다. Ashby 방법은 순서를 바꾼다. 부품이 해야 할 일을 네 가지로 나누어 적고, 거기서 <b>어떤 물성의 조합이 커야 하는지</b>를 식으로 끌어낸다.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
            <div className="rounded border border-border bg-card p-3 text-sm"><b>① 기능 (Function)</b><br/>부품이 무엇을 하는가. 당겨지는 봉인가, 휘는 보인가, 판인가, 비틀리는 축인가.</div>
            <div className="rounded border border-border bg-card p-3 text-sm"><b>② 제약 (Constraints)</b><br/>반드시 지켜야 하는 조건. 항복하지 않을 것, 처짐이 얼마 이하일 것, 사용 온도, 만드는 공정.</div>
            <div className="rounded border border-border bg-card p-3 text-sm"><b>③ 목적 (Objective)</b><br/>가장 작게 또는 가장 크게 만들고 싶은 것 하나. 보통 무게나 원가다.</div>
            <div className="rounded border border-border bg-card p-3 text-sm"><b>④ 자유변수 (Free variables)</b><br/>설계자가 바꿀 수 있는 것. 단면적이나 두께, 그리고 재료.</div>
          </div>

          {/* 핵심 도식: F-C-O-Free → M */}
          <div className="rounded-lg border border-border bg-card p-3 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">핵심 그림 — 네 요소를 모아 성능지수 M 을 끌어낸다</p>
            <div className="h-[260px]"><SvgFCOF /></div>
          </div>

          <H3>성능지수(material index) — 왜 거듭제곱이 분수가 될까?</H3>
          <p className={P}>성능지수 M 은 "이 값이 클수록 같은 일을 더 가볍게(또는 싸게) 해낸다"는 물성의 조합이다. 제약식에서 자유변수를 지우면 나온다. 두 가지 경우를 직접 풀어 본다.</p>
          <Note tone="why" title="유도 ① 가볍고 항복하지 않는 봉">
            <p>네 요소부터 적는다. 기능은 당기는 힘 F 를 받는 길이 L 의 봉, 제약은 항복하지 않을 것, 목적은 가장 가볍게, 자유변수는 단면적 A 다.</p>
            <p className="mt-1">제약에서 필요한 단면적이 나온다. <F>F/A ≤ σy</F> 이므로 <F>A ≥ F/σy</F>.</p>
            <p>질량에 이 단면적을 넣는다. <F>m = A · L · ρ ≥ F · L · (ρ/σy)</F>.</p>
            <p>F 와 L 은 정해져 있으므로 질량을 줄이려면 <F>ρ/σy</F> 를 줄여야 한다. 곧 <F>σy/ρ</F> 가 큰 재료를 고른다. 성능지수는 <F>M = σy/ρ</F> 이고, 이것이 비강도다.</p>
          </Note>
          <Note tone="why" title="유도 ② 가볍고 덜 휘는 보 — 분수 지수가 나오는 곳">
            <p>기능은 길이 L 의 보, 제약은 정해진 강성 S 를 낼 것, 목적은 가장 가볍게, 자유변수는 정사각 단면의 한 변 b 다.</p>
            <p className="mt-1">강성은 <F>S = C · E · I / L³</F> 이고 정사각 단면은 <F>I = b⁴/12</F> 이다. 여기서 필요한 단면적은 <F>b² = √(12 · S · L³ / (C · E))</F> 가 된다.</p>
            <p>질량은 <F>m = b² · L · ρ ∝ ρ / √E</F> 다. 따라서 <F>E^½/ρ</F> 가 큰 재료를 고른다. 재료가 뻣뻣해질수록 필요한 단면적이 E 의 제곱근만큼만 줄기 때문에 지수가 ½ 이 된다. 폭이 정해져 두께만 바꿀 수 있는 판은 <F>I ∝ h³</F> 이라 <F>E^⅓/ρ</F> 이 된다.</p>
            <p className="mt-1">뜻은 이렇다. 휘는 부품일수록 E 보다 가벼움의 몫이 커진다. 비강성(E/ρ)이 강과 같은 알루미늄이 보와 판에서는 강보다 유리해지는 까닭이다.</p>
          </Note>
          <GuideFigure id="ex-index" caption="그림 · 휘는 부품일수록 가벼운 금속이 강보다 유리해진다. (a) 이 앱에 실린 금속과, 강을 지나는 세 개의 등지수선. 선의 왼쪽 위에 있는 재료는 같은 강성을 더 가볍게 낸다. (b) 같은 강성을 낼 때의 무게를 강을 1 로 두고 계산했다. 당기는 봉에서는 네 금속이 거의 같지만, 휘는 보에서 알루미늄은 0.59배, 판에서는 0.49배가 된다." />

          <p className={`${P} mt-3`}>자주 쓰는 성능지수는 아래와 같다. 모두 클수록 좋다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold">부품과 목적</th><th className="p-2 font-semibold">성능지수 M</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top">
                <tr><td className="p-2">가볍고 덜 늘어나는 봉</td><td className="p-2 font-mono"><F>E/ρ</F></td></tr>
                <tr><td className="p-2">가볍고 덜 휘는 보</td><td className="p-2 font-mono"><F>E^½/ρ</F></td></tr>
                <tr><td className="p-2">가볍고 덜 휘는 판</td><td className="p-2 font-mono"><F>E^⅓/ρ</F></td></tr>
                <tr><td className="p-2">가볍고 항복하지 않는 봉</td><td className="p-2 font-mono"><F>σy/ρ</F></td></tr>
                <tr><td className="p-2">가볍고 항복하지 않는 보 / 판</td><td className="p-2 font-mono"><F>σy^⅔/ρ</F> / <F>σy^½/ρ</F></td></tr>
                <tr><td className="p-2">탄성 에너지를 많이 담는 스프링 · 힌지</td><td className="p-2 font-mono"><F>σy²/E</F></td></tr>
                <tr><td className="p-2">가벼운 방열판</td><td className="p-2 font-mono"><F>k/ρ</F></td></tr>
                <tr><td className="p-2">싸고 덜 휘는 부품 / 싸고 항복하지 않는 부품</td><td className="p-2 font-mono"><F>E/Cm</F> / <F>σy/Cm</F></td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Cm 은 부피당 재료비(kg당 가격 × 밀도)다.</p>

          <H3>차트 활용 (이 앱과 1:1 매핑)</H3>
          <p className={P}>Ashby 차트는 두 물성을 가로축과 세로축에 놓고 재료를 점으로 찍은 그림이다. 재료의 물성은 수천 배씩 차이 나므로 두 축 모두 로그 눈금을 쓴다. 차트에서는 세 가지를 본다. 통과해야 하는 <b>한계선</b>(제약), 재료군이 차지하는 <b>영역</b>, 그리고 성능지수가 같은 재료를 이은 <b>등지수선</b>이다.</p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[320px]"><SvgAshbyChart /></div>
          <p className="text-[12px] text-muted-foreground">위 그림은 밀도와 항복강도의 차트다. <span className="text-amber-600 font-semibold">한계선(노랑)</span> 위쪽이 항복강도 제약을 통과한 재료이고, <span className="text-rose-500 font-semibold">등지수선(빨강)</span>을 위로 옮길수록 더 가볍게 같은 일을 하는 재료만 남는다. 두 조건을 모두 지킨 영역에 남은 재료가 후보다.</p>
          {tbl(['Ashby 방법의 개념', '이 앱에서 쓰는 기능'], [
            ['제약 (반드시 지킬 조건)', <>왼쪽 <b>필터</b>의 범위, 차트 축의 <b>한계 슬라이더</b></>],
            ['목적 (성능지수)', <>차트 위의 <b>Index</b> 에서 지수를 고르고 <b>M 임계값</b>을 올린다</>],
            ['성능지수 여러 개', <><b>+ constraint</b> 로 조건을 더한다. 모두 함께 걸린다</>],
            ['재료군이 차지하는 영역', <><b>Envelopes</b> 에서 분류 단계를 고른다</>],
            ['후보 추리기', <>차트에서 <b>박스로 선택</b>한 뒤 Add all, 또는 표 머리의 <b>＋</b> 로 현재 쪽 전체를 담는다</>],
            ['비교와 확인', <><b>Compare</b> 패널, Radar, CSV · PNG 내보내기, 상세 화면의 출처 링크</>],
            ['두 목적이 맞설 때', <>차트 위의 <b>Pareto</b> 를 켠다(아래 절)</>],
          ])}

          {/* R30 — Pareto frontier 섹션 신규 */}
          <H3>Pareto Frontier — 다목적 trade-off 외곽선</H3>
          <p className={P}>"가볍게"와 "강하게"처럼 두 목적이 서로 맞설 때가 있다. 성능지수 하나로 줄을 세우면 두 목적을 정해진 비율로 섞은 셈이 된다. 비율을 미리 정하기 어려우면 Pareto frontier 를 쓴다. <b>두 목적 모두에서 자기보다 나은 재료가 없는 재료</b>만 골라 이은 선이다.</p>
          <p className={`${P} mt-2`}>예를 들어 가볍고 강한 재료를 찾는다고 하자. 재료 A 보다 가벼우면서 강도가 같거나 높은 재료 B 가 있다면 A 를 고를 까닭이 없다. 그런 B 가 하나도 없는 재료가 Pareto 최적이고, 이들을 이은 선이 Pareto frontier 다.</p>

          <GuideFigure id="ex-pareto" caption="그림 · 가볍고 강한 쪽의 외곽선 위에 있는 재료만 후보로 남는다. 이 앱에 실린 LPBF 금속의 밀도와 항복강도다. 회색 점은 그보다 가볍고 강한 재료가 따로 있고, 별표는 그런 재료가 없다. 별표끼리는 무게와 강도를 맞바꾼 관계라, 어느 쪽이 나은지는 설계가 정한다." />

          <div className="rounded-lg border border-border bg-card p-3 my-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">앱에서 따라 하기</p>
            <ol className="list-decimal pl-5 text-sm space-y-1 leading-relaxed">
              <li>차트의 X 축과 Y 축에 두 목적의 물성을 놓는다(예: X 는 Density, Y 는 Yield Strength).</li>
              <li>왼쪽 필터로 후보의 범위를 먼저 좁힌다(예: 금속, LPBF, 항복강도 200 MPa 이상).</li>
              <li>차트 위의 <b>Pareto</b> 를 켠다. 금색 별표와 선이 나타나고 옆에 별표의 수와 방향(X↓ Y↑)이 표시된다.</li>
              <li>별표를 눌러 상세를 열고 Compare 에 담는다.</li>
            </ol>
          </div>
          <ul className={UL}>
            <li><b>방향은 앱이 정한다.</b> 밀도 · 가격 · 열팽창은 작을수록, 강도 · 탄성계수 · 경도 · 열전도도 · 사용 온도는 클수록 좋다고 본다. 임플란트처럼 탄성계수가 너무 높으면 안 되는 부품에서는 이 방향이 맞지 않으므로 직접 판단한다.</li>
            <li><b>Index 와의 차이.</b> Index 는 성능지수 하나의 값으로 잘라 낸다. Pareto 는 두 목적의 비율을 정하지 않고 남길 만한 재료를 모두 보여 준다. 둘을 함께 켜면 지수를 통과하면서 외곽선 위에 있는 재료만 남는다.</li>
            <li><b>지금 걸린 필터 안에서만 계산한다.</b> 필터를 바꾸면 선이 다시 그려진다.</li>
            <li><b>두 물성만 본다.</b> 외곽선 위의 재료라도 가공성과 내식성, 규제 적합 여부는 Compare 패널과 상세 화면에서 따로 확인한다.</li>
          </ul>

          {/* R64 — Ashby 인터랙션 상세 (modeBar, box select, slider). 차트 사용 흐름. */}
          <H3>차트 인터랙션 빠른 참조</H3>
          {tbl(['하고 싶은 일', '방법'], [
            ['확대 · 축소', '차트 위에서 마우스 휠을 굴린다'],
            ['처음 범위로', <>차트를 두 번 누르거나 차트 오른쪽 위 도구 막대의 <b>Reset axes</b></>],
            ['옮기기', <>도구 막대의 <b>Pan</b> 을 고르고 끈다</>],
            ['여러 점 고르기', <>도구 막대의 <b>Box Select</b> 로 영역을 끈 뒤 "Add all" 또는 "→ Filter"</>],
            ['점의 정확한 값', <>도구 막대의 <b>Toggle Spike Lines</b> 를 켜면 점에서 두 축으로 안내선이 그어진다</>],
            ['그림으로 저장', <>도구 막대의 <b>Download plot as PNG</b></>],
            ['지수 임계값 바꾸기', '빨간 실선을 끌면 M 임계값이 바로 바뀐다'],
            ['재료군 영역 켜고 끄기', <>차트 위의 <b>Envelopes</b></>],
            ['축 바꾸기', <>차트 위의 <b>X</b> · <b>Y</b> 목록에서 물성을 고른다. 로그와 선형 눈금을 바꿀 수 있다</>],
          ])}

          {/* R64 — Compare 패널 활용 흐름. */}
          <H3>Compare 패널 활용 흐름</H3>
          <p className={P}>차트와 표에서 좁힌 후보를 한자리에 놓고 견준 뒤, 한두 개로 줄여 데이터시트를 확인하는 순서다.</p>
          {tbl(['단계', '하는 일'], [
            ['① 후보 담기', <>표의 각 줄 앞에 있는 <b>＋</b>, 표 머리의 ＋(현재 쪽 전체), 차트의 박스 선택 뒤 "Add all", 카드의 ＋</>],
            ['② 패널 열기', <>오른쪽 위의 <b>Compare</b> 단추(담은 수가 함께 보인다)</>],
            ['③ 견줄 물성 고르기', <>패널의 <b>Columns</b>. 처음에는 밀도 · 항복강도 · 인장강도 · 연신율 · 탄성계수 · 경도 · 가격이 들어 있다</>],
            ['④ 줄 세우기', '열 머리를 누르면 그 물성으로 정렬된다. 가로 막대는 그 열에서 가장 큰 값에 대한 비율이다'],
            ['⑤ 한눈에 겹쳐 보기', <><b>Radar</b> 를 켜면 여섯 축에 재료를 겹쳐 그린다. 축과 기준 집단을 바꿀 수 있다</>],
            ['⑥ 값의 근거 보기', '숫자 앞의 색 점이 근거의 종류다(실측 · 핸드북 · 재료군 추정 · 유도). 이름을 눌러 상세에서 출처를 연다'],
            ['⑦ 내보내기', <><b>CSV</b> 는 값과 범위, 근거를 표로 내보낸다. <b>PNG</b> · <b>PDF</b> 는 화면을 그대로 저장한다</>],
            ['⑧ 마지막 확인', '남은 한두 재료의 출처 주소를 직접 열어 열처리 상태와 시편 방향을 확인한 뒤에 시험을 맡긴다'],
          ], ['w-[24%]'])}

          {/* R66 B — Ashby 깊은 학습 + 외부 링크 */}
          <H3>더 배울 곳</H3>
          <Note tone="info" title="더 배울 곳">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>M. F. Ashby, <i>Materials Selection in Mechanical Design</i> — 이 방법의 원전이 되는 교과서. <ExtLink href="https://www.elsevier.com/books/materials-selection-in-mechanical-design/ashby/978-0-08-100599-6">Elsevier 페이지</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Material_selection">Wikipedia: Material selection</ExtLink> — 방법의 개요와 차트의 구조</li>
              <li><ExtLink href="https://www.doitpoms.ac.uk/tlplib/index.php">DoITPoMS (Cambridge): Materials selection</ExtLink> — 차트를 직접 움직여 보며 배우는 강좌</li>
            </ul>
          </Note>
  </>);
}
