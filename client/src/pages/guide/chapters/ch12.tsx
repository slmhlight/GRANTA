/* Guide ch12 — 대체 판단과 환산. 식은 lib/decision-calcs.ts, 도표는 scripts/guide-figures/decide.py, 예제 숫자는 tests/decide-examples.test.ts 가 다시 계산한다. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { F, Note, ExtLink, H3, Step } from '../components';
import { GuideFigure } from '../guide-figures';
import { P, UL, tbl } from '../blocks';


function eq(...lines: string[]) {
  return (
    <div className="font-mono text-[13px] bg-muted/40 px-3 py-2 rounded my-2 overflow-x-auto space-y-0.5">
      {lines.map((l, i) => <p key={i}>{l}</p>)}
    </div>
  );
}

const tool = (href: string, label: string) => <Link href={href} className="text-accent hover:underline">{label}</Link>;

export default function ch12Body() {
  return (<>
          <p className={P}>만들고 재기 전에, 그리고 재고 나서도 되풀이되는 질문이 있다. 어떤 LPBF 합금이 요구를 넘는가, 남은 결함이 위험한가, 찍는 데 얼마나 걸리나, 다른 방법으로 적힌 숫자를 어떻게 나란히 놓나. 이 장은 질문마다 원리와 손으로 푼 예제를 적고, 같은 계산을 하는 {tool('/tools', 'Engineering Tools')}의 도구를 이어 두었다.</p>
          <Note tone="warn" title="이 장의 계산이 하는 일과 못 하는 일">
            <p>모두 <b>후보를 줄이고 시험을 계획하기 위한 어림</b>이다. 합격은 Ch.18 의 시험이 정한다. 식마다 쓸 수 있는 재료와 범위가 있고, 그 밖에서는 그럴듯한 숫자가 나와도 근거가 없다. 그래서 식 바로 옆에 범위를 적었다.</p>
          </Note>

          <H3>12.1 요구값으로 후보 좁히기</H3>
          <p className={P}>기존 부품을 LPBF 로 바꿀 때 가장 흔한 실수는 <b>같은 이름의 합금</b>부터 찾는 것이다. 부품이 필요로 하는 것은 합금 이름이 아니라 강도·연신·무게·온도 같은 <b>요구값</b>이다. 요구값을 먼저 숫자로 적고, 그 숫자를 넘는 것을 모두 후보로 올린 다음 이유를 붙여 지워 나간다.</p>
          <GuideFigure id="dc-map" caption="그림 · 요구값을 선으로 그으면 오른쪽 위에 남는 것이 후보다. 이 앱에 실린 금속의 항복강도와 연신율. 회색은 단조·압연·주조 같은 기존 소재, 주황은 LPBF 재료의 열처리 상태다. 파란 칸은 6061-T6 를 바꿀 때의 후보 영역이다." />
          <p className={P}>그림에서 두 가지가 보인다. 첫째, 강·티타늄·니켈에서는 LPBF 점이 기존 소재와 같은 띠 위에 놓인다. 정적 강도와 연신만 보면 대체할 자리가 넓다는 뜻이다. 둘째, 한 합금이 점 하나가 아니다. 열처리 상태마다 다른 자리에 있으므로 <b>합금과 상태를 한 쌍으로</b> 골라야 한다.</p>
          <p className={P}><b>예제 — 6061-T6 브래킷의 대체 후보.</b> {tool('/tools?calc=match', 'LPBF 대체 후보 비교')}에서 "AA 6061 — T6"를 고르면 요구값이 항복 275 MPa, 인장 310 MPa, 연신 12 % 로 채워진다. 이것은 <b>대표값</b>이다.</p>
          <Step n={1} title="강도와 연신만으로 거른다" result="LPBF 상태 142개 가운데 88개가 남는다. 대부분 강·티타늄·니켈이다" note="무게를 묻지 않았기 때문이다. 요구를 빠뜨리면 후보가 많아 보일 뿐이다." />
          <Step n={2} title="무게 요구를 더한다" formula="밀도 ≤ 3.0 g/cm³" result="7개 — Scalmalloy(As-built · 325 °C/4 h Aging), Aheadd CP1(Stress relief · 열처리), A205(As-built), A6061-RAM2(T6), Al5x1(열처리)" note="가장 널리 쓰는 AlSi10Mg 는 빠졌다. As-built 는 연신이, 열처리 뒤에는 항복이 모자란다." />
          <Step n={3} title="열을 빼는 부품이라면 열전도도를 더한다" formula="k ≥ 140 W/m·K" result="3개 — Aheadd CP1(Stress relief · 열처리) 187 W/m·K, A6061-RAM2(T6) 144 W/m·K" note="6061-T6 자체는 167 W/m·K 다. 그 값을 그대로 요구하면 Aheadd CP1 두 상태만 남는다. 많은 알루미늄은 열처리로 열전도도가 오르므로 As-built 값으로 판단하지 않는다." />
          <Step n={4} title="대표값 대신 규격 최소값으로 다시 본다" formula="ASTM B209 6061-T6: 항복 240 · 인장 290 MPa · 연신 10 %,  밀도 ≤ 3.0" result="7개가 14개로 늘어난다. AlSi7Mg(T6 · 열처리 · Aging · HIP + T6)와 A2024-RAM2C(As-built) 등이 새로 들어온다" note="도구의 '규격 최소값' 버튼이 이 숫자를 채운다. 설계가 최소값으로 돼 있는데 대표값을 요구하면 쓸 수 있는 후보를 버리게 된다." />
          <Step n={5} title="약한 방향으로 다시 본다" formula="1·2단계 요구값 그대로, 가로 XY 와 세로 Z 가운데 낮은 값으로 비교" result="7개가 5개로 준다. A205(As-built)는 항복 270 MPa, Aheadd CP1(열처리)은 연신 10.5 % 로 떨어진다" note="하중 방향을 아직 정하지 않았다면 이 결과를 쓴다. 통과한 값 옆의 '△ 최저'는 제조사 자료 가운데 요구값에 못 미치는 것이 있다는 표시다. 방향별 자료가 없는 상태는 대표값 그대로 통과한 것이다. 그런 상태는 세로(Z) 시편을 시험하기 전에는 확정하지 않는다." />
          <p className={P}>걸러 보는 까닭은 후보 수가 아니라 질문을 얻는 데 있다. 후보가 없으면 "불가능"으로 끝내지 말고 <b>어느 요구가 정말 필요한지</b> 되묻는다. 단면을 키워 열 저항을 맞출 수 있는지, 유로를 부품 안에 넣어 열전도도 요구 자체를 낮출 수 있는지가 다음 질문이다. 형상을 바꿀 수 있다는 것이 LPBF 의 가장 큰 이점이다.</p>
          <p className={P}>남은 후보는 아래 순서로 지운다. 앞쪽일수록 확인 비용이 싸다.</p>
          {tbl(['순서', '물을 것', '볼 곳'], [
            ['1. 값의 근거', '대표값이 측정인가 추정인가, 시편이 몇 개인가', <>재료 상세의 출처와 신뢰도, <Link href="/guide/ch19#19.1" className="text-accent hover:underline">19.1</Link></>],
            ['2. 만들 수 있나', '검증된 파라미터 세트가 있나, 균열에 민감한가', '13.1 · 13.8절'],
            ['3. 상태가 현실적인가', 'As-built 값으로 통과했다면 잔류응력을 푼 뒤에도 넘는가', 'Ch.14'],
            ['4. 환경', '부식·온도·접촉하는 금속', <>{tool('/tools?calc=galvanic', '갈바닉 부식')} · {tool('/tools?calc=lmp', 'Larson-Miller')}</>],
            ['5. 반복 하중', '표면 상태와 가장 큰 결함으로도 견디나', '12.2 ~ 12.4절'],
            ['6. 시간과 비용', '한 판에 몇 개, 몇 시간, 얼마', '12.5절'],
            ['7. 업체', '이 값이 어느 파라미터 세트에서 나왔나, 증인 시편 자료가 있나', '13.9절'],
          ], ['w-[20%]', 'w-[45%]', ''])}
          <Note tone="warn" title="피로강도 칸은 거르는 데 쓰지 않는다">
            <p>피로 값은 응력비·표면·시험 횟수가 자료마다 다르고 추정값도 많다. 요구값으로 넣으면 조건이 다른 숫자끼리 견주게 된다. 피로는 다음 세 절의 방법으로 따로 본다.</p>
          </Note>

          <H3>12.2 결함이 피로를 얼마나 깎나</H3>
          <p className={P}>인장강도는 단면 전체의 평균이 정하지만 피로는 <b>가장 나쁜 한 곳</b>이 정한다. 그래서 상대밀도 99.9 % 인 시편 둘도 피로는 다르다. 기공 수백 개가 모두 20 µm 인 쪽과, 400 µm 융합 불량이 하나 있는 쪽이 같을 수 없다.</p>
          <p className={P}>Murakami 는 작은 결함의 피로한도가 결함의 모양보다 <b>하중 방향에서 본 그림자 넓이</b>에 달려 있음을 보이고, 경도와 넓이만으로 된 식을 냈다.</p>
          {eq('σw = C · (HV + 120) / (√area)^(1/6) · [ (1 − R) / 2 ]^α        α = 0.226 + HV × 10⁻⁴', 'C = 1.43 (표면에 닿음) · 1.41 (표면 바로 아래) · 1.56 (내부)')}
          <p className={P}>기호: <F>σw</F> 피로한도(응력진폭, MPa), <F>HV</F> Vickers 경도, <F>√area</F> 그림자 넓이의 제곱근(µm, 1000 이하), <F>R</F> 응력비. 지름 d 인 둥근 기공은 넓이가 πd²/4 이므로 √area = 0.89·d 다. 납작한 융합 불량은 층 면에 누워 있어 Z 방향으로 당길 때 그림자가 가장 크다. 세워 찍은 시편의 피로가 결함에 더 민감한 까닭이다.</p>
          <p className={P}>C 는 결함이 어디에 있느냐로 고른다. 결함이 표면에 닿아 있으면 1.43, 표면에 닿지는 않았지만 바로 아래면 1.41, 속에 있으면 1.56 이다. 표면 바로 아래란 결함과 표면 사이에 남은 살이 얇은 경우다. 남은 살이 결함 반지름의 4 분의 1 안팎보다 얇으면 그 살은 하중을 버티지 못하므로 1.41 을 쓰고, 남은 살까지 넓이에 넣는다(Murakami). 그보다 깊이 묻힌 결함은 내부 결함으로 본다.</p>
          <GuideFigure id="dc-murakami" caption="그림 · 표면 결함이 클수록 피로한도가 내려간다. 경도 세 수준에서 R = -1 로 계산한 값이다. 붉은 점은 HV 320 에서 기공 크기 셋을 넣은 예이고, 왼쪽 수평 구간은 결함이 너무 작아 재료 자체의 한도가 정하는 범위다." />
          <Step n={1} title="Ti-6Al-4V 수준(HV 320)의 가공면에 지름 100 µm 기공이 닿았다" formula="√area = 0.89 × 100 = 89 µm  →  σw = 1.43 × 440 / 89^(1/6)" result="298 MPa. 결함이 없을 때 상한(1.6 × 320 = 512 MPa)의 58 %" />
          <Step n={2} title="거꾸로 — 응력진폭 300 MPa 를 견디려면 결함이 얼마나 작아야 하나" formula="√area = [ 1.43 × 440 / 300 ]⁶" result="85 µm (둥근 기공으로 지름 약 96 µm). 같은 결함이 내부에 있으면 143 µm 까지 견딘다" note="이 숫자가 13.6절의 1단계에서 정하는 '최대 결함 크기' 기준의 출발점이다." />
          <p className={P}>6제곱이라는 점이 중요하다. 응력을 10 % 낮추면 견딜 수 있는 결함이 약 1.9배로 커진다. 공정으로 결함을 절반으로 줄이는 것보다 <b>단면을 조금 키우거나 결함이 잘 생기는 곳을 응력이 낮은 자리로 옮기는 편</b>이 쉬울 때가 많다.</p>
          <Note tone="warn" title="이 식을 믿을 수 있는 범위">
            <ul className="list-disc pl-5 space-y-1">
              <li>강의 회전굽힘·인장압축 시험에서 나온 경험식이다. HV 400 을 넘는 강에서는 작은 개재물에서도 깨져 맞지 않는다.</li>
              <li>LPBF Ti-6Al-4V 에 대어 본 연구에서 10⁷ 회 설계선으로는 맞았지만, 10⁸ 회에서는 실제가 더 낮았다(<ExtLink href="https://www.mdpi.com/2075-4701/11/6/964">Metals 2021, 11, 964</ExtLink>).</li>
              <li>As-built 표면은 요철 전체가 이어진 결함이라 단면에서 본 골 깊이 하나를 넣으면 맞지 않는다. 가공면이나 연마면에 쓴다.</li>
              <li>잔류응력은 들어 있지 않다. 인장 잔류응력이 남으면 실제 한도는 더 낮다.</li>
            </ul>
          </Note>
          <p className={P}>계산: {tool('/tools?calc=defect', '결함 크기 → 피로한도')}</p>

          <H3>12.3 이 결함은 위험한가</H3>
          <p className={P}>CT 에서 결함이 하나 보였다. 버려야 하나? 답하려면 크기 셋을 견준다. <b>갑자기 깨지는 크기</b>, <b>반복 하중에서 자라기 시작하는 크기</b>, 그리고 <b>CT 로 볼 수 있는 크기</b>다. 첫째는 파괴인성이 정한다.</p>
          {eq('K = Y · σ · √(π·a) = KIC      →      a = ( KIC / (Y·σ) )² / π', 'Y = 0.71 (반원 표면균열) · 0.64 (원판형 내부균열) · 1.12 (긴 모서리 균열) · 1 (관통균열)')}
          <p className={P}>기호: <F>KIC</F> 파괴인성(MPa·√m), <F>σ</F> 최대응력(MPa), <F>a</F> 균열 깊이 또는 반지름(m), <F>Y</F> 모양 계수.</p>
          <GuideFigure id="dc-crack" caption="그림 · 갑자기 깨지는 균열과 피로에 해로운 결함은 크기가 수십~수백 배 다르다. 파란 선은 파괴인성 세 수준의 임계 깊이, 붉은 선은 HV 320 에서 반복 하중을 견디는 가장 깊은 결함, 초록 점선은 부위 폭에 따른 CT 의 검출 한계다." />
          <Step n={1} title="KIC 60 MPa·√m 인 재료에, 드물게 걸리는 가장 큰 하중에서 500 MPa 가 걸린다 (가정)" formula="a = ( 60 / (0.713 × 500) )² / π = 0.0090 m" result="깊이 9.0 mm. 기공 하나로는 갑자기 깨지지 않는다" />
          <Step n={2} title="같은 부품이 평소에는 응력진폭 300 MPa 로 당겼다 눌렀다 한다 (R = −1, HV 320, 앞 절의 결과)" formula="√area 85 µm → 반원으로 깊이 85 / 1.25" result="깊이 약 68 µm 부터 자랄 수 있다. 판정 기준은 이쪽이다" note="CT 에서 잰 결함은 하중 방향에서 본 넓이의 제곱근으로 바꿔 85 µm 와 견준다. 둥근 기공이면 지름 96 µm, 표면의 반원 균열이면 깊이 68 µm 가 같은 크기다. 두 단계의 응력이 다른 것은 하중이 다르기 때문이다. 평균 응력이 0 이 아닌 반복이라면 12.2절 식의 R 에 그 응력비를 넣어 다시 계산한다." />
          <Step n={3} title="CT 로 거를 수 있나" formula="믿을 수 있는 가장 작은 결함 지름 = 3 × 폭 / 2000" result="폭 20 mm 부위는 지름 30 µm 부터 보여 거를 수 있다. 폭 100 mm 를 통째로 찍으면 지름 150 µm 부터 보여 놓친다" note="놓친다면 부위를 나눠 찍거나, 같은 빌드의 증인 시편으로 결함 분포를 재거나, 응력을 낮춘다." />
          {tbl(['판정', '조건', '할 일'], [
            ['통과', '보인 결함 < 피로 한계 크기, 그리고 CT 한계 < 피로 한계 크기', '기록하고 다음 빌드와 견준다'],
            ['보류', 'CT 한계 > 피로 한계 크기', '안 보인 것이지 없는 것이 아니다. 해상도를 높이거나 피로 시험으로 확인한다'],
            ['불합격 후보', '보인 결함 > 피로 한계 크기', '결함 자리의 응력을 해석해 다시 계산한다. 응력이 낮은 자리면 살 수 있다'],
          ], ['w-[16%]', 'w-[44%]', ''])}
          <p className={P}>파괴인성 값을 쓸 때는 두께도 확인한다. 부품이 2.5·(KIC/σy)² 보다 얇으면 실제 저항은 KIC 보다 크게 나오므로, 이 계산은 안전 쪽으로 치우친다(17.4절). 계산: {tool('/tools?calc=crack', '임계 균열 크기')} · {tool('/tools?calc=kt', '응력 집중 Kt')}</p>

          <H3>12.4 응력비가 다른 피로 값 맞추기</H3>
          <p className={P}>피로 데이터시트를 비교할 때 강도보다 먼저 볼 것이 응력비 <F>R = σmin / σmax</F> 이다. 어떤 자료는 R = 0.1 의 <b>최대응력</b>으로, 어떤 자료는 R = −1 의 <b>응력진폭</b>으로 적는다. 같은 재료라도 앞의 숫자가 훨씬 커 보인다.</p>
          {eq('σa = σmax · (1 − R) / 2        σm = σmax · (1 + R) / 2', 'Goodman:  σa(R = −1) = σa / ( 1 − σm / σu )')}
          <p className={P}>기호: <F>σmax</F> 한 번의 반복에서 가장 큰 응력, <F>σmin</F> 가장 작은 응력, <F>σa</F> 응력진폭(두 값의 차이의 절반), <F>σm</F> 평균응력(두 값의 평균), <F>σu</F> 인장강도. Goodman 식은 평균응력이 있는 시험의 진폭을, 평균응력이 0 인 시험(R = −1)에서 같은 수명을 주는 진폭으로 옮기는 식이다.</p>
          <Step n={1} title="LPBF 자료: R = 0.1, 최대응력 600 MPa, 인장강도 1050 MPa (가정)" formula="σa = 600 × 0.9 / 2 = 270,   σm = 600 × 1.1 / 2 = 330" result="진폭은 270 MPa 다. 600 이 아니다" />
          <Step n={2} title="R = −1 로 옮긴다" formula="270 / ( 1 − 330 / 1050 )" result="약 394 MPa. 단조재의 R = −1 자료와는 이 숫자를 견준다" note="600 과 견줬다면 LPBF 재료가 1.5배 좋아 보였을 것이다." />
          <GuideFigure id="ex-ratio" caption="그림 · 자료에 적힌 600 MPa 가 견줄 수 있는 394 MPa 로 바뀌는 과정. (a) 최대응력 600 을 평균 330 과 진폭 270 으로 나눈다. (b) 시험한 점 ①과 인장강도를 잇는 직선을 평균이 0 인 세로축까지 늘리면 ②가 R = -1 로 옮긴 진폭이다." />
          <p className={P}>Goodman 은 직선이라 계산이 쉽고 대체로 안전 쪽이다. 단, <b>R = 0.1 자료를 R = −1 로 거꾸로 옮길 때</b>는 숫자를 크게 만들어 위험 쪽이 될 수 있다. 두 자료의 표면과 시험 횟수까지 같아야 비교가 뜻을 갖는다. 세 가지 보정선의 모양은 <Link href="/guide/ch7#7.1" className="text-accent hover:underline">7.1</Link>에 있다. 계산: {tool('/tools?calc=meanstress', '평균응력 보정')}</p>

          <Note tone="warn" title="Murakami 의 R 보정과 섞지 않는다">
            <p>12.2절의 식에도 R 항 [(1 − R)/2]^α 이 있고, Goodman 과 답이 다르다. HV 320, 인장강도 950 MPa 에서 R = 0.1 진폭 248 MPa 를 R = −1 로 옮기면 Murakami 는 248 / 0.45^0.258 = <b>305 MPa</b>, Goodman 은 248 / (1 − 303/950) = <b>364 MPa</b> 로 약 19 % 차이가 난다. 어느 쪽이 늘 맞는 것은 아니다. 파단면에서 결함이 시작점으로 보이면 Murakami 쪽이 그 상황을 겨냥한 식이고, 결함 정보 없이 매끈한 시편 자료를 견줄 때는 Goodman 이 보통이다. 정해지지 않으면 낮은 값을 쓰고, 쓴 식을 보고서에 적는다. 가장 확실한 길은 같은 R 로 시험하는 것이다.</p>
          </Note>

          <H3>12.5 빌드 시간과 비용 어림</H3>
          <p className={P}>비용을 묻기 전에 시간을 본다. LPBF 의 빌드 시간은 크게 두 덩어리다. <b>녹이는 시간</b>은 부피가, <b>분말을 까는 시간</b>은 층 수, 곧 높이가 정한다.</p>
          {eq('시간 = 부피 / (빌드레이트 × 레이저 수)  +  (높이 / 층 두께) × 층당 도포 시간')}
          <GuideFigure id="dc-buildtime" caption="그림 · 높이는 도포 시간을, 부피는 녹이는 시간을 정한다. 같은 부품을 눕히고 세우고, 한 판에 채우고, 레이저를 늘렸을 때의 하한 시간. 도포 10초는 가정이다." />
          <Step n={1} title="IN718 부품 100 cm³, 높이 60 mm, 층 40 µm" formula="녹이기 100000 / 4.2 = 6.6 h,   도포 1500층 × 10 s = 4.2 h" result="약 10.8 h" note="4.2 mm³/s 는 EOS NickelAlloy IN718 40 µm 세트의 데이터시트 값이다. 도포 10 s 는 가정이니 자기 장비에서 잰다. 다른 합금은 아래 표나 공급사 데이터시트의 build rate(volume rate)를 넣는다." />
          <Step n={2} title="같은 부품을 세워 높이가 300 mm 가 되면" formula="도포 7500층 × 10 s = 20.8 h" result="약 27.4 h. 부피는 그대로인데 시간이 2.5배다" />
          <Step n={3} title="한 판에 4개를 눕혀 놓으면" formula="녹이기 26.5 h + 도포 4.2 h = 30.6 h" result="개당 7.7 h. 도포 시간을 넷이 나눠 낸다" />
          {tbl(['합금 · 층 두께', '빌드레이트 (레이저 1대)', '장비'], [
            ['AlSi10Mg · 30 / 60 µm', '5.1 / 10.5 mm³/s', 'EOS M 290'],
            ['316L · 40 µm', '3.7 mm³/s', 'EOS M 290'],
            ['17-4PH · 40 µm', '3.3 mm³/s', 'EOS M 290'],
            ['1.2709 (MS1) · 40 µm', '4.2 mm³/s', 'EOS M 290'],
            ['Inconel 718 · 40 µm', '4.2 mm³/s', 'EOS M 290'],
            ['Ti-6Al-4V · 30 / 60 µm', '5 / 9 mm³/s', 'EOS M 290'],
            ['CuCrZr · 80 µm', '10.9 mm³/s', 'EOS M 400'],
          ], ['w-[36%]', 'w-[36%]', ''])}
          <p className="text-[11px] text-muted-foreground mt-1">EOS 데이터시트의 volume rate(2026-12 확인). 판과 장비에 따라 다르다 — AlSi10Mg 30 µm 는 4레이저 장비 자료에서 레이저당 7.4 mm³/s 다.</p>
          <p className={P}>여기서 나오는 판단은 셋이다. ① 높고 가는 부품은 레이저를 늘려도 별로 빨라지지 않는다. ② 낮고 넓은 부품은 판을 채울수록 싸진다. ③ 층을 두껍게 하면 두 항이 모두 줄지만 표면과 결함이 달라지므로 다른 파라미터 세트로 보고 다시 검증한다(13.1절).</p>
          <Note tone="info" title="이 시간은 하한이다">
            <p>윤곽과 스킨 스캔, 레이저의 헛걸음, 예열·냉각, 분말 회수, 열처리, 지지대 제거와 가공이 빠져 있다. 여러 레이저가 쉬지 않고 일한다고도 보았다. 배치를 견주는 데 쓰고, 견적은 장비 소프트웨어의 계산으로 받는다.</p>
          </Note>
          <p className={P}><b>시간에서 비용으로.</b> 부품 하나의 비용은 네 덩어리다.</p>
          {eq('부품당 비용 = ( 분말 kg × 분말 단가 + 시간 × 장비 시간 단가 + 판마다 드는 비용 ) / 한 판의 부품 수 + 부품마다 드는 비용')}
          <Step n={4} title="같은 IN718 부품 하나, 10.8 h (단가는 모두 연습용 가정)" formula="분말 0.90 kg × 13만 원 + 10.8 h × 10만 원/h + 판 30만 원 + 후처리 20만 원" result="약 170만 원. 장비 시간이 64 %, 분말은 7 % 다" note="분말 0.90 kg 은 부피 100 cm³ 에 IN718 의 밀도 8.19 g/cm³ 를 곱한 0.82 kg 에, 회수하지 못하는 분말 10 % 를 더한 값이다. 분말 값을 깎는 것보다 시간을 줄이는 편이 듣는다. 한 판에 여러 개를 채우면 판 비용과 도포 시간이 나뉜다." />
          <p className={P}>재료 상세의 원소재 단가는 봉·판 시세라 분말 값으로 쓰면 안 된다. 316L 봉은 kg 당 몇 달러지만 LPBF 분말은 10 kg 소량으로 살 때 kg 당 $35~68 이다(2026-12 공개 가격). 견적을 받을 때는 총액만 묻지 말고 이 네 덩어리로 나눠 달라고 한다. 계산: {tool('/tools?calc=partcost', 'LPBF 부품 비용 어림')}</p>
          <p className={P}>계산: {tool('/tools?calc=buildtime', '빌드 시간 어림')} · 빌드레이트와 에너지 밀도는 {tool('/tools?calc=window', 'LPBF 공정 지표')}</p>

          <H3>12.6 데이터시트 숫자 옮기기</H3>
          <p className={P}>두 데이터시트의 숫자가 다르면 재료가 다른 것인지 <b>적는 법이 다른 것인지</b>부터 가른다. 자주 걸리는 것은 넷이다.</p>
          <h4 className="text-sm font-bold text-foreground mt-3 mb-1">① 단위</h4>
          <p className={P}>미국 자료는 ksi·°F·ft·lbf 로 적는다. 1 ksi = 6.895 MPa, 1 ksi·√in = 1.099 MPa·√m, 1 ft·lbf = 1.356 J 이다. 온도 <b>차이</b>에는 32 를 빼지 않는다. "±25 °F"는 ±14 °C 이지 −4 °C 가 아니다. 규격의 최소값을 옮길 때는 반올림하다 요구를 낮추지 않게 한다. 130 ksi 는 896.3 MPa 이므로 "895 이상"으로 적으면 1.3 MPa 를 깎은 것이다. 계산: {tool('/tools?calc=unit', '단위 환산')}</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">② 연신율의 게이지 길이</h4>
          <p className={P}>인장 시편은 끊어지기 직전 한 곳이 잘록해지고(necking) 그 자리만 크게 늘어난다. 게이지가 짧으면 잘록한 부분의 몫이 커져 연신율이 크게 적힌다. ISO 2566 은 이 관계를 식으로 정했다.</p>
          {eq('A₂ = A₁ · ( r₁ / r₂ )ⁿ        r = L₀ / √S₀', 'n = 0.4 (탄소·저합금강)  ·  0.127 (오스테나이트강)')}
          <p className={P}>기호: <F>A</F> 연신율(%), <F>r</F> 게이지 비, <F>L₀</F> 게이지 길이(mm), <F>S₀</F> 시편 단면적(mm²). 아래 첨자 1 은 잰 쪽, 2 는 옮길 쪽이다. 둥근 시편의 게이지 길이를 지름의 몇 배로 잡았는지를 4D · 5D 처럼 적는다. ASTM E8 은 지름의 4 배(4D)를, ISO 6892-1 은 5 배(5D)를 쓰며, 5D 게이지에서 잰 연신율을 A5 라고 적는다.</p>
          <GuideFigure id="dc-gauge" caption="그림 · 같은 재료도 게이지가 길면 연신율이 낮게 적힌다. ISO 게이지(5D)에서 20 % 인 강을 다른 게이지로 옮긴 값. ASTM E8 의 4D 에서는 21.9 %, 10D 에서는 15.2 % 가 된다." />
          <Step n={1} title="저합금강: ASTM E8 둥근 시편(4D)에서 20 % 로 적혔다. ISO 의 A5 로는?" formula="r = 4.51 → 5.65,   20 × (4.51 / 5.65)^0.4" result="18.3 %. 요구가 'A5 ≥ 19 %'라면 통과가 아니다" />
          <p className={P}><b>쓸 수 있는 재료가 정해져 있다.</b> ISO 2566-1 은 인장강도 300–700 MPa 의 탄소·저합금강을 열간압연·Normalizing·Annealing 한 상태에서, ISO 2566-2 는 450–750 MPa 의 오스테나이트강을 Solution treatment 한 상태에서만 다룬다. Quenching + Tempering 강, 냉간압연강, 알루미늄·티타늄·니켈 합금은 범위 밖이다. LPBF 재료도 그 범위에서 확인된 것이 아니다. 이때는 환산하지 말고 <b>같은 게이지로 다시 잰다</b>. 계산: {tool('/tools?calc=elongation', '연신율 게이지 길이')}</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">③ 전기전도도와 열전도도</h4>
          <p className={P}>금속에서는 전자가 전기와 열을 함께 나른다. 그래서 전기전도도를 알면 열전도도를 어림할 수 있다(Wiedemann–Franz 법칙). 열전도도 측정은 비싸고 느리지만 와전류 전도도계는 표면에 대면 몇 초에 끝난다. 알루미늄·구리 LPBF 부품의 열처리가 제대로 됐는지 볼 때 특히 쓸모 있다.</p>
          {eq('k ≈ L · σ · T        L = 2.44 × 10⁻⁸ W·Ω/K²,  100 %IACS = 58.0 MS/m')}
          <p className={P}>기호: <F>k</F> 열전도도(W/m·K), <F>L</F> Lorenz 수, <F>σ</F> 전기전도도(S/m, 이 절에서만 응력이 아니다), <F>T</F> 절대온도(K). %IACS 는 Annealing(풀림)한 표준 구리의 전기전도도를 100 으로 둔 비율이다.</p>
          <GuideFigure id="dc-conductivity" caption="그림 · 알루미늄·구리는 전자만으로 열전도도가 설명된다. 이 앱에 실린 재료의 전기전도도와 열전도도. 검은 선이 위 식(20 °C)이다. 스테인리스·티타늄·니켈 합금은 격자가 나르는 열이 더해져 대부분 선 위로 뜬다." />
          <Step n={1} title="EOS AlSi10Mg T6: 44 %IACS 로 적혀 있다" formula="σ = 0.44 × 58.0 = 25.5 MS/m,   k = 2.44×10⁻⁸ × 25.5×10⁶ × 293" result="약 183 W/m·K. 데이터시트의 측정값은 155–165 W/m·K 로 이보다 10–15 % 낮다" note="측정값 ÷ 식의 값은 이 예에서 0.85~0.90 이다. 알루미늄 전체의 가운데값은 아래 표의 0.95 이므로, 어림할 때는 0.95 를 곱하고 10 % 쯤 틀릴 수 있다고 본다." />
          {tbl(['금속', '실제 열전도도 ÷ 식의 값 (가운데값)', '쓰는 법'], [
            ['알루미늄 합금', '0.95', '어림에 쓸 수 있다'],
            ['구리 합금 (Cu-Ni 제외)', '1.02', '어림에 쓸 수 있다'],
            ['오스테나이트 스테인리스', '1.68', '쓰지 않는다'],
            ['티타늄 합금', '1.61', '쓰지 않는다'],
            ['니켈·코발트 합금', '2.05', '쓰지 않는다'],
          ], ['w-[30%]', 'w-[40%]', ''])}
          <p className="text-[11px] text-muted-foreground mt-1">이 앱에 실린 재료 가운데 두 값이 모두 핸드북·측정 등급인 것으로 계산했다. 계산: {tool('/tools?calc=conductivity', '전기·열전도도')}</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">④ 경도 눈금</h4>
          <p className={P}>HRC·HB·HV 사이의 환산표(ASTM E140)는 재료군마다 따로 있다. 강의 표로 티타늄이나 니켈 합금을 옮기면 틀린다. 계산: {tool('/tools?calc=hardness', '경도 변환')} (비오스테나이트 강 전용), 설명은 <Link href="/guide/ch9" className="text-accent hover:underline">Ch.9</Link></p>

          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">SI ↔ Imperial 빠른 변환</h4>
          <p className="text-sm leading-relaxed">탐색기 오른쪽 위의 <b>SI / Imperial</b> 단추를 누르면 표시 단위가 바뀐다. 아래 표는 다른 자료와 견줄 때 자주 쓰는 환산이다. 표에 없는 값은 <Link href="/tools?calc=unit" className="text-accent hover:underline">단위 환산</Link> 도구로 옮긴다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold">SI</th><th className="p-2 font-semibold">변환</th><th className="p-2 font-semibold">Imperial</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px] font-mono">
                <tr><td className="p-2">1 MPa</td><td className="p-2 text-muted-foreground">×0.14504</td><td className="p-2">≈ 0.145 ksi</td></tr>
                <tr><td className="p-2">1 GPa</td><td className="p-2 text-muted-foreground">×145.04</td><td className="p-2">≈ 145 ksi · 0.145 Msi</td></tr>
                <tr><td className="p-2">σy 250 MPa</td><td className="p-2 text-muted-foreground">×0.145</td><td className="p-2">≈ 36.3 ksi</td></tr>
                <tr><td className="p-2">E 200 GPa</td><td className="p-2 text-muted-foreground">×0.145</td><td className="p-2">≈ 29 Msi</td></tr>
                <tr><td className="p-2">1 °C</td><td className="p-2 text-muted-foreground">×1.8 + 32</td><td className="p-2">°F</td></tr>
                <tr><td className="p-2">600 °C</td><td className="p-2 text-muted-foreground">×1.8 + 32</td><td className="p-2">≈ 1112 °F</td></tr>
                <tr><td className="p-2">1 g/cm³</td><td className="p-2 text-muted-foreground">×0.03613</td><td className="p-2">≈ 0.0361 lb/in³</td></tr>
                <tr><td className="p-2">ρ 7.85 g/cm³ (강)</td><td className="p-2 text-muted-foreground">×0.0361</td><td className="p-2">≈ 0.283 lb/in³</td></tr>
                <tr><td className="p-2">1 W/m·K</td><td className="p-2 text-muted-foreground">×0.578</td><td className="p-2">≈ 0.578 BTU/(h·ft·°F)</td></tr>
                <tr><td className="p-2">1 J/kg·K</td><td className="p-2 text-muted-foreground">×0.000239</td><td className="p-2">≈ 0.239×10⁻³ BTU/(lb·°F)</td></tr>
                <tr><td className="p-2">1 MPa·√m (KIC)</td><td className="p-2 text-muted-foreground">×0.91</td><td className="p-2">≈ 0.91 ksi·√in</td></tr>
              </tbody>
            </table>
          </div>

          <H3>12.7 질문에서 도구로</H3>
          {tbl(['지금 드는 질문', '도구', '답을 믿으려면'], [
            ['이 금속을 무엇으로 바꿀 수 있나', tool('/tools?calc=match', 'LPBF 대체 후보 비교'), '상세 화면에서 값의 출처를 확인한다'],
            ['이 레이저 조건이면 잘 붙나', tool('/tools?calc=window', 'LPBF 공정 지표'), '용융풀 폭·깊이를 자기 장비에서 잰다'],
            ['찍는 데 얼마나 걸리나', tool('/tools?calc=buildtime', '빌드 시간 어림'), '도포 시간과 지지대 부피를 넣는다'],
            ['얼마나 드나', tool('/tools?calc=partcost', 'LPBF 부품 비용 어림'), '업체 견적의 단가로 바꿔 넣는다'],
            ['업체에 무엇을 물어야 하나', <Link href="/guide/ch13#13.9" className="text-accent hover:underline">13.9 의 질문표</Link>, '값이 나온 장비·층 두께·상태를 문서로 받는다'],
            ['시편 5개로 합격이라 해도 되나', tool('/tools?calc=stats', '시편 통계와 합격 판정'), '한 방향·한 상태의 값만 넣는다'],
            ['상대밀도가 정말 99.8 % 인가', tool('/tools?calc=archimedes', '아르키메데스 밀도'), '기준 밀도와 물 온도를 적는다'],
            ['이 기공이면 피로를 견디나', tool('/tools?calc=defect', '결함 크기 → 피로한도'), '가장 큰 결함을 넣는다'],
            ['이 균열은 갑자기 깨지나, CT 로 보이나', tool('/tools?calc=crack', '임계 균열 크기'), '같은 방향의 파괴인성을 쓴다'],
            ['R 이 다른 피로 값을 견주고 싶다', tool('/tools?calc=meanstress', '평균응력 보정'), '표면과 시험 횟수가 같은지 본다'],
            ['구멍·모서리 응력이 얼마나 되나', <>{tool('/tools?calc=kt', '응력 집중 Kt')} · {tool('/tools?calc=mohr', 'Mohr 원')}</>, '형상이 복잡하면 해석으로 넘어간다'],
            ['두 데이터시트의 숫자가 다르다', <>{tool('/tools?calc=unit', '단위')} · {tool('/tools?calc=elongation', '연신율')} · {tool('/tools?calc=conductivity', '전도도')} · {tool('/tools?calc=hardness', '경도')}</>, '식마다 쓸 수 있는 재료를 지킨다'],
          ], ['w-[36%]', 'w-[32%]', ''])}

          <H3>12.8 처음부터 끝까지 — 실제 질문 여섯 개</H3>
          <p className={P}>앞 절의 방법을 이어 붙이면 판단이 어떻게 흘러가는지 보여 주는 예다. 부품과 요구값은 꾸민 것이고, 재료 값은 이 앱과 규격에서, 계산은 도구에서 가져왔다. 여섯 개 모두 답이 '이 재료를 쓴다' 한마디로 끝나지 않는다. <b>무엇을 더 확인해야 하는지</b>까지가 결론이다.</p>
          {tbl(['예', '질문', '갈림길'], [
            ['A', '17-4PH H1025 축을 LPBF 로', '숫자는 넘는데 열처리 상태가 다르다'],
            ['B', '7075-T6 브래킷을 LPBF 로', '규격 최소값 하나가 모자란다'],
            ['C', '금형 인서트에 냉각 유로를 넣기', '너무 단단해도 탈락이다'],
            ['D', '전류가 흐르는 구리 부품', '전도도와 강도를 함께 가질 수 없다'],
            ['E', 'CT 에서 기공이 보였다', '보인 결함과 안 보이는 결함을 따로 판정한다'],
            ['F', '1개, 4개, 20개일 때 비용', '수량에 따라 답이 뒤집힌다'],
          ], ['w-[8%]', 'w-[42%]', ''])}

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 A. 17-4PH H1025 축을 LPBF 로 바꿀 수 있나</h4>
          <Step n={1} title="요구값을 규격 최소값으로 적는다" formula="AMS 5643 H1025: 항복 1000 · 인장 1070 MPa · 연신 12 %" result="도면의 경도 35 HRC 는 약 345 HV 다" />
          <Step n={2} title="LPBF 17-4PH 와 견준다" result="H900 상태는 항복 1285 · 인장 1425 MPa · 연신 13 % 로 셋 다 넘는다. H1025 로 처리한 LPBF 자료는 이 앱에 없다" />
          <Step n={3} title="왜 H1025 였는지 되묻는다" result="H1025 는 강도를 내주고 인성과 응력부식 저항을 얻는 상태다. 강도가 넘는다고 H900 으로 바꾸면 그 까닭을 잃는다" note="도구의 '통과'는 적어 넣은 요구만 본다. 인성을 적지 않으면 인성은 보지 않는다." />
          <p className={P}><b>결론</b>: LPBF 17-4PH 를 Condition A 뒤 552 °C·4 h 로 처리하고(<Link href="/guide/ch14#14.5" className="text-accent hover:underline">14.5</Link>), 같은 배치의 증인 시편으로 인장·충격을 확인하는 조건으로 진행한다.</p>

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 B. 7075-T6 브래킷의 후보는 무엇인가</h4>
          <Step n={1} title="같은 이름부터 찾지 않는다" result="7075 를 그대로 찍으면 굳으면서 갈라진다. AM 용으로 설계한 알루미늄에서 찾는다" />
          <Step n={2} title="규격 최소값과 밀도로 거른다" formula="ASTM B211 7075-T6: 항복 455 · 인장 531 MPa · 연신 7 %,  밀도 ≤ 3.0" result="모두 넘는 LPBF 상태는 없다. 가장 가까운 것은 Aging 한 Scalmalloy 로 항복 490 · 연신 13.1 % 는 넘고 인장 520 MPa 가 2 % 모자란다" />
          <Step n={3} title="인장강도가 정말 필요한 요구인지 본다" result="브래킷이 항복이나 처짐으로 정해졌다면 520 은 문제가 아니다. 응력부식을 걱정해 T73 으로 바꾸려던 부품이라면 견줄 값은 항복 430 · 인장 505 · 연신 13 % 이고, Scalmalloy 가 셋 다 넘는다" />
          <p className={P}><b>결론</b>: 인장 531 MPa 의 근거를 설계자에게 묻고, 항복 기준이면 Scalmalloy(325 °C·4 h Aging)로 진행한다. 진동을 받는 자리면 12.2절과 12.3절로 피로를 따로 본다.</p>

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 C. H13 금형 인서트에 굽은 냉각 유로를 넣고 싶다</h4>
          <Step n={1} title="경도를 범위로 적는다" formula="44 ~ 48 HRC → 434 ~ 484 HV" result="금형은 무르면 닳고 단단하면 갈라진다. 위쪽 한계도 요구값이다" />
          <Step n={2} title="같은 합금의 LPBF 상태를 본다" result="LPBF H13 은 As-built 와 열처리 상태 모두 555~566 HV 로 위쪽 한계를 넘는다. 아래쪽만 넣으면 모두 통과로 보인다" />
          <Step n={3} title="경도를 낮출 길을 찾는다" result="재래 H13 은 605 °C Tempering 에서 44 HRC(434 HV)가 된다. LPBF 도 Tempering 을 580~650 °C 로 올려 맞추고 시편으로 확인한다" note="마레이징강 M300 은 찍기 쉽지만 열전도도가 20 W/m·K 로 H13(28.6)보다 낮고 쓸 수 있는 온도도 480 °C 로 낮다. 냉각이 목적이고 뜨거운 금속이 닿는 자리라면 H13 이 유리하다." />
          <p className={P}><b>결론</b>: LPBF H13 에 높은 Tempering 을 주는 쪽으로 간다. H13 은 찍는 동안 갈라지기 쉬우므로 예열 조건과 균열 검사 결과를 업체에 먼저 묻는다. 유로 안쪽은 다듬기 어려우니 단면 시편으로 거칠기와 균열을 본다.</p>

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 D. 80 %IACS 가 필요한 구리 부품</h4>
          <Step n={1} title="전도도를 열전도도로 옮긴다" formula="k ≈ 2.44×10⁻⁸ × 0.80 × 58.0×10⁶ × 293" result="약 332 W/m·K. 구리 합금은 이 어림이 잘 맞는다(12.6절)" />
          <Step n={2} title="LPBF CuCrZr 의 상태를 견준다" result="As-built 는 95 W/m·K 로 탈락한다. 475~500 °C Aging 은 항복 510 MPa 로 강하지만 315 W/m·K 라 모자라고, 전도도를 앞세운 열처리는 352 W/m·K 에 항복 205 MPa 다" />
          <Step n={3} title="열처리 온도를 고른다" result="EOS 의 직접 Aging 은 550 °C·3 h 에서 88 %IACS·항복 230~255 MPa, 490 °C·1 h 에서 76 %IACS·항복 495~510 MPa 다. 80 %IACS 를 지키려면 550 °C 쪽이다" note="같은 550 °C·3 h 라도 장비가 다르면 항복이 210 MPa 인 자료도 있다. 요구가 220 MPa 라면 장비까지 정해야 한다." />
          <p className={P}><b>결론</b>: 항복 200 MPa 안팎이면 CuCrZr 을 550 °C·3 h 로 직접 Aging 한다. 항복 400 MPa 도 필요하면 한 상태로는 안 되므로 단면을 키우거나 요구를 나눈다. 납품 검사는 와전류 전도도와 경도를 짝으로 잰다.</p>

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 E. 표면 바로 아래에 지름 120 µm 기공이 보였다</h4>
          <Step n={1} title="결함을 √area 로 바꾼다" formula="0.89 × 120 = 107 µm.  Ti-6Al-4V, 340 HV, R = 0.1, 필요한 응력진폭 280 MPa" result="견디는 진폭은 242 MPa 로 280 에 못 미친다" note="기공만의 넓이로 계산한 값이다. 표면까지 남은 살을 넓이에 넣으면 √area 가 더 커져 견디는 진폭은 이보다 낮아지므로 결론은 바뀌지 않는다." />
          <Step n={2} title="얼마나 작아야 하나" formula="√area = [ 1.41 × 460 × 0.45^0.26 / 280 ]⁶" result="44 µm (둥근 기공으로 지름 약 50 µm)" />
          <Step n={3} title="다른 부품은 CT 로 거를 수 있나" formula="voxel 25 µm × 3" result="지름 75 µm 부터 믿을 수 있다. 지름 50~75 µm 의 결함은 있어도 모른다" note="voxel 은 CT 영상을 이루는 작은 정육면체 한 칸이다. 결함이 세 칸은 차지해야 잡음과 가를 수 있다." />
          <p className={P}><b>결론</b>: 이 부품은 그 자리의 실제 응력진폭이 242 MPa 이하임을 해석으로 보이지 못하면 불합격이다. 나머지 부품도 '기공이 안 보였다'만으로 합격시키지 않는다. 중요한 부위만 더 작은 voxel 로 다시 찍거나, HIP 와 표면 가공을 더하거나, 단면을 키워 응력을 낮춘다.</p>

          <h4 className="text-sm font-bold text-foreground mt-5 mb-1">예 F. 절삭 120만 원짜리 티타늄 부품, 몇 개부터 LPBF 가 싼가</h4>
          <p className={P}>Ti-6Al-4V 100 cm³, 눕힌 높이 60 mm, 층 30 µm, 5 mm³/s, 도포 10 s. 분말 18만 원/kg, 장비 10만 원/h, 판 30만 원, 부품마다 후처리 20만 원으로 가정했다.</p>
          {tbl(['한 판의 수', '녹일 부피', '빌드 시간', '부품 하나', '절삭과 견주면'], [
            ['1개', '100 cm³', '11.1 h', '약 170만 원', '41 % 비싸다'],
            ['4개', '400 cm³', '27.8 h', '약 106만 원', '12 % 싸다'],
            ['20개', '2000 cm³', '116.7 h', '약 89만 원', '26 % 싸다'],
          ], ['w-[16%]', 'w-[18%]', 'w-[18%]', 'w-[22%]', ''])}
          <p className={P}><b>결론</b>: 서너 개부터 뒤집힌다. 다만 4개일 때의 차이는 14만 원뿐이라 HIP 이나 가공이 하나만 늘어도 사라진다. 20개가 판에 다 들어가는지, 116시간 동안 장비를 비울 수 있는지도 함께 본다. 그 시간 안에 한 번 실패하면 스무 개를 모두 잃는다.</p>
          <p className={P}>측정 쪽의 예는 따로 있다. 시편 6개로 합격을 말하는 법은 <Link href="/guide/ch18#18.1" className="text-accent hover:underline">18.1</Link>, 분말 성적서를 읽는 법은 <Link href="/guide/ch16#16.7" className="text-accent hover:underline">16.7</Link>, 부러진 부품의 원인을 가르는 법은 <Link href="/guide/ch18#18.4" className="text-accent hover:underline">18.4</Link>, 열처리 사양을 옮기는 법은 <Link href="/guide/ch14#14.7" className="text-accent hover:underline">14.7</Link>에 있다.</p>

          <H3>12.9 출처</H3>
          <ul className={UL}>
            <li>결함과 피로: Y. Murakami, <i>Metal Fatigue: Effects of Small Defects and Nonmetallic Inclusions</i> · 식과 범위 정리 <ExtLink href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8383831/">PMC8383831</ExtLink> · LPBF Ti-6Al-4V 적용 <ExtLink href="https://www.mdpi.com/2075-4701/11/6/964">Metals 2021, 11, 964</ExtLink></li>
            <li>CT 한계: A. du Plessis 외, <ExtLink href="https://dx.doi.org/10.1089/3dp.2018.0060">3D Printing and Additive Manufacturing 5(3), 2018</ExtLink></li>
            <li>평균응력: <i>Shigley's Mechanical Engineering Design</i> · 파괴인성 시험 조건 ASTM E399</li>
            <li>12.8절의 규격 값: AMS 5643 · ASTM B211 최소값은 도구의 '규격 최소값' 출처와 같다. CuCrZr 의 직접 Aging 은 EOS CopperAlloy CuCrZr 데이터시트(M 400, 80 µm)</li>
            <li>빌드레이트: EOS 재료별 공정 데이터시트 — <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/stainlesssteel/pds-eos-stainlesssteel-17-4ph-eos-m-290-40um">17-4PH</ExtLink> · <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/stainlesssteel/pds-eos-stainlesssteel-316l-4404-eos-m-290-40um">316L</ExtLink> · <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/aluminium/pds-eos-aluminium-alsi10mg-eos-m-290-30um">AlSi10Mg</ExtLink> · <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/titanium/pds-eos-titanium-ti64-eos-m-290-60um">Ti64</ExtLink> · <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/toolsteel/pds-eos-maragingsteel-ms1-eos-m-290-40um">MS1</ExtLink> · <ExtLink href="https://www.eos.info/metal-solutions/data-sheets/copper/pds-eos-copperalloy-cucrzr-eos-m-400-80um">CuCrZr</ExtLink></li>
            <li>연신율: <ExtLink href="https://cdn.standards.iteh.ai/samples/81245/4918d8cc73464179a768743877577d45/ISO-2566-1-2021.pdf">ISO 2566-1:2021</ExtLink> · <ExtLink href="https://cdn.standards.iteh.ai/samples/81246/3c29a9f334c04f4a9daa557a2b374fc6/ISO-2566-2-2021.pdf">ISO 2566-2:2021</ExtLink> (공개된 앞부분에서 확인)</li>
            <li>허용 하한 계수: <ExtLink href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc263.htm">NIST e-Handbook 7.2.6.3</ExtLink></li>
            <li>전도도: EOS AlSi10Mg T6 데이터시트 · Lorenz 수 2.44×10⁻⁸ W·Ω/K² (Sommerfeld 값)</li>
          </ul>
  </>);
}
