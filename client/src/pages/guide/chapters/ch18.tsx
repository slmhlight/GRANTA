/* Guide ch18 — 판정과 보고(18.1~18.3, 18.6, 18.7). 18.4·18.5 는 ch18-4-fracture.tsx. 도표의 시험값은 계산 연습용 가상값이다. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { F, ExtLink, H3, Step } from '../components';
import { GuideFigure } from '../guide-figures';
import { P, tbl, sec } from '../blocks';
import fractureBody from './ch18-4-fracture';

export default function ch18Body() {
  return (<>
          <p className={P}>재서 얻은 숫자를 판단으로 바꾸는 장이다. 데이터시트와 비교해도 되는지부터 묻고, 합격을 정하고, 어긋나면 원인을 좁힌다. 이어서 그대로 베껴 쓸 수 있는 시험 계획표, 합금마다 꼭 재야 할 것, 부러진 면을 읽는 법, 보고서에 적을 것을 모았다.</p>

          <H3>18.1 결과 판정 — 데이터시트와 비교하고 계속 감시하기</H3>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">비교 가능한가? — 6가지 질문</h4>
          <ol className="list-decimal pl-6 mt-1 space-y-1 text-sm leading-relaxed">
            <li><b>방향</b>이 같은가? (데이터시트의 XY·Z 가 15.4절의 표기와 같은 뜻인가)</li>
            <li><b>상태</b>가 같은가? (As-built, Stress relief(응력 제거), HIP, Solution treatment(용체화 처리) + Aging(시효) 같은 열처리 이력)</li>
            <li><b>표면</b>이 같은가? (As-built, 가공, 연마)</li>
            <li><b>시험 조건</b>이 같은가? (규격 판, 게이지 길이, 변형 속도, 온도, 응력비)</li>
            <li><b>장비·분말·파라미터</b>가 같은가? (같은 계열 장비·분말 로트 규격·Ch.13 에서 정한 파라미터)</li>
            <li><b>통계 기준</b>이 같은가? (대표값인 typical, 규격의 최소값, 통계로 낮춰 잡은 설계 허용값인 A·B-basis 를 섞지 않았는가. 19.2절)</li>
          </ol>
          <p className={P}>여섯 가지가 다 같아도 공급사와 장비가 다르면 5~20 % 의 차이는 흔하다. 시편이 3개뿐이면 평균의 95 % 신뢰구간이 ±2.48 s 로 넓어 그런 차이를 가려낼 수 없다({sec('15.3')}).</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">앱의 데이터시트 값 읽기</h4>
          <p className={P}>앱의 각 행은 합금 + 열처리 상태별이고, 값은 대표값(typical)과 min~max 범위, 표본 수 n, confidence 라벨(measured · handbook · class · derived)로 적혀 있다({sec('19.1')}). 예를 들어 "Ti-6Al-4V ELI Grade 23 (AM) — Annealed" 항목의 항복강도는 범위 775~1050 MPa, 대표값 990 MPa, n = 57 (measured)이다. 이 범위의 폭 275 MPa 는 장비·분말·방향·공급사가 섞인 결과의 흩어짐이므로, <b>측정값이 이 범위 안에 있다는 것만으로 "합격"이 아니고, 범위 밖이라는 것만으로 "불합격"도 아니다.</b> 판정은 (1) 같은 조건으로 좁힌 비교, (2) 설계가 요구하는 값에 대한 시험, 두 단계로 나눈다.</p>
          <Step n={1} title="15.3절의 Z 방향 5개(905 · 921 · 889 · 930 · 912 MPa. 평균 911.4, s 15.7, 신뢰구간 ±19.4)를 요구 항복강도 ≥ 800 MPa (가정)에 대해 판정한다" formula="잰 시편의 최솟값 889 ≥ 800,  평균 신뢰구간 하한 911.4 − 19.4 = 892.0 ≥ 800,  부품 90 % 의 하한 911.4 − 3.41 × 15.7 = 858 ≥ 800" result="세 기준을 모두 넘는다 → 이 빌드·방향·상태에서는 통과 (최솟값 여유 89 MPa, 11 %)" note="세 숫자는 묻는 것이 다르다. 최솟값은 이번에 잰 다섯 개의 이야기이고, 평균의 신뢰구간은 평균이 어디쯤인지, 부품 90 % 의 하한(평균 − k·s, 15.3절)은 앞으로 만들 부품이 얼마나 낮을 수 있는지를 말한다. 규격이 어느 것을 요구하는지 먼저 확인한다. 설계 허용값(A·B-basis)은 이 5개로 정할 수 없다." />
          <Step n={2} title="같은 비교를 연신율로도 한다 (요구 ≥ 10 % 가정, 값은 가상)" formula="Z 방향 연신 8.5 · 9.0 · 11.2 · 10.4 · 9.3 % → 평균 9.7 %" result="평균은 요구에 못 미치고 5개 중 3개가 미달 → 불합격. 강도는 되는데 연신만 낮다 → 열처리 상태·산소·표면 결함을 의심 (아래 표)" />
          <Step n={3} title="세 기준이 갈리는 경우 — 316L 시편 6개, 요구 항복 ≥ 450 MPa (가상 값)" formula="471 · 468 · 480 · 455 · 476 · 462 → 평균 468.7, s 9.2.  최솟값 455,  평균의 신뢰구간 459.1 ~ 478.3,  부품 90 % 의 하한 468.7 − 3.01 × 9.2 = 441.1" result="시편은 모두 합격이고 평균도 요구를 넘는다. 그러나 '부품의 90 % 가 450 을 넘는다'고는 말할 수 없다" note="보고서에는 이렇게 쓴다: '시편 6개가 모두 450 MPa 를 넘었고 평균은 468.7 MPa(95 % 신뢰구간 459.1~478.3)다. 다만 개별 부품의 하한(90 %, 95 % 신뢰)은 441 MPa 로 추정되어, 개별 보증이 필요하면 시편을 늘려 다시 판정한다.' 흩어짐이 그대로라면 시편이 16개쯤 되어야 하한이 450 을 넘는다." />
          <p className={P}>같은 계산은 <Link href="/tools?calc=stats" className="text-accent hover:underline">시편 통계와 합격 판정</Link> 도구가 한다.</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">결과가 다를 때 — 증상별 원인 좁히기</h4>
          {tbl(['증상', '의심할 원인', '확인할 측정'], [
            ['강도·연신 모두 낮고 밀도도 낮다', '기공·덜 녹은 부위(파라미터 문제)', '단면 · CT, Ch.13 파라미터 재검토'],
            ['강도는 맞고 연신만 낮다', '열처리 상태가 다름(Stress relief 만 한 것), 산소 높음, 표면 결함', '경도·조직으로 상태 확인, 분말·부품 O, 시편 표면 상태, Ch.14'],
            ['방향 사이 차이가 데이터시트와 다르다 (Z 가 XY 보다 훨씬 낮거나, 반대로 더 높다)', '어느 방향이 약한지는 합금·결함 종류·열처리 상태에 따라 다르다. 층 사이 덜 녹은 틈이 많으면 층을 가로지르는 방향이 낮아지고, As-built 316L·CoCrMo·Inconel 718 처럼 제조사 값에서 세로 연신이 더 높은 경우도 있다(Ch.14)', '같은 합금·같은 상태의 데이터시트 두 방향 값과 각각 비교, 파단면 SEM(덜 녹은 층 · 기공), HIP 여부, 시편 위치'],
            ['산포(s)가 크다', '위치·높이·분말 로트에 따른 차이, 시편 표면 불균일', '위치별·높이별로 값을 나눠 그린다'],
            ['피로만 낮다', '표면 거칠기, 표면 근처 기공, 잔류응력', '표면 가공 또는 피닝 뒤 재시험, 파단 시작점 SEM'],
            ['경도가 데이터시트와 다르다', '상태(Aging 여부), 조성, 측정면 방향', '단면 경도 분포, 조성, 같은 면에서 재측정'],
            ['측정은 맞는데 조건이 달랐다', '비교 불가', '조건을 맞춰 재시험 (18.1절의 6가지 질문)'],
          ], ['w-[28%]', 'w-[34%]', ''])}
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">계속 감시하기 — 증인 시편과 관리도</h4>
          <p className={P}>한 번 통과했다고 영원히 통과하는 것이 아니다. 장비 정비, 분말 로트, 필터·가스, 소프트웨어가 바뀌면 값이 움직인다. 그래서 <b>빌드마다 증인 시편(witness coupon)을 같이 만들어 시험하고</b>, 값을 시간 순서로 그려 이상을 일찍 잡는다. 시편 하나씩의 값을 쓰는 <b>개별값 관리도(individuals chart)</b>는 NIST e-Handbook 6.3.2.2 가 설명한다. 관리 한계는 <F>UCL = x̄ + 3 · MR̄ / 1.128</F>, <F>LCL = x̄ − 3 · MR̄ / 1.128</F> 이고, MR̄ 는 이웃한 두 값의 차 |xᵢ − xᵢ₋₁| 의 평균이다(1.128 은 n = 2 의 d₂ 상수).</p>
          <Step n={1} title="10 개 빌드의 Z 방향 항복강도 평균 (가상, MPa)" formula="912 · 905 · 921 · 899 · 915 · 908 · 925 · 902 · 918 · 910" result="x̄ = 911.5,  이웃 차 평균 MR̄ = 14.67" />
          <Step n={2} title="관리 한계" formula="3 × 14.67 / 1.128 = 39.0" result="UCL = 950.5,  LCL = 872.5 MPa" note="다음 빌드가 868 MPa 로 나오면 LCL 밖 — 그 빌드의 분말·장비·후처리를 조사하고 부품을 보류한다." />
          <GuideFigure id="ex-judge" caption="그림 · 위의 두 계산, 합격 판정과 관리도를 그림으로 본 것. (a) 첫 예의 시편 5개. 최솟값 889, 평균이 있을 구간의 하한 892, 부품 90 % 의 하한(95 % 신뢰) 858 이 모두 요구 800 을 넘는다. (b) 빌드 10개로 관리 한계를 정했고, 11번째 빌드의 868 이 아래 한계를 벗어났다." />
          <p className={P}>다음 중 하나라도 일어나면 새 시험(재인증)으로 되돌아간다: 장비·레이저·광학계 교체, 파라미터·소프트웨어 변경, 새 분말 공급처·로트 규격 변경, 열처리 노·공급사 변경, 관리 한계 밖의 값이 반복될 때. 항공·의료처럼 임계 용도의 공정 요건은 ISO/ASTM 52904:2024(금속 PBF 임계 용도 공정 실무)와 NASA-STD-6030 같은 분야 규격이 정한다.</p>
          <H3>18.2 따라 하기 — 시험 계획표, 점검표, 흔한 실수</H3>
          <p className={P}>예: 단조 Ti-6Al-4V(Annealed) 브래킷을 LPBF Ti-6Al-4V ELI 로 바꾼다. 열처리 경로(예: HIP + Annealing)는 Ch.14 에서 정했다고 하자. 아래 계획표의 "시편 수"는 17.1절의 최소선(인장 5개 이상·경도 10회·피로 10~20개)이나 15.3절의 식으로 정한 출발점이며, 고객·규격이 요구하면 그 값이 우선한다.</p>
          {tbl(['항목', '규격', '시편 수', '방향 · 위치', '상태', '판정 근거'], [
            ['분말 로트: 조성·O·N·H', 'E1409 · E1447 + 성적서', '로트당 시료 3개 이상(가정) 혹은 규격', '채취 위치 기록(B215)', '입고 상태', 'ISO/ASTM 52907, 재료 규격(F2924·F3001), 공급사 성적서'],
            ['분말: PSD · 유동도 · 겉보기 밀도', 'B822 · B213(B964) · B212', '로트당 반복 3회 이상(가정)', '대표 시료', '입고 / 재사용 후', '구매 규격, 파라미터를 검증한 lot 의 기록 (16.7절)'],
            ['밀도 큐브', 'B311 (필요시 B962)', '빌드마다 2개 이상', '플레이트 앞쪽·뒤쪽 (그림 위치)', 'As-built', 'Ch.13 에서 정한 상대밀도 하한'],
            ['CT 또는 단면 기공', 'E1441 · E1570 · E3', '빌드 1개 이상 + 중요 부품', '시험 부위, 세 평면', '열처리 후', '결함 크기 기준 (구조 해석이 정함)'],
            ['인장 (Annealed 비교)', 'E8/E8M · ISO 6892-1', '방향별 5개 이상', 'XY 와 Z, S·M·E 높이 · 위치 흩어서', '부품과 같은 열처리', '고객 요구 + 데이터시트 같은 조건 행'],
            ['경도', 'E18 / E384 / E92', '10회', 'XY 면과 Z 면', '열처리 후', '인장과 일관, 상태 확인'],
            ['충격 (필요시)', 'E23', '방향별 3개 이상(가정)', '노치 방향 표기', '열처리 후', '고객 요구'],
            ['피로 (임계 부품)', 'E466 (필요시 E606)', '10~20개', '데이터시트에서 낮은 쪽 방향부터, 가공면 / As-built 면 각각', '부품과 같은 표면 처리', '고객 요구, S-N 곡선'],
            ['미세조직·조성', 'E3 · E407 · E112, OES/ICP', '빌드마다 1~2개', '단면 두 방향', '열처리 후', 'Ch.14 의 목표 조직, 재료 규격'],
            ['표면 거칠기', 'ISO 21920-2 · ISO 25178-2', '부위당 3회 이상(가정)', '업스킨 · 다운스킨 · 옆면 구분', 'As-built / 가공 후', '도면의 Ra, 피로 요구'],
            ['변형·치수', '3차원 스캔 · CMM', '부품마다', '플레이트 분리 전후', 'Stress relief 전후', '도면 공차'],
          ], ['w-[15%]', 'w-[15%]', 'w-[15%]', 'w-[17%]', 'w-[13%]', ''])}
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">시험 전 점검표</h4>
          <ul className="list-disc pl-6 mt-1 space-y-1 text-sm leading-relaxed">
            <li>시편 방향이 15.4절의 표기로 정해졌고, 데이터시트의 방향이 같은 뜻인지 확인했다.</li>
            <li>시편에 빌드 번호·좌표·분말 로트·열처리 이력을 기록했다 (ASTM F2971).</li>
            <li>시편이 같은 빌드에서, 여러 위치·높이에 놓였다.</li>
            <li>부품과 같은 열처리 배치에서 같은 시간에 처리됐다.</li>
            <li>가공 여유가 표면층을 걷어내기에 충분하다 (As-built 시편 제외).</li>
            <li>시험 규격 판, 게이지 길이, 변형 속도, 온도를 정했고 비교 대상과 같다.</li>
            <li>저울·힘 센서·길이 측정기의 교정이 유효하다. 밀도는 물 온도와 기포를 확인한다.</li>
            <li>시편 수가 요구 신뢰구간 폭 또는 규격 요구를 만족한다.</li>
          </ul>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">흔한 실수</h4>
          <ol className="list-decimal pl-6 mt-1 space-y-1 text-sm leading-relaxed">
            <li>방향을 적지 않고 평균 하나로 보고한다 (XY 와 Z 를 섞어 평균).</li>
            <li>As-built 표면 시편의 피로·연신을 가공 시편 데이터와 비교한다.</li>
            <li>부품과 다른 빌드·다른 열처리 배치의 시편으로 부품을 판정한다.</li>
            <li>게이지 길이(4D · 5D · 5.65√S₀)가 다른 연신율을 그대로 비교한다.</li>
            <li>아르키메데스에서 기포·열린 기공을 확인하지 않고 99.9 % 라고 적는다.</li>
            <li>기준 밀도를 적지 않은 채 상대밀도만 보고한다.</li>
            <li>시편 3개의 평균을 "통계적으로 확인됨"이라 한다 (n = 3 이면 평균의 오차폭이 ±2.5 s).</li>
            <li>신뢰구간(평균)을 개별 부품의 하한으로 읽는다.</li>
            <li>분말 재사용 횟수와 산소 함량을 기록하지 않는다.</li>
            <li>단면 한 장의 기공률을 부품 전체의 기공률로 일반화한다.</li>
            <li>typical 값과 최소 규격 값을 같은 기준으로 비교한다.</li>
          </ol>

          <H3>18.3 합금별 측정 묶음</H3>
          <p className={P}>모든 합금에 같은 시험을 하는 것은 낭비다. 합금마다 성질을 쥐고 있는 조직이 다르므로, 아래의 질문부터 확인한다. 묶음은 이 가이드의 제안이고 합격 기준은 재료 규격과 도면에서 가져온다.</p>
          {tbl(['합금', '성질을 쥔 것', '꼭 볼 것', '놓치기 쉬운 것'], [
            ['Inconel 718', '깨지기 쉬운 Laves 상과 δ 상이 남았나, 강도를 내는 γ″ 석출물이 다 나왔나', '먼저 SEM 으로 밝은 점과 띠로 보이는 Laves 상이 남았는지 본다. 남았으면 Solution treatment 의 온도가 낮았거나 시간이 짧았던 것이므로 Homogenization 이나 HIP 를 앞에 두는 경로를 검토한다(14.6절). 다음으로 경도와 DSC(데우며 열이 드나드는 것을 재는 장비, 16.3절)로 석출이 끝났는지 본다. 마지막으로 쓰는 온도인 650 °C 에서 인장을 하고, 오래 하중을 받는 부품이면 크리프를 더한다', '강도가 나왔다고 크리프와 인성까지 된 것은 아니다. XRD 로는 γ″ 가 안 보인다'],
            ['Ti-6Al-4V', '산소가 얼마나 들었나, 단단하고 덜 늘어나는 α′ 조직이 풀렸나, 표면이 어떤가', '먼저 산소·질소·수소를 잰다. 규격을 넘으면 다른 시험을 할 까닭이 없다. 다음으로 조직이 α′ 인지 α+β 인지 보아 열처리가 됐는지 확인한다. 피로는 가공한 면과 As-built 면을 따로 시험한다', '표면의 단단하고 취성인 산소 층(α case)은 단면 경도로 깊이를 잰다. 텅스텐 같은 이물은 CT 로 본다'],
            ['AlSi10Mg', 'Si 그물이 이어져 있나', '고배율 SEM 으로 Si 그물이 이어져 있는지 끊어졌는지 본다. 전도도와 경도를 함께 재면 열처리 상태를 빠르게 가를 수 있다. 단면에서는 둥근 수소 기공이 얼마나 있는지 본다', '300 °C 안팎의 Stress relief 만으로도 강도가 크게 바뀐다. 시편마다 열 이력을 적는다. 가벼워서 기포 오차가 크니 큰 시편으로 밀도를 잰다'],
            ['316L', '셀 구조, 산화물, 기공', '밀도와 단면으로 기공과 덜 녹은 틈을 보고, 산화물의 크기를 잰다. 인장으로는 드러나지 않는 결함을 보려고 충격 시험을 한다. 부식 시험은 부품과 같은 표면으로 한다', '잘 늘어나는 재료라 덜 녹은 틈이 있어도 인장은 통과한다. 인장 합격이 결함 없음의 증거가 아니다'],
            ['마레이징강 · 17-4PH', '석출과 잔류 오스테나이트', '경도로 Aging 이 됐는지 보고, XRD 로 남은 오스테나이트의 양을 잰다. 경도가 높을수록 잘 깨지므로 충격 시험으로 인성을 확인한다', '갈기만 해도 겉층의 오스테나이트가 변한다. 전해 연마 뒤에 잰다'],
            ['CuCrZr · GRCop', '석출과 밀도, 산소', '단면과 가는 핀의 CT 로 밀도를 보고, 전도도와 경도를 함께 재어 Aging 상태를 가른다. 산소도 잰다', '두꺼우면 X선이 못 뚫는다. 수소 분위기에서 쓰면 구리 속 산소가 균열을 만든다'],
          ], ['w-[13%]', 'w-[18%]', 'w-[33%]', ''])}
          <GuideFigure id="ph-laves" credit="Fayed 외 2020, Materials 13, 2574, 그림 5" href="https://doi.org/10.3390/ma13112574" caption="그림 · Inconel 718 에서 먼저 찾을 것은 밝은 띠로 보이는 Laves 상이다. (a) 옆면의 용융풀, (b) 여러 용융풀을 넘어 자란 결정립, (c, d) 확대한 가지 사이의 Laves 상과 용융풀 경계. 열처리가 이 띠를 얼마나 없앴는지로 Solution treatment 온도를 고른다." />

          {fractureBody()}

          <H3>18.6 산업·인증 매핑</H3>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[20%]">산업·인증</th><th className="p-2 font-semibold w-[18%]">규격</th><th className="p-2 font-semibold">적합 합금 (예시)</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">항공기 구조</td><td className="p-2">AS9100 · NADCAP · FAA 14 CFR 25</td><td className="p-2">Ti-6Al-4V (AMS 4928) · Inconel 718 (AMS 5663) · AA 7075-T7 · AA 2024-T3 · AISI 4340 · 17-4 PH</td></tr>
                <tr><td className="p-2 font-medium">의료 임플란트</td><td className="p-2">ISO 13485 · ISO 10993 · FDA 510(k)</td><td className="p-2">Ti-6Al-4V ELI (Grade 23) · CoCrMo (ASTM F75) · AISI 316L (ASTM F138) · CP-Ti Grade 4</td></tr>
                <tr><td className="p-2 font-medium">압력 용기</td><td className="p-2">ASME B&PV Sec.VIII · ASME P-No. matching</td><td className="p-2">SA-516 Gr70 (보일러) · SA-240 Type 304/AISI 316L (화학) · SA-335 P91 (발전소) · Inconel 625 (H₂)</td></tr>
                <tr><td className="p-2 font-medium">석유·가스 (sour)</td><td className="p-2">NACE MR0175 / ISO 15156</td><td className="p-2">Inconel 625 · Hastelloy C-276 · AISI 316L (제한적) · Duplex 2205 (제한적)</td></tr>
                <tr><td className="p-2 font-medium">원자력 1차 계통</td><td className="p-2">ASME Sec.III · ASME NQA-1</td><td className="p-2">SA-508 Cl.3 · Inconel 600/690 · AISI 316L. Zircaloy-4 는 이 계통의 구조재가 아니라 핵연료 피복관에 쓴다</td></tr>
                <tr><td className="p-2 font-medium">건축 구조강</td><td className="p-2">AISC · EUROCODE 3 · 한국 건축구조기준(KDS, 옛 KBC)</td><td className="p-2">A36 · A572 Gr50 · A992 · A500 Gr B</td></tr>
                <tr><td className="p-2 font-medium">자동차 (EU)</td><td className="p-2">RoHS · REACH · ELV</td><td className="p-2">납 · 카드뮴 · 6가 크로뮴을 제한한다. 스테인리스강 · 알루미늄 · 강은 대개 걸리지 않는다.</td></tr>
                <tr><td className="p-2 font-medium">식품·음료</td><td className="p-2">NSF/ANSI 51 · 3-A 위생 규격 · EHEDG</td><td className="p-2">AISI 316L · AISI 304L · 2205 · Hastelloy C-22 (acid). 제품이 닿는 면은 Ra 0.8 µm 이하를 함께 요구한다 (17.8절)</td></tr>
                <tr><td className="p-2 font-medium">군용</td><td className="p-2">MIL-DTL · MIL-STD</td><td className="p-2">MIL-DTL-46100 (고경도 장갑 강판, 옛 이름 MIL-A-46100) · MIL-DTL-46027 (용접형 Al 장갑판 5083 · 5456 · 5059) · Ti 판재는 합금별 AMS 규격(Ti-6Al-4V 는 AMS 4911. 옛 MIL-T-9046 과 AMS-T-9046 은 폐지)</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">앱의 상세 패널은 RoHS · SVHC 에 걸리는 성분을 자동으로 표시한다. 표의 합금은 그 분야에서 쓰이는 예시이며, 인증은 이 표가 아니라 규격 원문과 납품 lot 의 성적서로 확인한다.</p>

          <H3>18.7 출처</H3>
          <p className={P}>Ch.15~18 의 식·표·한계 값은 아래 규격과 논문에서 가져왔다. 규격 본문은 유료이므로 최종 인용은 원문으로 확인한다. 규격은 개정되므로 최신 판과 상태도 함께 본다.</p>
          <ul className="list-disc pl-6 mt-1 space-y-1 text-[13px] leading-relaxed">
            <li>방향·위치: <ExtLink href="https://cdn.standards.iteh.ai/samples/62794/f6b6cf67bd804bea9c27f9ae8641fd2f/ISO-ASTM-52921-2013.pdf">ISO/ASTM 52921:2013</ExtLink> (철회, <ExtLink href="https://www.iso.org/standard/76471.html">ISO 17295:2023</ExtLink> 로 대체) · <ExtLink href="https://webstore.ansi.org/preview-pages/ISO/preview_ISO+ASTM+52909-2024.pdf">ISO/ASTM 52909:2024</ExtLink> (2022 판의 개정판) · <ExtLink href="https://www.astm.org/Standards/F2971.htm">ASTM F2971</ExtLink> · <ExtLink href="https://store.astm.org/standards/f3122">ASTM F3122</ExtLink> · <ExtLink href="https://www.iso.org/standard/82919.html">ISO/ASTM 52904:2024</ExtLink></li>
            <li>밀도: <ExtLink href="https://www.astm.org/Standards/B311.htm">ASTM B311-22</ExtLink> (원문의 식·표·정밀도) · <ExtLink href="https://store.astm.org/standards/b962">ASTM B962</ExtLink> · <ExtLink href="https://cdn.standards.iteh.ai/samples/44435/f985af8e479b4af0abb9815d7ae11246/ISO-3369-2006.pdf">ISO 3369:2006</ExtLink> · A. B. Spierings 외, <ExtLink href="https://doi.org/10.1108/13552541111156504">Rapid Prototyping J. 17(5), 2011</ExtLink></li>
            <li>CT·비파괴: A. du Plessis 외, <ExtLink href="https://dx.doi.org/10.1089/3dp.2018.0060">3D Printing and Additive Manufacturing 5(3), 2018</ExtLink> (3 voxel · 폭/2000 경험칙, 아르키메데스의 한계) · <ExtLink href="https://www.astm.org/Standards/E1441.htm">ASTM E1441</ExtLink> · <ExtLink href="https://www.astm.org/Standards/E1570.htm">ASTM E1570</ExtLink> · <ExtLink href="https://store.astm.org/e3166-20e01.html">ASTM E3166</ExtLink> · <ExtLink href="https://store.astm.org/e1245-03r23.html">ASTM E1245</ExtLink></li>
            <li>인장·경도·충격: <ExtLink href="https://standards.iteh.ai/catalog/standards/astm/4640aa72-876b-4236-b28c-b7ebb773510b/astm-e8-e8m-24">ASTM E8/E8M</ExtLink> · ISO 6892-1 · <ExtLink href="https://store.astm.org/standards/e18">ASTM E18</ExtLink> · <ExtLink href="https://www.astm.org/Standards/E92.htm">ASTM E92</ExtLink> · E384 · E140 · ASTM E23 / ISO 148-1</li>
            <li>피로·파괴인성·고온: ASTM E466 · <ExtLink href="https://store.astm.org/standards/e606">ASTM E606</ExtLink> · ISO 12107 · ASTM E399 · E1820 · E21 · E139. 표면과 피로: <ExtLink href="https://www.osti.gov/etdeweb/biblio/22341329">Edwards · Ramulu, Mater. Sci. Eng. A, vol. 598 (2014)</ExtLink> · <ExtLink href="https://doi.org/10.1016/j.ijfatigue.2020.105497">Kahlin 외, Int. J. Fatigue (2020)</ExtLink></li>
            <li>분말: <ExtLink href="https://store.astm.org/b0215-20.html">ASTM B215</ExtLink> · <ExtLink href="https://webstore.ansi.org/standards/astm/astmb82217">ASTM B822</ExtLink> · ISO 13320 · <ExtLink href="https://store.astm.org/b0213-11.html">ASTM B213</ExtLink> · <ExtLink href="https://www.astm.org/Standards/B964.htm">B964</ExtLink> · <ExtLink href="https://store.astm.org/standards/b212">B212</ExtLink> · B417 · <ExtLink href="https://www.astm.org/Standards/B527.htm">B527</ExtLink> · <ExtLink href="https://www.astm.org/Standards/E1409.htm">ASTM E1409</ExtLink> · E1019 · E1447 · <ExtLink href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4487284/">NIST 의 ASTM F3049 배경 논문</ExtLink> · <ExtLink href="https://www.astm.org/Standards/ISOASTM52907.htm">ISO/ASTM 52907</ExtLink> · <ExtLink href="https://standards.globalspec.com/std/14511685/f3456">ASTM F3456</ExtLink> · <ExtLink href="https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=932159">NIST — Oxidation in Reused PBF Ti-6Al-4V Feedstock</ExtLink></li>
            <li>재료 규격: <ExtLink href="https://www.astm.org/Standards/additive-manufacturing-technology-standards.html">ASTM F2924 · F3001 · F3055 · F3056 · F3184 · F3213 · F3302 · F3318 목록</ExtLink> · <ExtLink href="https://store.astm.org/standards/f3301">ASTM F3301 (열처리)</ExtLink></li>
            <li>조직·표면·잔류응력: <ExtLink href="https://www.astm.org/Standards/E3.htm">ASTM E3</ExtLink> · <ExtLink href="https://www.astm.org/Standards/E407.htm">E407</ExtLink> · <ExtLink href="https://store.astm.org/standards/e112">E112</ExtLink> · <ExtLink href="https://www.ptb.de/cms/en/ptb/fachabteilungen/abt5/fb-51/ag-514/ag-514-rauheitskenngroessen/rauheitsmesstechniknormen515.html">ISO 21920-2 (PTB: ISO 4287 대체)</ExtLink> · <ExtLink href="https://www.iso.org/obp/ui/#iso:std:iso:25178:-2:ed-2:v1:en">ISO 25178-2</ExtLink> · <ExtLink href="https://store.astm.org/standards/e915">ASTM E915</ExtLink> · <ExtLink href="https://www.astm.org/Standards/E2860.htm">E2860</ExtLink> · <ExtLink href="https://store.astm.org/e0837-13a.html">E837</ExtLink> · <ExtLink href="https://doi.org/10.1177/0954405412437085">Kruth 외, Proc. IMechE Part B, vol. 226 (2012)</ExtLink></li>
            <li>부식·누설: <ExtLink href="https://store.astm.org/g0048-11r20e01.html">ASTM G48</ExtLink> · <ExtLink href="https://store.astm.org/a0262-15r21.html">ASTM A262</ExtLink> · <ExtLink href="https://www.nature.com/articles/s41529-026-00786-9">Montoya 외, npj Materials Degradation 10, 98 (2026)</ExtLink> (LPBF 316L 의 A262 시험) · ASME B31.3 345.4.2 의 시험 압력은 <ExtLink href="https://www.petersenproducts.com/articles/asme-hydrostatic-test-requirements.html">요약 자료</ExtLink>로 확인(원문은 유료)</li>
            <li>통계·관리: <ExtLink href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm">NIST e-Handbook — t 분포표</ExtLink> · <ExtLink href="https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm">NIST e-Handbook 6.3.2.2 — 개별값 관리도</ExtLink> · <ExtLink href="https://www.bipm.org/en/committees/jc/jcgm/publications">GUM 보고서 JCGM-100 (2008)</ExtLink></li>
            <li>조성: <ExtLink href="https://store.astm.org/e1508-26.html">ASTM E1508</ExtLink> (EDS) · E415 · E1086 · E1251 · E2371 · <ExtLink href="https://xdb.lbl.gov/">LBNL X-ray Data Booklet</ExtLink> (특성 X선 에너지)</li>
            <li>상·결정: <ExtLink href="https://store.astm.org/e0975-26.html">ASTM E975</ExtLink> · <ExtLink href="https://store.astm.org/e2627-13r19.html">E2627</ExtLink> · E1181 · E930 · <ExtLink href="https://store.astm.org/e0562-19e01.html">E562</ExtLink> · <ExtLink href="https://physics.nist.gov/PhysRefData/XrayMassCoef/cover.html">NIST X-ray Mass Attenuation Coefficients</ExtLink> (투과·회절 깊이 계산)</li>
            <li>비파괴 검사: <ExtLink href="https://store.astm.org/e1417_e1417m-21e01.html">ASTM E1417</ExtLink> · E1444 · E114 · E2375 · <ExtLink href="https://store.astm.org/e2862-23.html">E2862</ExtLink> (POD) · <ExtLink href="https://everyspec.com/MIL-HDBK/MIL-HDBK-1800-1999/MIL-HDBK-1823A_33187/">MIL-HDBK-1823A</ExtLink></li>
            <li>열·전기: <ExtLink href="https://store.astm.org/e1461-13r22.html">ASTM E1461</ExtLink> · E1269 · <ExtLink href="https://store.astm.org/b0193-25.html">B193</ExtLink> · <ExtLink href="https://store.astm.org/e1004-23.html">E1004</ExtLink></li>
            <li>witness 시편의 요구: <ExtLink href="https://standards.nasa.gov/sites/default/files/standards/NASA/Baseline/0/NASA-HDBK-5026-Final-8-12-2024.pdf">NASA-HDBK-5026</ExtLink> · NASA-STD-6030</li>
          </ul>
  </>);
}
