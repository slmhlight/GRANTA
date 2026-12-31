/* Guide ch5 — 요구를 숫자로, 안전계수. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, ExtLink, H3, Step } from '../components';
import { SvgSafetyFactor } from '../svgs';
import { GuideFigure } from '../guide-figures';

export default function ch5Body() {
  return (<>

          <H3>5.1 응력 = 힘 ÷ 면적 — 가장 먼저 만나는 식</H3>
          <p className="leading-relaxed">
            막대를 잡아당기는 힘 <F>F</F> 가 단면적 <F>A</F> 에 골고루 퍼진다면, 단면 안 어디서나 같은 응력이 작용합니다. 이것이 <F>σ = F / A</F> 입니다. 힘을 뉴턴(N), 면적을 mm² 로 넣으면 응력이 바로 MPa 로 나옵니다(1 MPa = 1 N/mm²).
            영구 변형을 막으려면 <b>작용 응력이 항복강도 σy 보다 충분히 작아야</b> 합니다.
          </p>
          <Note tone="why">
            <p>σy 를 그대로 쓰지 않고 “안전계수 SF” 로 나눠 “허용응력” 을 만듭니다. 측정 오차, 재료 속의 결함, 예상하지 못한 충격처럼 미리 알 수 없는 것에 대비하는 여유입니다.</p>
            <p className="mt-1 font-mono text-[13px]">허용응력 = σy / SF &nbsp;→&nbsp; 필요 σy ≥ SF · σ = SF · F / A</p>
            <p className="mt-1 text-muted-foreground">하중이 변하지 않고 잘 늘어나는 금속이면 보통 <F>SF = 1.5~2</F> 를 씁니다. 사람이 다칠 수 있거나 잘 깨지는 재료이면 더 크게 잡습니다(5.4절).</p>
          </Note>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[260px]"><SvgSafetyFactor /></div>
          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">풀이 예제 — 당겨지는 봉</p>
            <p className="text-sm text-foreground/85 mb-3">
              지름 약 5 mm, 단면적 <F>A = 20 mm²</F>인 봉이 <F>F = 4000 N</F>의 인장하중을 받습니다. <F>SF = 2</F>로 설계합니다.
            </p>
            <Step n={1} title="작용 응력 계산" formula={<>σ = F / A</>} result={<>σ = 4000 / 20 = <b>200 MPa</b></>} />
            <Step n={2} title="안전계수 적용 → 필요 σy" formula={<>필요 σy ≥ SF · σ</>} result={<>≥ 2 × 200 = <b>400 MPa</b></>} />
            <Step n={3} title="앱에서 후보 좁히기" result={<>왼쪽 <b>Yield Strength</b> 필터의 아래 값을 <b>400</b> 으로 놓습니다.</>} note="흔한 알루미늄 합금은 빠지고, 강한 알루미늄 합금 일부와 강, 티타늄, 니켈 합금이 남는다." />
          </div>

          <H3>5.2 처짐과 강성 — “덜 휘려면 E가 얼마여야 하나?”</H3>
          <p className="leading-relaxed">
            “덜 휜다”는 것은 강도가 아니라 <b>강성</b>의 문제입니다. 강성은 단면의 모양(<F>I</F>)과 재료의 탄성계수(<F>E</F>) 두 가지로 정해집니다. 가장 단순한 예는 한쪽 끝을 박고 다른 끝을 누르는 외팔보입니다.
          </p>
          <p className="font-mono text-[13px] mt-1 bg-muted/40 inline-block px-2 py-1 rounded">δ_max = F · L³ / (3 · E · I)</p>
          <p className="text-sm mt-2 text-muted-foreground">
            <F>I</F> = 단면 2차모멘트(단면 모양으로 결정, 6.1절). 처짐 한계 <F>δ_max</F> 를 정하면 식을 뒤집어서 <F>필요 E·I</F> 를 알 수 있고, <F>I</F> 가 단면으로 정해지면 <F>필요 E</F> 가 나옵니다.
          </p>

          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">풀이 예제 — 외팔보의 처짐 한계</p>
            <p className="text-sm text-foreground/85 mb-3">
              길이 <F>L = 100 mm</F>, 단면 2차모멘트 <F>I = 1,000 mm⁴</F> 인 외팔보가 <F>F = 200 N</F> 끝하중에서 <F>δ ≤ 0.5 mm</F> 로 유지되어야 합니다.
            </p>
            <Step n={1} title="처짐 식 뒤집기" formula={<>필요 E = F·L³ / (3·I·δ_max)</>} />
            <Step n={2} title="값 대입" formula={<>= 200 × 100³ / (3 × 1000 × 0.5)</>} result={<>= 133,000 MPa = <b>133 GPa</b></>} />
            <Step n={3} title="앱에서 후보 좁히기" result={<><b>Modulus</b> 필터의 아래 값을 133 GPa 로 놓습니다.</>} note="알루미늄(약 70)과 티타늄(약 115)은 모자라고, 강(약 200)과 텅스텐이 남는다." />
          </div>

          <Note tone="tip">
            <b>강성이 모자랄 때.</b> 재료를 바꾸는 것보다 <b>단면을 키우는 쪽이 대개 더 잘 듣습니다.</b> <F>I</F> 는 단면 높이의 세제곱에 비례하기 때문입니다(6.1절). 무게나 공간이 더 허락되지 않을 때 탄성계수가 큰 재료로 갑니다.
          </Note>
          <GuideFigure id="ex-stiffness" caption="그림 · 보를 조금만 높이면 E 가 낮은 재료로도 같은 처짐을 맞춘다. 위 예제의 보를 폭 12 mm 로 두고 높이만 바꾼 계산이다. (a) 높이 10 mm 에서는 강만 0.5 mm 안에 들지만, 티타늄은 10.5 mm, 알루미늄은 12.5 mm 로 높이면 들어온다. (b) 그렇게 맞춘 알루미늄 보의 무게는 강의 절반이다." />

          <H3>5.3 그 밖의 흔한 변환 (치트시트)</H3>
          <p className="leading-relaxed text-sm">하중이 한 번 걸리고 마는 경우가 아니면 항복강도만으로는 모자랍니다. 요구마다 견줄 물성이 다릅니다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold">요구</th><th className="p-2 font-semibold">견줄 물성과 식</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top">
                <tr><td className="p-2">되풀이되는 하중, 진동</td><td className="p-2"><b>피로강도</b> ≥ 응력진폭 × SF. 항복강도보다 훨씬 낮은 응력에서도 부러집니다(7.1절)</td></tr>
                <tr><td className="p-2">충격, 갑자기 걸리는 하중</td><td className="p-2">강도와 함께 <b>연신율과 충격값</b>이 충분한지 봅니다. 잘 늘어나지 않는 재료는 갑자기 깨집니다</td></tr>
                <tr><td className="p-2">높은 온도</td><td className="p-2"><b>최대사용온도</b> ≥ 사용 온도, 그리고 <b>그 온도에서 잰</b> 항복강도와 인장강도(상세 화면의 온도-강도 곡선)</td></tr>
                <tr><td className="p-2">온도 변화와 끼워맞춤</td><td className="p-2">열응력 <F>σ ≈ E·CTE·ΔT</F>, 치수 변화 <F>ΔL = L·CTE·ΔT</F>. <b>열팽창계수</b>가 작거나 짝이 되는 부품과 비슷한 재료를 고릅니다</td></tr>
                <tr><td className="p-2">열을 내보내기</td><td className="p-2"><b>열전도도 k</b> 가 큰 재료. 가벼워야 하면 <F>k/ρ</F></td></tr>
                <tr><td className="p-2">부식</td><td className="p-2">환경에 맞는 <b>내식성</b> 등급(3.2절). 등급은 정성적인 안내이므로 숫자는 데이터시트에서 확인합니다</td></tr>
              </tbody>
            </table>
          </div>

          {/* R65 B — 안전계수 사전 (산업·조건·규격별). 학생들이 가장 자주 막히는 부분. */}
          <H3>5.4 안전계수 (SF) 사전 — "얼마로 잡아야 하나"</H3>
          <p className="text-sm leading-relaxed">안전계수는 부품이 버틸 수 있는 응력을 실제로 걸리는 응력으로 나눈 값입니다. 너무 작으면 위험하고, 너무 크면 무겁고 비쌉니다. 얼마로 잡을지는 두 가지가 정합니다. <b>하중과 재료를 얼마나 정확히 아는가</b>, 그리고 <b>부러졌을 때 무슨 일이 생기는가</b>입니다.</p>

          <H3>5.4.1 분야별 SF — 규격이 정한 값</H3>
          <p className="text-sm leading-relaxed">규격이 있는 분야는 규격의 값을 따릅니다. 같은 "안전계수"라도 무엇을 무엇으로 나누는지가 분야마다 다르므로 기준을 함께 읽습니다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[22%]">분야</th><th className="p-2 font-semibold w-[22%]">값</th><th className="p-2 font-semibold">무엇에 대한 값인가 · 근거</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">일반 기계 (정적 하중, 잘 늘어나는 금속)</td><td className="p-2 text-emerald-700 font-mono">1.5 ~ 2.5</td><td className="p-2">항복강도 기준. 교과서의 출발값이며 아래 5.4.2 의 표로 고릅니다.</td></tr>
                <tr><td className="p-2 font-medium">항공기 구조</td><td className="p-2 text-emerald-700 font-mono">1.5</td><td className="p-2">운용 중 예상되는 가장 큰 하중(제한 하중)의 1.5 배에서 파괴되지 않을 것(14 CFR 25.303 · EASA CS-25). 무게 때문에 값이 낮고, 대신 하중과 재료를 시험으로 확인합니다.</td></tr>
                <tr><td className="p-2 font-medium">자동차 구조</td><td className="p-2 text-emerald-700 font-mono">정해진 값 없음</td><td className="p-2">제조사마다 하중 조건과 내구 시험 목표로 정합니다. 설계 초기에는 일반 기계의 값에서 시작합니다.</td></tr>
                <tr><td className="p-2 font-medium">압력 용기</td><td className="p-2 text-amber-700 font-mono">3.5 (인장강도) · 1.5 (항복강도)</td><td className="p-2">ASME B&PV Sec.VIII Div.1 의 허용응력은 인장강도 ÷ 3.5 와 항복강도 ÷ 1.5 가운데 작은 쪽입니다. 터지면 인명 사고로 이어집니다.</td></tr>
                <tr><td className="p-2 font-medium">크레인 · 인양 용구</td><td className="p-2 text-amber-700 font-mono">5 (와이어로프 슬링) · 4 (체인 슬링)</td><td className="p-2">끊어지는 하중을 사용 하중으로 나눈 값(ASME B30.9). 충격과 마모, 사람 위로 지나가는 상황을 담은 값입니다.</td></tr>
                <tr><td className="p-2 font-medium">승강기 로프</td><td className="p-2 text-amber-700 font-mono">12 이상</td><td className="p-2">로프가 세 가닥 이상일 때 끊어지는 하중 기준(EN 81-20). 사람을 태우고 굽힘이 수없이 되풀이됩니다.</td></tr>
                <tr><td className="p-2 font-medium">의료 임플란트</td><td className="p-2 text-amber-700 font-mono">계수가 아니라 시험</td><td className="p-2">정해진 하중을 정해진 횟수만큼 되풀이해 부러지지 않음을 보입니다. 치과 임플란트는 공기 중 500만 회 · 액체 속 200만 회(ISO 14801), 인공 고관절 스템은 500만 회(ISO 7206-4)입니다.</td></tr>
                <tr><td className="p-2 font-medium">건축 구조용 강재</td><td className="p-2 text-emerald-700 font-mono">1.67 (항복) · 2.0 (파단)</td><td className="p-2">AISC 360 의 허용응력 설계. 지금은 하중과 강도에 각각 계수를 곱하는 방식(LRFD · Eurocode 3 · KDS)을 더 많이 씁니다.</td></tr>
              </tbody>
            </table>
          </div>

          <H3>5.4.2 규격이 없을 때의 SF — 아는 만큼 줄인다</H3>
          <p className="text-sm leading-relaxed">규격이 없는 부품은 아래 표에서 자기 상황에 가장 가까운 줄을 고릅니다. 아는 것이 적을수록 값이 커집니다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[16%]">SF</th><th className="p-2 font-semibold">이런 상황일 때</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-mono">1.25 ~ 1.5</td><td className="p-2">재료의 성질을 시험으로 확인했고, 하중과 응력을 정확히 알며, 환경이 관리되는 경우</td></tr>
                <tr><td className="p-2 font-mono">1.5 ~ 2</td><td className="p-2">잘 알려진 재료를 일정한 환경에서 쓰고, 하중과 응력을 어렵지 않게 구할 수 있는 경우</td></tr>
                <tr><td className="p-2 font-mono">2 ~ 2.5</td><td className="p-2">보통의 재료를 보통의 환경에서 쓰고, 하중과 응력을 구할 수 있는 경우</td></tr>
                <tr><td className="p-2 font-mono">2.5 ~ 3</td><td className="p-2">써 본 경험이 적거나 잘 깨지는 재료</td></tr>
                <tr><td className="p-2 font-mono">3 ~ 4</td><td className="p-2">처음 쓰는 재료, 또는 재료는 알지만 환경이나 하중이 불확실한 경우</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">출처: Juvinall · Marshek, <i>Fundamentals of Machine Component Design</i> 의 권장 범위. 잘 늘어나는 재료를 항복강도에 견줄 때의 값이며, 잘 깨지는 재료를 인장강도에 견줄 때는 이 값의 두 배쯤으로 잡습니다. 과제나 초기 설계에서는 2~2.5 에서 시작하면 무난합니다.</p>

          <Note tone="warn" title="조건이 더해지면 계수를 곱하지 말고 견주는 값을 바꿉니다">
            <p>되풀이 하중이니 3 배, 부식이니 1.3 배, LPBF 니 1.5 배를 차례로 곱하면 안전계수가 금세 10 을 넘고, 같은 위험을 두 번 세게 됩니다. 조건이 더해지면 <b>하중과 강도를 그 조건에 맞는 값으로 바꾸고</b>, 안전계수는 위 표의 값 하나만 씁니다.</p>
          </Note>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[22%]">더해지는 조건</th><th className="p-2 font-semibold">바꾸는 것</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">되풀이 하중</td><td className="p-2">항복강도 대신 <b>피로강도</b>와 견줍니다. 노치와 표면 상태가 피로강도를 낮추는 만큼을 반영합니다(7.1 · 7.2절).</td></tr>
                <tr><td className="p-2 font-medium">충격 하중</td><td className="p-2"><b>하중에 충격 계수</b>를 곱합니다. 무게를 높이 h 에서 떨어뜨리면 가만히 올려놓았을 때의 <F>1 + √(1 + 2h/δ)</F> 배가 걸립니다(δ 는 가만히 올려놓았을 때의 처짐). 높이가 0 이어도, 곧 갑자기 올려놓기만 해도 2 배입니다.</td></tr>
                <tr><td className="p-2 font-medium">높은 온도</td><td className="p-2"><b>그 온도에서 잰 강도</b>를 씁니다. 오래 쓰는 부품은 크리프 파단 강도와 견줍니다(7.4절).</td></tr>
                <tr><td className="p-2 font-medium">부식</td><td className="p-2">수명 동안 줄어들 <b>두께를 미리 더합니다</b>(부식 여유). 응력부식균열처럼 두께로 막을 수 없는 부식은 재료를 바꿉니다.</td></tr>
                <tr><td className="p-2 font-medium">잘 깨지는 재료</td><td className="p-2">항복강도가 아니라 <b>인장강도와 파괴인성</b>으로 판단하고(7.3절), 위 표에서 한 단계 큰 값을 씁니다.</td></tr>
                <tr><td className="p-2 font-medium">추정값, 산포가 큰 재료 (주조 · LPBF)</td><td className="p-2">대표값 대신 <b>하한값</b>(규격 최소값이나 시편에서 구한 통계 하한)을 씁니다. 상세 화면의 근거 표시가 class · family 나 "유도"인 값은 실측으로 바꾸기 전까지 큰 안전계수를 둡니다(19.1절).</td></tr>
              </tbody>
            </table>
          </div>

          <Note tone="tip" title="예제 — 되풀이 하중을 받는 축">
            <p>매끈한 시편으로 잰 재료의 피로한도가 300 MPa 이고, 축의 필렛에서 피로 노치 계수가 1.5 라고 합시다. 부품이 견디는 응력진폭은 300 ÷ 1.5 = 200 MPa 입니다.</p>
            <p className="mt-1 font-mono text-[13px]">걸리는 응력진폭이 100 MPa 이면 → SF = 200 ÷ 100 = <b>2</b></p>
            <p className="mt-1 text-muted-foreground">되풀이 하중은 피로한도와 노치 계수에 이미 들어갔습니다. 여기에 "되풀이 하중이니 3 배"를 다시 곱하지 않습니다.</p>
          </Note>

          <Note tone="warn" title="SF 가 너무 높으면">
            안전계수를 크게 잡은 부품은 무겁고 비싸며 만들기 어렵습니다. 줄이는 길은 모르는 것을 줄이는 것입니다. 추정값을 실측값으로 바꾸고, 시제품을 시험해 실제 하중과 강도의 분포를 확인하면 같은 안전을 더 작은 계수로 얻습니다. 학생 과제는 2 에서 시작해 근거가 생기는 만큼 조정합니다.
          </Note>

          <Note tone="info" title="더 배울 곳 — 응력과 안전계수">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><ExtLink href="https://en.wikipedia.org/wiki/Stress%E2%80%93strain_curve">Wikipedia: Stress-strain curve</ExtLink> — 항복강도 · 인장강도 · 연신율을 그래프로</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Factor_of_safety">Wikipedia: Factor of safety</ExtLink> — 분야별 안전계수의 정의와 값</li>
              <li><ExtLink href="https://www.engineeringtoolbox.com/factors-safety-fos-d_1624.html">Engineering Toolbox: Factors of Safety</ExtLink> — 빠르게 찾아보는 표</li>
              <li><ExtLink href="https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/">MIT OCW 3.11 Mechanics of Materials</ExtLink> — 응력 · 변형률 · 피로 강의</li>
            </ul>
          </Note>
  </>);
}
