/* Guide 4.2 — 산업 사례 7선. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Link } from 'wouter';
import { Note, ExtLink, H3 } from '../components';
import { GuideFigure } from '../guide-figures';

export default function casesBody() {
  return (<>
          <H3>4.2 산업 사례 7선 — 실제로 무엇을 왜 골랐나</H3>
          <p className="leading-relaxed">앞의 네 가지는 LPBF 로 바꿔 성공한 부품, 뒤의 세 가지는 다른 답을 고른 부품입니다. 무엇을 골랐는지보다 <b>어떤 요구가 후보를 지웠는지</b>를 보세요.</p>

          <div className="space-y-4 mt-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">① 항공 엔진 — GE LEAP 연료 노즐 팁</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">기존 → 바꾼 것:</b> 부품 약 20개를 붙여 만들던 팁 → LPBF 로 찍은 코발트-크롬 합금 한 개.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 속에 연료와 공기의 길이 얽혀 있어 깎아서는 만들 수 없고, 이어 붙인 자리마다 새거나 갈라질 위험이 있었다. 하나로 찍으면서 이음매가 없어지고 무게가 약 25 % 줄었다. 수명은 약 5배라고 알려졌지만 무엇과 견준 값인지는 자료마다 다르다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> LPBF 가 이긴 까닭은 재료의 강도가 아니라 <b>여러 부품을 하나로 합친 것</b>이다. 대체 후보를 고를 때 "같은 모양으로 더 강하게"가 아니라 "합치면 무엇이 없어지나"를 먼저 묻는다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://www.airandspaceforces.com/ge-wants-to-bring-the-speed-of-additive-manufacturing-to-the-air-force/">Air &amp; Space Forces</ExtLink> · <ExtLink href="https://manufactur3dmag.com/ge-aviation-produced-its-100000th-3d-printed-fuel-nozzle-tip/">Manufactur3D</ExtLink> (GE 발표를 옮긴 기사).</p>
              <GuideFigure id="ph-injector" license="퍼블릭 도메인" credit="NASA/MSFC/Emmett Given, 2013" href="https://commons.wikimedia.org/wiki/File:3-D_Printed_Rocket_Injector_Prepped_for_Hot_Fire_Test.jpg" caption="그림 · 같은 생각으로 만든 다른 부품인 NASA 의 로켓 분사기. 용접으로 만든 비슷한 분사기는 부품이 115개였는데, 적층 제조로 두 개까지 줄였다. 지름은 약 24 cm 다." />
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">② 항공 구조 — Airbus A350 파일론 브래킷</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">기존 → 바꾼 것:</b> 깎아 만들던 티타늄 브래킷 → LPBF Ti-6Al-4V 를 찍은 뒤 기계가공. 2017년 양산 A350 에 처음 달았다. 파일론은 날개와 엔진을 잇는 자리다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 티타늄은 비싸고 깎기 어려워, 큰 덩어리를 대부분 칩으로 버리는 부품에서 LPBF 의 이득이 크다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> 합금 이름은 그대로 두고 만드는 법만 바꿨는데도 <b>다시 인증</b>해야 했다. 맞닿는 면은 여전히 가공한다. 판정에 필요한 시험은 <Link href="/guide/ch18#18.2" className="text-accent hover:underline">18.2</Link> 에 있다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://www.airbus.com/en/newsroom/press-releases/2017-09-first-titanium-3d-printed-part-installed-into-serial-production-aircraft">Airbus 보도자료(2017)</ExtLink> · <ExtLink href="https://www.aerospacemanufacturinganddesign.com/article/arconic-3d-prints-part-for-airbus-production-aircraft/">Aerospace Manufacturing and Design</ExtLink>.</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">③ 로켓 — 재생 냉각 연소실</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">고른 것:</b> NASA 가 연소실용으로 개발한 구리 합금 GRCop-42 와 GRCop-84. 벽 속의 가는 냉각 유로를 LPBF 로 통째로 찍는다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 연소 가스는 어떤 금속보다 뜨거우므로 벽을 식히지 못하면 녹는다. 열을 빨리 빼려면 구리여야 하는데 순동은 뜨거워지면 물러진다. GRCop 은 구리 속에 Cr₂Nb 입자를 흩뿌려 뜨거워도 버틴다. 두 합금 가운데 GRCop-42 는 열을 더 잘 빼고 GRCop-84 는 더 강하다. 열전도 차이는 NASA 문서마다 5~8 % 에서 20~30 % 까지 다르게 적혀 있다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> 한 물성만 최고인 재료가 아니라 <b>열전도와 고온 강도의 곱</b>을 고른다. SpaceX 는 Raptor 의 뜨거운 산소가 지나는 자리에 SX500 이라는 니켈계 초합금을 따로 개발했다고 밝혔다. 같은 엔진에서도 자리마다 재료가 다르다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://ntrs.nasa.gov/citations/20190030433">NASA NTRS 20190030433</ExtLink> · <ExtLink href="https://ntrs.nasa.gov/api/citations/20220013539/downloads/IAC%20Extreme%20Environment%20AM%20Alloys_9-1-2022_FINAL.pdf">NASA IAC 2022</ExtLink> · <ExtLink href="https://spacenews.com/musk-teases-new-details-about-redesigned-next-generation-launch-system/">SpaceNews(SX500)</ExtLink>.</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">④ 금형 — 곡면을 따라 도는 냉각 유로</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">기존 → 바꾼 것:</b> 곧은 구멍을 뚫은 금형 → 제품 면을 따라 굽은 유로를 품은 LPBF 마레이징강(1.2709 · MS1) 인서트.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 사출 시간의 대부분은 식기를 기다리는 시간이다. 유로가 제품 면에 고르게 붙으면 빨리, 고르게 식는다. 한 연구에서는 한 번 찍는 시간이 17초에서 13초로 24 % 줄었다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> 금형강의 열전도도는 기존 재료보다 낫지 않다. <b>모양이 열전도도를 대신한</b> 경우다. 후처리로 Aging 을 하면 금형에 필요한 경도가 나온다(<Link href="/guide/ch14#14.5" className="text-accent hover:underline">14.5</Link>).</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://link.springer.com/article/10.1007/s00170-021-06794-0">Kirchheim 외, Int. J. Adv. Manuf. Technol. (2021)</ExtLink>.</p>
              <GuideFigure id="an-conformal" caption="그림 · 곧은 유로와 면을 따라 굽은 유로를 가로로 자른 개략도. 드릴 구멍은 튀어나온 부분에 닿지 못해 그 자리가 늦게 식는다. 굽은 유로는 어디서나 면까지 거리가 비슷하다." />
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">⑤ 우주 — 제임스 웹 망원경의 거울</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">고른 것:</b> 베릴륨 거울 조각 18장에 금을 입혔다. 조각 하나는 너비 1.32 m, 거울만의 무게는 약 20 kg 이다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 허블과 같은 재료로 그 크기를 만들면 너무 무거워 쏘아 올릴 수 없다. 베릴륨은 가벼우면서 뻣뻣하고(E/ρ 가 강의 약 6배), 영하 220 °C 안팎에서도 모양을 지킨다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> <b>무게당 뻣뻣함</b>이 유일한 잣대라면 값과 위험을 감수한다. 베릴륨 가루는 폐에 해로워 보통 부품에는 쓰지 않는다. 앱에서는 사례 "정밀 마운트"에 밀도 조건을 더해 후보를 견준다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://science.nasa.gov/mission/webb/webbs-mirrors/">NASA — Webb's Mirrors</ExtLink> · <ExtLink href="https://science.nasa.gov/mission/webb/science-overview/science-explainers/telescope-overview/">NASA — Telescope Overview</ExtLink>.</p>
              <GuideFigure id="ph-webb-mirror" license="퍼블릭 도메인" credit="NASA/MSFC/David Higginbotham/Emmett Given" href="https://commons.wikimedia.org/wiki/File:James_Webb_Space_Telescope_Mirror38.jpg" caption="그림 · 옮길 준비를 하는 제임스 웹 망원경의 거울 조각들. 연마한 베릴륨 그대로 한 번, 금을 얇게 입힌 뒤 한 번, 모두 두 번 극저온 시험을 거쳤다." />
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">⑥ 자동차 — F1 엔진과 Tesla 후방 차체</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">F1:</b> 블록과 실린더 헤드는 주조나 단련 알루미늄으로 만들고 금속 기지 복합재는 쓸 수 없다고 규정이 못 박았다(2011년 기술 규정 5.15.8). 2014년에는 철 합금도 허용했다. 크랭크축은 철 합금, 피스톤은 정해진 알루미늄 계열이어야 했다(2009년 규정 5.14). 성능만 보면 더 나은 재료가 있어도 <b>규정이 후보를 먼저 지운다</b>.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">Tesla Model Y:</b> 판재 약 70개를 이어 붙이던 뒤쪽 차체를 알루미늄 주물 두 개로, 이어서 하나로 줄였다. 부품을 합친다는 생각은 LPBF 와 같지만, 같은 것을 아주 많이 만드는 차체에서는 답이 주조다. 무게와 비용의 정확한 절감 폭, 합금 조성은 인용할 만한 공식 자료가 없어 적지 않는다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> <b>몇 개를 만드나</b>가 공정을 정하고, 공정이 합금을 정한다. 만들 개수와 시간은 <Link href="/guide/ch12#12.5" className="text-accent hover:underline">12.5</Link> 에서 어림한다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://argent.fia.com/web/fia-public.nsf/15A68242E9992FCEC12577F8004A826A/$FILE/1-2011%20TECHNICAL%20REGULATIONS%2010-12-2010.pdf">FIA 2011 기술 규정</ExtLink> · <ExtLink href="https://www.fia.com/sites/default/files/regulation/file/1-2014%20TECHNICAL%20REGULATIONS%202014-01-23_0.pdf">FIA 2014 기술 규정</ExtLink> · <ExtLink href="https://argent.fia.com/web/fia-public.nsf/7C4F8D883039AF6AC125757D00369C58/$FILE/1-2009_F1_TECHNICAL_REGULATIONS_Showing-Alterations_17-03-2009.pdf">FIA 2009 기술 규정</ExtLink> · <ExtLink href="https://electrek.co/2021/02/04/tesla-video-giga-press-in-action-producing-giant-single-piece-rear-body/">Electrek(Tesla)</ExtLink>.</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent mb-1.5">⑦ 의료 — 인공 고관절</p>
              <p className="text-sm leading-relaxed"><b className="text-foreground">고른 것:</b> 허벅지뼈에 박는 줄기는 단조 Ti-6Al-4V, 움직이는 공은 CoCr 합금이나 세라믹, 공을 받는 컵 안쪽은 초고분자량 폴리에틸렌. 미국 FDA 에 신고된 제품의 구성이다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">왜:</b> 줄기는 몸이 받아들이고, 반복 하중에 버티고, 뼈보다 너무 뻣뻣하지 않아야 한다. 티타늄은 셋을 채우지만 문지르면 쉽게 닳는다. 그래서 문지르는 자리만 단단한 CoCr 과 미끄러운 폴리에틸렌에 맡겼다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">배울 점:</b> <b>한 재료가 모든 요구를 채우지 못하면 자리를 나눈다.</b> 앱에서는 사례 "의료 임플란트"에서 피로강도와 밀도를 함께 본다.</p>
              <p className="text-sm leading-relaxed mt-1"><b className="text-foreground">출처:</b> <ExtLink href="https://www.accessdata.fda.gov/cdrh_docs/pdf13/K132158.pdf">FDA 510(k) K132158</ExtLink>.</p>
            </div>
          </div>

          <Note tone="tip" title="사례에서 남길 것">
            <p>일곱 사례 가운데 한 합금이 모든 요구를 채운 경우는 드뭅니다. <b>모양을 바꾸거나</b>(①·④), <b>재료를 나누거나</b>(③·⑦), <b>공정이나 규정이 먼저 정했습니다</b>(②·⑥). 그래서 1순위 하나가 아니라 후보 두셋을 남기고, 각각이 못 채우는 요구를 무엇으로 메울지 함께 적습니다. 비교에는 앱의 Compare 패널을 쓰세요.</p>
          </Note>
  </>);
}
