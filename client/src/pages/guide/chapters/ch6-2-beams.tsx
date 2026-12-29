/* Guide 6.2 — 보의 처짐과 모멘트. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { F, Note, Step, LoadCard, H3 } from '../components';
import { SvgCantileverV2, SvgCantileverUDLV2, SvgSimpleCenterV2, SvgSimpleUDLV2, SvgFixedCenterV2, SvgFixedUDLV2 } from '../svgs';

export default function beamsBody() {
  return (<>
          <H3>6.2 보 — 하중·지지조건별 처짐과 모멘트</H3>
          <p className="leading-relaxed">
            보는 가로로 놓여 휘는 힘을 받는 부재입니다. 처짐 식은 모두 <F>δ = (계수) · F·L³ / (E·I)</F> 또는 <F>(계수) · w·L⁴ / (E·I)</F> 꼴이고, 어떻게 받치고 어디에 하중을 거느냐에 따라 <b>계수만 달라집니다</b>. F 는 한 점에 걸리는 힘(N), w 는 길이에 고르게 퍼진 힘(N/mm)입니다. 가장 큰 굽힘 모멘트 <F>M_max</F> 를 구하면 굽힘 응력은 <F>σ_b = M/Z</F> 로 나옵니다.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <LoadCard
              svg={<SvgCantileverV2 />}
              name="외팔보 · 끝단 집중하중"
              deflection="F·L³ / (3·E·I)"
              moment="F·L (근원에서 최대)"
              common="벽에 단 브래킷, 다이빙 보드, 선반의 내민 부분."
              hint="처짐 계수가 1/3 — 여섯 경우 가운데 가장 크게 휘다"
            />
            <LoadCard
              svg={<SvgCantileverUDLV2 />}
              name="외팔보 · 등분포하중 w"
              deflection="w·L⁴ / (8·E·I)"
              moment="w·L² / 2"
              common="자기 무게로 처지는 내민 보, 비행기 날개(어림)."
            />
            <LoadCard
              svg={<SvgSimpleCenterV2 />}
              name="단순지지 · 중앙 집중하중"
              deflection="F·L³ / (48·E·I)"
              moment="F·L / 4"
              common="두 받침 위에 올려놓은 막대의 가운데를 누르는 경우. 3점 굽힘 시험이 이 모양이다."
            />
            <LoadCard
              svg={<SvgSimpleUDLV2 />}
              name="단순지지 · 등분포하중 w"
              deflection="5·w·L⁴ / (384·E·I)"
              moment="w·L² / 8"
              common="자기 무게로 휘는 보, 책이 고르게 꽂힌 선반."
            />
            <LoadCard
              svg={<SvgFixedCenterV2 />}
              name="양단 고정 · 중앙 집중하중"
              deflection="F·L³ / (192·E·I)"
              moment="F·L / 8 (단부 최대)"
              common="양 끝을 용접하거나 볼트로 단단히 잡아 돌지 못하게 한 보."
              hint="처짐이 단순지지의 1/4 — 끝을 고정하면 크게 덜 휘다"
            />
            <LoadCard
              svg={<SvgFixedUDLV2 />}
              name="양단 고정 · 등분포하중 w"
              deflection="w·L⁴ / (384·E·I)"
              moment="w·L² / 12 (단부)"
              common="건물의 보, 바닥판, 차체 보강재."
            />
          </div>

          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">풀이 예제 — 관으로 만든 외팔보</p>
            <p className="text-sm mb-3 text-foreground/85">
              길이 <F>L = 200 mm</F> 외팔보, 끝 하중 <F>F = 500 N</F>, 처짐 한계 <F>δ ≤ 1 mm</F>. 단면은 <b>관</b>(외경 20·내경 16 mm)으로 시작합니다.
            </p>
            <Step n={1} title="단면의 I 계산 (6.1절)" formula={<>I = π(20⁴ − 16⁴) / 64</>} result={<>≈ <b>4,637 mm⁴</b></>} />
            <Step n={2} title="필요 E·I 계산" formula={<>E·I = F·L³ / (3·δ) = 500 × 200³ / (3 × 1)</>} result={<>= <b>1.333 × 10⁹ N·mm²</b></>} />
            <Step n={3} title="필요 E" formula={<>E = 1.333×10⁹ / 4637</>} result={<>≈ <b>288 GPa</b> — 강(약 200 GPa)으로도 모자랍니다</>} />
            <Step n={4} title="단면 키워서 재시도" formula={<>외경 24·내경 20 → I ≈ 8,432 mm⁴</>} result={<>필요 E ≈ <b>158 GPa</b> — 강과 니켈 합금이 후보다</>} note="E 가 114 쯤인 티타늄이나 130 쯤인 구리 합금을 쓰려면 단면을 더 키운다. 형상으로 푸는 것이 첫 번째 선택이다." />
            <Step n={5} title="강도 점검 (σ_b = M/Z)" formula={<>M_max = F·L = 10⁵ N·mm, Z ≈ 703 mm³</>} result={<>σ_b ≈ 142 MPa · SF=2 → 필요 σy ≥ <b>285 MPa</b></>} />
            <Step n={6} title="앱에서 후보 보기" result={<>필터에 <b>Modulus 158 이상</b>, <b>Yield Strength 285 이상</b>을 걸고 남은 재료를 차트와 Compare 로 견줍니다.</>} />
          </div>

          {/* R66 B — Euler-Bernoulli 유도 + 외부 링크 */}
          <Note tone="why" title="Euler-Bernoulli 보 방정식">
            <p className="leading-relaxed">위의 처짐 식은 모두 아래 미분방정식 하나를 적분해서 나온 것입니다. y 는 처짐, x 는 보의 길이 방향 위치입니다.</p>
            <p className="mt-1 font-mono text-[13px]">EI · (d⁴y/dx⁴) = w(x)</p>
            <p className="mt-1 text-[12px] leading-relaxed">w(x) 는 길이에 퍼진 하중입니다. 여기에 끝의 조건을 넣어 적분합니다. 외팔보라면 박힌 끝에서 처짐과 기울기가 0 이고, 자유로운 끝에서 모멘트가 0 이며 전단력이 F 입니다.</p>
            <p className="mt-2 text-[12px] text-muted-foreground">이 식은 세 가지를 가정합니다. 단면이 휘어진 뒤에도 평평한 면으로 남고, 처짐이 길이에 비해 작으며, 전단으로 인한 변형은 무시합니다. 길이가 높이의 열 배에 못 미치는 짧고 두꺼운 보는 전단 변형까지 넣은 Timoshenko 보 이론으로 계산합니다.</p>
          </Note>
  </>);
}
