/* Guide 6.3~6.6 — 비틀림 · 좌굴 · 복합 응력 · 압력 용기. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, ExtLink, H3 } from '../components';
import { tool } from '../blocks';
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
            비원형 단면의 <F>J</F> 는 간단한 닫힌식이 없습니다. 직사각형은 <F>J ≈ β · b · h³</F> (β는 h/b에 의존). 개단면(I·L·채널)은 비틀림에 매우 약하므로 비틀림 부품엔 권장하지 않습니다.
          </Note>

          <H3>6.4 좌굴 (Euler 식) — 가는 기둥의 함정</H3>
          <div className="flex items-start gap-4 mt-2">
            <div className="w-48 h-40 bg-muted/30 rounded border border-border/60 flex items-center justify-center p-2 flex-shrink-0"><SvgColumn /></div>
            <div className="text-sm leading-relaxed">
              <p>가늘고 긴 기둥은 σy 를 넘기 <b>전에</b> 옆으로 휘어 무너집니다 (좌굴). 임계하중:</p>
              <p className="font-mono text-[13px] mt-1 bg-muted/40 inline-block px-2 py-1 rounded">P_cr = π² · E · I / L_eff²</p>
              <p className="mt-2"><b>유효길이</b> <F>L_eff = K·L</F> — 단부 조건에 따라:</p>
              <ul className="list-disc pl-5 text-[13px] mt-1">
                <li>핀-핀 (양단 자유 회전): <F>K = 1.0</F></li>
                <li>고정-자유 (외팔): <F>K = 2.0</F></li>
                <li>고정-핀: <F>K ≈ 0.7</F></li>
                <li>고정-고정: <F>K = 0.5</F></li>
              </ul>
            </div>
          </div>
          <Note tone="tip">강도(σy) 와 좌굴 둘 다 점검: <b>가는 부재는 좌굴이 먼저</b>, 굵은 부재는 강도가 먼저. 치수를 넣어 바로 보려면 {tool('buckling', '좌굴 (Euler / Johnson)')} 도구를 쓴다.</Note>

          <H3>6.5 복합 응력 (von Mises)</H3>
          <p className="text-sm leading-relaxed">굽힘과 비틀림이 동시에 작용하는 회전축처럼, 축응력 <F>σ_x</F> 와 전단응력 <F>τ</F> 가 같이 있을 때는 등가응력을 σy 와 비교합니다.</p>
          <p className="font-mono text-sm mt-1 bg-muted/40 inline-block px-2 py-1 rounded">σ_eq = √(σ_x² + 3·τ²) ≤ σy / SF</p>
          <p className="text-[12px] mt-1 text-muted-foreground overflow-x-auto">일반 3축 응력: <F>σ_eq = √[½((σ₁−σ₂)² + (σ₂−σ₃)² + (σ₃−σ₁)²)]</F></p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[240px]"><SvgMohr /></div>
          <p className="text-[12px] text-muted-foreground">응력 요소(좌)의 σ_x·τ 가 작용할 때, 면의 회전에 따른 응력 변화를 <b>Mohr 원</b>(우)으로 시각화합니다. 원의 양 끝이 <b>주응력 σ₁, σ₂</b> 이고 정점이 <b>최대 전단 τ_max</b>.</p>

          <p className="text-sm leading-relaxed mt-2">응력 성분을 넣으면 주응력과 최대 전단, 등가응력까지 {tool('mohr', 'Mohr 원')} 도구가 그려 준다.</p>

          <H3>6.6 얇은 압력 용기</H3>
          <p className="text-sm leading-relaxed">반경 <F>r</F>, 두께 <F>t</F>, 내압 <F>p</F> (<F>t ≪ r</F>):</p>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[220px]"><SvgPressureVessel /></div>
          <ul className="list-disc pl-6 mt-1 text-sm font-mono">
            <li>원주(후프) σ_h = p·r / t &nbsp;<span className="font-sans text-muted-foreground">— 후프 응력이 축응력의 2배</span></li>
            <li>축방향 σ_a = p·r / (2t)</li>
            <li>구형 용기 σ = p·r / (2t)</li>
          </ul>
          <p className="text-sm mt-1 text-muted-foreground">필요 두께 <F>t ≥ p·r·SF / σy</F>. 코드(ASME 등)를 따르세요. <span className="text-foreground/80">압력 용기에 보통 세로로 갈라지는 이유는 후프 응력이 2배라서</span>.</p>

          {/* R66 B — 좌굴 Johnson formula + 외부 링크 */}
          <Note tone="why" title="Euler 좌굴 vs Johnson 공식 — 짧은 기둥">
            <p className="leading-relaxed">Euler 공식은 <b>가는 기둥 (slender ratio L/k &gt; 100)</b> 만 정확. 짧은 기둥은 σy 에 먼저 도달 → Johnson 공식 사용.</p>
            <p className="mt-1 font-mono text-[12.5px]">P_cr (Johnson) = σy · [1 − σy·(L/k)² / (4π²·E)] · A</p>
            <p className="mt-1 text-[12px]">k = √(I/A) = 회전 반경. (L/k) 가 임계값 = √(2π²·E/σy) 보다 작으면 Johnson, 크면 Euler. 강은 L/k ≈ 100, Al 은 ≈ 70.</p>
          </Note>
          <p className="text-sm leading-relaxed mt-2">내압과 반지름으로 필요한 두께를 구하려면 {tool('pressure', '압력 용기 두께')} 도구를 쓴다.</p>
          <Note tone="info" title="📚 더 학습 — 단면·보·비틀림·좌굴·압력">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><ExtLink href="https://en.wikipedia.org/wiki/Second_moment_of_area">Wikipedia: Second moment of area</ExtLink> — 모든 표준 단면의 I 공식</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Section_modulus">Wikipedia: Section modulus</ExtLink> — Z = I/c</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Bending">Wikipedia: Bending</ExtLink> — Euler-Bernoulli beam theory</li>
              <li><ExtLink href="https://www.engineeringtoolbox.com/area-moment-inertia-d_1328.html">Engineering Toolbox: Area Moment of Inertia</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Euler%E2%80%93Bernoulli_beam_theory">Wikipedia: Euler-Bernoulli beam theory</ExtLink> — 4차 미분방정식 + 경계 조건</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Beam_(structure)">Wikipedia: Beam (structure)</ExtLink> — 모든 표준 하중·지지조건의 처짐·모멘트 표</li>
              <li><ExtLink href="https://www.engineeringtoolbox.com/cantilever-beams-d_1848.html">Engineering Toolbox: Cantilever Beams</ExtLink> — 빠른 참조</li>
              <li><ExtLink href="https://ocw.mit.edu/search/?d=Mechanical%20Engineering&t=Solid%20Mechanics">MIT OCW 2.001 Mechanics & Materials I</ExtLink> — 보·처짐 강의</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Torsion_(mechanics)">Wikipedia: Torsion</ExtLink> — TL/GJ 와 비틀림 응력</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Buckling">Wikipedia: Buckling</ExtLink> — Euler · Johnson formulas + K factor</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Von_Mises_yield_criterion">Wikipedia: von Mises yield criterion</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Mohr%27s_circle">Wikipedia: Mohr's circle</ExtLink></li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Pressure_vessel">Wikipedia: Pressure vessel</ExtLink> — ASME B&PV 코드 개요</li>
            </ul>
          </Note>
  </>);
}
