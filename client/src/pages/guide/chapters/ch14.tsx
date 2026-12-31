/* Guide ch14 — LPBF 부품 열처리. 합금별 수치는 data/ht-guidance.json(am- 블록)이 단일 출처, 본문 표는 14.12 의 출처에서만 가져온다. 도표: scripts/guide-figures/heat.py 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import type { ReactNode } from 'react';
import { Note, H3, Step, F, ExtLink } from '../components';
import { GuideFigure } from '../guide-figures';
import htGuidanceData from '../../../../../data/ht-guidance.json';

interface HtBlock { text: string; by_grade?: Record<string, string> }
const HT_BLOCKS = (htGuidanceData as { blocks: Record<string, HtBlock> }).blocks;

/** ht-guidance 블록을 접이식으로 그대로 보여 준다(순수 함수 — 훅 없음). */
function htDetails(keys: string[], summary: string): ReactNode {
  const blocks = keys.map((k) => ({ k, b: HT_BLOCKS[k] })).filter((x) => x.b);
  if (!blocks.length) return null;
  return (
    <details className="rounded-md border border-border bg-muted/20 px-3 py-2 my-2">
      <summary className="cursor-pointer text-[12.5px] font-semibold">{summary}</summary>
      {blocks.map(({ k, b }) => (
        <div key={k} className="mt-2">
          <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-foreground/85">{b.text}</pre>
          {b.by_grade && Object.entries(b.by_grade).map(([g, t]) => (
            <pre key={g} className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-foreground/85 mt-1.5">{t}</pre>
          ))}
        </div>
      ))}
    </details>
  );
}

interface AlloyCardProps { name: string; asBuilt: ReactNode; route: ReactNode; vs: ReactNode; std: ReactNode; keys?: string[]; keyLabel?: string }
function alloyCard(p: AlloyCardProps): ReactNode {
  return (
    <div className="rounded-lg border border-border bg-card p-3 my-3">
      <p className="font-semibold text-sm text-foreground">{p.name}</p>
      <dl className="mt-1.5 grid grid-cols-[5.2rem_1fr] gap-x-3 gap-y-1.5 text-[12.5px] leading-relaxed">
        <dt className="font-medium text-accent">As-built</dt><dd>{p.asBuilt}</dd>
        <dt className="font-medium text-accent">권장 경로</dt><dd>{p.route}</dd>
        <dt className="font-medium text-accent">가공·주조재와 차이</dt><dd>{p.vs}</dd>
        <dt className="font-medium text-accent">규격·출처</dt><dd className="text-muted-foreground">{p.std}</dd>
      </dl>
      {p.keys && htDetails(p.keys, p.keyLabel ?? '재료 상세의 열처리 주의사항 전문 보기')}
    </div>
  );
}

const TH = 'p-2 font-semibold';
const TBODY = '[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]';
const TABLE = 'w-full text-sm border border-border rounded-lg overflow-hidden';

