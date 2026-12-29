/* Guide 6.3~6.6 — 비틀림 · 좌굴 · 복합 응력 · 압력 용기. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, ExtLink, H3, Step } from '../components';
import { P, UL, tbl, tool } from '../blocks';
import { SvgColumn, SvgTorsion, SvgMohr, SvgPressureVessel } from '../svgs';

export default function combinedBody() {
  return (<>
          <H3>6.3 비틀림 (원형축)</H3>
          <p className="leading-relaxed">토크 <F>T</F> 가 원형 축에 작용할 때 전단응력은 표면(<F>c = D/2</F>)에서 최대입니다.</p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[220px]"><SvgTorsion /></div>
          <ul className="list-disc pl-6 mt-1 space-y-1 text-sm leading-relaxed">
            <li>최대 전단응력: <F>τ_max = T·c / J</F> &nbsp;(원형축은 <F>J = π·D⁴/32</F>)</li>
            <li>비틀림각: <F>φ = T·L / (G·J)</F> &nbsp;(<F>G = E / [2(1+ν)]</F>, 금속은 <F>G ≈ 0.38·E</F>)</li>
            <li>허용 전단응력: 보통 <F>τ_allow ≈ 0.5~0.6 · σy / SF</F></li>
          </ul>
          <Note tone="warn">
            원형이 아닌 단면의 <F>J</F> 는 간단한 식이 없습니다. 직사각형은 <F>J ≈ β · b · h³</F> 이고 β 는 변의 비에 따라 달라집니다. I · L · ㄷ 모양처럼 열린 단면은 비틀림에 매우 약하므로 비틀리는 부품에는 관이나 박스처럼 닫힌 단면을 씁니다.
          </Note>

          <H3>6.4 좌굴 (Euler 식) — 가는 기둥의 함정</H3>
          <div className="flex items-start gap-4 mt-2">
            <div className="w-48 h-40 bg-muted/30 rounded border border-border/60 flex items-center justify-center p-2 flex-shrink-0"><SvgColumn /></div>
            <div className="text-sm leading-relaxed">
              <p>가늘고 긴 기둥을 누르면 재료가 항복하기 <b>전에</b> 옆으로 휘면서 무너집니다. 이것이 좌굴입니다. 자를 세워 위에서 누르면 부러지기 전에 휘어 버리는 것과 같습니다. 좌굴이 시작되는 하중은 강도가 아니라 <b>강성</b>으로 정해집니다.</p>
              <p className="font-mono text-[13px] mt-1 bg-muted/40 inline-block px-2 py-1 rounded">P_cr = π² · E · I / L_eff²</p>
              <p className="mt-2"><F>L_eff = K·L</F> 은 <b>유효길이</b>입니다. 양 끝을 어떻게 잡았느냐에 따라 같은 기둥도 버티는 하중이 달라지고, 그 차이를 K 에 담습니다.</p>
            </div>
          </div>
          {tbl(['양 끝의 조건', 'K (이론값)', 'K (설계 권장)', '예'], [
            ['양쪽 핀 — 돌 수 있지만 옆으로 못 움직임', '1.0', '1.0', '양 끝을 핀으로 연결한 링크'],
            ['한쪽 고정, 한쪽 자유', '2.0', '2.1', '바닥에 박은 깃대'],
            ['한쪽 고정, 한쪽 핀', '0.7', '0.8', '한쪽을 용접하고 다른 쪽을 핀으로 연결한 스트럿'],
            ['양쪽 고정', '0.5', '0.65', '양 끝을 용접한 기둥'],
          ], ['w-[40%]'])}
          <p className="text-[12px] text-muted-foreground mt-1">실제 지지는 완전히 고정되지 않으므로 설계에서는 이론값보다 조금 큰 권장값을 씁니다(AISC 강구조 설계 기준). 어느 쪽인지 확실하지 않으면 큰 K 를 고릅니다. K 가 두 배면 버티는 하중은 4분의 1 입니다.</p>
          <Note tone="why" title="짧고 굵은 기둥에는 Johnson 식">
            <p className="leading-relaxed">Euler 식은 가는 기둥에만 맞습니다. 짧고 굵은 기둥은 좌굴하기 전에 재료가 먼저 항복하기 시작하므로 Euler 식이 실제보다 큰 하중을 내놓습니다. 그 구간에는 Johnson 식을 씁니다.</p>
            <p className="mt-1 font-mono text-[12.5px]">P_cr = σy · [1 − σy·(L_eff/k)² / (4π²·E)] · A</p>
            <p className="mt-1 text-[12px]">k = √(I/A) 는 단면의 <b>회전 반경</b>이고(꽉 찬 원형은 d/4), L_eff/k 를 <b>세장비</b>라고 합니다. 세장비가 경계값 <F>√(2π²·E/σy)</F> 보다 크면 Euler 식, 작으면 Johnson 식을 씁니다. 경계값은 구조용 강이 100~125, 알루미늄 6061-T6 가 70 쯤입니다.</p>
          </Note>
          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">풀이 예제 — 강 봉의 좌굴 하중</p>
            <p className="text-sm text-foreground/85 mb-3">지름 20 mm, 길이 500 mm 인 강 봉(<F>E = 200 GPa</F>, <F>σy = 250 MPa</F>)의 양 끝을 핀으로 연결했습니다.</p>
            <Step n={1} title="세장비" formula={<>k = d/4 = 5 mm, &nbsp;L_eff/k = 1.0 × 500 / 5</>} result={<><b>100</b></>} />
            <Step n={2} title="경계값과 견주기" formula={<>√(2π² × 200,000 / 250)</>} result={<>≈ <b>126</b>. 세장비 100 이 이보다 작으므로 Johnson 식</>} />
            <Step n={3} title="좌굴 하중" formula={<>250 × [1 − 250 × 100² / (4π² × 200,000)] × 314 mm²</>} result={<>≈ <b>53.7 kN</b></>} note="같은 봉에 Euler 식을 쓰면 62.0 kN 이 나와 위험한 쪽으로 틀린다. 눌러서 항복시키는 하중(250 × 314 = 78.5 kN)보다는 훨씬 작다." />
          </div>
          <Note tone="tip">압축을 받는 부재는 강도(σy)와 좌굴을 둘 다 확인합니다. <b>가는 부재는 좌굴이 먼저</b>, 굵은 부재는 강도가 먼저입니다. 좌굴 하중을 올리려면 강한 재료로 바꾸는 것보다 단면을 키우거나(I 가 커진다) 길이를 줄이는 쪽이 잘 듣습니다. 치수를 넣어 바로 보려면 {tool('buckling', '좌굴 (Euler / Johnson)')} 도구를 씁니다.</Note>

          <H3>6.5 복합 응력 (von Mises)</H3>
          <p className={P}>회전축은 굽힘과 비틀림을 함께 받습니다. 이렇게 방향이 다른 응력이 한 점에 겹치면 숫자 하나로 바꿔야 항복강도와 견줄 수 있습니다. 그 숫자가 <b>등가응력</b>이고, 금속에는 von Mises 식을 가장 많이 씁니다.</p>
          <p className="font-mono text-sm mt-1 bg-muted/40 inline-block px-2 py-1 rounded">σ_eq = √(σ_x² + 3·τ²) ≤ σy / SF</p>
          <p className="text-[12px] mt-1 text-muted-foreground overflow-x-auto">세 방향이 모두 있을 때: <F>σ_eq = √[½((σ₁−σ₂)² + (σ₂−σ₃)² + (σ₃−σ₁)²)]</F></p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[240px]"><SvgMohr /></div>
          <p className={P}>같은 점이라도 어느 방향으로 잘라 보느냐에 따라 수직응력과 전단응력의 크기가 달라집니다. <b>Mohr 원</b>은 그 변화를 원 하나로 그린 것입니다.</p>
          <ul className={UL}>
            <li><b>주응력 σ₁ · σ₂.</b> 원이 가로축과 만나는 두 점입니다. 요소를 이 방향으로 돌려 놓으면 전단응력이 사라지고 수직응력만 남습니다. 깨지기 쉬운 재료는 가장 큰 주응력으로 판단합니다.</li>
            <li><b>최대 전단응력.</b> 원의 반지름이 이 평면 안에서의 최대 전단응력입니다. 주응력 방향에서 45° 돌린 면에 작용합니다. 금속의 항복은 전단으로 시작되므로 이 값이 중요합니다. 다만 두 주응력의 부호가 같으면(6.6 의 압력 용기) 두께 방향의 응력 0 까지 넣은 값이 더 커서, 절댓값이 큰 주응력의 절반이 됩니다. 도구는 이 둘을 면내 τ_max 와 절대 τ_max 로 나누어 보여 줍니다.</li>
            <li><b>회전각.</b> 도구가 보여 주는 각은 지금 놓인 요소를 주응력 방향까지 돌리는 각 θ 입니다(<F>tan 2θ = 2τ_xy / (σ_x − σ_y)</F>). 원 위에서는 그 두 배인 2θ 만큼 돕니다.</li>
            <li><b>Tresca 와 von Mises.</b> Tresca 는 절대 최대 전단응력의 두 배를, von Mises 는 위 식을 항복강도와 견줍니다. Tresca 가 조금 더 안전한 쪽이고 차이는 최대 15 % 입니다.</li>
          </ul>
          <p className="text-sm leading-relaxed mt-2">응력 성분을 넣으면 주응력과 최대 전단, 등가응력까지 {tool('mohr', 'Mohr 원')} 도구가 그려 줍니다.</p>

          <H3>6.6 얇은 압력 용기</H3>
          <p className="text-sm leading-relaxed">반지름 <F>r</F>, 두께 <F>t</F> 인 용기에 내압 <F>p</F> 가 걸릴 때, 벽이 반지름에 비해 얇으면(<F>t/r</F> 이 0.1 이하) 벽 속의 응력이 고르다고 보고 간단히 구합니다.</p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[220px]"><SvgPressureVessel /></div>
          <ul className="list-disc pl-6 mt-1 text-sm font-mono">
            <li>원통의 둘레 방향(후프) σ_h = p·r / t</li>
            <li>원통의 축 방향 σ_a = p·r / (2t)</li>
            <li>구형 용기 σ = p·r / (2t)</li>
          </ul>
          <p className="text-sm mt-2 leading-relaxed">원통에서는 둘레 방향 응력이 축 방향의 두 배입니다. 압력 용기와 소시지가 길이 방향으로 갈라지는 까닭입니다. 필요한 두께는 <F>t ≥ p·r·SF / σy</F> 로 어림하고, 실제 용기는 ASME 같은 코드가 정한 허용응력으로 다시 계산합니다. 내압과 반지름으로 두께를 구하려면 {tool('pressure', '압력 용기 두께')} 도구를 씁니다.</p>

          <Note tone="info" title="더 배울 곳 — 단면 · 보 · 비틀림 · 좌굴 · 압력">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><ExtLink href="https://en.wikipedia.org/wiki/Second_moment_of_area">Wikipedia: Second moment of area</ExtLink> — 표준 단면의 I 공식</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Section_modulus">Wikipedia: Section modulus</ExtLink> — Z = I/c</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Euler%E2%80%93Bernoulli_beam_theory">Wikipedia: Euler-Bernoulli beam theory</ExtLink> — 보 방정식과 경계 조건</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Beam_(structure)">Wikipedia: Beam (structure)</ExtLink> — 하중과 지지 조건별 처짐 · 모멘트 표</li>
              <li><ExtLink href="https://www.engineeringtoolbox.com/area-moment-inertia-d_1328.html">Engineering Toolbox: Area Moment of Inertia</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Torsion_(mechanics)">Wikipedia: Torsion</ExtLink> — 비틀림 응력과 비틀림각</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Buckling">Wikipedia: Buckling</ExtLink> — Euler · Johnson 식과 K</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Von_Mises_yield_criterion">Wikipedia: von Mises yield criterion</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Mohr%27s_circle">Wikipedia: Mohr's circle</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Pressure_vessel">Wikipedia: Pressure vessel</ExtLink></li>
            </ul>
          </Note>
  </>);
}
