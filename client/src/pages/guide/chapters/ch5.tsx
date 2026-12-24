/* Guide ch5 — 요구를 숫자로, 안전계수. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Lightbulb } from 'lucide-react';
import { F, Note, ExtLink, H3, Step } from '../components';
import { SvgSafetyFactor } from '../svgs';
import { GuideFigure } from '../guide-figures';

export default function ch5Body() {
  return (<>

          <H3><Lightbulb className="w-4 h-4 text-amber-500"/> 5.1 응력 = 힘 ÷ 면적 — 가장 먼저 만나는 식</H3>
          <p className="leading-relaxed">
            막대를 잡아당기는 힘 <F>F</F> 가 단면적 <F>A</F> 에 골고루 퍼진다면, 단면 안 어디서나 같은 응력이 작용합니다. 이게 <F>σ = F / A</F>.
            영구 변형을 막으려면 <b>작용 응력이 항복강도 σy 보다 충분히 작아야</b> 합니다.
          </p>
          <Note tone="why">
            <p>σy 를 그대로 쓰지 않고 “안전계수 SF” 로 나눠 “허용응력” 을 만듭니다. 측정 오차, 결함, 충격, 환경, 데이터 불확실성 같은 미지의 요소에 대비하는 여유분이죠.</p>
            <p className="mt-1 font-mono text-[13px]">허용응력 = σy / SF &nbsp;→&nbsp; 필요 σy ≥ SF · σ = SF · F / A</p>
            <p className="mt-1 text-muted-foreground">정적·연성 부품은 보통 <F>SF = 1.5~2</F>, 인명·취성·불확실 영역은 더 높게.</p>
          </Note>
          <div className="rounded-lg border border-border bg-card p-3 my-3 h-[260px]"><SvgSafetyFactor /></div>
          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">📐 워크드 예제 — 인장 부재</p>
            <p className="text-sm text-foreground/85 mb-3">
              지름 약 5 mm, 단면적 <F>A = 20 mm²</F>인 봉이 <F>F = 4000 N</F>의 인장하중을 받습니다. <F>SF = 2</F>로 설계합니다.
            </p>
            <Step n={1} title="작용 응력 계산" formula={<>σ = F / A</>} result={<>σ = 4000 / 20 = <b>200 MPa</b></>} />
            <Step n={2} title="안전계수 적용 → 필요 σy" formula={<>필요 σy ≥ SF · σ</>} result={<>≥ 2 × 200 = <b>400 MPa</b></>} />
            <Step n={3} title="앱에서 후보 좁히기" result={<>좌측 <b>Yield Strength</b> 필터 하한을 <b>400</b>으로 설정.</>} note="알루미늄 일반품은 탈락, 고강도 알루미늄 일부·강·티타늄·니켈 통과." />
          </div>

          <H3><Lightbulb className="w-4 h-4 text-amber-500"/> 5.2 처짐과 강성 — “덜 휘려면 E가 얼마여야 하나?”</H3>
          <p className="leading-relaxed">
            “덜 휜다”는 <b>강성</b>의 문제이고, 강성은 <b>형상(I)</b> + <b>재료 E</b>로 결정됩니다. 가장 단순한 예는 외팔보:
          </p>
          <p className="font-mono text-[13px] mt-1 bg-muted/40 inline-block px-2 py-1 rounded">δ_max = F · L³ / (3 · E · I)</p>
          <p className="text-sm mt-2 text-muted-foreground">
            <F>I</F> = 단면 2차모멘트(단면 모양으로 결정, 6.1절). 처짐 한계 <F>δ_max</F> 를 정하면 식을 뒤집어서 <F>필요 E·I</F> 를 알 수 있고, <F>I</F> 가 단면으로 정해지면 <F>필요 E</F> 가 나옵니다.
          </p>

          <div className="rounded-lg border border-emerald-400/30 bg-emerald-50/40 p-4 my-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 mb-2">📐 워크드 예제 — 외팔보 처짐 한계</p>
            <p className="text-sm text-foreground/85 mb-3">
              길이 <F>L = 100 mm</F>, 단면 2차모멘트 <F>I = 1,000 mm⁴</F> 인 외팔보가 <F>F = 200 N</F> 끝하중에서 <F>δ ≤ 0.5 mm</F> 로 유지되어야 합니다.
            </p>
            <Step n={1} title="처짐 식 뒤집기" formula={<>필요 E = F·L³ / (3·I·δ_max)</>} />
            <Step n={2} title="값 대입" formula={<>= 200 × 100³ / (3 × 1000 × 0.5)</>} result={<>= 133,000 MPa = <b>133 GPa</b></>} />
            <Step n={3} title="앱에서 후보 좁히기" result={<><b>Modulus</b> 필터 하한 133 GPa.</>} note="알루미늄(~70) 탈락 · 티타늄(~115) 부족 · 강(~200)·텅스텐 통과." />
          </div>

          <Note tone="tip">
            <b>강성 직관.</b> 강성이 부족하면 보통 <b>단면을 키우는 게 재료를 바꾸는 것보다 효과적</b>입니다 (<F>I</F> 는 두께의 <b>세제곱</b>에 비례 — 6.1절 참고). 무게·공간 제약이 빡빡할 때만 “더 단단한 재료”로 갑니다.
          </Note>
          <GuideFigure id="ex-stiffness" caption="그림 · 보를 조금만 높이면 E 가 낮은 재료로도 같은 처짐을 맞춘다. 위 예제의 보를 폭 12 mm 로 두고 높이만 바꾼 계산이다. (a) 높이 10 mm 에서는 강만 0.5 mm 안에 들지만, 티타늄은 10.5 mm, 알루미늄은 12.5 mm 로 높이면 들어온다. (b) 그렇게 맞춘 알루미늄 보의 무게는 강의 절반이다." />

          <H3><Lightbulb className="w-4 h-4 text-amber-500"/> 5.3 그 밖의 흔한 변환 (치트시트)</H3>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold">요구</th><th className="p-2 font-semibold">보는 물성 / 식</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top">
                <tr><td className="p-2">반복·진동 하중</td><td className="p-2"><b>피로강도</b> ≥ 응력진폭 × SF — 정적 σy 만으로 부족</td></tr>
                <tr><td className="p-2">충격·갑작스런 하중</td><td className="p-2"><b>연신율·충격값</b> 충분 (취성 회피), 동시에 강도</td></tr>
                <tr><td className="p-2">고온 사용</td><td className="p-2"><b>최대사용온도</b> ≥ 사용온도, 그리고 <b>그 온도에서의</b> σy/UTS (상세의 “온도-강도” 곡선)</td></tr>
                <tr><td className="p-2">열변형/끼워맞춤</td><td className="p-2">열응력 <F>σ ≈ E·CTE·ΔT</F>, 치수변화 <F>ΔL = L·CTE·ΔT</F> → 작은 <b>CTE</b></td></tr>
                <tr><td className="p-2">방열</td><td className="p-2">높은 <b>열전도도 k</b> (경량 방열은 <F>k/ρ</F>)</td></tr>
                <tr><td className="p-2">부식·내후</td><td className="p-2">환경에 맞는 <b>내식성</b> 등급(정성) — 정량은 데이터시트 확인</td></tr>
              </tbody>
            </table>
          </div>

          {/* R65 B — 안전계수 사전 (산업·조건·규격별). 학생들이 가장 자주 막히는 부분. */}
          <H3>5.4 안전계수 (SF) 사전 — "얼마로 잡아야 하나"</H3>
          <p className="text-sm leading-relaxed">SF = 작용응력 대비 허용응력의 여유. 너무 낮으면 위험·인명, 너무 높으면 무겁고 비쌈. 산업·조건·규격이 SF 의 기준을 정합니다.</p>

          <H3>5.4.1 산업·용도별 일반 SF</H3>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[24%]">산업·용도</th><th className="p-2 font-semibold w-[14%]">SF 범위</th><th className="p-2 font-semibold">근거·규격</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">항공 (구조)</td><td className="p-2 text-emerald-700 font-mono">1.5 (Ultimate) · 1.0 (Limit)</td><td className="p-2">FAR 25.303 / EASA CS-25 — 무게 critical 한 만큼 SF 낮춤. 시험 검증 필수.</td></tr>
                <tr><td className="p-2 font-medium">자동차 (구조)</td><td className="p-2 text-emerald-700 font-mono">2 ~ 3</td><td className="p-2">SAE J1100 / 일반 OEM. 충돌·피로 별도 마진.</td></tr>
                <tr><td className="p-2 font-medium">일반 기계 (정적)</td><td className="p-2 text-emerald-700 font-mono">1.5 ~ 2</td><td className="p-2">교과서 기본값. ASME B&PV Sec.II Pt.D 의 σ_allow = σy/1.5.</td></tr>
                <tr><td className="p-2 font-medium">압력 용기</td><td className="p-2 text-amber-700 font-mono">3 ~ 4 (UTS), 1.5 (σy)</td><td className="p-2">ASME B&PV Sec.VIII Div.1 — 누설·파열 인명 안전.</td></tr>
                <tr><td className="p-2 font-medium">크레인·리프팅</td><td className="p-2 text-amber-700 font-mono">5 ~ 10</td><td className="p-2">OSHA · ASME B30 — 충격 + 인명. wire rope 는 10.</td></tr>
                <tr><td className="p-2 font-medium">엘리베이터·승강기</td><td className="p-2 text-amber-700 font-mono">8 ~ 12</td><td className="p-2">EN 81 / ASME A17.1 — 인명 + 사이클 큼.</td></tr>
                <tr><td className="p-2 font-medium">의료 임플란트</td><td className="p-2 text-amber-700 font-mono">5 ~ 10 (피로)</td><td className="p-2">ISO 14801 (치아) · ISO 7206 (고관절). 10⁶ 사이클 무파손.</td></tr>
                <tr><td className="p-2 font-medium">건축 구조 강재</td><td className="p-2 text-emerald-700 font-mono">1.5 ~ 2.5</td><td className="p-2">AISC / EUROCODE 3 · KBC. LRFD load·resistance factor.</td></tr>
                <tr><td className="p-2 font-medium">시제품·실험</td><td className="p-2 text-emerald-700 font-mono">1.5</td><td className="p-2">설계 검증용. 양산 전 SF 재조정.</td></tr>
              </tbody>
            </table>
          </div>

          <H3>5.4.2 조건·하중 종류별 SF 가산 (multiplicative)</H3>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[28%]">조건</th><th className="p-2 font-semibold">가산</th><th className="p-2 font-semibold">이유</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">반복 하중 (피로)</td><td className="p-2 font-mono">× 2 ~ 4</td><td className="p-2">σf ≈ 0.4~0.5·UTS (Shigley, 강). 노치·표면 거칠기 영향 포함.</td></tr>
                <tr><td className="p-2 font-medium">충격 하중</td><td className="p-2 font-mono">× 2 ~ 3</td><td className="p-2">동적 응력 = 정적 응력 × √(낙하높이/처짐) 의 2~3 배 가산.</td></tr>
                <tr><td className="p-2 font-medium">취성 재료 (tool steel · 세라믹)</td><td className="p-2 font-mono">× 2 ~ 5</td><td className="p-2">변형 경고 없이 파단. Weibull 분포 큰 편차.</td></tr>
                <tr><td className="p-2 font-medium">고온 (creep 영역)</td><td className="p-2 font-mono">× 1.5 ~ 3</td><td className="p-2">10⁵ h creep rupture stress 별도 적용 + 추가 SF.</td></tr>
                <tr><td className="p-2 font-medium">부식·환경 (해수·산성)</td><td className="p-2 font-mono">× 1.3 ~ 2</td><td className="p-2">두께 손실 보정 (보통 1 mm/10년).</td></tr>
                <tr><td className="p-2 font-medium">데이터 불확실성 (class·derived)</td><td className="p-2 font-mono">× 1.5 ~ 2</td><td className="p-2">측정값 아닌 추정. detail 패널의 confidence 라벨 확인.</td></tr>
                <tr><td className="p-2 font-medium">제조 변동 (cast · AM)</td><td className="p-2 font-mono">× 1.2 ~ 2</td><td className="p-2">batch 간 변동, 빌드 방향 영향.</td></tr>
              </tbody>
            </table>
          </div>

          <Note tone="tip" title="실무 SF 계산 — 예제">
            <p>자동차 부품 (일반 기계 SF=2) + 반복 하중 (×3) + 부식 (×1.3) + AM 제조 (×1.5)</p>
            <p className="mt-1 font-mono text-[13px]">→ 최종 SF = 2 × 3 × 1.3 × 1.5 ≈ <b>11.7</b></p>
            <p className="mt-1 text-muted-foreground">실제로는 각 항목 root 평균이나 max 사용 (보수성 vs 비용 trade-off). 위 값은 상한선 — 시험 결과로 점진적 조정.</p>
          </Note>

          <Note tone="warn" title="SF 가 너무 높으면">
            과한 SF = 무겁고 비싸고 가공 어려움. <b>SF 낮추는 방법</b>: ① 측정 데이터 (n=N · handbook) 사용 → 추정 SF 제거 / ② 시제품 시험으로 실제 분포 확인 / ③ 동적 / 환경 SF 는 시험으로 직접 확인. 학생 프로젝트는 SF=2 로 시작 후 점진 조정.
          </Note>

          <Note tone="info" title="📚 더 학습 — 응력·안전계수">
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li><ExtLink href="https://en.wikipedia.org/wiki/Stress%E2%80%93strain_curve">Wikipedia: Stress-strain curve</ExtLink> — σy · UTS · 연신율 그래프 설명</li>
              <li><ExtLink href="https://en.wikipedia.org/wiki/Factor_of_safety">Wikipedia: Factor of safety</ExtLink> — 산업·규격별 SF 정리</li>
              <li><ExtLink href="https://www.engineeringtoolbox.com/factors-safety-fos-d_1624.html">Engineering Toolbox: Factors of Safety</ExtLink> — 빠른 참조</li>
              <li><ExtLink href="https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/">MIT OCW 3.11 Mechanics of Materials</ExtLink> — 응력·변형률·피로 강의</li>
            </ul>
          </Note>
  </>);
}