export default function ch14Body() {
  return (<>
          <p className="text-sm leading-relaxed">11.1절에서 약속한 대로, 이 장은 기존 가공재·주조재 부품의 요구 물성을 만족하는 <b>LPBF 전용 열처리 경로</b>를 만드는 방법을 다룬다. 앞부분(14.1–14.3절)은 왜 As-built 금속에 열처리가 필요한지를 원리부터 설명하고, 가운데(14.4–14.8절)는 합금별 경로·기존 사양을 옮기는 예·HIP 를, 뒷부분(14.9–14.12절)은 열처리 사양서를 쓰고 결과를 확인하는 절차·점검표·출처를 다룬다. 분말을 녹이는 조건은 Ch.13, 시편 방향·밀도·인장 같은 시험법은 Ch.15~17 에 있다.</p>
          <Note tone="tip" title="읽는 순서">
            <p>재료를 처음 배우는 사람은 14.1–14.3절의 그림과 용어 풀이를 먼저 읽고, 14.7절의 예를 따라가 보면 흐름이 잡힌다. 실제로 사양서를 써야 하는 사람은 14.4–14.6절의 합금 표에서 출발 값을 잡고, 14.7절에서 자기 부품과 가장 가까운 예를 고른 뒤, 14.9절의 항목을 하나씩 채우고 14.11절의 점검표로 마무리하면 된다.</p>
          </Note>

          <H3>14.1 왜 As-built 금속은 가공재·주조재와 다른가</H3>
          <p className="text-sm leading-relaxed">LPBF 는 지름 수십–수백 µm 의 작은 용융풀을 레이저로 만들고, 그 풀이 굳으면 수십 µm 두께의 분말 층을 덮어 다시 녹이는 일을 수천–수만 번 되풀이한다. 용융풀은 바로 아래의 이미 굳은 금속과 빌드플레이트로 열이 급히 빠져나가 초당 10⁵–10⁶ °C 안팎의 속도로 식는다(Ni 합금 LPBF 의 보고값은 Marchese 외, 2019, <i>Materials</i>; AlSi10Mg·Ti-6Al-4V 는 Ghio 외, 2022 리뷰). 같은 합금을 주조하거나 압연·단조하는 공정은 이보다 몇 자릿수 느리거나, 변형과 중간 열처리로 조직을 여러 번 새로 만든다. 이 속도 차이 하나가 아래 네 가지 차이를 거의 다 설명한다.</p>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed mt-2">
            <li><b>매우 고운 셀·수지상 조직.</b> 응고하는 고체가 가는 기둥 모양으로 자라며 서브미크론–1 µm 안팎의 방(셀)을 만든다. 방 안은 결함이 적지만 방 벽에는 합금원소가 몰려 있고 전위가 빽빽하다. 이 벽이 전위의 이동을 막아 같은 합금의 Annealed 가공재보다 항복강도를 높이는 경우가 많다(316L: Wang 외, 2018, <i>Nature Materials</i>; 용어는 <b>As-built 조직</b> 항목).</li>
            <li><b>미세 편석.</b> 응고할 때 용질 원자는 고체보다 액체에 더 잘 녹아 응고 앞쪽 액체로 밀려난다. 그 결과 셀 벽·수지상 사이가 용질로 진해진다. 느리게 식는 주조에서는 원자 확산으로 어느 정도 고르게 퍼지지만, LPBF 에서는 그럴 시간이 없어 Inconel 718 의 Nb 가 모인 Laves 상(Nb·Mo 가 많은 취성 금속간화합물), AlSi10Mg 의 Si 그물 같은 모습으로 남는다.</li>
            <li><b>과포화와 비평형상.</b> 평형 상태라면 따로 석출했거나 다른 상으로 갈라졌을 원소가 너무 빨리 식어 기지에 억지로 녹아 있거나(과포화), 평형에 없는 상이 생긴다. Ti-6Al-4V 는 평형의 α+β 대신 침상의 α′ 마르텐사이트가, 17-4PH 는 분말·분위기에 따라 마르텐사이트·잔류 오스테나이트·δ 페라이트의 혼합이 된다.</li>
            <li><b>큰 잔류응력과 이방성.</b> 새로 녹아 굳는 층은 식으며 수축하는데 아래의 이미 굳은 층이 이를 붙잡아 층마다 인장 잔류응력이 쌓인다. 또 결정이 빌드 방향으로 길게 자라 주상정 조직·집합조직이 생기고 층 경계가 약한 면이 되어, 빌드 방향과 가로 방향의 강도·연신이 다르다(시편 방향은 15.4절). <b>방향 차이의 부호는 합금마다 다르다</b> — EOS 값으로 316L(항복 세로 480 &lt; 가로 540 MPa, 연신 49 &gt; 38 %)·Inconel 718(650 &lt; 800 MPa, 32 &gt; 25 %)·CoCr MP1(820 &lt; 1060 MPa, 23 &gt; 13 %)은 As-built 에서 세로가 항복은 낮고 연신은 높지만, AlSi10Mg 는 세로가 항복(230 &lt; 270 MPa)과 연신(6.3 &lt; 10.2 %) 모두 낮다. 어느 방향이 한계인지는 합금·열처리 상태별로 확인한다.</li>
          </ol>
          <GuideFigure id="ht-microstructure" caption="그림 · As-built 조직과 열처리 후 조직의 개략. 실제 조직 사진이 아니라 구조만 그린 도식이다 — 위 칸이 As-built, 아래 칸이 열처리 후다." />

          <Note tone="why" title="용어 풀이 — 이 장에서 쓰는 말 12개">
            <ul className="list-disc pl-5 space-y-1 text-[13px]">
              <li><b>확산(diffusion)</b>: 원자가 열 에너지로 자리를 옮기는 현상. 이동 거리는 대략 <F>√(D·t)</F>(D 는 확산 계수, t 는 시간)이고 <F>D = D₀·exp(−Q/RT)</F> 로 온도(T)에 지수적으로 민감하다. 거리가 시간의 제곱근에 비례하므로 같은 온도에서 두 배 먼 곳까지 고르게 하려면 시간이 네 배 든다. 반대로 온도를 올려 D 가 네 배가 되면 같은 거리에 걸리는 시간은 4 분의 1 로 준다. 그래서 온도를 조금만 올려도 시간이 크게 줄고, 그만큼 온도 허용오차가 엄격해진다(Porter·Easterling, <i>Phase Transformations in Metals and Alloys</i>).</li>
              <li><b>고용체·과포화</b>: 한 금속 결정 안에 다른 원소 원자가 섞여 들어간 것이 고용체. 그 온도에서 평형 한도보다 더 많이 녹아 있으면 과포화.</li>
              <li><b>석출</b>: 과포화 고용체에서 두 번째 상이 수 nm–수백 nm 입자로 새로 생기는 것. 입자가 전위 이동을 막아 강해지는 것이 석출경화다(Aging 의 목적).</li>
              <li><b>편석</b>: 합금원소가 균일하지 않고 특정 위치(셀 벽·수지상 사이)에 몰려 있는 것. Homogenization(균질화)은 이를 확산으로 고르게 하는 처리.</li>
              <li><b>Laves 상</b>: 718 에서 Nb·Mo 가 몰린 곳에 생기는 취성 금속간화합물. 균열 시작점이 되고 강화상인 γ″(Nb 가 필요) 가 될 Nb 를 빼앗는다.</li>
              <li><b>마르텐사이트·α′</b>: 확산 없이 급히 일어나는 변태로 생긴 과포화 상. 강에서는 단단하고, Ti-6Al-4V 의 α′ 는 단단하지만 연성이 낮다.</li>
              <li><b>잔류 오스테나이트</b>: 마르텐사이트 변태가 끝나지 않고 남은 오스테나이트. 부드럽고 치수가 불안정하다.</li>
              <li><b>전위·셀</b>: 전위는 결정 속 선 결함, 셀은 그 전위와 편석이 벽을 이룬 서브미크론 크기의 방.</li>
              <li><b>재결정</b>: 전위가 많이 쌓인 결정이 가열되면 결함 없는 새 결정으로 갈아입는 것. LPBF 의 셀·전위는 고온 열처리에서 사라지며 강도가 내려간다.</li>
              <li><b>상변태</b>: 온도에 따라 결정 구조나 상의 종류가 바뀌는 것. 예: α′ → α+β.</li>
              <li><b>α-case</b>: 티타늄이 고온에서 산소·질소를 흡수해 생기는 단단하고 깨지기 쉬운 표층. 가공으로 제거해야 한다.</li>
              <li><b>증인 시편(witness coupon)</b>: 부품과 같은 빌드에서 같은 방향으로 만들어 부품과 같은 열처리 배치에 넣는 시험용 조각. 부품을 부수지 않고 열처리 결과를 증명한다.</li>
            </ul>
          </Note>

          <p className="text-sm leading-relaxed mt-3">합금마다 As-built 에서 무엇이 문제인지가 다르다. 아래 표는 이 장에서 다루는 합금의 As-built 상태와, 열처리가 해야 할 일을 한 줄씩 정리한 것이다.</p>
          <div className="overflow-x-auto mt-1">
            <table className={TABLE}>
              <thead className="bg-muted/50 text-left"><tr><th className={`${TH} w-[16%]`}>합금</th><th className={TH}>As-built 에서 일어난 일</th><th className={`${TH} w-[34%]`}>열처리가 해야 할 일</th></tr></thead>
              <tbody className={TBODY}>
                <tr><td className="p-2 font-medium">AlSi10Mg</td><td className="p-2">Al 셀을 Si 그물이 감싼다. 강도가 높고 연성·열전도는 낮다. 빌드플레이트를 100 °C 넘게 가열하면 빌드 중 Aging·Overaging 이 일어날 수 있다(EOS).</td><td className="p-2">Si 그물을 끊어 연성과 열전도도를 올리고 방향 차이를 줄인다. 대신 강도가 내려간다. 강도가 우선이면 그대로 쓴다.</td></tr>
                <tr><td className="p-2 font-medium">Ti-6Al-4V</td><td className="p-2">α′ 침상 마르텐사이트 + 큰 잔류응력. 연신이 낮다(Vrancken 외, 2012: As-built 연신 약 7.4 %).</td><td className="p-2">응력을 풀고 α′ 를 α+β 로 바꿔 연성을 회복. 피로 부품은 HIP.</td></tr>
                <tr><td className="p-2 font-medium">Inconel 718</td><td className="p-2">수지상 사이 Nb 편석과 Laves 상. 강도를 내는 석출물(γ″ 와 γ′, 기지 안에 생기는 나노미터 크기의 입자)이 아직 없다.</td><td className="p-2">Homogenization·Solution treatment 로 편석을 풀고 2단 Aging 으로 γ″·γ′ 석출.</td></tr>
                <tr><td className="p-2 font-medium">17-4PH</td><td className="p-2">마르텐사이트 + 잔류 오스테나이트(+ δ 페라이트). 분율이 분말·가스에 따라 크게 변한다.</td><td className="p-2">Condition A(Solution treatment)로 조직을 되돌린 뒤 Aging.</td></tr>
                <tr><td className="p-2 font-medium">316L</td><td className="p-2">셀 구조 덕에 항복강도가 Annealed 판재보다 높다. 오스테나이트 단상이라 변태 강화는 없다.</td><td className="p-2">대개 불필요. 치수 안정이면 Stress relief, 가공재 같은 조직이 필요하면 고온 Solution treatment.</td></tr>
                <tr><td className="p-2 font-medium">마레이징강 1.2709</td><td className="p-2">저탄소 마르텐사이트. 석출 경화 전이라 연하고 가공이 쉽다.</td><td className="p-2">Aging 으로 Ni₃Mo·Ni₃Ti 석출(EOS 는 앞서 940 °C Solution treatment 를 둔다).</td></tr>
                <tr><td className="p-2 font-medium">H13 등 공구강</td><td className="p-2">마르텐사이트 + 잔류 오스테나이트(보고 약 27 %) + 큰 잔류응력. 균열 위험이 가장 높다.</td><td className="p-2">빌드 직후 Stress relief 를 하고, Quenching·Tempering 으로 잔류 오스테나이트를 줄여 목표 경도를 맞춘다.</td></tr>
                <tr><td className="p-2 font-medium">CoCrMo</td><td className="p-2">미세 셀·조직, 방향별 강도 차가 크다(EOS MP1: 가로 항복 1060 / 세로 820 MPa).</td><td className="p-2">고온 Solution treatment 로 방향 차이를 없앤다. 대신 강도가 내려가고 연성이 오른다.</td></tr>
                <tr><td className="p-2 font-medium">CuCrZr</td><td className="p-2">Cr·Zr 이 과포화로 녹아 있다 — 석출 전.</td><td className="p-2">Aging 만으로 강도·전도도 확보(EOS).</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">출처: EOS 재료 데이터시트(AlSi10Mg · Ti64 · 17-4PH · MS1 · CoCr MP1 · CuCrZr), Vrancken 외 2012 <i>J. Alloys Compd.</i> 541, 718 Laves — Whiterose 박사논문(Livera)·arXiv 2005.14089, H13 잔류 오스테나이트 — <i>Mater. Today Commun.</i>(ScienceDirect S2352492822011746), 17-4PH — Sirris 보고서·PMC7865551. URL 은 14.12.</p>

          <Note tone="warn" title="잔류응력은 분리하는 순간 방출된다">
            <p>플레이트에 붙어 있는 동안 잔류응력은 플레이트가 붙잡고 있다. 열처리 없이 와이어 EDM 으로 부품을 떼면 응력이 풀리며 부품이 휘고 치수가 틀어진다. 그래서 대부분의 합금은 <b>플레이트에 붙은 채로 Stress relief 를 먼저 한다</b>(Ghio 외 2022; EOS AlSi10Mg 데이터시트: 분리 전 Stress relief 가 필요하면 270 °C·90 분). 예열한 빌드플레이트로 만들어 잔류응력이 낮은 AlSi10Mg 처럼 제조사가 생략을 허용하는 경우만 예외다.</p>
          </Note>

          <H3>14.2 열처리의 종류와 시간·온도 읽는 법</H3>
          <p className="text-sm leading-relaxed">열처리는 결국 “어떤 온도에서, 얼마 동안, 어떻게 식히느냐” 세 가지로 정해진다. 온도는 그 합금의 변화 온도와 견주어 어디에 있는가가 중요하다. 변화 온도에는 재결정 온도, 석출물이 기지에 다 녹아 들어가는 solvus 온도, 티타늄이 모두 β 상이 되는 β 변태점, 용융점이 있다. 시간은 원자가 충분히 움직일 거리를, 냉각 속도는 높은 온도의 상태를 얼리느냐 새 상을 만들게 두느냐를 정한다. LPBF 에서 쓰는 처리는 다음 일곱 가지다.</p>
          <div className="overflow-x-auto mt-1">
            <table className={TABLE}>
              <thead className="bg-muted/50 text-left"><tr><th className={`${TH} w-[15%]`}>처리</th><th className={`${TH} w-[22%]`}>온도 위치</th><th className={TH}>무엇이 바뀌나</th><th className={`${TH} w-[26%]`}>LPBF 에서의 목적·주의</th></tr></thead>
              <tbody className={TBODY}>
                <tr><td className="p-2 font-medium">Stress relief(응력 제거)</td><td className="p-2">재결정·변태 온도보다 낮게</td><td className="p-2">잔류응력이 크리프·미세 소성변형으로 줄어든다. 조직은 대체로 유지.</td><td className="p-2">분리 전 필수에 가까움. 온도가 너무 낮으면 응력이 안 풀리고 너무 높으면 강도가 내려간다. 제조사가 Stress relief 라 부르는 온도는 합금마다 넓다 — 316L 은 셀 구조를 남기는 650 °C·2 h 와 EOS 의 900 °C·≥2 h 가 함께 쓰이고, 718 은 ASTM F3055 의 1065 °C 다. 높은 값은 조직도 바꾸므로 시편으로 확인한다.</td></tr>
                <tr><td className="p-2 font-medium">Annealing(풀림)</td><td className="p-2">재결정 온도 이상, 용융점보다는 한참 아래</td><td className="p-2">회복·재결정·결정립 성장이 일어난다. 강도는 내려가고 연성은 오르며 방향 차이가 줄어든다.</td><td className="p-2">셀 구조가 사라진다. Ti-6Al-4V 는 700–800 °C 대에서 α′ 를 α+β 로 분해(열처리 주의사항; EOS 의 ‘heat treatment’ 800 °C·2 h 는 이 범위의 상단).</td></tr>
                <tr><td className="p-2 font-medium">Solution treatment(용체화 처리)</td><td className="p-2">석출물이 녹는 온도(solvus) 이상</td><td className="p-2">석출물·Laves 같은 제2상을 기지에 녹이고 편석을 고르게 편 뒤 급랭해 얼린다.</td><td className="p-2">급랭이 늦으면 석출물과 σ상(크로뮴이 많은 합금에서 생기는 단단하고 깨지기 쉬운 상)이 도로 생긴다(듀플렉스·Hastelloy X).</td></tr>
                <tr><td className="p-2 font-medium">Aging(시효)</td><td className="p-2">solvus 보다 한참 낮은 중온</td><td className="p-2">과포화 기지에서 미세 석출물이 나와 강도가 오른다(석출경화).</td><td className="p-2">시간이 지나치면 Overaging(과시효)으로 석출물이 굵어져 오히려 약해진다. 직접 Aging 은 As-built 의 과포화를 그대로 이용.</td></tr>
                <tr><td className="p-2 font-medium">Quenching(담금질) + Tempering(뜨임)</td><td className="p-2">Austenitizing(오스테나이트화) 온도에서 급랭한 뒤 중온으로 다시 가열</td><td className="p-2">강을 마르텐사이트로 만든 뒤 Tempering 으로 인성을 되돌린다.</td><td className="p-2">As-built 가 이미 마르텐사이트라 H13 등은 곧바로 Tempering 만 하는 선택지도 연구된다.</td></tr>
                <tr><td className="p-2 font-medium">HIP(열간 등방압 가압)</td><td className="p-2">합금별 Solution/Annealing 온도 근처 + 고압 Ar(≥100 MPa)</td><td className="p-2">내부 기공·미세균열이 눌려 붙어 사라진다. 고온이므로 조직도 함께 바뀐다.</td><td className="p-2">14.8. HIP 자체가 Annealing 을 겸한다.</td></tr>
                <tr><td className="p-2 font-medium">Homogenization(균질화)</td><td className="p-2">Solution treatment 와 같거나 더 높게</td><td className="p-2">편석을 확산으로 푼다(718 의 Nb).</td><td className="p-2">시간이 부족하면 Laves 가 남고, 너무 길면 결정립이 자란다.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed mt-3">아래 그림은 대표 합금의 열처리 경로를 같은 방식으로 그린 것이다. 각 사이클은 상온에서 시작해 상온으로 끝나며, 가열·냉각 구간의 길이는 개략이다. 값은 제조사 데이터시트·규격과 재료 상세의 열처리 주의사항에서 가져왔고 합금마다 장비·분말이 바뀌면 다시 확인해야 한다.</p>
          <GuideFigure id="ht-routes" caption="그림 · 대표 합금 여섯 가지의 LPBF 열처리 경로. 온도·시간은 제조사 데이터시트·규격과 열처리 주의사항의 값이다 — AlSi10Mg·316L·17-4PH·마레이징은 EOS, Ti-6Al-4V 의 Stress relief·Annealing 범위는 열처리 주의사항, 718 의 SR·HIP 는 ASTM F3055 다." />
          <p className="text-sm leading-relaxed">경로 그림에서 읽을 것은 세 가지다. ① <b>유지 시간은 부품이 온도에 도달한 뒤부터 센다.</b> EOS 는 온도를 “부품에서 측정”하도록 정하고 718 은 두께 25 mm 당 1 시간을 둔다. ② <b>냉각 방법이 처리의 일부다.</b> 316L 의 수냉, 17-4PH 의 공랭, 마레이징의 32 °C 아래까지 공랭, Ti 의 진공 냉각 또는 Ar 급랭은 각각 이유가 있다. ③ <b>한 사이클이 끝나면 상온까지 내려온다.</b> 718 의 Stress relief, HIP, Solution treatment, Aging 은 네 번의 별개 노 사이클이다(HIP 장비에서 Solution treatment 까지 한 사이클로 묶는 방법은 14.8절).</p>

          <GuideFigure id="ht-tradeoff" caption="그림 · 열처리가 항복강도를 올리는 합금과 내리는 합금. 가로 방향 제조사 시험값이며 316L 은 열처리 후 값이 없어 빠졌다." />
          <Note tone="why" title="열처리를 하면 약해지는 합금이 있다고요?">
            <p>강도의 출처가 합금마다 다르기 때문이다. 17-4PH·718 은 As-built 에 석출물이 없어 Aging 이 새 강화 원천을 만들어 강도가 크게 오른다(위 그림: 861 에서 1235 MPa, 800 에서 1240 MPa). 반면 AlSi10Mg·CoCr 는 As-built 의 셀 구조·Si 그물·미세 조직이 이미 강화 원천이라 열처리하면 그 원천이 사라져 강도가 내려가고 연성이 오른다(EOS 값으로 AlSi10Mg 는 Stress relief 뒤 항복강도 200 MPa, 연신율 9 % 이고, CoCr MP1 은 1150 °C 처리 뒤 항복강도가 1060 에서 640 MPa 로 내려가고 연신율이 13 에서 28 % 로 오른다). 316L 도 셀 구조가 강도원이라 같은 방향이지만 EOS 데이터시트에 열처리 후 인장값이 없어 그림에는 넣지 않았다(열처리 주의사항은 셀이 사라지며 강도가 내려가고 연성과 내식성이 오른다고 적는다). 즉 <b>“기존 부품이 열처리 상태였으니 LPBF 도 같은 열처리”가 항상 옳은 것은 아니다</b>. 요구 물성이 무엇인지(강도인가, 연신인가, 이방성인가, 열전도인가)에 맞춰 열처리를 고른다.</p>
          </Note>

          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">상태 이름 사전 — H900 · T6 · STA 가 뜻하는 것</h4>
          <p className="text-sm leading-relaxed">합금 이름 뒤에 붙는 조건 이름(H900 · T6 · STA · Q&amp;T 등)은 열처리와 가공 이력을 줄여 적은 것이다. 탐색기 상세 화면의 <b>Process 탭</b>에는 조건 옆에 효과가 한 줄로 적혀 있다. 자주 나오는 25 개를 아래에 모았다. Process 탭에 함께 나오는 온도와 시간은 가공재의 값이므로, LPBF 부품에는 14.4~14.6절의 값을 쓴다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[28%]">조건</th><th className="p-2 font-semibold w-[24%]">적용 합금</th><th className="p-2 font-semibold">효과</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-mono">H900</td><td className="p-2">17-4 PH · 15-5 PH</td><td className="p-2">900 °F(482 °C)에서 Aging 한 상태. 항복강도가 가장 높고(약 1170 MPa) 인성과 연성, 응력부식에 대한 저항은 가장 낮다.</td></tr>
                <tr><td className="p-2 font-mono">H1025</td><td className="p-2">17-4 PH</td><td className="p-2">항복강도 약 1000 MPa. 강도와 연성의 균형이 좋아 가장 흔히 쓴다.</td></tr>
                <tr><td className="p-2 font-mono">H1075</td><td className="p-2">17-4 PH</td><td className="p-2">항복강도 약 860 MPa. 충격 인성이 좋다.</td></tr>
                <tr><td className="p-2 font-mono">H1100</td><td className="p-2">17-4 PH</td><td className="p-2">항복강도 약 795 MPa. 응력부식에 대한 저항이 오른다.</td></tr>
                <tr><td className="p-2 font-mono">H1150</td><td className="p-2">17-4 PH</td><td className="p-2">항복강도 약 720 MPa. 연성과 응력부식 저항이 가장 높다.</td></tr>
                <tr><td className="p-2 font-mono">Solution Annealed (SA, Condition A)</td><td className="p-2">PH 강 일반</td><td className="p-2">Solution treatment 만 한 상태. Aging 전이라 무르고 잘 늘어나 가공과 용접을 이 상태에서 한다.</td></tr>
                <tr><td className="p-2 font-mono">Aged · PH (Precipitation Hardened)</td><td className="p-2">PH 강 · Al 7xxx · Ni 합금</td><td className="p-2">Aging 으로 석출물을 만든 상태. 강도가 오르고 연신율은 내려간다.</td></tr>
                <tr><td className="p-2 font-mono">STA (Solution + Aged)</td><td className="p-2">Ti-6Al-4V 등</td><td className="p-2">Solution treatment 뒤 Aging 한 상태. 가공재 티타늄의 강화 조건이며 LPBF Ti-6Al-4V 에는 잘 쓰지 않는다(14.4절).</td></tr>
                <tr><td className="p-2 font-mono">Q&T (Quenched & Tempered)</td><td className="p-2">탄소·합금강 (AISI 4140, AISI 4340)</td><td className="p-2">Quenching(담금질) 뒤 Tempering(뜨임)한 상태. 강도와 인성의 균형을 맞춘 구조용 강의 기본 조건이다.</td></tr>
                <tr><td className="p-2 font-mono">Normalized</td><td className="p-2">탄소·합금강</td><td className="p-2">가열한 뒤 공기 중에서 식힌 상태. 조직이 고르고 잔다. 강도와 연성은 중간이다.</td></tr>
                <tr><td className="p-2 font-mono">Annealed (Full / Soft)</td><td className="p-2">모든 합금</td><td className="p-2">가장 무르고 잘 늘어나는 상태. 가공의 출발점이다.</td></tr>
                <tr><td className="p-2 font-mono">Stress-relieved</td><td className="p-2">AM 부품 일반</td><td className="p-2">잔류응력을 푼 상태. 조직은 거의 바뀌지 않는다.</td></tr>
                <tr><td className="p-2 font-mono">HIP (Hot Isostatic Press)</td><td className="p-2">AM 부품 · 주조</td><td className="p-2">내부 기공을 눌러 닫은 상태. 피로 강도와 연신율이 오른다.</td></tr>
                <tr><td className="p-2 font-mono">As-built / As-printed (ASB)</td><td className="p-2">AM 모든 합금</td><td className="p-2">찍은 그대로의 상태. 잔류응력과 기공이 남아 있어 피로에 불리하다.</td></tr>
                <tr><td className="p-2 font-mono">T6</td><td className="p-2">Al 합금 (AA 6061, AA 7075, AlSi10Mg)</td><td className="p-2">Solution treatment 뒤 인공 Aging 으로 가장 단단하게 만든 상태.</td></tr>
                <tr><td className="p-2 font-mono">T651</td><td className="p-2">Al 7xxx · AA 2024</td><td className="p-2">Solution treatment 뒤 잡아당겨 잔류응력을 풀고 인공 Aging 한 상태. 판재와 압출재에 쓴다.</td></tr>
                <tr><td className="p-2 font-mono">T7 (T73 · T74)</td><td className="p-2">Al 7xxx</td><td className="p-2">Overaging(과시효) 상태. 응력부식균열에 대한 저항이 오르고 항복강도는 조금 내려간다.</td></tr>
                <tr><td className="p-2 font-mono">T4</td><td className="p-2">Al 2xxx</td><td className="p-2">Solution treatment 뒤 상온에 두어 저절로 Aging 이 일어난 상태. 잘 늘어나고 강도는 중간이다.</td></tr>
                <tr><td className="p-2 font-mono">O Temper</td><td className="p-2">Al 합금 일반</td><td className="p-2">Annealing 한 알루미늄. 가장 무르다.</td></tr>
                <tr><td className="p-2 font-mono">H-temper (H14·H18·H22·H32)</td><td className="p-2">열처리로 강해지지 않는 Al 합금</td><td className="p-2">차가운 상태에서 눌러 가공 경화시킨 상태. H 뒤의 둘째 숫자가 클수록 단단하다(4 는 절반, 8 은 가장 단단한 상태. 9.5절).</td></tr>
                <tr><td className="p-2 font-mono">Mill Annealed (MA)</td><td className="p-2">Ti 합금</td><td className="p-2">제강사에서 Annealing 해 내보낸 상태. 가공재 티타늄의 출발 조건이다.</td></tr>
                <tr><td className="p-2 font-mono">β-annealed</td><td className="p-2">Ti 합금</td><td className="p-2">β 변태점 위에서 Annealing 한 상태. 파괴인성이 오르고 연신율은 내려간다.</td></tr>
                <tr><td className="p-2 font-mono">SA + Aged</td><td className="p-2">Inconel 718 · Waspaloy</td><td className="p-2">Solution treatment 뒤 Aging 으로 γ′ · γ″ 를 석출시킨 니켈 초합금의 강화 조건.</td></tr>
                <tr><td className="p-2 font-mono">Homogenized</td><td className="p-2">주조 · AM 일반</td><td className="p-2">주조와 AM 에서 생긴 미세 편석을 확산으로 고르게 편 상태.</td></tr>
                <tr><td className="p-2 font-mono">PH (Cu)</td><td className="p-2">CuBe · CuCr</td><td className="p-2">구리 합금을 Aging 한 상태. 강도와 전도도를 함께 얻는다.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">출처: ASM Handbook Vol. 4 (Heat Treating), Vol. 1 (Properties); AMS spec; MMPDS-2018; Vendor datasheets (EOS · Renishaw · Sandvik · Special Metals).</p>

          <H3>14.3 순서와 결정 흐름 — 무엇을 어떤 순서로 하나</H3>
          <GuideFigure id="ht-sequence" caption="그림 · LPBF 부품의 열처리·후처리 순서. 증인 시편은 Stress relief 부터 최종 열처리까지 부품과 함께 간다." />
          <p className="text-sm leading-relaxed">순서를 정하는 규칙은 네 가지다. 첫째, <b>Stress relief 는 플레이트 분리보다 먼저</b>다(위 경고). 둘째, <b>HIP 은 강도를 만드는 Aging 보다 먼저</b>다. HIP 의 고온이 조직을 바꾸므로 그 뒤에 목표 조직을 만들어야 한다 — 718 은 HIP 후 Solution treatment·Aging, Ti-6Al-4V 는 HIP 이 곧 Annealing 을 겸한다. 셋째, <b>정삭 가공은 경화 후냐 전이냐를 합금별로 고른다</b>. 마레이징·17-4PH 는 연한 상태에서 가공하고 Aging 으로 경화하면 변형이 작다는 장점이 있지만(EOS 17-4PH 열처리 수축 약 0.2 %, MS1 +0.1 %), 치수 공차가 빡빡하면 열처리 변형을 먼저 보고 가공 여유를 남긴다. 넷째, <b>HIP 후 표면 연결 기공과 α-case 같은 표면 문제는 가공으로 제거</b>한다.</p>
          <GuideFigure id="ht-flow" caption="그림 · 이 부품에는 어떤 열처리가 필요한가 — 결정 흐름도. 합금별 표가 이 흐름보다 우선한다." />
          <p className="text-sm leading-relaxed">흐름도는 다섯 질문을 차례로 묻는다. 답이 애매한 합금은 아래 합금별 표(14.4–14.6절)의 제조사 값을 우선한다.</p>
          <ol className="list-decimal pl-5 space-y-1 text-sm leading-relaxed mt-1">
            <li><b>플레이트에서 떼기 전에 Stress relief 가 필요한가.</b> 대부분의 합금은 필요하다. 제조사가 생략을 허용한 경우만 건너뛴다.</li>
            <li><b>피로나 기밀이 중요한가.</b> 그렇다면 HIP 를 한다.</li>
            <li><b>Aging 으로 강해지는 합금인가.</b> 17-4PH, Inconel 718, 마레이징강, CuCrZr 가 그렇다. 그렇다면 다섯째 질문으로 간다.</li>
            <li><b>As-built 의 강도가 이미 충분한가.</b> 약한 방향의 값이 요구값을 넘으면 Stress relief 만 하거나 As-built 그대로 쓴다. 넘지 못하거나 연신율과 방향 차이가 문제라면 Ti · 316L · CoCr 는 Annealing 이나 Solution treatment 를, H13 같은 마르텐사이트 강은 Quenching + Tempering 을 한다.</li>
            <li><b>As-built 가 이미 과포화 상태인가.</b> 그렇다면 Solution treatment 없이 바로 Aging 한다(CuCrZr). 마레이징강도 직접 Aging 할 수 있지만 EOS 는 Solution treatment 를 먼저 두므로, 직접 Aging 은 증인 시편으로 확인한 뒤에 쓴다. 아니라면 Solution treatment 뒤에 Aging 한다.</li>
          </ol>
          <H3>14.4 합금별 경로 ① 알루미늄 · 티타늄 · 구리</H3>
          <p className="text-sm leading-relaxed">아래 카드는 모두 As-built 상태, 권장 경로, 가공·주조재와의 차이, 규격·출처의 순서로 적었다. 카드 아래 접이식 상자는 재료 상세 화면의 ‘열처리 주의사항’에 표시되는 LPBF 후처리 안내 원문이다. 이 장에서 ‘열처리 주의사항’이라고 쓰면 그 안내를 가리킨다. 카드의 수치는 이 원문과 같은 범위 안에서 제조사 데이터시트·규격의 값을 덧붙인 것이다.</p>
          {alloyCard({
            name: 'AlSi10Mg (주조 A356·AlSi10Mg 대체)',
            asBuilt: <>Al 셀을 Si 그물이 감싼 조직이다. EOS M 290·30 µm 데이터시트(2022-01 판, ISO 6892-1, 가공한 시편)의 값은 세로 시편이 항복강도 230 MPa, 인장강도 460 MPa, 연신율 6.3 % 이고 가로 시편이 270 MPa, 450 MPa, 10.2 % 다. 열전도도는 100–110 W/m·K, 전기전도도는 25 %IACS, 결함률은 0.04 % 다.</>,
            route: <>
              <b>As-built 그대로.</b> 강도가 우선일 때 쓴다. ASTM F3318 의 조건명은 NHT(열처리하지 않음)다.<br />
              <b>Stress relief.</b> EOS 는 플레이트에서 떼기 전에 270 °C 에서 90 분을 권한다. 이 상태의 전형값은 항복강도 200 MPa, 인장강도 310 MPa, 연신율 9 % 다.<br />
              <b>T6.</b> EOS 의 T6 은 530 °C 에서 30 분 Solution treatment 한 뒤 수냉하고, 165 °C 에서 6 h Aging 한 뒤 공랭한다. EOS 는 이 사이클이 재래 T6 보다 40 % 짧다고 밝힌다. 결과는 항복강도 250 MPa(세로)와 260 MPa(가로), 인장강도 310–320 MPa, 연신율 11 %, 열전도도 155–165 W/m·K, 전기전도도 44 %IACS 다. 노는 미리 데워 두고, 설정 온도를 5 °C 넘게 넘기지 않으며, 노에서 꺼내 물에 넣기까지 30 초를 넘기지 않는다.<br />
              <b>ASTM F3318 의 조건명.</b> 아래 값은 Total Materia 의 규격 요약에서 옮긴 것이므로 계약에는 규격 원문의 값을 쓴다. SR1 은 285 ±14 °C 에서 120 ±15 분 유지하고 공랭한다. SR2 는 190 ±14 °C 에서 120 분이다. T6 은 530 ±6 °C 에서 360 분 이상 Solution treatment 한 뒤 수냉(또는 글리콜 냉각)하고 160 ±6 °C 에서 360 분 이상 Aging 한다. 피로나 기밀이 필요하면 HIP + T6 을 쓴다. HIP 는 100 MPa 이상, 510–520 °C, 180 ±60 분이고 불활성 분위기에서 93 °C 아래까지 식힌 뒤 T6 을 한다. EOS 의 T6 과는 Solution treatment 시간이 30 분과 360 분 이상으로 크게 다르므로 사양서에 어느 쪽인지 적는다.
            </>,
            vs: <>주조 A356-T6 는 Solution treatment 뒤 Mg₂Si 석출로 강해진다. LPBF 는 As-built 의 셀과 Si 그물이 이미 강도를 내고 있어서 Stress relief 나 T6 을 하면 강도가 내려간다. 대신 연성과 열전도도가 오르고 방향 차이와 흩어짐이 줄어든다(EOS). 열처리 뒤에는 결함률이 0.04 % 에서 0.1–0.2 % 로 늘 수 있다(EOS). 빌드 플레이트를 100 °C 넘게 데우면 빌드하는 동안 이미 Aging 이 진행될 수 있어 EOS 는 T6 을 권한다.</>,
            std: <>ASTM F3318-18 · AMS 2771(알루미늄 주물 열처리) · EOS AlSi10Mg MDS(M 290 30 µm, 2022-01 판). Ch.13 표는 EOS 의 최신 30 µm 공정 데이터시트(2026-12 열람: 세로 233/466 MPa, 가로 270/461 MPa)를 쓴다 — 같은 장비·세트라도 문서와 판에 따라 값이 몇 MPa 다르므로, 비교할 때 문서와 판을 함께 적는다. 출처 URL 은 14.12.</>,
            keys: ['am-alsi'],
          })}
          {alloyCard({
            name: 'Al-Mg-Sc · Al-Mg-Zr · Al-Cu 계 (Scalmalloy · A205 · Al2139 등)',
            asBuilt: <>급속 응고로 Sc 와 Zr 이 과포화되어 있다. Scalmalloy 의 As-built 항복강도는 <b>자료마다 크게 다르다</b>. 문헌은 약 256–268 MPa(Crystals 리뷰 등), 장비 제조사 자료는 275–345 MPa 를 적는다. 빌드하는 동안 받은 열로 Aging 이 얼마나 진행됐는지에 따라 달라질 수 있으므로, As-built 로 쓰려면 자기 장비의 값을 잰다.</>,
            route: <>Sc·Zr 분산형은 <b>Solution treatment 없이 바로 Aging</b> 한다. Nikon SLM 의 Scalmalloy 데이터시트는 325 °C 에서 4 h(승온 10 °C/min, 노냉)를 쓴다. 이때의 항복강도를 제조사 데이터시트는 475–540 MPa, 연신율 약 16 % 로 적는다(3D Systems 층 두께 30 µm 가 490 MPa, Nikon SLM 이 525–540 MPa). 논문을 모은 리뷰는 456–469 MPa, 연신율 12–13 % 로 적는다. 장비와 시편이 달라 생긴 차이이므로, 요구값이 이 사이에 있으면 자기 장비의 시편으로 정한다. Al-Cu 계(A205·Al2139)는 반대로 Solution treatment 가 반드시 필요하다. 합금별 값은 아래 접이식 상자에 있다.</>,
            vs: <>단조 7075·2024 는 Solution treatment 와 Aging(T6)으로 강해진다. Sc·Zr 분산형에 T6 을 걸면 석출물이 굵어져 오히려 약해진다(열처리 주의사항). 같은 고강도 알루미늄이라도 합금 계열이 바뀌면 절차가 반대다.</>,
            std: <>Nikon SLM Scalmalloy MDS · MDPI <i>Crystals</i> 15(1):25 · 재료 상세의 열처리 주의사항.</>,
            keys: ['am-al-advanced'],
          })}
          {alloyCard({
            name: 'Ti-6Al-4V · Ti-6Al-4V ELI (Grade 23) · CP-Ti',
            asBuilt: <>침상의 α′ 마르텐사이트 조직이고 잔류응력이 크다. 경도는 약 320 HV5 다(EOS M 290). Vrancken 외(2012)가 잰 As-built 연신율은 약 7.4 % 다.</>,
            route: <>
              <b>Stress relief.</b> 플레이트에서 떼기 전에 480–650 °C 에서 1–4 h 유지한다(열처리 주의사항).<br />
              <b>Annealing</b>(연성이 우선일 때). 700–800 °C 에서 1–2 h 유지해 α′ 를 α+β 로 분해한다(열처리 주의사항). EOS Ti64 데이터시트는 800 °C·2 h(±30 분)를 ‘heat treatment’ 라 부르고, Stress relief 와 연성 향상을 목적으로 든다. 이 값은 위 범위의 위쪽 끝이다. Ti64 Grade 23 은 부품 온도 ±10 °C, 진공 1.3×10⁻³–1.3×10⁻⁵ mbar 에서 처리하고 진공 냉각하거나 Ar 로 급랭한다. 연구 사례로 850 °C·2 h 뒤 노냉하자 연신율이 7.4 % 에서 12.8 % 로 올랐다(Vrancken 외 2012). β 변태점 995 °C 를 넘기면 결정립이 크게 자란다.<br />
              <b>HIP</b>(피로 부품). 약 920 °C(F2924 권장 925 ±30 °C), 100 MPa 이상, 2–4 h(F2924 는 180 ±60 분)이고 불활성 분위기에서 425 °C 아래까지 식힌다. 강도는 As-built 나 Stress relief 상태보다 내려가고 연신율이 오른다.
            </>,
            vs: <>단조 Mill-annealed 재의 최소값은 <b>단면 크기에 따라 다르다</b>. AMS 4928 은 50.8 mm(2 in) 이하에서 인장강도 931 MPa, 항복강도 862 MPa 를, 그보다 두꺼우면 895 MPa, 828 MPa 를 요구한다(ASTM B348 Gr5 와 같은 수준). 연신율은 모두 10 % 다. EOS Ti64(800 °C·2 h, Ar)는 항복강도 945 MPa(가로)와 965 MPa(세로), 인장강도 1055 MPa(가로)와 1075 MPa(세로), 연신율 13 %(가로)와 14 %(세로)로 최소를 넘는다. Grade 23(ELI)은 F3001 의 최소가 항복강도 795 MPa, 인장강도 860 MPa, 연신율 10 % 이고, EOS 값은 항복강도 940–980 MPa, 인장강도 약 1050 MPa, 연신율 14–15 % 다. 피로강도는 열처리 상태에서 10⁷ 회 589 MPa 이며, EOS 는 이 공정을 HIP 없이 쓰도록 개발했다. 피로와 파괴인성은 기공과 표면 거칠기의 영향이 크므로 HIP 와 표면 가공을 할지는 따로 정한다.</>,
            std: <>ASTM F2924-14(2021) · F3001 · F3301-18a · AMS 2801 · EOS Ti64 MDS(2022) · EOS Ti64 Grade 23 MDS(2019) · Vrancken 외 2012 · Moran 외 2022.</>,
            keys: ['am-ti64', 'am-ti-alloy', 'am-ti-cp'],
          })}
          <Note tone="warn" title="티타늄은 노 분위기가 곧 품질이다">
            <p>대기 중에서 700 °C 넘게 가열하면 산소·질소가 표면으로 들어가 단단하고 취약한 α-case 가 생긴다. EOS 는 “진공 노를 강하게 권장”하고 열처리 주의사항도 진공 또는 고순도 Ar 을 필수로 둔다. 노출됐다면 산세 또는 가공으로 제거해야 하고(깊이는 노 조건으로 정해지므로 가공 여유는 시험으로 확인), 사양서에는 분위기·진공도·냉각 방식과 함께 <b>산소·수소 재검사</b>(ASTM E1409·E1447 같은 불활성 가스 융해법)를 넣는다. 열처리 규격은 AMS 2801(티타늄 부품 열처리)이다.</p>
          </Note>
          {alloyCard({
            name: 'CuCrZr · 순 Cu · GRCop',
            asBuilt: <>Cr 과 Zr 이 과포화로 녹아 있고 아직 석출되지 않아 전도도와 경도가 낮다.</>,
            route: <>EOS CuCrZr(M 400, 80 µm)는 <b>Solution treatment 없이 바로 Aging</b> 하며 두 가지 조건을 준다. 전도도가 우선이면 550 °C 에서 3 h 유지한다(불활성 분위기, 100 °C 아래까지 서냉). 이때 항복강도 230–255 MPa, 인장강도 350–410 MPa, 연신율 30–35 %, 경도 120 HV10, 전기전도도 88 %IACS 를 얻는다. 강도가 우선이면 490 °C 에서 1 h 유지한다. 이때는 항복강도 495–510 MPa, 인장강도 540–590 MPa, 연신율 18 %, 경도 190 HV10, 전기전도도 76 %IACS 다. 순 Cu 에는 강화 열처리가 없다. 재결정 Annealing(EOS: 약 1000 °C·1 h, Ar 에서 서냉)으로 연성과 전도도를 되찾고 강도는 내려간다. GRCop-42·84 는 굳는 동안 석출물이 이미 생기므로 따로 Aging 하지 않고, 연소실처럼 기밀이 필요한 부품은 HIP 로 기공을 닫는다. NASA 의 RAMPT 과제가 쓰는 방법이다.</>,
            vs: <>가공재는 Solution treatment, 냉간가공, Aging 의 세 단계로 강도를 올린다. LPBF 는 빠른 응고가 과포화를 만들어 주므로 바로 Aging 할 수 있다. 그래서 도면의 “Solution treatment + Aging”을 그대로 옮기지 말고, 전도도와 강도 가운데 무엇이 우선인지부터 정한다. 고온에서 산화가 심하므로 진공, 환원 분위기, Ar 가운데 하나를 쓴다.</>,
            std: <>EOS CopperAlloy CuCrZr MDS(M 400, 80 µm, Core TRL 5) · 열처리 주의사항(EOS Copper Cu PDS · NASA RAMPT 인용).</>,
            keys: ['am-cu'],
          })}
          <p className="text-[11px] text-muted-foreground -mt-1">EOS 의 이전 판 데이터시트는 다른 절차를 쓴다 — Solution treatment 약 980 °C·30 분·수냉 + Aging 약 430 °C·3 h. 현행 판의 직접 Aging(490 °C·1 h, 550 °C·3 h)과는 Solution treatment 포함 여부부터 다르므로 한 사양서에서 섞어 쓰지 않는다.</p>

          <H3>14.5 합금별 경로 ② 강</H3>
          {alloyCard({
            name: '316L (Annealed 가공재 대체)',
            asBuilt: <>EOS M 290·20 µm(2026-12 열람 판)의 값은 세로 시편이 항복강도 480 MPa, 인장강도 560 MPa, 연신율 49 % 이고 가로 시편이 540 MPa, 645 MPa, 38 % 다. 이전 판은 항복강도 470–530 MPa, 연신율 54–40 % 였다. 강도는 서브미크론 크기의 셀 구조에서 나온다(Wang 외 2018).</>,
            route: <>
              <b>그대로 사용</b>하는 일이 흔하다. EOS 는 AMS 2759 열처리를 “선택”으로 둔다.<br />
              <b>Stress relief</b>(EOS 데이터시트가 쓰는 이름). 900 °C 에서 2 h 이상 유지하고 수냉한다(열처리 뒤 치수 변화 +0.02 %). 셀 구조를 남기려면 650 °C 에서 2 h 이내로 하지만 잔류응력은 일부만 풀린다(연구 보고 약 35–65 %). EOS 의 900 °C 는 아래에 적은 셀 소실·σ상 구간에 걸치므로, 응력만 푸는 처리라고 단정하지 말고 시편으로 확인한다.<br />
              <b>Solution treatment.</b> EOS 는 1150 °C 에서 1.5 h 이상 유지하고 수냉하거나 고속 가스로 급랭한다.<br />
              <b>HIP.</b> 열처리 주의사항은 1120–1150 °C 를 든다. ANL 의 ASME 코드 인증 계획은 1120–1163 °C, 100 MPa 초과, 4 h 다.
            </>,
            vs: <>Annealing 한 판재 A240 316L 의 최소는 항복강도 170 MPa, 인장강도 485 MPa, 연신율 40 % 여서 As-built 가 이미 훨씬 높다. 열처리는 셀을 없애 이 강도를 내리고, 연성과 등방성, 내식성을 가공재 쪽으로 돌린다. 셀이 사라지는 온도는 보고마다 600–1200 °C 로 넓고 1000 °C 위에서는 모두 사라진다(Barode 외 2025). <b>σ상과 탄화물은 600–900 °C 에서 오래 유지할수록, 그 구간을 천천히 지나며 식을수록 많이 석출한다.</b> Cr·Mo 편석이 σ상 형성을 돕는다는 보고가 있다(Barode 외 2025). EOS 의 900 °C·2 h 이상·수냉은 수냉으로 이 구간을 빨리 벗어나는 조건이지만 “2 h 이상”에 상한이 없다. 그러므로 사양서에 유지 시간의 상한을 쓰고, 650 °C 같은 낮은 온도에서도 2 h 이내로 제한하며, 부식 시험으로 확인한다.</>,
            std: <>ASTM F3184-16(2023) · F3301-18a · AMS 2759 · EOS 316L MDS(M 290·20 µm). F3184 의 HIP 요구 조건(Condition C 에서 필수)은 규격 원문 확인 필요.</>,
            keys: ['am-316l'],
          })}
          <GuideFigure id="ph-316l-heat" credit="Andreatta 외 2022, Materials 15, 6768, 그림 3" href="https://doi.org/10.3390/ma15196768" caption="그림 · LPBF 316L 을 200~1100 °C 에서 2 시간씩 가열했을 때 조직이 바뀌는 모습. 400 °C 까지는 레이저가 지나간 자국이 뚜렷하고, 그 위로 올라가면 자국이 흐려지며 오스테나이트 결정립이 드러난다. 강도를 떠받치는 셀 구조는 이 연구에서 800 °C 를 넘으며 사라졌다. 셀이 사라지는 온도는 연구마다 다르므로 자기 시편으로 확인한다." />
          {alloyCard({
            name: '17-4PH · 15-5PH (H900·H1025 봉재 대체)',
            asBuilt: <>EOS IndustryLine(M 290·40 µm)의 값은 인장강도 886 MPa(XY)와 924 MPa(Z), 항복강도 861 MPa, 경도 23.9 HRC 다. 마르텐사이트, 잔류 오스테나이트, δ 페라이트의 비율은 분말의 질소 함량과 분위기에 따라 0 % 근처에서 90 % 이상까지 보고된다.</>,
            route: <>
              <b>Condition A.</b> 1040 ±15 °C 에서 30 분 유지하고 32 °C 아래까지 공랭한다(EOS).<br />
              <b>H900.</b> 진공 노에서 480 °C·1 h 뒤 공랭하거나, Ar 분위기에서 460 °C·1 h 로 한다. EOS 는 뒤쪽 값이 DMLS 재료에 더 알맞다고 적는다. 결과는 인장강도 1336–1358 MPa, 항복강도 1235–1262 MPa, 연신율 13.5–14 %, 경도 42–43 HRC 다.<br />
              <b>H1025.</b> 1025 °F(552 °C)에서 4 h 유지한다. 같은 Condition A 뒤에 Aging 온도만 올리는 것이며 재래 AMS 5643·ASTM A564 의 눈금과 같다(열처리 주의사항). LPBF 재료를 H1025 로 처리한 데이터시트 값은 이 앱에 없다. H900 의 강도가 요구를 넘는다고 H900 으로 바꾸면 H1025 를 고른 까닭인 인성과 응력부식 저항을 잃는다. H1025 로 처리한 증인 시편으로 확인한다.
            </>,
            vs: <>ASTM A564 H900 의 최소는 인장강도 1310 MPa, 항복강도 1170 MPa, 연신율 10 %, 경도 40 HRC 이고(EOS 표의 인용), EOS 는 이를 3σ 넘게 넘긴다고 보고한다. 다만 As-built 에 Aging 만 하면 경화되지 않았다는 보고(Sirris)가 있으므로 Condition A 를 건너뛰지 않는다. CR-PH 계열(PH 13-8 Mo 형)은 1040 °C 가 아니라 850 °C·0.5 h Solution treatment 뒤 530 °C·3 h Aging 을 쓴다(열처리 주의사항의 CR-PH 항목이 인용한 Colibrium CR-PH 데이터시트 값).</>,
            std: <>ASTM A564 · AMS 5643 · AMS 2759/3(PH 강 열처리) · F3301-18a · EOS 17-4PH IndustryLine MDS.</>,
            keys: ['am-ph'],
          })}
          {alloyCard({
            name: '마레이징강 1.2709 (18Ni-300, M300)',
            asBuilt: <>저탄소 마르텐사이트 조직이다. 무르기 때문에 가공이 쉽다. 열처리 주의사항은 As-built 인장강도로 약 1100 MPa 를 든다.</>,
            route: <>
              <b>플레이트에서 떼기 전.</b> EOS MS1 데이터시트에는 Stress relief 단계가 따로 없다. LPBF 18Ni-300 리뷰는 Solution treatment 가 잔류응력을 최대 80 % 줄이고 Aging 만으로는 일부만 줄어든다고 정리한다(<ExtLink href="https://www.mdpi.com/2075-4701/10/9/1273">Metals 2020, 10, 1273</ExtLink>). 그래서 휘기 쉬운 부품은 플레이트에 붙인 채 Solution treatment 를 하고 떼어 낸다. 바로 Aging 만 할 때 언제 뗄지는 공급사와 정해 사양서에 적는다.<br />
              <b>EOS MS1 의 두 단계.</b> Solution treatment 는 940 ±10 °C 에서 2 h(부품에서 잰 온도) 유지하고 32 °C 아래까지 공랭한다. 냉각 속도는 5–60 °C/min 이고, 상온에 닿은 뒤에 Aging 한다. Aging 은 490 ±10 °C 에서 6 h 유지하고 공랭한다. 결과는 경도 54 HRC, 항복강도 2010–2020 MPa, 인장강도 2085–2100 MPa, 연신율 4–4.5 %, 피로강도 650 MPa(열처리 상태)다.<br />
              <b>바로 Aging.</b> Solution treatment 를 빼고 As-built 에서 곧바로 490 °C 안팎으로 Aging 하는 방법도 보고돼 있다. 공정이 짧지만 두 단계 처리와 견준 강도와 연신율은 연구마다 엇갈린다. 사양서에 Solution treatment 를 넣는지 밝히고 시편으로 확인한다.<br />
              <b>낮은 경도가 필요하면</b> Aging 온도를 올린다. EOS 는 490–630 °C 에 따른 경도와 충격 곡선을 준다.
            </>,
            vs: <>가공재 18Ni(300)(AMS 6514)은 Solution treatment 뒤 Aging 한다. LPBF 는 빠른 냉각이 저탄소 마르텐사이트를 이미 만들어 두어서 Aging 만으로도 경화된다. 열처리 뒤 치수 변화는 +0.1 % 수준(EOS)이므로 정삭 여유에 넣는다.</>,
            std: <>EOS MaragingSteel MS1 MDS(AMS 6514 조성) · ASTM F3301-18a · 열처리 주의사항(M789 는 별도 항목).</>,
            keys: ['am-maraging'],
          })}
          {alloyCard({
            name: 'H13 · 420 · 마르텐사이트계 공구강과 저합금강 (42CrMo4 등)',
            asBuilt: <>마르텐사이트에 잔류 오스테나이트(H13 보고값 약 27 %)가 섞여 있고 잔류응력이 크다. <b>균열 위험이 가장 높은 조합</b>이다(열처리 주의사항).</>,
            route: <>순서는 세 단계다. 빌드 직후 플레이트에서 떼기 전에 Stress relief 를 하고, 필요하면 HIP 를 하고, 목표 경도에 맞춰 Quenching + Tempering 을 한다. Stress relief 를 미루면 그 사이에 갈라진다. H13 연구에서 550 °C·4 h Tempering 은 잔류 오스테나이트를 2 % 미만으로 낮추고 약 665 HV1.0 을 냈다. 첫 Tempering 에서 불안정한 새 마르텐사이트가 생기므로 Tempering 을 두 번 하는 연구가 있다. 이 앱에 실린 LPBF H13 의 열처리 상태는 560 HV 안팎(약 53 HRC)이다. 금형 도면이 흔히 요구하는 44–48 HRC 로 맞추려면 Tempering 온도를 580–650 °C 쪽으로 올리고, 그 온도로 처리한 시편의 경도와 충격을 확인한다. 재래 H13 의 눈금은 1020~1030 °C 에서 Austenitizing(오스테나이트화)한 뒤 공기나 고압 가스로 Quenching 하고 2 h 이상씩 두 번 이상 Tempering 하는 것이다(Uddeholm Orvar Supreme 데이터시트). Stress relief 의 온도와 시간은 분말·장비 제조사의 안내를 따르고 사양서에 숫자로 적는다.</>,
            vs: <>As-built 조직이 급랭 마르텐사이트여서 재래 Annealing 재와는 절삭과 열처리에서 다르게 움직인다. 열처리 주의사항은 재래 규격의 Quenching·Tempering 눈금을 그대로 쓸 수 있다고 적지만, Austenitizing 온도에서 생기는 변형과 균열은 시편으로 확인한다.</>,
            std: <>ASTM F3301-18a · 열처리 주의사항 · <i>Mater. Today Commun.</i> 2022(S2352492822011746) · <i>Mater. Sci. Eng. A</i>(S0921509323012273).</>,
            keys: ['am-mart-steel', 'am-steel-qt', 'am-duplex'],
            keyLabel: '재료 상세의 열처리 주의사항 전문 보기 (공구강 · 저합금강 · 듀플렉스)',
          })}

          <H3>14.6 합금별 경로 ③ 니켈 · 코발트 합금</H3>
          {alloyCard({
            name: 'Inconel 718 (AMS 5662·5663 가공재 대체)',
            asBuilt: <>EOS M 290·40 µm 의 값은 세로 시편이 항복강도 650 MPa, 인장강도 970 MPa, 연신율 32 % 이고 가로 시편이 800 MPa, 1090 MPa, 25 % 다. 수지상 사이에 Nb 편석과 Laves 상이 있고, 강화상 γ″ 는 아직 없다.</>,
            route: <>
              <b>Stress relief</b>(플레이트 위). ASTM F3055 는 1065 ±15 °C 에서 약 1.5 h 다. NASA 의 LPBF 718 시험 플레이트도 이 규격대로 1066 °C 에서 90 분 유지하고 노냉했다. 응력만 푸는 온도가 아니라 조직도 일부 바뀐다.<br />
              <b>HIP</b>(선택). ASTM F3055 는 1120–1185 °C, 100 MPa 이상, 약 4 h 다. 이 단계에서 Laves 가 녹고 재결정이 일어난다.<br />
              <b>Solution treatment.</b> EOS 는 954 °C 에서 두께 25 mm 당 1 h 유지하고 공랭하거나 Ar 로 식힌다(AMS 2774·AMS 5662 준용). 열처리 주의사항은 δ 상과 Laves 를 어떻게 다룰지에 따라 954–1065 °C 에서 고르게 한다.<br />
              <b>2단 Aging.</b> 718 °C 에서 8 h 유지한 뒤 621 °C 까지 노냉해 다시 유지하고 공랭한다. 718 °C 유지를 시작한 때부터 621 °C 유지를 끝낼 때까지가 모두 18 h 다(621 °C 에서만 18 h 가 아니다).
            </>,
            vs: <>AMS 5662 의 최소(EOS 데이터시트의 표)는 항복강도가 두 방향 모두 1034 MPa 이고, 인장강도와 연신율은 세로 시편에 1276 MPa·12 %, 가로 시편에 1241 MPa·6 % 다. AMS 5662 는 봉재의 길이 방향과 가로 방향에 최소를 따로 두며, EOS 의 표는 이를 세로 시편과 가로 시편 옆에 나란히 적는다. EOS 의 열처리 뒤 값은 세로 시편이 항복강도 1145 MPa, 인장강도 1375 MPa, 연신율 17 % 이고 가로 시편이 1240 MPa, 1505 MPa, 12 % 이며 경도는 47 HRC 다. 두 방향 모두 최소를 넘는다. 가공재 사이클을 그대로 쓰면 Laves 가 남아 연신율이 낮아질 수 있으므로 Homogenization(또는 HIP)을 앞에 둔다. 연구에서 1080 °C·1 h 로는 편석과 Laves 가 다 풀리지 않았고, 4 h 에서 완전히 재결정했으며, 7 h 에서는 결정립이 자랐다.</>,
            std: <>ASTM F3055-14a(2021) · AMS 5662·5663·5664 · AMS 2774(Ni·Co 부품 열처리) · F3301-18a · EOS IN718 MDS(2020) · Materials 2020(PMC7321592).</>,
            keys: ['am-ni718'],
          })}
          {alloyCard({
            name: 'Inconel 625 · Hastelloy X · Haynes 230 (고용강화 Ni 합금)',
            asBuilt: <>Inconel 625 의 EOS 값은 세로 시편이 항복강도 630 MPa, 인장강도 870 MPa, 연신율 48 % 이고 가로 시편이 720 MPa, 980 MPa, 33 % 이며 경도는 27 HRC 다. 미세 편석이 있고 잔류응력이 크다. Hastelloy X 는 입계 탄화물과 잔류응력 때문에 미세균열이 흔하다.</>,
            route: <>
              <b>625 의 Stress relief.</b> EOS 는 870 °C 에서 1 h 유지하고 급랭한다. 이것은 Solution treatment 가 아니다. 열처리 뒤 값은 세로 시편이 항복강도 640 MPa, 인장강도 890 MPa, 연신율 49 % 이고 가로 시편이 680 MPa, 약 1000 MPa, 34 % 다.<br />
              <b>625 의 Annealing 과 HIP.</b> 열처리 주의사항은 Annealing 에 980–1050 °C(등급별 값은 F3056 참조), HIP 에 1120–1180 °C·100 MPa 이상을 든다.<br />
              <b>Hastelloy X.</b> HIP(1160 °C·4 h·103 MPa)가 미세균열과 기공을 닫는다. 그러나 HIP 뒤에 천천히 식는 동안(10 °C/min 미만) 입계에 탄화물(M₆C·M₂₃C₆)이 생기므로, 이어서 1175 °C 에서 30 분 유지하고 수냉해 탄화물 막을 녹인다(Marchese 외 2019).
            </>,
            vs: <>가공 625 의 Solution treatment(ASME SB-444 Grade 2 는 1093 °C 이상)에 견주면 LPBF 625 의 Stress relief 는 훨씬 낮은 온도라서 편석이 남는다. 내식성이나 고온 크리프가 중요하면 HIP 와 Solution treatment 를 쓴다. 600–900 °C 에 오래 두면 δ 상과 탄화물이 석출해 인성과 내식성이 떨어진다(열처리 주의사항). Hastelloy X 의 미세균열은 Annealing 만으로는 닫히지 않고 HIP 로만 닫힌다.</>,
            std: <>ASTM F3056-14(2021) · F3301-18a · EOS IN625 MDS · Marchese 외, <i>Materials</i> 2019(PMC6385161) · 열처리 주의사항.</>,
            keys: ['am-ni625', 'am-ni-solidsol'],
          })}
          {alloyCard({
            name: 'Haynes 282 · γ′ 강화 Ni 합금 (Al+Ti 가 많은 합금)',
            asBuilt: <>γ′ 가 아직 석출되지 않았다. Al 과 Ti 가 많을수록 쌓는 동안과 온도를 올리는 동안 strain-age 균열이 잘 생긴다(열처리 주의사항). strain-age 균열은 석출로 생기는 수축과 잔류응력이 겹쳐 열처리 중에 생기는 균열이다.</>,
            route: <>먼저 플레이트에서 떼기 전에 Stress relief·Homogenization 을 한다. γ′ 가 석출하는 온도 구간을 빨리 지나도록 급속 승온하며, 온도와 승온 속도는 합금마다 달라 분말·장비 제조사의 값을 쓴다. 다음으로 <b>HIP 를 1180–1200 °C, 100–170 MPa</b> 에서 한다. 이 계열에서는 선택이 아니라 전제에 가깝다. 마지막으로 Solution treatment 와 2단 Aging 을 한다. Haynes 282 는 약 1120–1135 °C 에서 Solution treatment 한 뒤 1010 °C·2 h, 이어서 788 °C·8 h 로 Aging 한다(Haynes 표준 Aging).</>,
            vs: <>가공 282 의 사이클을 그대로 쓰되, LPBF 재료에 맞는 Solution treatment 온도는 아직 연구되고 있다. Christofidou 외(2020)는 세 단계 열처리로 가공재 수준의 물성을 냈다고 보고했다. HIP 뒤에 Solution treatment 와 Aging 을 한 쪽이 HIP 없이 한 쪽보다 연신율이 좋았다는 보고도 있다(<i>Characterization of LPBF of Haynes 282</i>).</>,
            std: <>Haynes International 282 데이터시트 · F3301-18a · Christofidou 외, <i>Superalloys 2020</i> · 열처리 주의사항.</>,
            keys: ['am-282', 'am-ni-gammaprime', 'am-k500'],
            keyLabel: '재료 상세의 열처리 주의사항 전문 보기 (Haynes 282 · γ′ 강화 Ni · Monel K-500)',
          })}
          {alloyCard({
            name: 'CoCrMo (ASTM F75·F1537 대체, 치과 CoCrW 포함)',
            asBuilt: <>EOS CobaltChrome MP1(M 290·40 µm)의 값은 가로 시편이 항복강도 1060 MPa, 인장강도 1350 MPa, 연신율 13 % 이고 세로 시편이 820 MPa, 1220 MPa, 23 % 다. 방향에 따른 강도 차이가 크다.</>,
            route: <>순서는 플레이트 위에서의 Stress relief, HIP, Solution treatment 다. Stress relief 의 온도는 제조사 안내를 따른다. 치과용 CoCrW 의 예는 1150 °C·1 h 뒤 Ar 에서 노냉하거나 1050 °C·1 h 뒤 Ar 에서 공랭하는 것이다. HIP 는 약 1200 °C, 100 MPa 이상이다(열처리 주의사항). Solution treatment 는 EOS MP1 의 경우 1150 ±15 °C 에서 6 h(±15 분) 유지하고 곧바로 수냉하며, 승온 속도는 10 °C/min 이다. 결과는 가로 시편이 항복강도 640 MPa, 인장강도 1130 MPa, 연신율 28 % 이고 세로 시편이 630 MPa, 1140 MPa, 32 % 이며 경도는 34 HRC 다. 항복강도가 내려가고 방향 차이가 사라진다.</>,
            vs: <>주조 F75 는 탄화물이 굵고 수지상 조직이다. LPBF 는 조직이 잘지만 방향 차이가 있어서 열처리로 없앤다. 치과용 CoCrW 는 포세린을 굽는 사이클이 물성을 다시 바꾸므로, 구운 뒤의 물성으로 확인한다(열처리 주의사항의 치과 CoCrW 항목).</>,
            std: <>ASTM F3213 · F75 · F1537 · F799 · F3301-18a · EOS CobaltChrome MP1 MDS · 열처리 주의사항.</>,
            keys: ['am-cocr'],
          })}
          <p className="text-sm leading-relaxed mt-2">위에 없는 합금(내화금속·Invar·ODS 합금·Monel K-500)은 목적이 다르다 — 내화금속은 재결정 온도 아래의 Stress relief 와 HIP, Invar 는 CTE 를 맞추는 Annealing 과 저온 안정화, ODS 는 분산이 공정 파라미터의 산물이라 후처리로 회복할 수 없다. Monel K-500 은 As-built 에 γ′ 가 아직 없어 595 °C·2 h(Ar)의 직접 Aging 으로 강도를 낸다(EOS). K-500 의 원문은 위 Haynes 282 카드의 접이식 상자에, 나머지는 아래 접이식 상자에 있다.</p>
          {htDetails(['am-refractory', 'am-invar', 'am-ods'], '재료 상세의 열처리 주의사항 전문 보기 (내화금속 · Invar · ODS)')}
          <H3>14.7 기존 사양을 LPBF 사양으로 옮기는 다섯 가지 예</H3>
          <p className="text-sm leading-relaxed">다섯 예 모두 같은 틀로 읽는다. ① 기존 사양이 요구하는 숫자를 적고, ② As-built LPBF 값과 비교해 열처리가 필요한지 보고, ③ 경로를 고르고, ④ 재래 사이클을 그대로 옮기면 안 되는 지점을 찾고, ⑤ 도면·구매 사양에 들어갈 문장을 쓴다. 값은 14.4–14.6절의 출처 값이며, 부품의 장비·분말 lot 이 바뀌면 Ch.15~17 의 방법으로 다시 측정해야 한다.</p>

          <p className="text-sm font-semibold mt-5">예 1. A356-T6 주물 → LPBF AlSi10Mg</p>
          <Step n={1} title="기존 사양이 요구하는 숫자를 적는다" result="도면이 인용한 주조 규격(예: 356.0-T6 영구주형 주물의 AMS 4284)의 별도 주조 시험편 최소 인장·항복·연신을 규격 원문에서 옮겨 적는다. 예를 들어 ASTM B108 의 356.0-T6 금형 주물은 인장 228 MPa·항복 152 MPa·연신 3 % 다. 도면에 열전도·기밀·내압 요구가 있으면 함께 적는다." note="규격 값은 개정판마다 다를 수 있으므로 도면이 인용한 개정판의 원문 값을 쓴다." />
          <Step n={2} title="As-built 값과 비교한다" result="EOS M 290·30 µm As-built(2022-01 판)는 세로 항복 230·인장 460 MPa·연신 6.3 %, 가로 항복 270·인장 450 MPa·연신 10.2 % 이다. 이 값을 1 의 최소와 나란히 놓고 판정한다. 앞의 B108 값이라면 두 방향 모두 인장·항복·연신이 최소를 넘는다. 열전도는 100–110 W/m·K, 전기전도 25 %IACS 로 T6 상태(155–165 W/m·K·44 %IACS)에 비해 열전도는 약 60–70 %, 전기전도는 약 57 % 수준이다." note="열전도·전도도 요구가 있으면 As-built 는 탈락 — 열처리가 필수가 된다." />
          <Step n={3} title="요구에 맞춰 상태를 고른다" result="강도와 치수 안정만 필요하면 As-built 나 Stress relief(분리 전 270 °C·90 분, EOS)를 쓴다. 열전도만 올리면 되는 부품도 Stress relief 로 된다. EOS 데이터시트에서 Stress relief 상태의 열전도는 160–165 W/m·K, 전기전도는 44 %IACS 로 T6 과 같다. 연신율을 올리고 방향 차이를 줄여야 하면 T6 을 쓴다. 주조품으로는 결함 때문에 맞추지 못하던 피로와 기밀 요구가 있으면 HIP 뒤에 T6 을 한다." note="Stress relief 만 하면 Si 그물이 끊겨 강도가 20–40 % 내려간다는 열처리 주의사항과 EOS 값(인장강도 460 에서 310 MPa)이 일치한다." />
          <Step n={4} title="재래 T6 을 그대로 옮기지 않는다" result="‘A356-T6 처럼’ 이라고만 쓰면 LPBF 조직에 맞지 않는 사이클이 적힌다. EOS 의 AM 최적화 T6 은 530 °C·30 분 + 165 °C·6 h 로 재래 T6 보다 40 % 짧고, ASTM F3318 요약의 T6 은 530 ±6 °C·360 분 이상 + 160 ±6 °C·360 분 이상이다. 같은 ‘T6’ 라도 Solution treatment 시간이 30 분과 360 분 이상으로 다르다. 어느 쪽인지 사양서에 적고 증인 시편으로 확인한다. 어느 경로든 열처리 뒤 결함률이 0.04 % 에서 0.1–0.2 % 로 늘 수 있고(EOS), 얇은 부품은 수냉에서 변형되므로 수냉 지연 30 초 이내와 고정구를 검토한다(F3318 요약은 글리콜 냉각도 허용)." />
          <Step n={5} title="사양서 문장" result="“AlSi10Mg LPBF(EOS M 290·30 µm 기준). 플레이트 분리 전 Stress relief 270 °C·90 분 → 분리 → T6: Solution treatment 530 °C·30 분·수냉(지연 30 초 이내) + Aging 165 °C·6 h·공랭(EOS T6). 증인 시편 동행, 인장·열전도 확인(17.2·17.7절).”" note="이 문장은 EOS 데이터시트 경로를 그대로 쓴 것이다. ASTM F3318 조건명(SR1·T6)으로 쓰려면 규격 원문의 값을 확인한다." />

          <p className="text-sm font-semibold mt-6">예 2. 17-4PH H900/H1025 봉재 → LPBF 17-4PH</p>
          <Step n={1} title="기존 사양의 숫자" result="H900(AMS 5643·ASTM A564): 인장 ≥1310·항복 ≥1170 MPa·연신 ≥10 %·≥40 HRC(EOS 표). H1025: 인장 ≥155 ksi(≈1070 MPa)·항복 ≥145 ksi(≈1000 MPa)·연신 ≥12 %(AMS 5643 봉재 최소, Upmet 17-4 PH 데이터시트)." />
          <Step n={2} title="As-built 는 쓸 수 없다" result="As-built 는 인장 886–924·항복 861 MPa·23.9 HRC 로 H900 최소에 한참 못 미친다. As-built 에 곧바로 Aging 만 하는 방식은 잔류 오스테나이트가 많은 분말에서 경화하지 않는다는 보고가 있다(Sirris)." />
          <Step n={3} title="경로: Condition A 뒤에 Aging" result="Condition A 는 1040 ±15 °C 에서 30 분 유지하고 32 °C 아래까지 공랭한다. 이어서 H900(480 °C·1 h, 진공)이나 H1025(552 °C·4 h)로 Aging 한다. EOS 는 460 °C·1 h 가 DMLS 재료에 더 적합하다고 쓰고 H900 최소를 3σ 이상 넘긴다고 보고한다. Condition A 의 1040 °C 가 Stress relief 를 겸하는지, 플레이트 분리 전에 할지는 규격이 정하지 않으므로 변형 시편으로 확인한다." note="CR-PH(PH 13-8 Mo 형)는 850 °C·0.5 h Solution treatment + 530 °C·3 h Aging(열처리 주의사항의 CR-PH 항목, Colibrium CR-PH 데이터시트 인용)으로 눈금이 완전히 다르다. 이름이 비슷해도 사이클을 바꿔 쓰지 않는다." />
          <Step n={4} title="재래 사이클과 다른 점" result="봉재는 Condition A 로 시작하는 것이 이미 규격이지만 LPBF 는 분말 질소·분위기에 따라 As-built 상이 다르다. 그래서 같은 사이클이라도 경도·잔류 오스테나이트 분율을 로트마다 확인한다. 마무리 가공은 Condition A 뒤, Aging 전의 무른 상태에서 한다. Condition A 의 1040 °C 에서 변형이 생기므로 그 전에 마무리 가공을 하면 치수가 틀어진다. Aging 에서 생기는 치수 변화(EOS: 열처리 수축 약 0.2 %)는 가공 치수에 미리 반영한다." />
          <Step n={5} title="사양서 문장" result="“17-4PH LPBF, ASTM A564 H900 준용. Condition A(1040 ±15 °C·30 분·공냉 32 °C 이하) → 480 °C·1 h·공냉, 진공 노. 경도 ≥40 HRC, 인장·항복·연신은 A564 H900 이상, 증인 시편 인장 3개 이상.”" note="‘3개 이상’ 같은 시편 수는 15.4절에서 정하는 값에 맞춰 바꾼다." />

          <p className="text-sm font-semibold mt-6">예 3. Inconel 718 (AMS 5662/5663) → LPBF 718</p>
          <Step n={1} title="기존 사양의 숫자" result="AMS 5662 최소(EOS 데이터시트의 표): 항복 1034 MPa, 세로 시편 인장 1276 MPa·연신 12 %, 가로 시편 인장 1241 MPa·연신 6 %. 사양에는 Solution treatment 와 2단 Aging(718 °C 에서 8 h 유지한 뒤 621 °C 로 노냉해 유지, 전체 18 h)이 들어 있다." />
          <Step n={2} title="As-built 와 비교" result="As-built 항복 650–800·인장 970–1090 MPa 로 최소 미달이고, Laves 와 편석이 남아 있어 Aging 만으로는 안 된다(열처리 주의사항)." />
          <Step n={3} title="경로" result="① 플레이트 위에서 Stress relief 를 한다(1065 ±15 °C·약 1.5 h, F3055). ② 플레이트에서 떼어 낸다. ③ 피로 부품은 HIP 를 한다(1120–1185 °C·100 MPa 이상·약 4 h, F3055). ④ Solution treatment 를 한다(954 °C·25 mm 당 1 h 이상, 목적에 따라 954–1065 °C). ⑤ 2단 Aging 을 한다." note="HIP 가 이미 Solution treatment 온도를 넘으므로 HIP 뒤에 천천히 식으면 석출이 일어날 수 있다. 다음 Solution treatment 와 겹치는 부분은 노 업체와 정한다. 650 °C 부근의 크리프가 수명을 정하는 부품이면 954 °C 보다 높은 Solution treatment 나 HIP 뒤 직접 Aging 을 함께 시험한다(17.6절의 비교)." />
          <Step n={4} title="여유를 본다" result="EOS 열처리 후 연신은 세로 17 %, 가로 12 % 로 AMS 5662 최소(세로 12 %, 가로 6 %)를 두 방향 모두 넘는다. 여유가 가장 작은 것은 세로 인장강도(1375 대 1276 MPa, 약 8 %)다. 자기 장비의 값이 이보다 낮게 나오면 HIP 나 Homogenization 으로 Laves 를 줄이고, 가로와 세로 시편을 모두 합격 판정에 넣는다(15.4절)." />
          <Step n={5} title="사양서 문장" result="“Inconel 718 LPBF, ASTM F3055. Stress relief 1065 ±15 °C·1.5 h(플레이트 위) → 분리 → [HIP 1120–1185 °C·≥100 MPa·4 h] → Solution treatment 954 °C·1 h/25 mm → 718 °C·8 h → 621 °C 로 노냉·유지(718 °C 유지 시작부터 전체 18 h) → 공랭. AMS 2774 준용, 진공 또는 Ar, AMS 2750 노.”" />

          <p className="text-sm font-semibold mt-6">예 4. Ti-6Al-4V Mill-annealed 봉재 → LPBF Ti-6Al-4V (F2924 · F3001)</p>
          <Step n={1} title="기존 사양의 숫자" result="Mill-annealed 봉재(AMS 4928): 단면 50.8 mm 이하 인장 ≥931·항복 ≥862 MPa, 초과 인장 ≥895·항복 ≥828 MPa, 연신 ≥10 %. 원소재가 어느 구간이었는지 먼저 확인한다. LPBF 쪽 합격 기준은 등급에 따라 다르다. Grade 5 는 F2924 의 항복 ≥825·인장 ≥895 MPa·연신 ≥10 %(열처리한 상태), ELI(Grade 23)는 F3001 의 항복 ≥795·인장 ≥860 MPa·연신 ≥10 % 다." note="F2924 값은 규격을 인용한 논문에서 확인했다(14.12절 출처). 계약에는 규격 원문의 값을 쓴다." />
          <Step n={2} title="As-built 는 연신이 모자란다" result="α′ 마르텐사이트라 As-built 연신이 약 7.4 %(Vrancken 외 2012)로 10 % 에 못 미친다. 열처리 없이는 사양을 못 맞춘다." />
          <Step n={3} title="경로" result="플레이트에서 떼기 전에 Stress relief(480–650 °C)를 하고, 떼어 낸 뒤 700–800 °C 에서 1–2 h Annealing 한다(열처리 주의사항. EOS 데이터시트의 ‘heat treatment’ 는 800 °C·2 h·진공). 피로나 기밀이 중요한 부품은 Annealing 대신 HIP 를 한다(920 °C(925 ±30 °C)·100 MPa 이상·2–4 h). HIP 가 Annealing 을 겸한다. 표면은 가공해 α-case 와 표면으로 이어진 기공을 없앤다." note="β 변태점(약 995 °C)을 넘기면 결정립이 굵어지므로 HIP 온도를 올려 속도를 보충하려 하지 않는다. 연구에서 F2924 권장 온도보다 높게 HIP 하면 피로 성능이 내려갔다(Moran 외 2022)." />
          <Step n={4} title="재래 사이클과 다른 점" result="가공재는 이미 α+β 이므로 Annealing 은 Stress relief·연성 조정 수준이지만 LPBF 는 α′ 의 분해가 목적이다. 또 가공재 규격의 표면 상태(황삭)가 아니라 LPBF 의 거친 표면이 피로를 지배한다." />
          <Step n={5} title="사양서 문장" result="“Ti-6Al-4V ELI LPBF, ASTM F3001. 분리 전 Stress relief(480–650 °C·1–4 h 범위에서 협력사와 정한 값, 진공) → 분리 → heat treatment(EOS 조건) 800 ±10 °C·120 ±30 분·진공 1.3×10⁻³ mbar 이하, 진공 냉각 또는 Ar 급랭. AMS 2801 준용, 산소·수소 재검사, 표면을 시험으로 정한 깊이만큼 가공한 뒤 α-case 검사.”" note="가공 깊이는 같은 노 조건으로 처리한 시편의 단면에서 α-case 깊이를 재어 정하고, 정한 값을 사양서에 숫자로 적는다." />

          <p className="text-sm font-semibold mt-6">예 5. 316L Annealed 판재 → LPBF 316L</p>
          <Step n={1} title="기존 사양의 숫자" result="ASTM A240 316L Annealed: 항복 ≥170·인장 ≥485 MPa·연신 ≥40 %." />
          <Step n={2} title="As-built 가 강도는 넘지만 가로 연신이 아슬하다" result="EOS As-built 는 항복 480–540·인장 560–645 MPa 로 최소를 크게 넘는다. 연신은 세로 49 %, 가로 38 % 라서 가로가 40 % 에 조금 못 미친다(2026-12 열람 판의 값. 이전 판은 가로 40 % 로 최소와 같았다). 요구가 최소 강도뿐이면 열처리는 필요 없고, 연신 40 % 를 모든 방향에서 요구하면 3 의 ② 로 간다." />
          <Step n={3} title="그래도 열처리를 요구하는 경우" result="① 치수 안정이 필요하거나 절삭 중에 변형하면 Stress relief 를 한다(EOS 의 이름으로 900 °C·2 h 이상·수냉. 셀 구조를 남기려면 650 °C·2 h 이내이며 응력은 일부만 풀린다). ② 내식성이 중요하거나 방향 차이를 없애야 하면 Solution treatment 를 한다(1150 °C·1.5 h 이상·수냉. 강도는 가공재 쪽으로 내려간다). ③ 압력을 받거나 기밀이 필요하면 HIP 를 한다(1120–1163 °C·100 MPa 초과·4 h)." note="셀 구조가 강도원이므로 열처리 뒤 항복은 내려간다. 도면에 ‘Annealed 316L 과 같은 물성’이 필요한지, ‘최소 항복 이상’이면 되는지를 구분한다." />
          <Step n={4} title="주의" result="σ상·탄화물 석출은 600–900 °C 의 유지 시간과 그 구간을 지나는 냉각 속도에 달려 있다(Barode 외 2025). EOS 의 Stress relief(900 °C·≥2 h·수냉)는 수냉으로 구간을 빨리 벗어나는 조건이지만 ‘≥2 h’ 에 상한이 없으므로, 사양서에 유지 시간의 상한과 냉각 방법을 쓰고 부식 시험을 한다." />
          <Step n={5} title="사양서 문장" result="“316L LPBF. As-built 사용 — 열처리 없음(ASTM F3184 를 인용하려면 그 규격이 요구하는 열처리 조건을 원문에서 확인해 따른다). 단 분리 전 Stress relief 가 필요하면 EOS 조건 900 °C·≥2 h·수냉으로 하되 유지 시간의 상한은 협력사와 합의해 쓴다. 인장은 15.4절의 방향 규정에 따른다.”" />

          <H3>14.8 HIP 자세히</H3>
          <p className="text-sm leading-relaxed"><b>원리.</b> HIP(열간정수압성형)은 부품을 아르곤이 채워진 압력 용기에 넣고 고온·고압(보통 100 MPa 이상)을 동시에 건다. 압력은 모든 방향에서 같아서 부품 모양은 거의 유지되고, 고온에서 금속이 약해져 내부의 닫힌 빈 곳을 소성변형·크리프·확산 접합으로 메운다(Atkinson·Davies, 2000, <i>Metall. Mater. Trans. A</i> 31). 내부 기공은 부피가 줄어드는 것이므로 부품이 기공률만큼 치수가 조금 줄 수 있다.</p>
          <GuideFigure id="ex-hip" caption="그림 · HIP 는 속에 갇힌 기공은 닫지만 표면으로 열린 틈은 닫지 못한다. (a) Ti-6Al-4V 의 사이클 예. 올리고 내리는 구간의 길이는 개략이다. (b) 열린 틈에는 고압 가스가 함께 들어가 양쪽 압력이 같아지므로 누를 힘이 생기지 않는다." />
          <div className="overflow-x-auto mt-2">
            <table className={TABLE}>
              <thead className="bg-muted/50 text-left"><tr><th className={`${TH} w-[16%]`}>합금</th><th className={`${TH} w-[40%]`}>사이클</th><th className={TH}>근거 · 주의</th></tr></thead>
              <tbody className={TBODY}>
                <tr><td className="p-2 font-medium">AlSi10Mg</td><td className="p-2">510–520 °C · 100 MPa 이상 · 180 ±60 분 · 93 °C 아래까지 불활성 분위기 냉각. 이어서 T6</td><td className="p-2">ASTM F3318 Condition HIP+T6(Total Materia 의 규격 요약에서 옮긴 값이므로 계약에는 규격 원문의 값을 쓴다). HIP 온도가 Solution treatment 온도보다 낮아서 T6 을 따로 거쳐야 한다.</td></tr>
                <tr><td className="p-2 font-medium">Ti-6Al-4V</td><td className="p-2">약 920 °C(925 ±30 °C) · ≥100 MPa · 2–4 h(F2924 는 180 ±60 분) · 불활성 분위기에서 425 °C 아래까지 냉각</td><td className="p-2">ASTM F2924 권장(Moran 외 2022). 열처리 주의사항은 900–920 °C·100–120 MPa. β 변태점(약 995 °C) 아래.</td></tr>
                <tr><td className="p-2 font-medium">Inconel 718</td><td className="p-2">1120–1185 °C · ≥100 MPa · 약 4 h</td><td className="p-2">ASTM F3055 (HIP 온도는 가공 718 관행에서 가져옴; 약 4 h 는 Total Materia 의 F3055 요약 — 규격 원문 확인 필요). HIP 후 Solution treatment·Aging.</td></tr>
                <tr><td className="p-2 font-medium">Inconel 625</td><td className="p-2">1120–1180 °C · ≥100 MPa</td><td className="p-2">열처리 주의사항(F3056 참조). 기밀·피로 부품.</td></tr>
                <tr><td className="p-2 font-medium">Hastelloy X</td><td className="p-2">1160 °C · 103 MPa · 4 h · 서냉(10 °C/min 미만). 이어서 1175 °C·30 분·수냉</td><td className="p-2">Marchese 외 2019. 천천히 식는 동안 입계에 탄화물이 생기므로 뒤에 Solution treatment 가 필요하다.</td></tr>
                <tr><td className="p-2 font-medium">316L</td><td className="p-2">1120–1163 °C · &gt;100 MPa · 4 h</td><td className="p-2">ANL ASME 코드 인증 계획. F3184 의 HIP 요구 조건은 규격 원문 확인 필요. 이 온도는 Solution treatment 를 겸해 강도가 내려간다.</td></tr>
                <tr><td className="p-2 font-medium">γ′ Ni · CoCr</td><td className="p-2">γ′ Ni: 1180–1200 °C·100–170 MPa / CoCr: 약 1200 °C·≥100 MPa</td><td className="p-2">열처리 주의사항. γ′ Ni 합금은 HIP 가 사실상 전제.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed mt-3"><b>닫는 것과 못 닫는 것.</b></p>
          <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed">
            <li><b>닫는 것</b>: 부품 속에 갇힌 둥근 가스 기공, 닫힌 미세균열(Hastelloy X), 산화막이 없는 융합불량. Ti-6Al-4V 를 HIP 하며 실시간으로 본 실험에서 기공 부피는 시작 후 첫 10 분 안에 크게 줄었다(Sci. Rep. 2023).</li>
            <li><b>못 닫는 것 ① 표면에 이어진 기공·균열</b>: 고압 가스가 틈 안으로 들어가 양쪽 압력이 같아지므로 눌러 닫을 힘이 없다. 표면을 깎아내거나 피막을 씌워야 한다. HIP 후에도 거친 As-built 표면이 피로를 지배한다 — Ti-6Al-4V 리뷰(PMC13765405)는 Masuo 외(2018)의 회전굽힘 피로 시험(R = −1, 약 10⁷ 회)에서 <b>HIP 로 늘어난 피로강도</b>가 거친 As-built 표면을 남긴 시편은 약 40–65 MPa, 표면을 연마한 시편은 약 240 MPa 였다고 전한다. 두 값은 모두 HIP 로 늘어난 폭(증가분)이지 피로강도 자체가 아니며, 원 연구는 LPBF 외 공정 시편도 포함하므로 정량값보다 ‘표면이 거칠면 HIP 이득이 줄어든다’ 는 경향으로 읽는다.</li>
            <li><b>못 닫는 것 ② 산화막이 낀 융합불량</b>: 빈 곳이 눌려 붙더라도 면 사이의 산화막(예: 알루미늄의 Al₂O₃)이 확산 접합을 막아 약한 결합으로 남을 수 있다(Atkinson·Davies). 이런 결함은 닫힌 것처럼 보이는 채로 남을 수 있어 HIP 후에도 NDT 와 피로 시험(16.6·17.5절)으로 확인한다.</li>
            <li><b>못 닫는 것 ③ 아르곤이 갇힌 기공</b>: LPBF 는 Ar 분위기라 기공 속에 불용성 Ar 이 있다. 기공은 내부 압력이 평형에 이르는 크기까지만 줄고, 이후 고온으로 재가열하면 다시 커질 수 있다(Moran 외 2022; <i>J. Mater. Process. Technol.</i> 2025 S0924013625001293). HIP 뒤 재가열 온도·시간을 제한한다.</li>
          </ul>
          <p className="text-sm leading-relaxed mt-3"><b>피로에 대한 효과.</b> 효과는 HIP 전 상태에 달려 있다. Moran 외는 같은 F2924 HIP 를 거친 세 가지 As-built 품질의 Ti-6Al-4V 가 피로 수명이 크게 달랐고 HIP 온도를 권장 온도 위로 올리면 피로가 내려갔다고 보고했다. 결론은 <b>HIP 은 결함을 줄이는 수단이지 피로 성능을 보증하는 수단이 아니다</b>. 피로 임계 부품은 HIP 에 표면 가공과 NDT(16.6절)를 더한다. 한편 EOS 는 피로 강도가 높은 Ti64 Grade 23 공정(10⁷ 회 589 MPa)을 HIP 없이 쓰도록 개발했다고 밝힌다 — 파라미터 개발(Ch.13)이 HIP 필요를 줄일 수 있다.</p>
          <p className="text-sm leading-relaxed"><b>HIP 과 열처리를 묶는 법.</b> HIP 이 끝나면 노를 서서히 식히므로 석출·탄화물이 생기기 쉽다(Hastelloy X 의 서냉 탄화물). 최근 HIP 장비는 고압 가스 급냉(Uniform Rapid Cooling·Quench)으로 HIP 과 Solution treatment 를 한 사이클에 묶는 기능을 제공한다(Quintus 자료). 이렇게 묶어도 합금별로 목표 조직이 나오는지는 장비 업체와 시험편으로 확인한다.</p>
          <p className="text-sm leading-relaxed"><b>비용·납기를 정하는 것.</b> (1) 사이클 시간 — 승온·유지·냉각을 합친 시간이며 급냉 기능이 있는 장비는 짧다. (2) 용기 크기와 적재율 — 한 사이클에 부품을 많이 넣을수록 개당 비용이 내려가고 소량은 비싸다. (3) 협력사의 AMS 2750 인증 노·Nadcap 자격 여부. (4) HIP 뒤에 Solution treatment·Aging 을 별도 노에서 하느냐. (5) HIP 뒤 가공·NDT. 견적은 실제 협력사에서 받는다.</p>
          <Note tone="warn" title="HIP 은 ‘마지막 안전망’이 아니다">
            <p>LPBF 는 공정 조건이 맞지 않으면 HIP 으로도 안 닫히는 결함(표면 연결·산화막·Ar 갇힘)을 만든다. HIP 을 전제로 파라미터를 느슨하게 정하지 말고, HIP 전 밀도와 결함 분포를 먼저 확인한다(Ch.13·16.5절).</p>
          </Note>
          <H3>14.9 따라 하기 ① 열처리 사양서 쓰기</H3>
          <p className="text-sm leading-relaxed">사양서는 협력사 노 기사가 읽고 그대로 실행할 수 있어야 한다. 아래 여덟 항목을 순서대로 채운다.</p>
          <Step n={1} title="대상과 상태를 특정한다" result="부품 번호·리비전, 소재(규격: F3184·F3055 등), 빌드 번호, 분말 lot, 최종 목표 상태(예: ‘H900’, ‘Condition T6’, ‘HIP 후 Solution treatment·Aging’)." note="‘열처리 상태’를 규격 조건명으로 쓰면 온도·시간을 도면에 다 옮기지 않아도 된다." />
          <Step n={2} title="순서를 정한다" result="Stress relief(플레이트 위) → 분리 → HIP → Solution treatment/Annealing → Aging/Tempering → 정삭. 14.3절의 규칙에 따르고, 합금별 예외를 적는다. 17-4PH 와 마레이징강처럼 Aging 전에 무른 합금은 Solution treatment 뒤, Aging 전에 정삭하고 Aging 의 치수 변화(마레이징강 +0.1 %)를 미리 반영할 수 있다." />
          <Step n={3} title="노 종류와 분위기를 정한다" result="Ti 계: 진공(EOS Ti64: 1.3×10⁻³–1.3×10⁻⁵ mbar) 또는 고순도 Ar. 316L: 진공 또는 Ar 이 무난하다 — AMS 2759/4(2014 판 기준)는 공기도 허용하지만, 가공하지 않을 표면은 732 °C 위에서 표면의 탄소·질소 흡수를 막는 분위기를 요구한다. As-built 표면을 그대로 쓸 부품이면 공기 노를 피한다. PH 강·마레이징: 진공 또는 불활성 가스(EOS 17-4PH·MS1). Cu: 진공·환원·Ar. 내화금속: 고진공·불활성. Al: 공기 노를 쓰는 예가 있다(Nikon SLM Scalmalloy MDS: 공기 중 325 °C) — 이때는 노 안 온도 균일성이 관건이다." note="같은 17-4PH 라도 EOS 는 진공 H900(480 °C)과 Ar·대기 노(460 °C)에서 Aging 온도를 다르게 적는다 — 노 종류가 바뀌면 값도 바꾼다." />
          <Step n={4} title="온도·시간을 ‘부품 온도’ 기준으로 쓴다" result="공차를 함께 쓴다(예: EOS Ti64 800 °C ±10 °C·120 ±30 분, MS1 490 ±10 °C·6 h, F3318 SR1 285 ±14 °C·120 ±15 분). 유지 시간은 부품(증인 시편)에 붙인 열전대가 설정 온도에 닿은 뒤부터 센다. 두께가 큰 부품은 EOS 718 의 ‘두께 25 mm 당 1 시간’처럼 두께에 비례하는 규칙을 둔다." />
          <Step n={5} title="승온·냉각 방법을 쓴다" result="승온: EOS CoCr MP1·Scalmalloy 는 10 °C/min. 냉각은 합금의 일부다 — 수냉(316L SR, CoCr, AlSi10Mg T6), 32 °C 아래까지 공랭(17-4PH, MS1: 5–60 °C/min), 진공 냉각 또는 Ar 급랭(Ti), 100 °C 아래까지 서냉(CuCrZr). 급랭이 필요한 합금(듀플렉스·Hastelloy X)에서 냉각이 늦으면 σ상·탄화물이 생긴다(열처리 주의사항·Marchese 외). 수냉에서 급랭 지연은 EOS AlSi10Mg 가 30 초 이내로 제한한다." />
          <Step n={6} title="고정과 지지" result="길고 얇은 부품·넓은 평판은 고온에서 자중으로 처지므로 세터·고정구를 쓴다. 고정구는 부품과 열팽창이 비슷하고 부품과 반응하지 않는 재질로 하고, 부품 간격은 가스 순환과 급랭이 닿도록 둔다. 수냉·고압 가스 급랭에서는 얇은 단면이 변형하므로 시험 부품으로 변형을 먼저 본다." />
          <Step n={7} title="증인 시편을 정한다" result="부품과 같은 빌드·같은 방향·같은 두께의 시편을 같은 배치의 가장 불리한 위치(AMS 2750 의 온도 균일성 조사에서 가장 차가운 곳)에 놓고 열처리한다. 시편 수·방향·시험은 Ch.15 의 규정에 맞추고, 증인 시편 결과가 불합격이면 그 배치 전체를 다시 검토한다." />
          <Step n={8} title="기록과 노 자격을 요구한다" result="노는 AMS 2750(고온 계측·pyrometry) 등급 노로 하고, 그 등급·계측 유형·System Accuracy Test(제어 계통을 기준 열전대와 비교)·Temperature Uniformity Survey(여러 센서로 작업 영역의 온도 분포 측정)의 최신 일자를 보고서에 붙인다. 개별 열처리 규격은 합금군마다 다르다 — 강 AMS 2759(PH 강·마레이징은 /3), Ni·Co 합금 AMS 2774, 티타늄 AMS 2801, 알루미늄 주물 AMS 2771." note="AMS 2750 은 노를 등급(Class)과 계측 유형(Instrumentation Type)으로 나누고 등급마다 허용 온도 편차와 점검 주기가 다르다. 구체적인 값은 개정판에 따라 다르므로 최신 개정(AMS 2750H)의 원문 확인 필요." />
          <div className="rounded-lg border border-border bg-card p-3 my-3">
            <p className="text-sm font-semibold mb-1">사양서 서식 예 (Inconel 718, 피로 임계 부품)</p>
            <pre className="whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-foreground/90">{`1. 대상      : 부품 번호·Rev, LPBF IN718 (ASTM F3055), 빌드 No., 분말 lot
2. 순서      : Stress relief(플레이트 위) → 분리 → HIP → Solution treatment → 2단 Aging → 정삭
3. Stress relief : 1065 ±15 °C · 1.5 h · 진공/Ar · 노냉 (플레이트 분리 전)
4. HIP       : 1120–1185 °C · ≥100 MPa Ar · 약 4 h   (냉각 방식은 협력사와 합의)
5. Solution  : 954 °C · 1 h/25 mm · 진공/Ar · 공랭(Ar 냉각)   [= Solution treatment]
6. Aging     : 718 °C · 8 h → 621 °C 로 노냉·유지 → 공랭 (718 °C 유지 시작부터 전체 18 h)
7. 온도 허용 : 인용한 규격(AMS 5662 · AMS 2774)에 적힌 허용 폭을 숫자로 옮겨 적는다. 부품·증인 시편 열전대 기준, 노 등급은 AMS 2750
8. 증인 시편 : 같은 빌드·같은 방향·같은 두께, 같은 배치 최악 위치에 배치
9. 판정      : 경도 · 현미경 조직 · 인장(17.2절) — 합격 기준은 AMS 5662 이상(항복 1034 MPa, 세로 인장 1276 MPa·연신 12 %, 가로 인장 1241 MPa·연신 6 %)
10. 기록     : 시간–온도 차트 · 노 번호 · SAT/TUS 일자 · 로트 추적`}</pre>
            <p className="text-[11px] text-muted-foreground mt-1">값은 14.6절의 출처에서 가져온 예시이며, 실제 장비·분말·부품 두께로 검증한 뒤 확정한다.</p>
          </div>

          <H3>14.10 따라 하기 ② 결과 확인</H3>
          <p className="text-sm leading-relaxed">열처리가 끝나면 증인 시편(그리고 샘플 부품)으로 다음을 확인한다. 시험법·시편 방향·판정 통계는 Ch.15 가 정한다.</p>
          <div className="overflow-x-auto mt-1">
            <table className={TABLE}>
              <thead className="bg-muted/50 text-left"><tr><th className={`${TH} w-[16%]`}>확인 항목</th><th className={`${TH} w-[24%]`}>방법</th><th className={TH}>무엇과 비교하나 · 어긋나면</th></tr></thead>
              <tbody className={TBODY}>
                <tr><td className="p-2 font-medium">경도</td><td className="p-2">HRC(ASTM E18)·HV(ASTM E92, 미소 경도는 E384), 단면 여러 곳</td><td className="p-2">열처리가 제대로 됐는지 가장 빠르게 보는 지표: 17-4PH H900 ≥40 HRC(EOS 42.1), 718 47 HRC, MS1 54 HRC, CuCrZr 120–190 HV10, CoCr MP1 34 HRC. Aging 으로 단단해지는 17-4PH · 718 · 마레이징강 · CuCrZr 는 경도가 낮으면 Aging 이 덜 됐거나(온도나 시간 부족) 지나친 것(Overaging)이다. Solution treatment 로 무르게 만드는 CoCr 는 반대로 경도가 높으면 처리가 덜 된 것이다.</td></tr>
                <tr><td className="p-2 font-medium">현미경 조직</td><td className="p-2">단면 연마·에칭(ASTM E3·E407)</td><td className="p-2">Ti: α′ 침상이 없어졌는가, 718: Laves·δ 가 남지 않았는가, 17-4PH: 잔류 오스테나이트·δ 페라이트, 316L: 셀이 사라졌는가, Ti: α-case 깊이(단면 미소경도 변화).</td></tr>
                <tr><td className="p-2 font-medium">기계 시험</td><td className="p-2">인장(17.2절)</td><td className="p-2">가로·세로 모두 규격 최소 이상인지, 방향 차가 허용 범위인지. 예: 718 은 규격 최소가 방향마다 다르다(AMS 5662 연신 세로 12 %, 가로 6 %). AlSi10Mg As-built 는 세로 시편의 항복과 연신이 모두 낮다.</td></tr>
                <tr><td className="p-2 font-medium">밀도·기공</td><td className="p-2">아르키메데스·CT(16.5절)</td><td className="p-2">HIP 전후 비교. AlSi10Mg 는 열처리 뒤 결함률이 0.04 % 에서 0.1–0.2 % 로 늘 수 있다.</td></tr>
                <tr><td className="p-2 font-medium">치수·휨</td><td className="p-2">CMM 열처리 전·후</td><td className="p-2">EOS 열처리 후 치수 변화: 316L +0.02 %, MS1 +0.1 %, 17-4PH 수축 약 0.2 %. 정삭 여유와 비교.</td></tr>
                <tr><td className="p-2 font-medium">전도도</td><td className="p-2">와전류 %IACS(ASTM E1004)</td><td className="p-2">알루미늄과 구리 합금의 열처리가 됐는지 빠르게 확인한다. EOS 값으로 AlSi10Mg 는 25 에서 44 %IACS 로 오르고, CuCrZr 는 76–88 %IACS 다.</td></tr>
                <tr><td className="p-2 font-medium">오염</td><td className="p-2">O·N·H 분석(ASTM E1409·E1447)</td><td className="p-2">Ti 계 열처리 뒤 산소·수소가 규격 한도 안인가. 어긋나면 노 분위기·진공도·냉각을 점검하고 표면을 가공한다.</td></tr>
                <tr><td className="p-2 font-medium">노 기록</td><td className="p-2">차트·SAT·TUS</td><td className="p-2">시간–온도 차트에서 유지 시간이 부품 온도 기준으로 채워졌는가, 노 자격이 유효한가.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">위 경도·치수·전도도 값은 모두 제조사(EOS) 데이터시트의 전형값이다. 설계 허용치(최소 보증값)가 아니므로 합격 기준은 부품 규격·구매 사양의 최소값으로 쓴다.</p>

          <H3>14.11 점검표와 흔한 실수</H3>
          <p className="text-sm font-semibold mt-2">사양 단계</p>
          <ul className="space-y-1 text-sm leading-relaxed list-none pl-0">
            <li>☐ 기존 사양의 최소 물성(강도·연신·경도·전도도·피로)을 숫자로 적었다.</li>
            <li>☐ As-built LPBF 값과 비교해 열처리가 필요한지(올리는 열처리인지 내리는 열처리인지) 판단했다.</li>
            <li>☐ 재래 열처리 사이클을 그대로 옮기지 않았고, LPBF 전용 값 또는 규격 조건명(F3318 T6 등)을 썼다.</li>
            <li>☐ 순서(Stress relief → 분리 → HIP → Solution treatment/Aging)를 정하고 HIP 의 필요 여부를 정했다.</li>
            <li>☐ 노 분위기·온도 공차·승온·냉각 방법을 적었다.</li>
          </ul>
          <p className="text-sm font-semibold mt-3">실행 단계</p>
          <ul className="space-y-1 text-sm leading-relaxed list-none pl-0">
            <li>☐ 플레이트에 붙은 채 Stress relief 를 했다(생략 사유가 제조사 값에 있다).</li>
            <li>☐ 증인 시편이 같은 빌드·같은 방향·같은 배치에 들어 있다.</li>
            <li>☐ 노가 AMS 2750 등급이고 SAT·TUS 가 유효하다.</li>
            <li>☐ 고정구가 처짐을 막고 가스 흐름을 막지 않는다.</li>
            <li>☐ 수냉이 필요한 합금은 급랭 지연과 변형을 시험했다.</li>
          </ul>
          <p className="text-sm font-semibold mt-3">확인 단계</p>
          <ul className="space-y-1 text-sm leading-relaxed list-none pl-0">
            <li>☐ 경도·조직·치수를 확인했고 증인 시편이 합격이다.</li>
            <li>☐ 인장은 15.4절의 방향·시편 수·통계를 따랐다.</li>
            <li>☐ Ti 계는 산소·수소와 α-case 를 확인했다. HIP 부품은 표면 가공 후 NDT 를 했다.</li>
            <li>☐ 열처리 기록(차트·노 번호·SAT/TUS)을 부품 이력에 붙였다.</li>
          </ul>
          <div className="overflow-x-auto mt-4">
            <table className={TABLE}>
              <thead className="bg-muted/50 text-left"><tr><th className={`${TH} w-[26%]`}>흔한 실수</th><th className={`${TH} w-[34%]`}>결과</th><th className={TH}>예방</th></tr></thead>
              <tbody className={TBODY}>
                <tr><td className="p-2 font-medium">Stress relief 없이 플레이트에서 부품을 떼어낸다</td><td className="p-2">잔류응력이 풀려 휘고 치수가 틀어진다. 공구강·Ni 합금은 균열.</td><td className="p-2">분리 전 Stress relief(제조사가 생략을 허용한 경우만 예외).</td></tr>
                <tr><td className="p-2 font-medium">주조 T6·가공재 Aging 을 그대로 옮긴다</td><td className="p-2">AlSi10Mg 는 강도가 내려가고 Al-Mg-Sc 는 석출물이 굵어진다. 718 은 Laves 가 남는다.</td><td className="p-2">LPBF 전용 값·F3318·F3055 같은 규격 조건 사용.</td></tr>
                <tr><td className="p-2 font-medium">17-4PH As-built 에 바로 Aging 한다</td><td className="p-2">경화가 안 되거나 산포가 크다(Sirris).</td><td className="p-2">Condition A 후 Aging.</td></tr>
                <tr><td className="p-2 font-medium">CR-PH 에 17-4 의 1040 °C 를 쓴다</td><td className="p-2">조직·강도가 규격 밖.</td><td className="p-2">합금 grade 별 값을 따로 확인(CR-PH: 850 °C·0.5 h Solution treatment + 530 °C·3 h Aging — Colibrium CR-PH 데이터시트, 열처리 주의사항 인용).</td></tr>
                <tr><td className="p-2 font-medium">티타늄을 대기 노에서 열처리한다</td><td className="p-2">α-case 로 표층이 취약해져 피로가 떨어진다.</td><td className="p-2">진공 또는 고순도 Ar, 가공 여유와 O·H 검사.</td></tr>
                <tr><td className="p-2 font-medium">316L 을 600–900 °C 에 장시간 유지하거나 천천히 식힌다</td><td className="p-2">σ상·탄화물로 인성·내식이 떨어질 수 있다.</td><td className="p-2">유지 시간 상한과 수냉을 사양서에 쓴다(EOS Stress relief 900 °C 도 해당). 부식 시험.</td></tr>
                <tr><td className="p-2 font-medium">HIP 만 하면 피로가 해결된다고 믿는다</td><td className="p-2">표면 연결 기공·거친 표면·산화막 결함이 남는다.</td><td className="p-2">표면 가공 + NDT, HIP 전 결함 분포 확인.</td></tr>
                <tr><td className="p-2 font-medium">HIP 후 서냉으로 끝낸다</td><td className="p-2">Hastelloy X 에서 입계 탄화물이 생긴다.</td><td className="p-2">HIP 후 Solution treatment + 급랭, 또는 HIP 내 급랭.</td></tr>
                <tr><td className="p-2 font-medium">증인 시편이 없거나 다른 빌드 것이다</td><td className="p-2">열처리 결과를 증명할 수 없다.</td><td className="p-2">같은 빌드·같은 배치.</td></tr>
                <tr><td className="p-2 font-medium">설정 온도로 관리하고 부품 온도를 재지 않는다</td><td className="p-2">유지 시간이 모자라거나 과열된다.</td><td className="p-2">부품·증인 시편 열전대, AMS 2750.</td></tr>
                <tr><td className="p-2 font-medium">열처리 뒤 치수 변화를 고려하지 않는다</td><td className="p-2">정삭 여유 부족.</td><td className="p-2">시험 부품으로 변화율을 측정해 가공 여유 설정.</td></tr>
                <tr><td className="p-2 font-medium">‘열처리하면 항상 강해진다’고 생각한다</td><td className="p-2">CoCr·AlSi10Mg 는 항복이 내려가고 316L 도 셀이 사라지면 내려간다(열처리 주의사항).</td><td className="p-2">14.2 의 그림으로 올리는 합금인지 내리는 합금인지 확인.</td></tr>
              </tbody>
            </table>
          </div>

          <H3>14.12 규격과 출처</H3>
          <Note tone="info" title="ASTM F3301 의 상태">
            <p>ASTM 스토어는 <b>F3301-18a</b> 를 “Active”(최종 갱신 2018-08-22)로 표시한다. 초판 F3301-18 은 18a 로 대체된 이전 판이고, F3301-18a 가 다루는 소재는 Ti 합금(Ti-6Al-4V·ELI·CP-Ti), Co-28Cr-6Mo, UNS N07718, N06625, S31603, AlSi10Mg 이다. 계약에서 인용할 때는 구매 시점의 판을 ASTM 스토어에서 확인한다.</p>
          </Note>
          <p className="text-sm font-semibold mt-3">규격</p>
          <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] leading-relaxed">
            <li>ASTM F3301-18a, 금속 PBF 부품의 열 후처리 — <ExtLink href="https://store.astm.org/f3301-18a.html">store.astm.org/f3301-18a.html</ExtLink></li>
            <li>ASTM F2924-14(2021) Ti-6Al-4V PBF — <ExtLink href="https://store.astm.org/f2924-14r21.html">store.astm.org/f2924-14r21.html</ExtLink>; 최소 인장값 인용: <ExtLink href="https://re.public.polimi.it/retrieve/6594a39c-64c1-4d74-96e7-675eea42c146/Ti6Al4V%20Parts%20Fabricated%20by%20Laser%20Powder%20Bed%20Fusion%20Tensile%20Behavior%20and%20Porosity%20Assessment%20through%20X-ray%20Computed%20Tomography.pdf">LPBF Ti6Al4V 인장 거동, Procedia CIRP(2024)</ExtLink></li>
            <li>ASTM F3055-14a(2021) UNS N07718 PBF — <ExtLink href="https://store.astm.org/f3055-14ar21.html">store.astm.org/f3055-14ar21.html</ExtLink>; HIP 조건 인용: <ExtLink href="https://www.totalmateria.com/TM_material_details.aspx?LN=VN&id1=3300118">Total Materia F3055 Class D</ExtLink>; SR 1066 °C·90 분 적용 사례: <ExtLink href="https://ntrs.nasa.gov/citations/20220013119">NASA, Inconel 718 Thin-Wall Study(2022)</ExtLink></li>
            <li>ASTM F3056-14(2021) UNS N06625 PBF — <ExtLink href="https://store.astm.org/f3056-14r21.html">store.astm.org/f3056-14r21.html</ExtLink></li>
            <li>ASTM F3184 UNS S31603(316L) PBF — <ExtLink href="https://www.astm.org/Standards/F3184.htm">astm.org/Standards/F3184.htm</ExtLink></li>
            <li>ASTM F3318-18 AlSi10Mg PBF-LB — <ExtLink href="https://store.astm.org/f3318-18.html">store.astm.org/f3318-18.html</ExtLink>; 조건(SR1·SR2·T6·HIP+T6·NHT) 인용: <ExtLink href="https://www.totalmateria.com/en-us/material/3304285">Total Materia F3318</ExtLink>(규격 요약이며 규격 본문이 아니다)</li>
            <li>ASTM F3001(Ti-6Al-4V ELI PBF) · F3213(Co-28Cr-6Mo PBF) · F75·F1537·F799 — 제조사 데이터시트에서 인용된 최소값·조성 근거.</li>
            <li>SAE AMS 2750H(고온 계측) — <ExtLink href="https://saemobilus.sae.org/standards/ams2750h-pyrometry">SAE Mobilus</ExtLink>; AMS 2801(Ti 열처리) — <ExtLink href="https://saemobilus.sae.org/standards/ams2801d-heat-treatment-titanium-alloy-parts">SAE Mobilus</ExtLink>; AMS 2759/3 — <ExtLink href="https://saemobilus.sae.org/standards/ams27593h-heat-treatment-precipitation-hardening-corrosion-resistant-maraging-secondary-hardening-steel-parts">SAE Mobilus</ExtLink>; AMS 2774(Ni·Co) · AMS 2771(Al 주물) · AMS 5643·5662·5663·5664·6514 — 개별 AMS 원문.</li>
          </ul>
          <p className="text-sm font-semibold mt-3">제조사 데이터시트</p>
          <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] leading-relaxed">
            <li>EOS AlSi10Mg(M 290, 30 µm, 2022-01 판) — <ExtLink href="https://www.eos.info/var/assets/03_system-related-assets/material-related-contents/metal-materials-and-examples/metal-material-datasheet/aluminium/material_datasheet_eos_aluminium-alsi10mg_en_web.pdf">PDF</ExtLink></li>
            <li>EOS Ti64(M 290, 06.2022) — <ExtLink href="https://www.eos.info/var/assets/05-datasheet-images/Assets_MDS_Metal/EOS_Titanium_Ti64/Material_DataSheet_EOS_Titanium_Ti64_EOSM290_EOSM300-4_EOSM400_EOSM400-4_en.pdf">PDF</ExtLink> · Ti64 Grade 23 — <ExtLink href="https://www.eos.info/var/assets/03_system-related-assets/material-related-contents/metal-materials-and-examples/metal-material-datasheet/titan/ti64/material_datasheet_eos_titanium_ti64_grade23_premium_en_web.pdf">PDF</ExtLink></li>
            <li>EOS 316L(M 290, 20 µm) — <ExtLink href="https://www.eos.info/var/assets/03_system-related-assets/material-related-contents/metal-materials-and-examples/metal-material-datasheet/stainlesssteel/material_datasheet_eos_stainlesssteel_316l_en_web.pdf">PDF</ExtLink> · 17-4PH IndustryLine — <ExtLink href="https://www.eos.info/var/assets/03_system-related-assets/material-related-contents/metal-materials-and-examples/metal-material-datasheet/stainlesssteel/material_datasheet_industryline_17-4ph_m290_en_screen.pdf">PDF</ExtLink> · MaragingSteel MS1 — <ExtLink href="https://www.eos.info/var/assets/05-datasheet-images/Assets_MDS_Metal/EOS_MargingSteel_MS1/Material_DataSheet_EOS_MaragingSteel_MS1_en.pdf">PDF</ExtLink></li>
            <li>EOS NickelAlloy IN718 — <ExtLink href="https://www.eos.info/var/assets/03_system-related-assets/material-related-contents/metal-materials-and-examples/metal-material-datasheet/nickelalloy-inconel/material_datasheet_eos_nickelalloy_in718_m290_premium_en_web.pdf">PDF</ExtLink> · IN625 — <ExtLink href="https://www.eos.info/var/assets/05-datasheet-images/Assets_MDS_Metal/EOS_NickelAlloy_IN625/Material_DataSheet_EOS_NickelAlloy_IN625_en.pdf?v=6">PDF</ExtLink> · CobaltChrome MP1 — <ExtLink href="https://www.eos.info/var/assets/05-datasheet-images/Assets_MDS_Metal/EOS_CobaltChrome_MP1/Material_DataSheet_EOS_CobaltChromeMP1_en.pdf?v=7">PDF</ExtLink> · CopperAlloy CuCrZr — <ExtLink href="https://www.eos.info/var/assets/05-datasheet-images/Assets_MDS_Metal/EOS_CopperAlloy_CuCrZr/Material_DataSheet_EOS%20_Copper_CuCrZr_en.pdf?v=11">PDF</ExtLink></li>
            <li>Nikon SLM Scalmalloy MDS — <ExtLink href="https://nikon-slm-solutions.com/wp-content/uploads/2024/07/mds5143.pdf">PDF</ExtLink></li>
            <li>Upmet, 17-4 PH(AMS 5604·5643) 데이터시트 — <ExtLink href="https://www.upmet.com/sites/default/files/products/datasheet/17-4-ph-datasheet.pdf">PDF</ExtLink> (H900·H1025 최소) · Colibrium Additive CR-PH(PH 13-8 Mo 형) 데이터시트 — 재료 상세의 열처리 주의사항이 인용</li>
            <li>Quintus Technologies, HIP 급냉(URQ/URC) — <ExtLink href="https://quintustechnologies.com/products/material-densification/hot-isostatic-presses/high-pressure-heat-treatment/cooling-capabilities/">cooling capabilities</ExtLink></li>
          </ul>
          <p className="text-sm font-semibold mt-3">논문·보고서</p>
          <ul className="list-disc pl-5 space-y-0.5 text-[12.5px] leading-relaxed">
            <li>Moran 외, Hot Isostatic Pressing for Fatigue Critical Additively Manufactured Ti-6Al-4V, <i>Materials</i> 2022 — <ExtLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8952505/">PMC8952505</ExtLink></li>
            <li>Understanding the HIP effectiveness of LPBF Ti-6Al-4V by in-situ X-ray imaging, <i>Sci. Rep.</i> 2023 — <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10611763/">PMC10611763</ExtLink></li>
            <li>Ghio·Cerri·Czujko, AlSi10Mg and Ti6Al4V via LPBF: A Review of Heat Treatments Effects, <i>Materials</i> 2022 — <ExtLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8953129/">PMC8953129</ExtLink></li>
            <li>Barode 외, Cell Structure in LPBF 316L, <i>Materials</i> 2025 — <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11818113/">PMC11818113</ExtLink> · 650–850 °C Stress relief 에서의 회복·탄화물(316H) — <ExtLink href="https://www.osti.gov/pages/servlets/purl/2997102">OSTI 2997102</ExtLink></li>
            <li>마레이징강 LPBF 의 직접 Aging 과 Solution treatment + Aging 비교 — <ExtLink href="https://www.osti.gov/pages/servlets/purl/1798627">OSTI 1798627</ExtLink></li>
            <li>Marchese 외, Microstructural Evolution of Post-Processed Hastelloy X by LPBF, <i>Materials</i> 2019 — <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6385161/">PMC6385161</ExtLink></li>
            <li>Wang 외, Additively manufactured hierarchical stainless steels with high strength and ductility, <i>Nature Mater.</i> 17 (2018) 63 — <ExtLink href="https://pubmed.ncbi.nlm.nih.gov/29115290/">PubMed</ExtLink></li>
            <li>Vrancken 외, Heat treatment of Ti6Al4V produced by SLM, <i>J. Alloys Compd.</i> 541 (2012) 177 — <ExtLink href="https://inis.iaea.org/records/v6gnn-x1721">INIS</ExtLink></li>
            <li>Inconel 718 균질화·Solution treatment 시간, <i>Materials</i> 2020 — <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7321592/">PMC7321592</ExtLink> · Livera 박사논문 — <ExtLink href="https://etheses.whiterose.ac.uk/id/eprint/34893/7/Microstructural%20Control%20in%20Inconel%20718%20Manufactured%20by%20Laser%20Powder%20Bed%20Fusion_ElaineLivera.pdf">White Rose</ExtLink></li>
            <li>Christofidou 외, Haynes 282 by LPBF, <i>Superalloys 2020</i> — <ExtLink href="https://eprints.whiterose.ac.uk/id/eprint/165130/3/ChristofidouK_Superalloys2020_AM.pdf">PDF</ExtLink></li>
            <li>H13 LPBF — <ExtLink href="https://www.sciencedirect.com/science/article/abs/pii/S2352492822011746">Mater. Today Commun.</ExtLink> · <ExtLink href="https://www.sciencedirect.com/science/article/abs/pii/S0921509323012273">Mater. Sci. Eng. A</ExtLink></li>
            <li>17-4PH LPBF — <ExtLink href="https://www.sirris.be/system/files/documents/2024-02/report_l-pbf_of_17-4ph.pdf">Sirris 보고서</ExtLink> · <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7865551/">PMC7865551</ExtLink></li>
            <li>Scalmalloy 열처리 리뷰, <i>Crystals</i> 15(1):25 — <ExtLink href="https://www.mdpi.com/2073-4352/15/1/25">MDPI</ExtLink></li>
            <li>Ti-6Al-4V LPBF 기계·피로 특성 리뷰(HIP 와 표면) — <ExtLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13765405">PMC13765405</ExtLink></li>
            <li>AM 부품의 분리 전 Stress relief — <ExtLink href="https://digitalknowledge.cput.ac.za/bitstream/11189/9266/1/Post-processing_framework.pdf">CPUT 후처리 프레임워크</ExtLink></li>
            <li>H. V. Atkinson, S. Davies, Fundamental aspects of hot isostatic pressing: an overview, <i>Metall. Mater. Trans. A</i> 31 (2000) 2981–3000. D. A. Porter, K. E. Easterling, M. Sherif, <i>Phase Transformations in Metals and Alloys</i>.</li>
          </ul>
          <Note tone="warn" title="이 장의 값을 쓰는 법">
            <p>표의 값은 장비·분말·빌드 조건을 명시한 제조사 시험값(전형값)과 규격 최소값이다. 설계 허용치(A-basis·B-basis)가 아니며, 장비·분말 lot 이 바뀌면 같은 열처리라도 결과가 달라질 수 있다. 부품 인증에는 Ch.15~17 의 방법으로 자기 장비·분말에서 다시 측정한 값과 구매 규격의 원문을 쓴다.</p>
          </Note>

  </>);
}
