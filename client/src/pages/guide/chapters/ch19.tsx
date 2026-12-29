/* Guide ch19 — 데이터시트와 앱 데이터 읽기. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import BM from '../../../../public/build-meta.json';
import { F, Note, ExtLink, H3 } from '../components';
import { GuideFigure } from '../guide-figures';
import { tool } from '../blocks';

export default function ch19Body() {
  return (<>
          <ul className="list-disc pl-6 mt-1 space-y-1.5 leading-relaxed text-sm">
            <li>이 앱의 값은 <b>대표값과 최소~최대 범위</b>로 적혀 있습니다. 같은 합금도 만드는 공정, 열처리 상태, 시편을 떠낸 방향에 따라 크게 달라집니다. 상세 화면의 <b>공정</b> 탭에는 그 상태가 무엇을 바꾸는지 한 줄로 적혀 있습니다(H900 은 항복강도를 가장 높인 상태, HIP 은 기공을 닫아 피로를 올린 상태).</li>
            <li>값마다 <b>근거의 종류</b>가 붙어 있습니다. 실측, 핸드북, 재료군에서 가져온 추정(sub-fam · family · class), 다른 물성에서 계산한 유도이며 19.1 에서 풀어 썼습니다. 설계를 확정하기 전에 출처를 직접 확인하세요.</li>
            <li><b>적층제조(AM) 재료는 방향에 따라 성질이 다릅니다</b>(XY 와 Z). 방향과 후처리(HIP · 열처리)에 따른 차이를 반드시 따지세요. 자세한 내용은 <Link href="/guide/ch11#11.2" className="text-accent hover:underline">11.2 빌드 방향 이방성</Link>에 있습니다.</li>
            <li>마지막 판단은 항상 <b>출처(데이터시트 · 규격)</b>로 확인하고, 안전계수와 인증 요구를 적용하세요. 이 앱은 <b>후보를 좁히는 도구</b>이며 설계를 승인하는 근거가 아닙니다.</li>
          </ul>

          {/* R64 — Confidence 4 라벨 풀이 표 */}
          <H3>19.1 값의 근거 표시 읽기</H3>
          <p className="text-sm leading-relaxed">상세 화면과 비교판에서 숫자 앞의 색 점과 숫자 뒤의 표시가 그 값의 근거입니다. 같은 숫자라도 근거에 따라 쓸 수 있는 곳이 다릅니다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[18%]">표시</th><th className="p-2 font-semibold">뜻</th><th className="p-2 font-semibold w-[35%]">어디까지 쓸 수 있나</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-mono text-foreground/70">n=N (실측)</td><td className="p-2">시험으로 잰 값입니다. N 은 자료의 수입니다. n=1 이면 값 하나일 뿐이고, n 이 커야 평균과 범위로 읽을 수 있습니다.</td><td className="p-2 text-emerald-700">시제품과 예비 설계의 출발점. <span className="text-foreground/70">실측이라는 말은 잰 방법을 뜻할 뿐입니다. 시험 조건과 통계 기준이 확인되어야 인증 설계의 허용값이 됩니다.</span></td></tr>
                <tr><td className="p-2 font-mono text-sky-600">핸드북</td><td className="p-2">ASM Handbook, MMPDS, 제조사 데이터시트에 실린 대표값입니다.</td><td className="p-2 text-emerald-700">예비 설계와 후보 좁히기</td></tr>
                <tr><td className="p-2 font-mono text-amber-600">sub-fam · family · class</td><td className="p-2">그 합금의 자료가 없어 재료군의 대표값을 가져온 추정입니다. sub-fam 은 가장 좁은 군(예: 오스테나이트계 스테인리스강), family 는 더 넓은 군(스테인리스강 전체), class 는 가장 넓은 군(철계 금속 전체)입니다. 넓은 군에서 온 값일수록 그 합금의 실제 값과 멀 수 있습니다.</td><td className="p-2 text-amber-700">Ashby 차트와 후보 고르기까지. 설계값으로는 쓰지 않습니다.</td></tr>
                <tr><td className="p-2 font-mono text-rose-500">유도 (≈k·σy · ≈k·UTS)</td><td className="p-2">다른 물성에서 계산한 값입니다. 피로강도는 재료군마다 정한 비율을 항복강도에 곱해 채웠고(k = 0.30~0.52, Shigley), 그 비율이 없는 일부 강과 니켈 합금은 인장강도에 0.45(강) · 0.40(니켈)을 곱했습니다. 표시에 적힌 식(예: ≈0.38·σy)이 그 값을 만든 식입니다. 세라믹과 복합재는 피로가 일어나는 방식이 달라 이 계산을 하지 않고 비워 둡니다.</td><td className="p-2 text-rose-700">재료끼리 대략 견주는 데까지. 숫자로 설계할 때는 실측값으로 바꿉니다.</td></tr>
              </tbody>
            </table>
          </div>

          {/* R65 C — datasheet literacy. typical / minimum / A-basis / B-basis 의 의미. */}
          <H3>19.2 Datasheet 읽기 — 같은 합금이 다르게 보이는 이유</H3>
          <p className="text-sm leading-relaxed">같은 Ti-6Al-4V 인데 데이터시트마다 항복강도가 800, 830, 850 MPa 로 다르게 적혀 있습니다. 틀린 것이 아니라 <b>어떤 기준의 숫자인지</b>가 다릅니다. 평균에 가까운 대표값인지, 규격이 정한 하한인지, 통계로 보증한 하한인지를 먼저 확인합니다. ksi · °F 로 적힌 자료는 {tool('unit', '재료 데이터 단위')} 도구로 먼저 SI 로 옮깁니다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[16%]">기준</th><th className="p-2 font-semibold w-[14%]">보증 수준</th><th className="p-2 font-semibold">뜻과 쓰임</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-mono text-foreground/70">typical (대표값)</td><td className="p-2">통계적 보증 없음</td><td className="p-2">데이터시트가 대표로 내세운 값입니다. 보통 시험의 평균이지만 시편 수와 흩어짐이 함께 적혀 있지 않아, "시편의 몇 % 가 이 값을 넘는다"고 말할 수 없습니다. 교과서와 제조사 자료, 그리고 이 앱의 기본값이 이 기준입니다.</td></tr>
                <tr><td className="p-2 font-mono text-sky-600">minimum (규격 최소값)</td><td className="p-2">규격의 합격 하한</td><td className="p-2">ASTM · AMS 같은 규격이 정한 <b>합격 하한</b>입니다. 이 값에 못 미치는 재료는 출하되지 않는다는 뜻이며, 통계로 구한 값은 아닙니다. 일반 양산 부품의 설계 기준입니다.</td></tr>
                <tr><td className="p-2 font-mono text-amber-600">S-basis</td><td className="p-2">규격의 합격 하한</td><td className="p-2">MMPDS 가 규격 최소값을 그대로 옮겨 실은 값에 붙이는 이름입니다. 통계 처리를 거치지 않았으므로 <b>A-basis 와 다릅니다.</b></td></tr>
                <tr><td className="p-2 font-mono text-amber-600">A-basis</td><td className="p-2">99 % 가 넘음을 95 % 신뢰로</td><td className="p-2">재료 전체의 99 % 가 이 값 이상임을 95 % 신뢰로 보증하는 하한입니다. 정해진 시편 수와 로트 수를 채워야 이 이름을 붙일 수 있습니다(MMPDS). <b>하중을 받는 길이 하나뿐인 항공 부품</b>의 설계 허용값이며, 대표값의 80~90 % 쯤입니다.</td></tr>
                <tr><td className="p-2 font-mono text-amber-600">B-basis</td><td className="p-2">90 % 가 넘음을 95 % 신뢰로</td><td className="p-2">같은 절차로 구한, 90 % 가 이 값 이상인 하한입니다. <b>한 부품이 부러져도 다른 부품이 하중을 나눠 받는 구조</b>에 씁니다. 대표값의 85~95 % 쯤입니다.</td></tr>
                <tr><td className="p-2 font-mono text-rose-500">로트 성적서</td><td className="p-2">그 로트의 실측</td><td className="p-2">납품받은 로트를 시험한 성적서의 값입니다. 가장 구체적이지만 다른 로트에도 같다고 볼 수는 없습니다.</td></tr>
              </tbody>
            </table>
          </div>
          <GuideFigure id="ex-basis" caption="그림 · 같은 재료도 어느 통계를 쓰느냐에 따라 숫자가 세 개 나온다. (a) 평균 950 MPa, 표준편차 30 MPa 인 정규분포를 가정한 값이다. (b) 시편이 적으면 같은 95 % 신뢰를 지키려고 더 낮춰 적는다. MMPDS 의 정식 A·B-basis 는 정해진 시편 수와 lot 수까지 채워야 하므로 이 계산만으로 그 이름을 붙일 수 없다." />
          <Note tone="tip" title="어느 값을 쓸까">
            <p><b>학생 과제 · 시제품:</b> 대표값(이 앱의 기본값)에 안전계수를 줍니다.<br/>
              <b>양산 부품:</b> 규격 최소값이나 납품 로트의 성적서 값을 씁니다.<br/>
              <b>항공 · 인증 부품:</b> MMPDS 의 A-basis 나 B-basis 를 씁니다. S-basis 는 통계 허용값이 아니므로 구분합니다.<br/>
              <b>이 앱에서:</b> 19.1 의 근거 표시를 함께 봅니다. 재료군에서 가져온 값과 유도는 대표값조차 아닌 추정값이고, 실측도 시편 n 개를 잰 값일 뿐 인증 허용값이 아닙니다.</p>
          </Note>
          <p className="text-sm leading-relaxed">A-basis 와 B-basis 는 <F>평균 − k · 표준편차</F> 로 구하고, k 는 시편 수와 보증 비율, 신뢰도로 정해집니다. 시편이 적을수록 k 가 커지는 표와 계산 예는 <Link href="/guide/ch15#15.3" className="text-accent hover:underline">15.3</Link> 에 있습니다. 출처: MMPDS-08(2013) 1.4 와 9장, FAA AR-03/57.</p>

          <H3>19.3 MMPDS-08 Steel allowables (AISI 4130, AISI 4340, 8740, 300M, D6AC)</H3>
          <p className="text-sm leading-relaxed mt-1">항공기에 쓰는 강도 높은 저합금강의 설계 허용값은 MMPDS 2장에 있습니다. <b>AISI 4130</b>(크로뮴-몰리브덴강, 기체 프레임), <b>AISI 4340</b>(니켈-크로뮴-몰리브덴강), <b>8740</b>, <b>300M</b>(규소를 더한 4340, 착륙 장치), <b>D6AC</b> 가 열처리 강도 등급별로 실려 있고, 인장 · 항복 · 압축 · 전단 · 지압 강도와 탄성계수가 표로 주어집니다. 이 앱에서 이 합금들의 상세 화면을 열면 그 값이 출처와 함께 있습니다.</p>
          <p className="text-sm text-muted-foreground mt-1">출처: MMPDS-08 Chapter 2 · FAA AR-03/57.</p>

          {/* 외부 학습 자료 */}
          {/* R64 — 데이터 출처 (Provenance) */}
          <H3>19.4 데이터 출처 (Provenance)</H3>
          <p className="text-sm leading-relaxed">이 앱에는 금속 {BM.byCategory.Metal.toLocaleString()}개, 폴리머 {BM.byCategory.Polymer}개, 세라믹 {BM.byCategory.Ceramic}개, 복합재 {BM.byCategory.Composite}개를 합해 {BM.totalAlloys.toLocaleString()}개의 재료 상태가 실려 있습니다. 값은 아래 자료에서 모았습니다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[28%]">출처</th><th className="p-2 font-semibold w-[16%]">종류</th><th className="p-2 font-semibold">담당하는 범위</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">ASM Handbook Vol. 1 · 2 · 4</td><td className="p-2">핸드북</td><td className="p-2">강, 공구강, 스테인리스강, 니켈 · 코발트 · 구리 · 티타늄 · 알루미늄 · 마그네슘 합금의 대표 물성과 열처리</td></tr>
                <tr><td className="p-2 font-medium">MMPDS (옛 MIL-HDBK-5)</td><td className="p-2">항공 표준</td><td className="p-2">항공용 합금의 설계 허용값(A · B-basis)과 온도별 강도</td></tr>
                <tr><td className="p-2 font-medium">Aluminum Association</td><td className="p-2">산업 표준</td><td className="p-2">알루미늄 합금의 상태 기호별 기계적 · 열적 성질</td></tr>
                <tr><td className="p-2 font-medium">Special Metals</td><td className="p-2">제조사</td><td className="p-2">Inconel 600 · 617 · 625 · 690 · 718 · X-750, Incoloy 800H, Monel 400</td></tr>
                <tr><td className="p-2 font-medium">Haynes International</td><td className="p-2">제조사</td><td className="p-2">Haynes 230 · 282 · 25(L605), Hastelloy X 등 고온 합금</td></tr>
                <tr><td className="p-2 font-medium">Carpenter Technology</td><td className="p-2">제조사</td><td className="p-2">17-4 PH · 15-5 PH · Custom 465 · A286 · 마레이징강</td></tr>
                <tr><td className="p-2 font-medium">EOS · Renishaw · Nikon SLM Solutions · Colibrium · 3D Systems</td><td className="p-2">제조사 (적층제조)</td><td className="p-2">LPBF 재료의 방향별 · 후처리별 실측값</td></tr>
                <tr><td className="p-2 font-medium">Shigley's Mechanical Engineering Design</td><td className="p-2">교과서</td><td className="p-2">피로한도를 항복강도나 인장강도에서 어림하는 비율("유도" 값의 근거)</td></tr>
                <tr><td className="p-2 font-medium">ASME B&PV Section II-D · ASTM A335</td><td className="p-2">규격</td><td className="p-2">압력용기와 발전소용 강(Grade 91)의 고온 설계값</td></tr>
                <tr><td className="p-2 font-medium">ECCC 데이터시트</td><td className="p-2">크리프 자료</td><td className="p-2">P91 등 9 % 크로뮴강의 10만 시간 크리프 파단 강도</td></tr>
                <tr><td className="p-2 font-medium">공개 시세와 분말 판매가 (2026-12)</td><td className="p-2">시장 자료</td><td className="p-2">원소재 단가와 LPBF 분말 단가. 참고용 어림값이며 견적에 쓰지 않습니다.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">재료마다 어느 자료에서 왔는지는 상세 화면 아래쪽의 <b>출처 · 데이터시트</b>에 있고, 주소가 있으면 바로 열 수 있습니다.</p>

          {/* R64 — FAQ */}
          <H3>19.5 자주 묻는 질문 (FAQ)</H3>
          <div className="space-y-3 mt-2">
            {[
              { q: '같은 합금이 여러 줄로 나오는 까닭은?', a: <>열처리 상태(Annealed · Aged · Q+T · H900 등)마다 한 줄입니다. 같은 합금도 상태에 따라 항복강도가 두 배 넘게 다를 수 있어 나눠 실었습니다.</> },
              { q: 'class · family 표시가 붙은 값을 설계에 그대로 써도 되나요?', a: <>안 됩니다. 같은 재료군의 대표값에서 가져온 추정값입니다. 후보를 좁히거나 Ashby 차트를 볼 때까지만 쓰고, 숫자로 설계할 때는 데이터시트의 실측값을 쓰세요.</> },
              { q: 'LPBF 재료의 값은 어느 방향 기준인가요?', a: <>제조사 데이터시트 기준이며 XY(층과 나란히 당김)와 Z(층을 가로질러 당김)가 섞여 있습니다. 어느 방향이 약한지는 합금과 열처리 상태마다 다르므로 정해진 비율로 깎지 말고 같은 상태의 두 방향 값을 확인하세요. 자세한 내용은 11.2절과 15.4절에 있습니다.</> },
              { q: '피로강도가 "유도"인 재료는 믿을 만한가요?', a: <>재료군마다 정한 비율로 채운 값입니다. 표시에 식이 적혀 있습니다(예: ≈0.38·σy). 재료끼리 대략 견주는 데는 괜찮지만, 실제 설계에는 S-N 곡선이나 피로한도를 잰 값을 쓰세요.</> },
              { q: '비교판의 Radar 는 왜 21개부터 꺼지나요?', a: <>겹치는 선이 너무 많으면 구별할 수 없습니다. 20개 이하로 줄이거나 표와 CSV 로 견주세요.</> },
              { q: '파괴인성(KIC) 값이 추정인 재료가 많은 까닭은?', a: <>파괴인성은 시험이 어렵고 비싸 공개된 실측값이 적습니다. 핸드북의 재료군 값으로 보강해 지금은 금속 {BM.kicCoverage.covered}/{BM.kicCoverage.total}개({BM.kicCoverage.pct} %)에 값이 있고, 이렇게 채운 값에는 family 나 class 표시가 붙습니다.</> },
              { q: '단위와 언어는 어디서 바꾸나요?', a: <>탐색기 오른쪽 위의 <b>한 / EN</b>(언어)과 <b>SI / IMP</b>(단위) 단추입니다. 바로 바뀌고 다음에 열 때도 유지됩니다.</> },
              { q: '필터를 걸었더니 결과가 0개입니다.', a: <>필터 영역 위의 <b>기본값 복원</b>이나 결과 수 옆의 <b>필터 초기화</b>를 누르세요. 처음에는 자주 쓰는 재료(인기도 4~5)만 보이므로, 찾는 재료가 없으면 노란 띠의 <b>모두 보기</b>를 누릅니다.</> },
              { q: '지금 화면을 나중에 다시 보려면?', a: <>주소창의 주소에 필터와 선택이 담겨 있습니다. 즐겨찾기에 넣거나 주소를 보내면 같은 화면이 열립니다.</> },
              { q: '자주 쓰는 재료 묶음을 저장하려면?', a: <>탐색기 오른쪽 위의 <b>Collections</b> 에서 이름을 붙여 저장합니다. 이 브라우저에 저장되므로 다른 기기에서는 보이지 않습니다.</> },
            ].map((f, i) => (
              <details key={i} className="rounded border border-border bg-card p-2.5">
                <summary className="cursor-pointer text-sm font-semibold text-foreground/85">{f.q}</summary>
                <p className="text-[12.5px] text-foreground/80 mt-1 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">막히면 탐색기 오른쪽 위의 <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">?</kbd> 단추(또는 <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">?</kbd> 키)로 처음 안내를 다시 볼 수 있습니다.</p>

          <H3>19.6 참고문헌</H3>
          <ul className="list-disc pl-6 mt-1 space-y-1 leading-relaxed text-sm">
            <li>M. F. Ashby, <i>Materials Selection in Mechanical Design</i>, Butterworth-Heinemann — 재료 선택 방법과 성능지수.</li>
            <li>W. D. Callister, <i>Materials Science and Engineering: An Introduction</i>, Wiley — 결정 구조, 강화 방법, 상태도, 열처리.</li>
            <li>R. C. Hibbeler, <i>Mechanics of Materials</i> · Beer 외, <i>Mechanics of Materials</i> — 응력, 보의 처짐, 비틀림, 좌굴.</li>
            <li>Shigley's <i>Mechanical Engineering Design</i>, McGraw-Hill — 피로(Basquin · Goodman), 응력집중, 안전계수.</li>
            <li>Roark's <i>Formulas for Stress and Strain</i> — 보, 기둥, 압력용기의 공식 모음.</li>
            <li>MMPDS (옛 MIL-HDBK-5), Battelle Memorial Institute — A-basis · B-basis 의 통계 방법.</li>
            <li>ASM Handbook Vol. 19, <i>Fatigue and Fracture</i> — 피로와 파괴의 시험과 해석.</li>
            <li>ISO 6892 · ASTM E8 — 인장 시험 방법.</li>
            <li>R. C. Reed, <i>The Superalloys: Fundamentals and Applications</i> — 니켈 · 코발트 초합금.</li>
            <li>I. Gibson · D. Rosen · B. Stucker, <i>Additive Manufacturing Technologies</i>, Springer — 적층제조 공정.</li>
          </ul>

          {/* R66 B — 외부 학습 자료 종합 카드 */}
          <H3>19.7 외부 학습 자료 — 무료 / 인터랙티브</H3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            <div className="rounded border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">강의 (무료)</p>
              <ul className="list-disc pl-5 space-y-1 text-[13px]">
                <li><ExtLink href="https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/">MIT OCW 3.11</ExtLink> — 재료역학</li>
                <li><ExtLink href="https://www.doitpoms.ac.uk/">DoITPoMS (Cambridge)</ExtLink> — 그림을 움직여 보며 배우는 재료과학</li>
                <li><ExtLink href="https://nptel.ac.in/courses/112106227">NPTEL: Materials Selection</ExtLink> — 인도 공과대학의 무료 강의</li>
              </ul>
            </div>
            <div className="rounded border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">자료와 계산 도구</p>
              <ul className="list-disc pl-5 space-y-1 text-[13px]">
                <li><ExtLink href="https://www.engineeringtoolbox.com/">Engineering Toolbox</ExtLink> — 공식과 표, 간단한 계산기</li>
                <li><ExtLink href="https://en.wikipedia.org/wiki/Fatigue_(material)">Wikipedia: Fatigue (material)</ExtLink> — S-N 곡선과 Goodman 선도</li>
                <li><ExtLink href="https://www.matweb.com/">MatWeb</ExtLink> — 재료 데이터시트 검색(일부 무료)</li>
                <li><ExtLink href="https://materialsproject.org/">Materials Project</ExtLink> — 계산으로 구한 물성의 무료 자료(연구용)</li>
                <li><ExtLink href="https://www.nist.gov/srd">NIST SRD</ExtLink> — 미국 표준기술연구소의 표준 참조 자료</li>
                <li><ExtLink href="https://www.eccc-creep.com/">ECCC</ExtLink> — 크리프 파단 데이터시트</li>
              </ul>
            </div>
            <div className="rounded border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">규격 기관</p>
              <ul className="list-disc pl-5 space-y-1 text-[13px]">
                <li><ExtLink href="https://www.astm.org/">ASTM International</ExtLink> — 시험 규격(E8 · E23 · E466 · E399)</li>
                <li><ExtLink href="https://www.iso.org/standards.html">ISO</ExtLink> — 6892(인장) · 14801(치과 임플란트 피로)</li>
                <li><ExtLink href="https://www.asme.org/codes-standards">ASME B&PV Code</ExtLink> — 압력용기와 보일러</li>
                <li><ExtLink href="https://www.aluminum.org/standards">Aluminum Association</ExtLink> — 알루미늄 합금 번호와 상태 기호</li>
                {/* AUD N06 (2026-09-22) — 예전 링크 iss.it 는 이탈리아 보건기관(Istituto Superiore di Sanità)이었다. 의도한 자료는
                    철강협회(IISI, 2008년부터 worldsteel)와 ISO 철강 기술위원회 TC 17 — 기관명과 링크 대상을 일치시킨다. */}
                <li><ExtLink href="https://worldsteel.org/">worldsteel (World Steel Association, 구 IISI)</ExtLink> — 철강 통계와 규격 안내</li>
                <li><ExtLink href="https://www.iso.org/committee/46232.html">ISO/TC 17 Steel</ExtLink> — ISO 철강 기술위원회</li>
              </ul>
            </div>
            <div className="rounded border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">제조사 데이터시트</p>
              <ul className="list-disc pl-5 space-y-1 text-[13px]">
                <li><ExtLink href="https://www.specialmetals.com/documents/technical-bulletins/">Special Metals</ExtLink> — Inconel · Incoloy</li>
                <li><ExtLink href="https://haynesintl.com/alloys/">Haynes International</ExtLink> — Haynes · Hastelloy</li>
                <li><ExtLink href="https://www.carpentertechnology.com/">Carpenter Technology</ExtLink> — 석출경화 스테인리스강 · 마레이징강</li>
                <li><ExtLink href="https://www.eos.info/metal-solutions/metal-materials">EOS</ExtLink> — LPBF 재료</li>
                <li><ExtLink href="https://www.renishaw.com/en/metal-3d-printing-materials--32084">Renishaw</ExtLink> — LPBF 재료</li>
                <li><ExtLink href="https://www.alcoa.com/global/en/products/aerospace/aerospace-resources">Alcoa Aerospace</ExtLink> — 알루미늄 합금</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-4 border-t border-border">
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline underline-offset-2">
              <ArrowLeft className="w-4 h-4" /> 탐색기로 돌아가 바로 적용해 보기
            </Link>
          </div>
  </>);
}
