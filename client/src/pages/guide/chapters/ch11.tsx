/* Guide ch11 — LPBF 로 옮기는 순서와 관문. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { Note, H3, Step, ExtLink } from '../components';
import { GuideFigure } from '../guide-figures';
import { tool } from '../blocks';
import { SvgAMAnisotropy, SvgHIPEffect } from '../svgs';

export default function ch11Body() {
  return (<>
          <H3>11.1 기존 부품을 LPBF 로 옮기는 세 관문</H3>
          <p className="text-sm leading-relaxed">재료 후보를 골랐다고 해서 LPBF 부품이 되는 것은 아니다. 같은 이름의 합금이라도 분말을 어떤 레이저 조건으로 녹였는지, 녹인 뒤 어떤 열처리를 했는지, 그 결과를 어떤 시편으로 어떻게 쟀는지에 따라 강도·연신·피로가 크게 달라진다. 4부와 5부는 그 세 관문을 순서대로 다룬다.</p>
          <Step n={1} title="파라미터 개발 — 분말을 빈틈없이, 균열 없이 녹이는 조건 찾기" result="목표 밀도에 이르고 균열이 없는 시편이 빌드마다 반복해서 나오는 고정된 파라미터 세트" />
          <Step n={2} title="열처리 — As-built 조직을 쓰임새에 맞는 조직으로 바꾸기" result="기존 부품의 요구 물성을 만족하는 LPBF 전용 열처리 경로" />
          <Step n={3} title="측정과 검증 — 정해진 방향·위치·상태의 시편으로 재고 판정하기" result="데이터시트와 같은 조건에서 비교할 수 있는 측정값과 합격 판정" />
          <p className="text-sm leading-relaxed">첫째 관문은 <Link href="/guide/ch13" className="text-accent hover:underline">Ch.13</Link>, 둘째는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link>, 셋째는 <Link href="/guide/ch15" className="text-accent hover:underline">Ch.15</Link>~<Link href="/guide/ch18" className="text-accent hover:underline">Ch.18</Link>이 맡는다. 재료를 처음 배우는 사람은 "원리" 부분과 그림으로 왜 그런지를 이해하고, 실무자는 "따라 하기" 부분의 절차와 점검표를 그대로 쓰면 된다. 후보를 숫자로 거르고, 남은 결함과 빌드 시간을 어림하고, 다른 방법으로 적힌 데이터시트 값을 맞추는 계산은 <Link href="/guide/ch12" className="text-accent hover:underline">Ch.12</Link>에 모았다. 기존 소재의 성격과 그 후손 가운데 LPBF 로 찍히는 합금은 <Link href="/guide/ch9" className="text-accent hover:underline">Ch.9</Link>와 <Link href="/guide/ch10" className="text-accent hover:underline">Ch.10</Link>에서 찾는다. 이 장은 세 관문에 들어가기 전에 알아야 할 방향 차이, 후처리 순서, 가공 가능성을 먼저 본다.</p>
          <Note tone="warn" title="다루는 범위">
            <p>레이저 분말 베드 용융(LPBF) 한 공정만 다룬다. 전자빔(EBM), 직접 에너지 용착(DED), 바인더 젯(Binder Jet)도 금속을 쌓지만 조직과 결함이 달라 이 가이드의 수치를 그대로 옮길 수 없다. 수치는 규격·제조사 데이터시트·논문에서 온 것이며, 출처는 각 절 끝에 적었다. 장비·분말 lot 이 바뀌면 같은 절차를 다시 밟아 확인해야 한다.</p>
          </Note>

          <H3>11.2 빌드 방향 이방성 (XY vs Z)</H3>
          <p className="text-sm leading-relaxed">LPBF 부품은 적층 방향 (보통 Z, "build direction") 과 적층면 (XY) 사이에 미세조직 차이가 큽니다. 성질마다 영향이 다릅니다.</p>
          {/* R68 — AM 빌드 방향 이방성 도식 */}
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto">
            <svg viewBox="0 0 480 220" className="w-full min-w-[460px] h-auto">
              {/* Build plate */}
              <rect x="20" y="170" width="200" height="10" fill="oklch(0.6 0.04 250)" />
              <text className="svg-text-bg-sm" x="120" y="200" textAnchor="middle" fontSize="10" fill="oklch(0.4 0.04 250)">빌드 플레이트</text>
              {/* Layers stacked */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <rect key={i} x="80" y={150 - i * 16} width="80" height="14" fill={i % 2 === 0 ? 'oklch(0.85 0.05 90)' : 'oklch(0.82 0.05 90)'} stroke="oklch(0.5 0.05 90)" strokeWidth="0.5" />
              ))}
              {/* Z arrow */}
              <line x1="170" y1="155" x2="170" y2="25" stroke="oklch(0.55 0.18 30)" strokeWidth="2" markerEnd="url(#amArrZ)" />
              <text className="svg-text-bg-sm" x="178" y="100" fontSize="11" fill="oklch(0.4 0.18 30)" fontWeight="bold">Z (빌드 방향)</text>
              <text className="svg-text-bg-sm" x="178" y="115" fontSize="9" fill="oklch(0.4 0.18 30)" fontStyle="italic">층을 가로지른다</text>
              {/* XY arrow */}
              <line x1="60" y1="80" x2="80" y2="80" stroke="oklch(0.55 0.12 220)" strokeWidth="2" markerEnd="url(#amArrXY)" />
              <text className="svg-text-bg-sm" x="30" y="78" fontSize="11" fill="oklch(0.4 0.12 220)" fontWeight="bold">XY</text>
              <text className="svg-text-bg-sm" x="20" y="92" fontSize="9" fill="oklch(0.4 0.12 220)">(층을 따라)</text>
              {/* Microstructure: column grains right side */}
              <g stroke="oklch(0.3 0.04 250)" strokeWidth="0.7" fill="none">
                <rect x="280" y="40" width="160" height="140" fill="oklch(0.95 0.005 250)" stroke="oklch(0.5 0.04 250)" />
                {[0, 1, 2, 3, 4].map((i) => (
                  <line key={i} x1={290 + i * 30} y1="45" x2={290 + i * 30} y2="175" />
                ))}
                {/* Horizontal layer interfaces */}
                {[0, 1, 2, 3, 4].map((i) => (
                  <line key={i} x1="285" y1={60 + i * 25} x2="435" y2={60 + i * 25} strokeDasharray="2 2" opacity="0.5" />
                ))}
              </g>
              <text className="svg-text-bg-sm" x="360" y="32" textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">미세조직 (단면)</text>
              <text className="svg-text-bg-sm" x="360" y="200" textAnchor="middle" fontSize="9" fill="oklch(0.5 0.04 250)">세로 = 기둥꼴 결정립 · 가로 = 층 경계</text>
              <defs>
                <marker id="amArrZ" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="oklch(0.55 0.18 30)" /></marker>
                <marker id="amArrXY" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="oklch(0.55 0.12 220)" /></marker>
              </defs>
              <text className="svg-text-bg-sm" x="240" y="15" textAnchor="middle" fontSize="11" fill="oklch(0.3 0.04 250)" fontWeight="bold">AM 빌드 방향 이방성</text>
            </svg>
          </div>
          <ul className="list-disc pl-6 mt-1 text-sm leading-relaxed">
            <li><b>강도 (σy·UTS)</b>: 방향 차이의 크기와 부호가 합금·열처리 상태에 따라 다르다. 하나의 비율로 일반화하지 않는다.</li>
            <li><b>연신율 El.</b>: 층 경계의 융합 불량이 하중과 수직이면 세로(Z) 시편이 먼저 끊어진다. 반대로 316L · CoCrMo · Inconel 718 의 As-built 데이터시트는 세로 시편의 연신이 가로보다 높다(<Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link>의 합금별 값). 어느 방향이 약한지는 합금별 데이터로 확인한다.</li>
            <li><b>피로 강도 σf</b>: 표면 거칠기와 층 경계 결함에 민감하다. 같은 결함이라도 하중과 수직일 때 더 불리하다. 가공·HIP 후에는 방향 차이가 줄어든다.</li>
            <li><b>탄성계수 E</b>: 보통 방향 차이가 작다고 보고 하나의 값을 쓴다. 다만 결정 방향이 한쪽으로 강하게 쏠린 니켈 합금과 316L 은 방향마다 달라질 수 있어, 처짐이 중요하면 쓰는 방향으로 잰다(쏠림을 보는 법은 <Link href="/guide/ch16#16.3" className="text-accent hover:underline">16.3</Link>).</li>
          </ul>
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto"><div className="min-w-[460px] h-[256px]"><SvgAMAnisotropy /></div></div>
          <Note tone="tip">
            <b>실무 팁.</b> 응력이 한 방향이면 XY 평면을 그 방향으로 배치하도록 빌드 방향 설계. 회전 부품·복잡 형상은 <b>HIP 처리로 이방성·기공 동시 감소</b>가 표준.
          </Note>

          <H3>11.3 후처리 표준 워크플로우</H3>
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto"><div className="min-w-[460px] h-[236px]"><SvgHIPEffect /></div></div>
          {/* R68 — 후처리 7단계 flow 도식 */}
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto">
            <svg viewBox="0 0 980 180" className="min-w-[900px] h-auto">
              {[
                { label: 'AM 빌드', sub: 'as-built', color: 'oklch(0.88 0.06 90)' },
                { label: 'Stress relief', sub: '플레이트에 붙은 채', color: 'oklch(0.88 0.08 30)' },
                { label: '플레이트 분리', sub: '서포트 제거', color: 'oklch(0.88 0.05 250)' },
                { label: 'HIP', sub: '기공 제거', color: 'oklch(0.88 0.10 220)' },
                { label: '열처리', sub: 'Solution + Aging', color: 'oklch(0.88 0.08 110)' },
                { label: '기계가공', sub: 'finishing', color: 'oklch(0.88 0.05 250)' },
                { label: 'CT·NDT', sub: '검사', color: 'oklch(0.88 0.14 145)' },
              ].map((s, i) => (
                <g key={i}>
                  <rect x={10 + i * 138} y="48" width="124" height="84" rx="8" fill={s.color} stroke="oklch(0.35 0.06 250)" strokeWidth="1.5" />
                  <text x={72 + i * 138} y="76" textAnchor="middle" fontSize="14" fontWeight="800" fill="oklch(0.20 0.04 250)">{i + 1}. {s.label}</text>
                  <text x={72 + i * 138} y="95" textAnchor="middle" fontSize="11" fontWeight="600" fill="oklch(0.30 0.04 250)">{s.sub}</text>
                  <text x={72 + i * 138} y="118" textAnchor="middle" fontSize="10" fill="oklch(0.40 0.04 250)" fontStyle="italic">
                    {['as-built', '합금별 온도', '와이어컷', '합금별 · ≥100 MPa', 'alloy 별', 'Ra 0.5-3μm', 'CT · PT · FPI'][i]}
                  </text>
                  {i < 6 && <line x1={134 + i * 138} y1="88" x2={148 + i * 138} y2="88" stroke="oklch(0.55 0.14 220)" strokeWidth="2.5" markerEnd="url(#wfArr)" />}
                </g>
              ))}
              <defs><marker id="wfArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="oklch(0.55 0.14 220)" /></marker></defs>
              <text x="490" y="26" textAnchor="middle" fontSize="15" fill="oklch(0.20 0.04 250)" fontWeight="800">AM 부품 후처리 워크플로우 (7단계)</text>
              <text x="490" y="158" textAnchor="middle" fontSize="12" fill="oklch(0.40 0.04 250)" fontStyle="italic">vendor·alloy·용도에 따라 일부 단계 생략 가능 — 항공·의료는 모든 단계 표준</text>
            </svg>
          </div>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold">단계</th><th className="p-2 font-semibold">처리</th><th className="p-2 font-semibold">목적</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2">①</td><td className="p-2 font-medium">Stress relief (온도는 합금별 — 예: AlSi10Mg 270–300 °C, Ti-6Al-4V 480–650 °C)</td><td className="p-2">빌드 잔류응력 완화. 대부분 빌드플레이트 분리 전에 한다. 제조사가 생략을 허용하는 합금만 예외.</td></tr>
                <tr><td className="p-2">②</td><td className="p-2 font-medium">서포트 제거 · 빌드플레이트 와이어컷</td><td className="p-2">기계적 분리. 표면 거칠기 ~30 µm Ra 잔류.</td></tr>
                <tr><td className="p-2">③</td><td className="p-2 font-medium">HIP (Hot Isostatic Press, ≥100 MPa · 온도는 합금별 — 예: AlSi10Mg 510–520 °C, Ti-6Al-4V 약 920 °C, Inconel 718 1120–1185 °C)</td><td className="p-2">내부의 닫힌 기공을 압착 → 피로 ↑ · 연신 ↑ · 강도는 대개 약간 ↓. 표면과 이어진 기공은 닫지 못한다. 항공·의료 표준.</td></tr>
                <tr><td className="p-2">④</td><td className="p-2 font-medium">Solution + Aging (alloy-specific)</td><td className="p-2">Ti-6Al-4V STA · Inconel 718 STA·DSA · 17-4 PH H900/H1025 · AlSi10Mg T6</td></tr>
                <tr><td className="p-2">⑤</td><td className="p-2 font-medium">기계가공 · 연마 (Ra 0.5–3 µm)</td><td className="p-2">치수 정밀 · 피로 강도 ↑ (표면 노치 효과 ↓)</td></tr>
                <tr><td className="p-2">⑥</td><td className="p-2 font-medium">표면 처리 (PVD·CVD·micro arc oxidation·anodize)</td><td className="p-2">내마모·내식·외관. 의료·항공 표준.</td></tr>
                <tr><td className="p-2">⑦</td><td className="p-2 font-medium">검사 (CT 스캔 · 침투탐상 PT · 형광탐상 FPI)</td><td className="p-2">내부 기공·균열 · 표면 결함. 항공·우주 표준.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed mt-2">온도·시간은 합금과 규격마다 다르다. 합금별 경로와 근거는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14 LPBF 부품 열처리</Link>에 있다.</p>

          <H3>11.4 가공·제조 가능성 (Manufacturability)</H3>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[20%]">공정</th><th className="p-2 font-semibold w-[12%]">평가 지표</th><th className="p-2 font-semibold">고려사항</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">절삭 (machining)</td><td className="p-2 font-mono">Machinability rating (AA 1100 = 100%)</td><td className="p-2">AA 6061 = 70% · AISI 1018 강 = 70% · AISI 4140 = 60% · 304 SS = 40% · Ti-6Al-4V = 22% · Inconel 718 = 12% · CoCrMo = 10%. 가공시간 = (100/MR) × 기본. 절삭유·공구 마모도 비례.</td></tr>
                <tr><td className="p-2 font-medium">용접 (welding)</td><td className="p-2 font-mono">CET (Carbon Equivalent) · Schaeffler diagram</td><td className="p-2">CET &lt; 0.4 = pre-heat 불요. CET 0.4–0.6 = 150–200 °C pre-heat. CET &gt; 0.6 = 위험 (예: AISI 4340 · maraging). Stainless 는 {tool('schaeffler', 'Schaeffler 도표')} 로 Cr/Ni eq 평가.</td></tr>
                <tr><td className="p-2 font-medium">성형 (forming)</td><td className="p-2 font-mono">N-value (변형 경화 지수) · r-value</td><td className="p-2">Deep drawing 은 n &gt; 0.2, r &gt; 1.4 권장. 304 SS / 6022-T4 Al 우수. AA 7075 / 마라징 어려움.</td></tr>
                <tr><td className="p-2 font-medium">단조 (forging)</td><td className="p-2 font-mono">Forgeability rating</td><td className="p-2">Al · AISI 1018 강 우수. Ti · Ni superalloy 는 좁은 온도창 (Ti-6Al-4V 950–1000 °C). 정밀 단조 (closed die) 는 부품마다 다이 비용 ↑.</td></tr>
                <tr><td className="p-2 font-medium">주조 (casting)</td><td className="p-2 font-mono">유동성 · 수축률 · 결함률</td><td className="p-2">Investment casting (Ti · CoCrMo · 304SS · Inconel 718) — 정밀 ±0.5%. Die casting (Al · Zn · Mg). Sand casting (탄소강 · Al · 청동).</td></tr>
                <tr><td className="p-2 font-medium">LPBF</td><td className="p-2 font-mono">분말 spec · 빌드 방향 · 후처리</td><td className="p-2">파라미터가 검증된 합금부터 (Ti-6Al-4V · Inconel 718 · 17-4 PH · AISI 316L · AlSi10Mg · CoCrMo). 같은 합금도 후처리에 따라 성능이 ±20% 변한다. 파라미터는 <Link href="/guide/ch13" className="text-accent hover:underline">Ch.13</Link>, 열처리는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link> 참고.</td></tr>
                <tr><td className="p-2 font-medium">표면처리</td><td className="p-2 font-mono">밀착성 · 두께 · 환경 적합성</td><td className="p-2">Al 양극산화 (anodize) · 강 도금 (Zn · Cd · Cr) · Ti TiN/DLC · stainless passivation. 의료 임플란트는 micro arc oxidation 또는 plasma electrolytic oxidation.</td></tr>
              </tbody>
            </table>
          </div>
          <GuideFigure id="ex-dfm" caption="그림 · LPBF 로 만들 수 있는 모양에는 최소 크기와 각도가 있다. 장비 제조사의 설계 안내서에 나온 출발값이다. 각도는 빌드 플레이트를 기준으로 잰다. 그림의 크기는 이해를 돕기 위한 것으로 실제 비율이 아니다." />
          <p className="text-sm leading-relaxed mt-2">벽, 틈, 작은 구멍, 45° 기준은 <ExtLink href="https://www.fama3d.com/wp-content/uploads/2023/05/guidelines-lpbf-3d-print.pdf">Fama3D 안내서</ExtLink>, 5 mm 구멍과 3 mm 분말 구멍은 <ExtLink href="https://xactmetal.com/wp-content/uploads/2020/04/Xact-Metal-Design-Guide.pdf">Xact Metal 안내서</ExtLink>의 값이다. 한계는 장비마다 다르다. Xact Metal 은 조건을 맞추면 벽 0.1 mm, 구멍 0.2 mm 까지 된다고 적고, 30~45° 면은 지지대 없이 서지만 아랫면이 거칠어진다고 적는다. 벽이 0.3 mm 에 가까운 부품은 같은 두께의 시험 조각을 먼저 찍어 본다.</p>

          <Note tone="warn" title="AM 데이터 한계">
            <p>이 앱의 AM 합금 데이터는 vendor datasheet (EOS · Renishaw · Sandvik · SLM Solutions · GE Additive 등) 기반이며, <b>특정 build orientation · 후처리 condition</b> 의 측정값입니다. 다른 vendor·다른 machine 으로 같은 합금을 빌드하면 결과가 ±20% 변동 가능합니다.</p>
            <p className="mt-2"><b>실무</b>: 항공·의료·압력용기 등 인증 부품은 자체 시편으로 σy·UTS·El·피로·CT scan 검증 후 사용. 이 앱은 후보 좁히기 도구입니다.</p>
          </Note>
  </>);
}
