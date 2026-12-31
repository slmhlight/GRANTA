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
          <p className="text-sm leading-relaxed">LPBF 는 분말을 한 층씩 깔고 레이저로 녹여 아래에서 위로 쌓는다. 쌓아 올리는 방향을 Z(빌드 방향), 한 층이 놓이는 평면을 XY 라 한다. 열이 아래로 빠지면서 굳기 때문에 결정립이 Z 방향으로 길게 자라고, 층과 층 사이에는 덜 녹은 틈이 남을 수 있다. 그래서 같은 부품도 어느 방향으로 당기느냐에 따라 성질이 다르다. 이를 이방성이라 한다. 시험 성적서에서 가로(XY) 시편은 눕혀 찍어 층을 따라 당긴 것이고, 세로(Z) 시편은 세워 찍어 층을 가로질러 당긴 것이다.</p>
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
          <p className="text-sm leading-relaxed">방향의 영향은 성질마다 다르다.</p>
          <ul className="list-disc pl-6 mt-1 text-sm leading-relaxed">
            <li><b>항복강도와 인장강도.</b> 방향 차이의 크기와 어느 쪽이 높은지가 합금과 열처리 상태에 따라 다르다. 비율 하나로 일반화하지 않는다.</li>
            <li><b>연신율.</b> 층 사이에 덜 녹은 틈이 있으면 그 틈을 벌리는 세로(Z) 시편이 먼저 끊어진다. 반대로 316L · CoCrMo · Inconel 718 의 As-built(찍은 그대로의 상태) 데이터시트는 세로 시편의 연신율이 가로보다 높다(<Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link>의 합금별 값). 어느 방향이 약한지는 합금별 자료로 확인한다.</li>
            <li><b>피로 강도.</b> 표면 거칠기와 층 사이의 결함에 민감하다. 같은 결함이라도 하중이 그 결함을 벌리는 방향일 때 더 불리하다. 표면을 가공하고 HIP(높은 온도에서 가스 압력으로 기공을 눌러 닫는 처리, 11.3)를 하면 방향 차이가 줄어든다.</li>
            <li><b>탄성계수.</b> 보통 방향 차이가 작다고 보고 값 하나를 쓴다. 다만 결정 방향이 한쪽으로 강하게 쏠린 니켈 합금과 316L 은 방향마다 달라질 수 있어, 처짐이 중요하면 쓰는 방향으로 잰다(쏠림을 보는 법은 <Link href="/guide/ch16#16.3" className="text-accent hover:underline">16.3</Link>).</li>
          </ul>
          <div className="rounded-lg border border-border bg-card p-3 my-3 overflow-x-auto"><div className="min-w-[460px] h-[256px]"><SvgAMAnisotropy /></div></div>
          <Note tone="tip" title="빌드 방향을 정하는 순서">
            <p>① 부품에서 가장 큰 인장응력이 걸리는 자리와 그 방향을 찾는다. ② 쓰려는 합금과 열처리 상태의 가로 · 세로 시편 값을 함께 본다. ③ 약한 쪽 값으로도 요구를 넘으면 방향은 지지대와 빌드 시간으로 정한다. ④ 넘지 못하면 약한 방향이 큰 응력 방향과 겹치지 않게 부품을 돌려 놓는다. 피로를 받는 부품은 층 사이 결함이 벌어지지 않도록 큰 응력을 층과 나란히 두는 편이 유리하다. 한 방향으로 정할 수 없는 회전 부품이나 복잡한 모양은 HIP 로 기공과 방향 차이를 함께 줄인다.</p>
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
                { label: '열처리', sub: '합금별 경로', color: 'oklch(0.88 0.08 110)' },
                { label: '기계가공', sub: '마무리 가공', color: 'oklch(0.88 0.05 250)' },
                { label: 'CT·NDT', sub: '검사', color: 'oklch(0.88 0.14 145)' },
              ].map((s, i) => (
                <g key={i}>
                  <rect x={10 + i * 138} y="48" width="124" height="84" rx="8" fill={s.color} stroke="oklch(0.35 0.06 250)" strokeWidth="1.5" />
                  <text x={72 + i * 138} y="76" textAnchor="middle" fontSize="14" fontWeight="800" fill="oklch(0.20 0.04 250)">{i + 1}. {s.label}</text>
                  <text x={72 + i * 138} y="95" textAnchor="middle" fontSize="11" fontWeight="600" fill="oklch(0.30 0.04 250)">{s.sub}</text>
                  <text x={72 + i * 138} y="118" textAnchor="middle" fontSize="10" fill="oklch(0.40 0.04 250)" fontStyle="italic">
                    {['분말 제거 포함', '합금별 온도', '와이어컷', '합금별 · ≥100 MPa', '14장', 'Ra 0.5-3μm', 'CT · 침투탐상'][i]}
                  </text>
                  {i < 6 && <line x1={134 + i * 138} y1="88" x2={148 + i * 138} y2="88" stroke="oklch(0.55 0.14 220)" strokeWidth="2.5" markerEnd="url(#wfArr)" />}
                </g>
              ))}
              <defs><marker id="wfArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="oklch(0.55 0.14 220)" /></marker></defs>
              <text x="490" y="26" textAnchor="middle" fontSize="15" fill="oklch(0.20 0.04 250)" fontWeight="800">LPBF 부품이 빌드에서 검사까지 거치는 순서</text>
              <text x="490" y="158" textAnchor="middle" fontSize="12" fill="oklch(0.40 0.04 250)" fontStyle="italic">합금과 용도에 따라 건너뛰는 단계가 있다 — 기준은 아래 표. 표면 처리는 가공과 검사 사이에 든다</text>
            </svg>
          </div>
          <p className="text-sm leading-relaxed mt-2">순서에는 까닭이 있다. 응력을 풀기 전에 플레이트에서 떼면 부품이 휘고, 분말을 털기 전에 가열하면 남은 분말이 달라붙어 유로를 막으며, 열처리 전에 마무리 가공을 하면 열처리 중의 변형으로 치수가 틀어진다. 표의 마지막 열은 그 단계를 건너뛰어도 되는 경우다.</p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[20%]">단계</th><th className="p-2 font-semibold">하는 일과 까닭</th><th className="p-2 font-semibold w-[28%]">건너뛰어도 되는 경우</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">① 분말 제거</td><td className="p-2">빌드가 끝나면 부품 안팎과 지지대 사이, 내부 유로의 분말을 털어 낸다. 남은 분말은 다음 단계의 열로 서로 붙어 빼낼 수 없게 된다.</td><td className="p-2">없다.</td></tr>
                <tr><td className="p-2 font-medium">② Stress relief(응력 제거)</td><td className="p-2">플레이트에 붙은 채로 가열해 빌드 중에 쌓인 잔류응력을 푼다. 온도는 합금마다 다르다(AlSi10Mg 270~300 °C, Ti-6Al-4V 480~650 °C).</td><td className="p-2">장비 제조사가 그 합금에 대해 생략을 허용한 경우뿐이다.</td></tr>
                <tr><td className="p-2 font-medium">③ 플레이트 분리 · 지지대 제거</td><td className="p-2">와이어 방전가공이나 톱으로 떼고 지지대를 뜯는다. As-built 표면의 거칠기 Ra 는 윗면이 5~15 µm 정도이고, 아랫면과 지지대 자국은 20 µm 를 넘기도 한다.</td><td className="p-2">없다.</td></tr>
                <tr><td className="p-2 font-medium">④ HIP</td><td className="p-2">100 MPa 이상의 가스 압력과 높은 온도로 내부의 닫힌 기공을 눌러 붙인다(AlSi10Mg 510~520 °C, Ti-6Al-4V 약 920 °C, Inconel 718 1120~1185 °C). 피로 강도와 연신율이 오르고 강도는 대개 조금 내려간다. 표면과 이어진 기공은 닫지 못한다.</td><td className="p-2">되풀이 하중을 받지 않고 누설이 문제되지 않는 부품. 반대로 피로 부품, 규격이 요구하는 항공 · 의료 부품, 균열이 생기기 쉬운 γ′ 니켈 합금은 한다.</td></tr>
                <tr><td className="p-2 font-medium">⑤ 열처리</td><td className="p-2">합금마다 경로가 다르다. Inconel 718 과 17-4PH 는 Solution treatment(용체화 처리) 뒤 Aging(시효)으로 강도를 낸다. Ti-6Al-4V 는 Stress relief 뒤 Annealing(풀림)이나 HIP 로 끝낸다. AlSi10Mg 는 Stress relief 만 하거나 T6 처리를 한다.</td><td className="p-2">316L 처럼 Stress relief 만으로 쓰는 합금. 경로와 근거는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link>.</td></tr>
                <tr><td className="p-2 font-medium">⑥ 기계가공 · 연마</td><td className="p-2">맞춤면, 나사, 밀봉면의 치수를 맞추고 표면을 Ra 0.5~3 µm 로 만든다. 표면의 요철이 없어져 피로 강도가 오른다. 가공할 면에는 설계할 때 가공 여유를 붙여 둔다.</td><td className="p-2">치수 공차가 느슨하고 피로가 걸리지 않는 면.</td></tr>
                <tr><td className="p-2 font-medium">⑦ 표면 처리</td><td className="p-2">용도에 따라 고른다. 알루미늄은 양극산화, 티타늄은 양극산화나 마이크로 아크 산화, 스테인리스강과 CoCr 은 전해 연마와 부동태화 처리, 마모를 받는 면은 PVD 코팅을 한다.</td><td className="p-2">내식 · 내마모 · 생체 적합 요구가 없는 부품.</td></tr>
                <tr><td className="p-2 font-medium">⑧ 검사</td><td className="p-2">CT 로 내부 기공과 남은 분말을, 침투탐상(표면에 염료를 스미게 해 균열을 드러내는 검사)으로 표면 균열을, 3차원 측정기로 치수를 본다. 부품과 같은 빌드에서 찍어 같은 열처리를 거친 증인 시편으로 인장과 밀도를 확인한다(<Link href="/guide/ch15" className="text-accent hover:underline">Ch.15</Link>).</td><td className="p-2">검사 항목과 수량은 부품의 중요도에 따라 줄인다. 치수 검사는 빼지 않는다.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed mt-2">온도와 시간은 합금과 규격마다 다르다. 합금별 경로와 근거는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14 LPBF 부품 열처리</Link>에 있다.</p>

          <H3>11.4 가공·제조 가능성 (Manufacturability)</H3>
          <p className="text-sm leading-relaxed">LPBF 부품도 대개 깎고, 때로는 용접한다. 또 기존 부품을 LPBF 로 바꿀지 정하려면 지금의 제조 방법이 얼마나 어려운지를 알아야 한다. 표는 제조 방법마다 "얼마나 잘 되는가"를 나타내는 값과 그 값을 읽는 법이다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[14%]">제조 방법</th><th className="p-2 font-semibold w-[22%]">보는 값</th><th className="p-2 font-semibold">읽는 법</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">절삭</td><td className="p-2">피삭성 지수. 쾌삭강 AISI 1212 를 100 % 로 둔 상대값</td><td className="p-2">값이 작을수록 같은 공구로 더 느리게 깎아야 한다. AISI 1018 약 78 %, AISI 4140(Annealing 상태) 약 65 %, 304 스테인리스강 약 45 %, Ti-6Al-4V 약 22 %, Inconel 718 은 10~12 % 다. 알루미늄 합금은 대개 150 % 를 넘는다. 표마다 몇 % 씩 다르므로 순서와 대략의 크기로 읽는다. Inconel 718 은 같은 모양을 깎는 데 탄소강의 여섯 배 넘는 시간이 들고 공구도 빨리 닳는다.</td></tr>
                <tr><td className="p-2 font-medium">용접</td><td className="p-2">탄소당량 CET = C + (Mn + Mo)/10 + (Cr + Cu)/20 + Ni/40 (원소 기호는 질량 %)</td><td className="p-2">탄소강과 저합금강이 용접 뒤 수소로 갈라지기 쉬운 정도를 나타낸다. 값이 클수록 높은 온도로 예열해야 한다. 이 앱의 재료 상세는 0.4 아래를 낮음, 0.4~0.6 을 100~200 °C 예열, 0.6 위를 200~300 °C 예열과 용접 후 열처리로 나눈 어림 구간을 보여 준다. 실제 예열 온도는 CET 에 판 두께, 용접봉의 수소량, 입열량을 함께 넣어 계산하며(EN 1011-2), 두꺼운 판은 0.4 근처에서도 예열이 필요하다. 재료 상세에는 판 두께 20 mm 와 50 mm 일 때의 어림값이 함께 나온다. AISI 4340 처럼 탄소와 합금 원소가 많은 강이 높은 쪽에 든다. 이 식은 스테인리스강과 마레이징강에는 쓰지 않는다. 스테인리스강은 {tool('schaeffler', 'Schaeffler 도표')}로 용접 금속의 조직을 본다.</td></tr>
                <tr><td className="p-2 font-medium">판재 성형</td><td className="p-2">가공 경화 지수 n 과 소성 변형비 r</td><td className="p-2">n 은 늘어날수록 얼마나 빨리 단단해지는지를, r 은 당길 때 폭이 줄어드는 정도를 두께가 줄어드는 정도로 나눈 값이다. n 이 크면 한 곳만 얇아지지 않고 고르게 늘어난다. 304 스테인리스강은 n 이 0.4 안팎으로 커서 잘 늘어난다. r 이 1.4 를 넘는 것은 깊은 컵 모양을 만드는 극저탄소 강판이다. AA 7075 와 마레이징강은 성형이 어렵다.</td></tr>
                <tr><td className="p-2 font-medium">단조</td><td className="p-2">단조할 수 있는 온도 범위</td><td className="p-2">알루미늄과 저탄소강은 범위가 넓어 쉽다. 티타늄과 니켈 초합금은 범위가 좁다. Ti-6Al-4V 는 β 변태점(약 995 °C) 아래인 870~980 °C 에서 두들기며, 온도가 내려가면 갈라지고 넘으면 조직이 거칠어진다. 틀에 넣어 누르는 형단조는 부품마다 금형이 필요해 수량이 적으면 비싸다.</td></tr>
                <tr><td className="p-2 font-medium">주조</td><td className="p-2">유동성, 굳을 때의 수축, 결함이 생기는 정도</td><td className="p-2">정밀 주조는 티타늄 · CoCrMo · 스테인리스강 · Inconel 718 같은 합금의 복잡한 모양에 쓰고 치수가 정확하다. 다이캐스팅은 알루미늄 · 아연 · 마그네슘을 대량으로 만들 때, 사형 주조는 탄소강 · 알루미늄 · 청동의 크고 수량이 적은 부품에 쓴다. LPBF 로 바꿀 후보로는 정밀 주조품이 가장 흔하다.</td></tr>
                <tr><td className="p-2 font-medium">LPBF</td><td className="p-2">분말 규격, 빌드 방향, 후처리</td><td className="p-2">파라미터가 검증된 합금부터 시작한다(Ti-6Al-4V · Inconel 718 · 17-4 PH · AISI 316L · AlSi10Mg · CoCrMo). 같은 합금도 후처리에 따라 성능이 20 % 안팎 달라진다. 파라미터는 <Link href="/guide/ch13" className="text-accent hover:underline">Ch.13</Link>, 열처리는 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14</Link>에서 다룬다.</td></tr>
                <tr><td className="p-2 font-medium">표면 처리</td><td className="p-2">밀착성, 두께, 쓰는 환경과 맞는지</td><td className="p-2">알루미늄은 양극산화, 강은 아연 · 크로뮴 도금, 티타늄은 양극산화나 TiN · DLC 코팅, 스테인리스강은 부동태화 처리를 한다. 마이크로 아크 산화(플라스마 전해 산화와 같은 공정)는 티타늄 · 알루미늄 · 마그네슘에 쓰며, 티타늄 임플란트의 표면을 거칠게 만들 때 쓴다.</td></tr>
              </tbody>
            </table>
          </div>
          <GuideFigure id="ex-dfm" caption="그림 · LPBF 로 만들 수 있는 모양에는 최소 크기와 각도가 있다. 장비 제조사의 설계 안내서에 나온 출발값이다. 각도는 빌드 플레이트를 기준으로 잰다. 그림의 크기는 이해를 돕기 위한 것으로 실제 비율이 아니다." />
          <p className="text-sm leading-relaxed mt-2">벽, 틈, 작은 구멍, 45° 기준은 <ExtLink href="https://www.fama3d.com/wp-content/uploads/2023/05/guidelines-lpbf-3d-print.pdf">Fama3D 안내서</ExtLink>, 5 mm 구멍과 3 mm 분말 구멍은 <ExtLink href="https://xactmetal.com/wp-content/uploads/2020/04/Xact-Metal-Design-Guide.pdf">Xact Metal 안내서</ExtLink>의 값이다. 한계는 장비마다 다르다. Xact Metal 은 조건을 맞추면 벽 0.1 mm, 구멍 0.2 mm 까지 된다고 적고, 30~45° 면은 지지대 없이 서지만 아랫면이 거칠어진다고 적는다. 벽이 0.3 mm 에 가까운 부품은 같은 두께의 시험 조각을 먼저 찍어 본다.</p>

          <Note tone="warn" title="이 앱의 LPBF 자료가 말해 주는 범위">
            <p>이 앱의 LPBF 합금 값은 장비 · 분말 제조사의 데이터시트(EOS · Renishaw · Sandvik · SLM Solutions · GE Additive 등)에서 왔다. 정해진 빌드 방향과 후처리 상태에서 잰 값이므로, 다른 장비나 다른 분말로 같은 합금을 찍으면 20 % 안팎 달라질 수 있다.</p>
            <p className="mt-2">항공 · 의료 · 압력 용기처럼 인증이 필요한 부품은 직접 찍은 시편으로 항복강도 · 인장강도 · 연신율 · 피로를 재고 CT 로 내부를 확인한 뒤에 쓴다. 이 앱은 후보를 좁히는 데까지 쓴다.</p>
          </Note>
  </>);
}
