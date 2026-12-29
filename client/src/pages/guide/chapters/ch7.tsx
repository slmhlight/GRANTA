/* Guide ch7 — 피로 · 노치 · 균열 · 고온 수명. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { F, Note, ExtLink, H3, Step } from '../components';
import { P, sec, tool } from '../blocks';
import { GuideFigure } from '../guide-figures';

export default function ch7Body() {
  return (<>
          <H3>7.1 반복하중 — Basquin 식 + Goodman diagram</H3>
          <p className="text-sm leading-relaxed">정적 σy 만으로는 회전축·임펠러·스프링 같이 반복 하중 받는 부품 설계 불가. <b>S-N 곡선</b>이 사이클 수 N 에 따른 허용 응력진폭 σ_a 를 줍니다.</p>
          {/* R68 — S-N 곡선 도식 */}
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">📈 S-N 곡선 — Basquin 식 (log-log)</p>
            <svg viewBox="0 0 480 220" className="w-full min-w-[460px] h-auto">
              {/* axes */}
              <line x1="50" y1="180" x2="460" y2="180" stroke="oklch(0.4 0.04 250)" />
              <line x1="50" y1="20" x2="50" y2="180" stroke="oklch(0.4 0.04 250)" />
              {/* gridlines — R209 B-2: knee 가 10⁶ 에 오도록 축을 10²~10⁷ 로. (이전 10¹~10⁶ 에서 knee 가 10⁴ 로 그려져 본문/라벨 10⁶ 과 2 decade 어긋남) */}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <g key={i}>
                  <line x1={50 + i * 80} y1="20" x2={50 + i * 80} y2="180" stroke="oklch(0.92 0.012 250)" />
                  <text className="svg-text-bg-sm" x={50 + i * 80} y="195" textAnchor="middle" fontSize="10" fill="oklch(0.5 0.04 250)">10{['²', '³', '⁴', '⁵', '⁶', '⁷'][i]}</text>
                </g>
              ))}
              {/* Steel curve (with endurance limit) — knee at x=370 (10⁶) */}
              <path d="M 50 30 L 370 110 L 460 110" fill="none" stroke="oklch(0.55 0.12 220)" strokeWidth="2.5" />
              <text className="svg-text-bg-sm" x="460" y="101" textAnchor="end" fontSize="11" fill="oklch(0.45 0.12 220)" fontWeight="bold">강·Ti (σf 한계)</text>
              {/* Al curve (no endurance limit, continues down) */}
              <path d="M 50 50 L 460 150" fill="none" stroke="oklch(0.55 0.12 30)" strokeWidth="2.5" />
              <text className="svg-text-bg-sm" x="460" y="169" textAnchor="end" fontSize="11" fill="oklch(0.45 0.12 30)" fontWeight="bold">Al (한계 없음)</text>
              {/* Endurance limit dashed line at 10⁶ */}
              <line x1="370" y1="110" x2="370" y2="180" stroke="oklch(0.55 0.12 220)" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
              <text className="svg-text-bg-sm" x="370" y="208" textAnchor="middle" fontSize="9" fill="oklch(0.45 0.12 220)">N = 10⁶ (σf)</text>
              {/* Labels */}
              <text className="svg-text-bg-sm" x="255" y="14" textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">σ_a (응력 진폭)</text>
              <text className="svg-text-bg-sm" x="255" y="215" textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">사이클 수 N</text>
              <text className="svg-text-bg-sm" x="42" y="28" textAnchor="end" fontSize="9" fill="oklch(0.5 0.04 250)">UTS</text>
              <text className="svg-text-bg-sm" x="42" y="115" textAnchor="end" fontSize="9" fill="oklch(0.5 0.04 250)">σf</text>
            </svg>
            <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">강·Ti 는 10⁶ 사이클 이후 σf 한계 — 그 아래는 무한수명. Al·Mg 는 한계 없이 계속 감소 → 사이클 수 명시 必.</p>
          </div>
          <Note tone="why" title="Basquin 식 (High-Cycle Fatigue)">
            <p className="font-mono text-[12.5px]">σ_a = σ'_f · (2N)^b</p>
            <p className="mt-1 text-[12px] leading-relaxed">σ'_f = 피로 강도계수 (≈ σf at 1 cycle) · b = Basquin 지수 (보통 -0.05 ~ -0.12). 강·Ti 는 N=10⁶ 부근 무한수명 한계 (σf), Al 은 한계 없음 — Basquin 식이 끝까지 적용.</p>
          </Note>
          {/* R68 — Goodman diagram */}
          <div className="rounded-lg border border-border bg-card p-3 my-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">📐 Goodman diagram — 평균응력 영향</p>
            <svg viewBox="0 0 420 220" className="w-full h-auto">
              {/* axes */}
              <line x1="50" y1="180" x2="380" y2="180" stroke="oklch(0.4 0.04 250)" />
              <line x1="50" y1="20" x2="50" y2="180" stroke="oklch(0.4 0.04 250)" />
              {/* Goodman (linear) */}
              <line x1="50" y1="40" x2="370" y2="180" stroke="oklch(0.55 0.12 220)" strokeWidth="2" />
              <text className="svg-text-bg-sm" x="270" y="100" fontSize="11" fill="oklch(0.45 0.12 220)" fontWeight="bold">Goodman (σ_u)</text>
              <line x1="272" y1="104" x2="243" y2="122" stroke="oklch(0.55 0.12 220)" strokeWidth="0.8" />
              {/* Soderberg */}
              <line x1="50" y1="40" x2="290" y2="180" stroke="oklch(0.55 0.12 110)" strokeWidth="2" />
              <text className="svg-text-bg-sm" x="226" y="166" textAnchor="end" fontSize="10" fill="oklch(0.45 0.12 110)" fontWeight="bold">Soderberg (σ_y)</text>
              {/* Gerber parabolic */}
              <path d="M 50 40 Q 220 90 370 180" fill="none" stroke="oklch(0.55 0.12 30)" strokeWidth="2" strokeDasharray="4 3" />
              <text className="svg-text-bg-sm" x="336" y="142" fontSize="10" fill="oklch(0.45 0.12 30)" fontWeight="bold">Gerber (실험)</text>
              {/* Design point examples */}
              <circle cx="100" cy="128" r="5" fill="oklch(0.5 0.18 30)" />
              <text className="svg-text-bg-sm" x="109" y="132" fontSize="10" fill="oklch(0.4 0.18 30)" fontWeight="bold">설계점 (안전)</text>
              {/* Safe / unsafe zones */}
              <text className="svg-text-bg-sm" x="62" y="164" fontSize="10" fill="oklch(0.45 0.15 145)" fontWeight="bold">✓ 안전 영역</text>
              <text className="svg-text-bg-sm" x="330" y="48" fontSize="10" fill="oklch(0.45 0.18 30)" fontWeight="bold">✗ 파단</text>
              {/* Labels */}
              <text className="svg-text-bg-sm" x="42" y="44" textAnchor="end" fontSize="11" fill="oklch(0.4 0.04 250)">σ_f</text>
              <text className="svg-text-bg-sm" x="42" y="184" textAnchor="end" fontSize="11" fill="oklch(0.4 0.04 250)">0</text>
              <text className="svg-text-bg-sm" x="290" y="195" textAnchor="middle" fontSize="11" fill="oklch(0.4 0.04 250)">σ_y</text>
              <text className="svg-text-bg-sm" x="370" y="195" textAnchor="middle" fontSize="11" fill="oklch(0.4 0.04 250)">σ_u</text>
              <text className="svg-text-bg-sm" x="42" y="14" textAnchor="end" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">σ_a</text>
              <text className="svg-text-bg-sm" x="380" y="215" textAnchor="end" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">σ_m  (평균응력)</text>
            </svg>
            <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">설계점 (σ_m, σ_a) 이 직선 아래면 안전. Goodman 가장 일반적, Soderberg 보수적, Gerber 실험 데이터 적합. Compare 패널의 <Link href="/" className="text-accent hover:underline">Goodman view</Link> 에서 alloy 별 SF 계산 가능.</p>
          </div>
          <Note tone="why" title="Goodman / Soderberg / Gerber — 평균응력 보정">
            <p className="leading-relaxed">실제 부품은 평균응력 σ_m ≠ 0 인 경우가 많음 (예: 베어링 안 회전축). 평균응력은 피로 한계를 낮춤.</p>
            <p className="mt-1 font-mono text-[12.5px]">Goodman: σ_a/σ_f + σ_m/σ_u = 1/SF</p>
            <p className="mt-1 font-mono text-[12.5px]">Soderberg: σ_a/σ_f + σ_m/σ_y = 1/SF (보수적, σy 기준)</p>
            <p className="mt-1 font-mono text-[12.5px]">Gerber: SF·σ_a/σ_f + (SF·σ_m/σ_u)² = 1 (실험 데이터 적합)</p>
            <p className="mt-2 text-[12px] text-muted-foreground">설계에서는 Goodman (most common) 또는 Soderberg (보수적). 인장 평균응력 위험, 압축 평균응력은 비교적 안전. 세 안전율은 <Link href="/tools?calc=meanstress" className="text-accent hover:underline">평균응력 보정</Link> 도구로 한 번에 비교할 수 있다.</p>
          </Note>

          <H3>7.2 노치와 표면 — 응력이 몰리는 자리</H3>
          <p className={P}>구멍, 모서리, 나사산처럼 단면이 갑자기 바뀌는 자리에는 응력이 몰린다. 몰리는 배수를 <b>응력집중계수 Kt</b> 라 한다. 반복 하중에서는 이 자리에서 균열이 시작된다.</p>
          <Note tone="why" title="Stress concentration factor Kt — 노치·구멍">
            <p className="leading-relaxed">실제 단면에 노치·구멍이 있으면 응력 σ_max = K_t · σ_nom.</p>
            <p className="mt-1 font-mono text-[12.5px]">K_t (구멍, 무한판) = 3 (실험·이론 일치) · K_t (날카로운 안쪽 모서리) → ∞</p>
            <p className="mt-1 text-[12px]">σ_nom 을 어느 단면으로 구했는지에 따라 K_t 값이 달라진다. 폭이 좁은 판의 구멍은 구멍을 뺀 단면으로 구한 응력에 곱하는 값과 전체 폭으로 구한 응력에 곱하는 값이 다르므로, 표나 도구가 어느 쪽인지 먼저 확인한다.</p>
            <p className="mt-1 text-[12px]">필렛의 K_t 는 반지름과 단 높이의 비로 정해진다. 형상을 골라 바로 구하려면 <Link href="/tools?calc=kt" className="text-accent hover:underline">응력 집중 Kt</Link> 도구를 쓴다.</p>
            <p className="mt-1 text-[12px]">피로 노치 인자 K_f = 1 + q·(K_t − 1) — q는 재료 민감도 (강 ≈ 0.9, Al ≈ 0.6, cast iron ≈ 0).</p>
          </Note>
          <GuideFigure id="ex-notch" caption="그림 · 응력이 몰리는 자리는 좁고, 모서리를 조금만 둥글려도 크게 준다. (a) 넓은 판의 둥근 구멍 옆 응력. 가장자리에서 3배지만 반지름만큼 떨어지면 1.22배다. (b) 지름이 15 mm 에서 10 mm 로 줄어드는 축을 굽힐 때 필렛 반경을 0.3 mm 에서 2 mm 로 키우면 Kt 가 2.57 에서 1.47 로 준다." />
          <p className={P}><b>LPBF 의 As-built 표면은 작은 노치가 이어진 면이다.</b> 층 계단과 붙은 분말의 골마다 응력이 몰려, 같은 재료라도 가공한 면보다 피로 한도가 크게 낮다. 그래서 하중이 걸리는 면은 가공하거나 다듬는 것을 전제로 설계하고, 다듬지 못하는 안쪽 유로는 As-built 표면의 피로 값을 쓴다({sec('17.5')}). 골의 깊이를 결함 크기로 보고 피로 한도를 어림하는 방법은 {sec('12.2')}에 있다.</p>

          <H3>7.3 균열이 있는 부품 — 얼마나 커지면 위험한가</H3>
          <p className={P}>응력을 항복강도보다 낮게 잡아도 균열이 있으면 갑자기 부러질 수 있다. 균열 끝에는 응력이 끝없이 몰리므로 "응력이 얼마인가"가 아니라 <b>응력확대계수 K</b> 로 센다.</p>
          <p className={P}><F>K = Y · σ · √(π · a)</F>. σ 는 균열이 없다고 보고 구한 응력, a 는 균열 길이(안쪽 균열은 절반 길이), Y 는 모양 계수(안쪽 관통 균열 1.0, 가장자리 균열 1.12)다. K 가 재료의 <b>파괴인성 KIC</b> 에 닿으면 한꺼번에 갈라진다. 뒤집으면 그 응력에서 견디는 가장 큰 균열이 나온다.</p>
          <Step n={1} title="가장자리 균열이 얼마나 커지면 부러지나 (Ti-6Al-4V 가정값)" formula="KIC = 60 MPa·√m,  σ = 500 MPa,  Y = 1.12 → a = (60 / (1.12 × 500))² / π" result="0.00365 m = 3.7 mm" note="응력을 두 배로 하면 견디는 균열은 1/4 로 준다. 강도가 높은 재료를 골라 응력을 올려 쓸수록 작은 결함도 위험해지는 까닭이다." />
          <p className={P}>같은 계산을 재료마다 하면 순서가 바뀐다. 강도가 높아도 KIC 가 낮은 재료는 작은 균열에 부러진다. 재료의 이 능력은 <F>(KIC / σy)²</F> 로 견준다. 임계 균열은 <Link href="/tools?calc=crack" className="text-accent hover:underline">임계 균열 크기</Link> 도구로 구하고, 검사에서 놓쳤을 결함과 견주는 법은 {sec('12.3')}, 놓쳤을 크기(a90/95)는 {sec('16.6')}에 있다.</p>
          <h4 className="text-sm font-bold text-foreground mt-4 mb-1">조금씩 자라는 균열 — Paris 식</h4>
          <p className={P}>임계 크기보다 작은 균열도 하중이 되풀이되면 자란다. 한 번에 자라는 길이는 응력확대계수의 변화 폭 ΔK 의 거듭제곱에 비례한다. <F>da/dN = C · ΔK^m</F>. 처음 크기 a₀ 에서 임계 크기 a_c 까지 이 식을 더하면 남은 수명이 나오고, 그보다 넉넉히 짧은 간격으로 검사 날짜를 잡는다. 이것이 <b>손상 허용 설계</b>다.</p>
          <Step n={2} title="1 mm 균열이 임계 크기까지 자라는 데 몇 번 걸리나 (C, m 은 연습용 가정)" formula="Δσ = 200 MPa, Y = 1.12, C = 5 × 10⁻⁹ (mm/cycle, MPa·√m), m = 3, a₀ = 1 mm, a_c = 10 mm" result="약 138,000 번" note="a₀ 를 0.5 mm 로 줄이면 약 222,000 번으로 는다. 수명의 대부분은 균열이 작을 때 지나가므로, 처음 결함의 크기가 수명을 정한다." />
          <GuideFigure id="an-crack-growth" caption="그림 · 위 예제의 균열이 자라는 모습. 1 mm 균열이 2 mm 가 되는 데 수명의 43 %, 4 mm 가 되기까지 73 % 가 지나간다. 눈에 띄게 커졌을 때는 남은 횟수가 얼마 없으므로, 검사 간격은 작은 균열을 찾을 수 있는 크기에서 거꾸로 잡는다." />
          <p className={P}>C 와 m 은 재료, 열처리, 방향, 응력비, 환경마다 다르므로 자기 조건으로 시험한 값을 쓴다({sec('17.4')}). 얇은 판은 KIC 보다 큰 값에서 부러지는데, 재는 시편이 두꺼워야 하는 까닭도 같은 절에 있다.</p>

          <H3>7.4 고온 부품 수명 예측 — Larson-Miller parameter</H3>
          <Note tone="why" title="Larson-Miller parameter (LMP) — creep rupture 예측">
            <p className="leading-relaxed">고온 부품 (Inconel 718 650 °C 디스크, P91 600 °C 보일러) 의 수명은 응력·온도·시간 3 변수. Larson-Miller 가 이를 하나의 parameter 로 통합. 한 온도의 파단 시간을 다른 온도로 옮기는 계산은 {tool('lmp', 'Larson-Miller')} 도구가 한다.</p>
            <p className="mt-1 font-mono text-[13px]">LMP = T · (C + log₁₀(t_r))</p>
            <p className="mt-1 text-[12px]">T = 절대온도 (K) · t_r = rupture 시간 (h) · C = 상수. 20 을 흔히 쓰지만 자료마다 맞춘 값이 다르므로, LMP 를 빌려 온 자료의 C 를 함께 가져온다. 같은 응력의 LMP 가 일정 = master curve. 새 조건 (T', t') 에서 σ 예측 가능.</p>
            <p className="mt-2 text-[12px] text-muted-foreground">예: P91 의 σ=100 MPa creep rupture 데이터 from ECCC datasheet — LMP ≈ 22,500 (with C=20). 600°C(873K) → t_r = 10^(22500/873 − 20) ≈ 6×10⁵ h. 650°C(923K) → 10^(22500/923 − 20) ≈ 2.4×10⁴ h. 50°C 증가 = 약 20~25배 단축 (지수적 — 일정 배수 아님).</p>
          </Note>
          <GuideFigure id="an-lmp" caption="그림 · P91 을 100 MPa 로 당길 때 온도에 따라 달라지는 크리프 수명. 위 계산을 온도마다 되풀이한 곡선이다. 세로축은 한 칸에 열 배씩 바뀌므로, 온도를 50 °C 만 올려도 수명이 스무 배 넘게 줄어든다." />
          <Note tone="why" title="Arrhenius equation — 산화·확산 속도">
            <p className="font-mono text-[13px]">k(T) = A · exp(−Q/RT)</p>
            <p className="mt-1 text-[12px]">활성화 에너지 Q (oxidation, diffusion, creep). 온도 ↑ → exponential 가속. 100°C 증가 = 보통 2–10 배 속도.</p>
          </Note>

          <Note tone="info" title="📚 더 학습 — 피로·파괴·고온">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><ExtLink href="https://en.wikipedia.org/wiki/Fatigue_(material)">Wikipedia: Fatigue (material)</ExtLink> — S-N curve · Goodman diagram · Miner's rule overview</li>
              <li><ExtLink href="https://www.doitpoms.ac.uk/tlplib/index.php">DoITPoMS: Fatigue</ExtLink> — interactive 학습</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Stress_concentration">Wikipedia: Stress concentration</ExtLink> — Kt · Kf 표</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Fracture_mechanics">Wikipedia: Fracture mechanics</ExtLink> — KIC, K = σ·√(π·a)</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Larson%E2%80%93Miller_relation">Wikipedia: Larson-Miller relation</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Creep_(deformation)">Wikipedia: Creep (deformation)</ExtLink></li>
              <li><ExtLink href="https://www.eccc-creep.com/">ECCC (European Creep Collaborative Committee)</ExtLink> — creep datasheet 무료 다운로드</li>
              <li><ExtLink href="https://www.specialmetals.com/documents/technical-bulletins/">Special Metals Tech Bulletins</ExtLink> — Inconel · Incoloy datasheet</li>
            </ul>
          </Note>
  </>);
}
