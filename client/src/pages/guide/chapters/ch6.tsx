/* Guide ch6 — 단면 · 보 · 비틀림 · 좌굴 · 복합 응력 · 압력 용기. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, Term, ShapeCard, H3 } from '../components';
import { SvgRect, SvgSquare, SvgCircle, SvgBox, SvgTube, SvgIBeam, SvgBendingStress } from '../svgs';
import beamsBody from './ch6-2-beams';
import combinedBody from './ch6-3-combined';

export default function ch6Body() {
  return (<>
          <H3>6.1 단면의 성질 — A · I · Z · J</H3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <Term word="A">단면적 — 인장응력 <F>σ = F/A</F></Term>
            <Term word="I">단면 2차모멘트 — 굽힘 변형·응력의 단면 인자, 중립축 기준</Term>
            <Term word="Z = I/c">단면계수 — 굽힘응력 <F>σ_b = M / Z</F>, <F>c</F>는 중립축에서 가장 먼 거리</Term>
            <Term word="J">비틀림 상수 (torsion constant) — 비틀림 강성 <F>θ = T·L / (G·J)</F>. <b>원형 단면에서만</b> 극관성모멘트 <F>J_p = I_x + I_y = π·d⁴/32</F> 와 같고, 그때만 <F>τ = T·r / J</F> 가 성립. 비원형 단면(정사각형 등)은 J ≠ J_p 이고 전단응력도 다른 식(Saint-Venant)으로 구함</Term>
          </div>

          <Note tone="why" title="왜 I빔·박스·관이 효율적인가?">
            <F>I</F>는 “재료를 중립축에서 얼마나 멀리 두었는가”에 매우 민감합니다. 거리가 제곱으로 들어가기 때문입니다. 그래서 같은 단면적이면 <b>속을 비우고 재료를 멀리</b> 둔 박스와 관, I빔이 굽힘에 훨씬 유리합니다. 건물의 보와 자전거 프레임, 골프 채가 모두 그런 모양입니다.
          </Note>

          {/* 핵심 도식: 굽힘 응력 분포 + 중립축 */}
          <div className="rounded-lg border border-border bg-card p-3 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">📊 핵심 그림 — 굽힘 응력 분포와 중립축</p>
            <div className="h-[240px]"><SvgBendingStress /></div>
            <p className="text-[12px] text-muted-foreground mt-2 leading-relaxed">
              보가 굽혀지면 <span className="text-rose-500 font-bold">위는 압축</span>, <span className="text-sky-500 font-bold">아래는 인장</span>이 됩니다. 그 사이에 응력이 0 인 면이 있고 이를 <b>중립축</b>이라 합니다. 응력은 중립축에서 멀어질수록 거리(<F>c</F>)에 비례해 커집니다. 같은 모멘트 <F>M</F> 에서도 <F>I</F> 가 큰 단면은 응력이 작습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <ShapeCard
              svg={<SvgRect />}
              name="직사각형"
              dims="b × h (h 가 굽힘 방향)"
              formulas={[
                { label: 'A', expr: 'b · h' },
                { label: 'I', expr: 'b · h³ / 12' },
                { label: 'Z', expr: 'b · h² / 6' },
              ]}
              usedFor="목재 보·간단한 막대·기계 가공 부품의 기본 단면."
            />
            <ShapeCard
              svg={<SvgSquare />}
              name="정사각형"
              dims="a × a"
              formulas={[
                { label: 'A', expr: 'a²' },
                { label: 'I', expr: 'a⁴ / 12' },
                { label: 'Z', expr: 'a³ / 6' },
                { label: 'J_p', expr: 'I_x + I_y = a⁴ / 6 (극관성모멘트)' },
                { label: 'J (비틀림)', expr: '≈ 0.141 · a⁴ (Saint-Venant 비틀림 상수 ≠ J_p)' },
              ]}
              usedFor="기계 부품의 일반 단면. 비틀림은 원형보다 약함 — τ = T·r/J 식은 원형에만 쓰고, 정사각형은 τ_max ≈ T/(0.208·a³) (Roark)."
            />
            <ShapeCard
              svg={<SvgCircle />}
              name="원형 (꽉찬)"
              dims="지름 d"
              formulas={[
                { label: 'A', expr: 'π · d² / 4' },
                { label: 'I', expr: 'π · d⁴ / 64' },
                { label: 'Z', expr: 'π · d³ / 32' },
                { label: 'J = J_p', expr: 'π · d⁴ / 32 (원형: 비틀림 상수 = 극관성모멘트)' },
              ]}
              usedFor="축·핀·볼트. 비틀림에 자연스럽고 가공 쉬움. τ = T·r/J 가 정확히 성립하는 유일한 꽉찬 단면."
            />
            <ShapeCard
              svg={<SvgBox />}
              name="박스 (중공 직사각)"
              dims="B,H 외부 / b,h 내부"
              formulas={[
                { label: 'A', expr: 'B·H − b·h' },
                { label: 'I', expr: '(B·H³ − b·h³) / 12' },
                { label: 'Z', expr: '2 · I / H' },
              ]}
              usedFor="차체 프레임·로봇 팔. 굽힘/비틀림 둘 다 좋음."
            />
            <ShapeCard
              svg={<SvgTube />}
              name="원형 관 (튜브)"
              dims="외경 D / 내경 d"
              formulas={[
                { label: 'A', expr: 'π(D² − d²) / 4' },
                { label: 'I', expr: 'π(D⁴ − d⁴) / 64' },
                { label: 'Z', expr: 'π(D⁴ − d⁴) / (32·D)' },
                { label: 'J', expr: 'π(D⁴ − d⁴) / 32' },
              ]}
              usedFor="자전거 프레임·드론 암·송유관. 굽힘·비틀림에 압도적."
            />
            <ShapeCard
              svg={<SvgIBeam />}
              name="I-빔 (H-빔)"
              dims="플랜지 b_f·t_f / 웹 h_w·t_w"
              formulas={[
                { label: 'A', expr: '2·b_f·t_f + h_w·t_w' },
                { label: 'I', expr: '플랜지+웹 합산 (parallel-axis)' },
                { label: 'Z', expr: 'I / (h/2)' },
              ]}
              usedFor="건축·교량 보. 한 방향 굽힘에 최적, 비틀림은 약함."
            />
          </div>

          <Note tone="tip">
            <b>설계 순서.</b> ① 부품이 주로 받는 하중이 인장인지 굽힘인지 비틀림인지 정합니다. ② 그 하중에 맞는 단면 모양을 고릅니다. ③ 6.2 의 처짐 식으로 필요한 <F>E·I</F> 를 구합니다. ④ 단면이 정해지면 <F>I</F> 가 나오므로 필요한 <F>E</F> 가 정해집니다. ⑤ 마지막으로 강도를 <F>σ_b = M / Z ≤ σy / SF</F> 로 확인합니다.
          </Note>

          {/* R66 B — 단면 모멘트 I 의 유도 + 외부 링크 */}
          <Note tone="why" title="2차 모멘트 I 의 적분 정의">
            <p className="font-mono text-[13px]">I = ∫_A y² dA</p>
            <p className="mt-1 text-[12px] leading-relaxed">단면을 아주 작은 면적 dA 로 나누고, 각 조각에 중립축까지의 거리 y 의 제곱을 곱해 모두 더한 값입니다. 거리가 제곱으로 들어가므로 <b>축에서 먼 재료일수록 휘는 데 크게 저항합니다.</b> I빔과 박스가 무게에 비해 가장 뻑뻑한 까닭입니다.</p>
            <p className="mt-1 text-[12px]">사각형 (b×h): I = b·h³/12 · 원: I = π·d⁴/64 · 박스 (B×H 외, b×h 내): I = (B·H³ − b·h³)/12.</p>
          </Note>

          {beamsBody()}
          {combinedBody()}
  </>);
}
