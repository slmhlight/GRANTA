/* Guide ch1 — 물성 사전. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, PropCard } from '../components';
import { SvgStressStrain, IconYield, IconUTS, IconElongation, IconE, IconHardness, IconFatigue, IconDensity, IconCTE, IconK, IconMaxTemp } from '../svgs';

export default function ch1Body() {
  return (<>
          <p className="leading-relaxed text-foreground/90">
            재료 데이터베이스에는 <F>MPa</F>, <F>GPa</F>, <F>%</F> 같은 숫자가 잔뜩 있습니다. 각 물성이 무엇을 뜻하는지 <b>먼저 감을 잡고</b> 시작합시다.
          </p>

          {/* 핵심 도식: 응력-변형률 곡선 — 한 그림으로 σy/UTS/연신율/E 모두 보기 */}
          <div className="rounded-lg border border-border bg-card p-3 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">📊 핵심 그림 — 응력-변형률 곡선 한 장</p>
            <div className="h-[240px]"><SvgStressStrain /></div>
            <p className="text-[12px] text-muted-foreground mt-2 leading-relaxed">
              인장 시험으로 얻는 이 한 곡선에 <span className="text-emerald-600 font-bold">σy</span>·<span className="text-violet-600 font-bold">UTS</span>·<span className="text-sky-600 font-bold">연신율</span>·<span className="text-amber-600 font-bold">E(탄성 영역의 기울기)</span>가 모두 들어 있습니다. 아래 카드들은 각각의 의미와 일반 범위, 그리고 어떤 규격으로 재며 무엇이 숫자를 바꾸는지를 따로 풍니다. 두 재료의 숫자를 견줄 때는 값보다 <b>같은 조건에서 잰 것인지</b>를 먼저 보세요.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <PropCard
              propKey="yield_strength"
              name="항복강도 σy"
              unit="MPa"
              icon={<IconYield />}
              intuition="이 응력을 넘으면 영구 변형(소성). 클립을 살짝 구부리면 다시 펴지지만(탄성), 세게 구부리면 안 돌아오죠(소성) — 그 경계점."
              useFor="‘하중을 받아도 변형되면 안 된다’는 가장 흔한 강도 기준."
              range="알루미늄 100~500 · 강 250~1500 · 티타늄 800~1100 · 폴리머 30~100"
            />
            <PropCard
              propKey="uts"
              name="인장강도 UTS"
              unit="MPa"
              icon={<IconUTS />}
              intuition="끊어지기 직전 최대 응력. σy가 ‘변하기 시작’ 이라면 UTS는 ‘파단 직전’."
              useFor="파단 안전여유 확인, 취성 재료 평가, 안전계수 산정."
              range="보통 σy의 1.1~1.5배"
            />
            <PropCard
              propKey="elongation"
              name="연신율"
              unit="%"
              icon={<IconElongation />}
              intuition="끊어질 때까지 늘어난 비율 = 연성. 낮으면 취성(갑자기 깨짐). 알루미늄 캔이 잘 찌그러지는 건 연성 덕분."
              useFor="충격 흡수, 성형/굽힘, 취성 파괴 회피."
              range="취성 세라믹 < 1 · 일반 금속 8~30 · 폴리머 50~500"
            />
            <PropCard
              propKey="modulus"
              name="탄성계수 E"
              unit="GPa"
              icon={<IconE />}
              intuition="‘뻣뻣함(강성)’. 같은 하중에서 얼마나 적게 휘는가. 고무는 작고, 강철은 크다."
              useFor="처짐 제한, 진동·고유진동수, 정밀도."
              range="고무 0.01 · 폴리머 1~5 · 알루미늄 70 · 티타늄 115 · 강 200 · 텅스텐 410"
            />
            <PropCard
              propKey="hardness"
              name="경도 HV"
              unit="HV"
              icon={<IconHardness />}
              intuition="국부 압입 저항. ‘긁힘·찍힘에 강한 정도’. 대략 마모·표면 강도의 지표."
              useFor="베어링/기어 표면, 마모 부품."
              range="알루미늄 30~150 · 강 150~700 · 공구강 700~"
            />
            <PropCard
              propKey="fatigue_strength"
              name="피로강도"
              unit="MPa"
              icon={<IconFatigue />}
              intuition="반복 하중(매번 같은 방향·반대 방향)에 견디는 응력 한계. 정적 강도보다 훨씬 낮음."
              useFor="회전·진동·반복 하중 부품 (샤프트·스프링·임펠러)."
              range="대략 UTS의 0.3~0.55. 알루미늄은 명확한 한도 없음(주의)"
            />
            <PropCard
              propKey="fracture_toughness"
              name="파괴인성 KIC"
              unit="MPa√m"
              icon={<IconUTS />}
              intuition="균열이 있을 때 버티는 힘. 강도가 높아도 이 값이 낮으면 작은 균열에서 한꺼번에 갈라진다."
              useFor="압력용기·항공 구조처럼 균열이 치명적인 부품. 어느 크기의 결함까지 허용할지 정한다."
              range="세라믹 3~5 · 7075-T6 23 · Ti-6Al-4V 55~110 · 조질강 100~200"
            />
            <PropCard
              propKey="density"
              name="밀도 ρ"
              unit="g/cm³"
              icon={<IconDensity />}
              intuition="단위 부피당 무게. 경량화의 분모."
              useFor="‘비강도(σy/ρ)’ · ‘비강성(E/ρ)’ 같은 조합으로 경량화."
              range="폴리머 1~1.4 · 알루미늄 2.7 · 티타늄 4.5 · 강 7.8 · 텅스텐 19"
            />
            <PropCard
              propKey="thermal_expansion"
              name="열팽창계수 CTE"
              unit="10⁻⁶/K"
              icon={<IconCTE />}
              intuition="온도 1 °C 오르면 늘어나는 비율. 끼워맞춤·기차레일 틈·정밀 측정 등에서 결정적."
              useFor="열응력, 끼워맞춤, 치수 안정성. ‘끼워맞춤 부품의 가공이 어렵다’ 보통 CTE 미스매치."
              range="Invar 1.3 (정밀) · 강 12 · 알루미늄 23 · 폴리머 50~150"
            />
            <PropCard
              propKey="thermal_conductivity"
              name="열전도도 k"
              unit="W/m·K"
              icon={<IconK />}
              intuition="열이 얼마나 잘 흐르는가. 구리는 빠르고, 폴리머는 거의 안 흐름."
              useFor="히트싱크, 금형, 단열재."
              range="단열 폴리머 0.2 · 강 50 · 알루미늄 240 · 구리 400"
            />
            <PropCard
              propKey="max_service_temp"
              name="최대사용온도"
              unit="°C"
              icon={<IconMaxTemp />}
              intuition="장시간 사용 가능한 온도 상한. 잠깐은 더 견딜 수 있어도 ‘연속’ 사용은 여기까지."
              useFor="고온 부품(배기·터빈·열교환기)."
              range="폴리머 60~250 · 알루미늄 150 · 강 450 · Ni 초합금 800~1100"
            />
            <PropCard
              propKey="specific_heat"
              name="비열 cp"
              unit="J/kg·K"
              icon={<IconK />}
              intuition="1 kg 을 1 °C 데우는 데 드는 열. 가벼운 원자로 된 금속일수록 크다."
              useFor="승온 시간, 용접 입열, 열을 잠깐 받아 두는 부품."
              range="텅스텐 130 · 구리 385 · 강 480 · 티타늄 526 · 알루미늄 900 · 폴리머 1500"
            />
            <PropCard
              propKey="melting_point"
              name="녹는점 (고상선 · 액상선)"
              unit="°C"
              icon={<IconMaxTemp />}
              intuition="합금은 한 온도가 아니라 구간에서 녹는다. 고상선에서 녹기 시작해 액상선에서 다 녹는다."
              useFor="열처리·HIP 온도의 상한은 고상선. 주조·용접·LPBF 의 굳는 폭."
              range="알루미늄 합금 480~660 · 구리 1083 · Ni 초합금 1260~1450 · 강 1420~1520 · 텅스텐 3410"
            />
            <PropCard
              propKey="poisson_ratio"
              name="푸아송비 ν"
              unit="단위 없음"
              icon={<IconE />}
              intuition="당겼을 때 옆이 줄어드는 비율. 1 % 늘리면 금속은 옆이 0.3 % 쯤 줄어든다."
              useFor="유한요소 해석, 넓은 판의 굽힘, 붙은 재료의 열응력, 접촉 응력."
              range="강 0.29 · 니켈 합금 0.30 · 알루미늄 0.33 · 티타늄 0.34 · 폴리머 0.4"
            />
            {/* H6 W3-6 — 표에는 나오는데 카드가 없던 물성 4종 (전기전도도 1038·충격강도 911·Tg 133·HDT 37 재료) */}
            <PropCard
              propKey="electrical_conductivity"
              name="전기전도도 %IACS"
              unit="%IACS"
              icon={<IconK />}
              intuition="전류가 얼마나 잘 흐르는가. 순동을 100 %로 놓은 상대값. 금속은 전기가 잘 통하면 열도 잘 통한다."
              useFor="도체·부스바·용접 전극·금형 냉각. 알루미늄 합금은 와전류로 열처리 상태를 비파괴 확인."
              range="순동 101 · 알루미늄 61 · CuCrZr 82 · 황동 28 · 스테인리스 2.4"
            />
            <PropCard
              propKey="impact_strength"
              name="충격강도"
              unit="J (샤르피)"
              icon={<IconFatigue />}
              intuition="노치를 판 시편을 ‘빠르게’ 때려 부술 때 먹는 에너지. 천천히 당기면 늘어나던 재료도 순간 하중엔 깨질 수 있다."
              useFor="저온·충격 하중 부품. 규격은 보통 ‘-40 °C 27 J’처럼 온도와 함께 요구."
              range="온도·노치에 크게 좌우 — 값만 비교하면 안 되고 시험 조건을 함께 본다"
            />
            <PropCard
              propKey="glass_transition_temp"
              name="유리전이온도 Tg"
              unit="°C"
              icon={<IconMaxTemp />}
              intuition="폴리머 사슬이 움직이기 시작하는 온도. 녹는 게 아니라 ‘물러지는’ 지점으로, 강성이 수백 배 급락한다."
              useFor="폴리머 사용 온도 1차 판단. 비정질은 Tg 아래에서만, 반결정은 Tg 위에서도 결정부가 버틴다."
              range="PE −120 · PP −10 · PC 147 · PEEK 143 · PEI 217"
            />
            <PropCard
              propKey="hdt_182"
              name="열변형온도 HDT"
              unit="°C"
              icon={<IconMaxTemp />}
              intuition="정해진 굽힘 하중에서 규정만큼 처지는 온도. 물리적 전이가 아니라 ‘이만큼 하중을 여기까지 버티더라’는 실무 기준."
              useFor="폴리머 1차 스크리닝, 도장 건조·리플로우 등 짧은 고온 공정 통과 여부."
              range="하중(1.82 vs 0.45 MPa)을 빼고 비교하면 무의미 — 이 앱은 1.82 MPa 기준"
            />
          </div>
          <Note tone="tip">
            <b>한 줄 요약.</b> 변형 = <F>E</F> · 영구변형 시작 = <F>σy</F> · 파단 = <F>UTS</F> · 늘어나는 정도 = 연신율 · 반복하중 = 피로강도. 나머지 물리 물성은 “열·전기·치수” 카테고리.
          </Note>
  </>);
}
