/* Guide ch3. 순수 함수(훅 금지) — <Chapter> 가 호출해 완성된 트리를 받아야 자동링크 walker 가 걷는다. */
import { Note, H3 } from '../components';
import { GuideFigure } from '../guide-figures';
import { P, sec, tool } from '../blocks';

export default function ch3Body() {
  return (<>
          <p className={P}>처음 보는 부품 앞에서 가장 먼저 막히는 곳은 "어느 재료군부터 볼 것인가"다. 이 장의 두 표는 그 출발점을 정해 준다. 3.1 은 부품이 해야 할 일에서, 3.2 는 부품이 놓이는 환경에서 출발한다. 표에서 고른 재료군은 후보일 뿐이고, 숫자로 좁히는 일은 {sec('2')}와 {sec('5')}에서 한다. 재료군마다 왜 그런 성질을 갖는지는 {sec('9')}에 있다.</p>

          <H3>3.1 도메인 → Family 빠른 매핑</H3>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[24%]">부품이 해야 할 일</th><th className="p-2 font-semibold">먼저 볼 재료군</th><th className="p-2 font-semibold w-[16%]">쓰이는 곳</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
                <tr><td className="p-2 font-medium">가볍고 강하게 (비강도 · 비강성)</td><td className="p-2">고강도 알루미늄 (Scalmalloy · AlSi10Mg · AA 7075) · 티타늄 (Ti-6Al-4V · 순티타늄) · 마그네슘 (AZ31) · 탄소섬유 복합재</td><td className="p-2">브래킷, 항공기, 자동차</td></tr>
                <tr><td className="p-2 font-medium">600 °C 넘는 온도에서 버티기</td><td className="p-2">니켈 초합금 (Inconel 718 · 625 · 617 · Haynes 230) · 코발트 합금 (L605 · Stellite). 540 °C 까지는 티타늄</td><td className="p-2">배기, 터빈, 로켓 엔진</td></tr>
                <tr><td className="p-2 font-medium">바닷물 · 산 · 염소에 견디기</td><td className="p-2">니켈 합금 (Hastelloy C-22 · Inconel 625) · AISI 316L · 듀플렉스 2205 · 티타늄 Grade 2</td><td className="p-2">해양, 반도체, 화학</td></tr>
                <tr><td className="p-2 font-medium">전기를 잘 통하기</td><td className="p-2">구리 (무산소동 · CuCrZr) · 알루미늄 1xxx · 은 합금 · 청동</td><td className="p-2">버스바, 접점, 열교환기</td></tr>
                <tr><td className="p-2 font-medium">닳지 않기 (경도 · 접촉)</td><td className="p-2">공구강 (D2 · H13 · M2) · 초경합금 (WC-Co) · Stellite · CoCrMo · 표면을 Carburizing(침탄)한 강 · 세라믹</td><td className="p-2">금형, 다이, 베어링</td></tr>
                <tr><td className="p-2 font-medium">몸 안에서 쓰기</td><td className="p-2">Ti-6Al-4V ELI (Grade 23) · CoCrMo (F75) · AISI 316L · 순티타늄</td><td className="p-2">임플란트, 스텐트</td></tr>
                <tr><td className="p-2 font-medium">온도가 변해도 치수 지키기</td><td className="p-2">Invar (Fe-36Ni) · Kovar · 텅스텐 · 유리 세라믹 · 탄소섬유 복합재</td><td className="p-2">정밀 광학, 측정기</td></tr>
                <tr><td className="p-2 font-medium">가볍게 열 내보내기</td><td className="p-2">알루미늄 (AA 6061 · AA 1100) · 구리 · 흑연 복합재 · AlSiC</td><td className="p-2">방열판, 열교환기</td></tr>
                <tr><td className="p-2 font-medium">탄성 에너지 담기</td><td className="p-2">스프링강 (AISI 5160 · 9254 · SUP10) · 마레이징강 · 베릴륨동 · 유리섬유 복합재</td><td className="p-2">스프링, 다이어프램, 힌지</td></tr>
                <tr><td className="p-2 font-medium">압력 담기</td><td className="p-2">압력용기용 강 (A516 · P91) · AISI 316L (화학) · AISI 4130 (고압 용기의 라이너) · Inconel 625</td><td className="p-2">탱크, 실린더, 보일러</td></tr>
              </tbody>
            </table>
          </div>
          <Note tone="tip" title="표에서 앱으로">
            표의 재료 이름(예: Inconel)을 탐색기의 검색창에 치면 그 합금의 상태별 자료가 나온다. 재료군 전체를 보려면 "티타늄" · "스테인리스"처럼 재료군 이름만 치거나, 왼쪽 필터의 Family Tree 에서 고른다.
          </Note>

          <H3>3.2 환경 조건별 적합·회피 합금</H3>
          <p className={P}>강도가 충분해도 환경이 맞지 않으면 부품은 일찍 망가진다. 아래 표에서 부품이 놓일 환경을 찾아 "피할 재료"를 먼저 지운다.</p>
          <div className="overflow-x-auto mt-1">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50 text-left"><tr><th className="p-2 font-semibold w-[16%]">환경</th><th className="p-2 font-semibold w-[18%]">조건</th><th className="p-2 font-semibold">맞는 재료</th><th className="p-2 font-semibold">피하거나 조심할 재료</th></tr></thead>
              <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12px]">
                <tr><td className="p-2 font-medium">바닷물</td><td className="p-2">염소 이온, 산소</td><td className="p-2">Hastelloy · Inconel 625 · 티타늄 · Cu-Ni 90/10 · 듀플렉스 2205 · AISI 316L (찬물이 흐르는 자리)</td><td className="p-2 text-rose-700">탄소강 · AISI 304 · 알루미늄. 316L 도 고인 물과 틈에서는 공식이, 약 60 °C 를 넘으면 응력부식균열이 생긴다</td></tr>
                <tr><td className="p-2 font-medium">산 (황산 · 염산)</td><td className="p-2">진한 산, 높은 온도</td><td className="p-2">Hastelloy C-22 · B-3 · 904L · 팔라듐을 넣은 티타늄 · 탄탈럼</td><td className="p-2 text-rose-700">탄소강 · 일반 스테인리스강 · 알루미늄 · 청동</td></tr>
                <tr><td className="p-2 font-medium">알칼리 (가성소다)</td><td className="p-2">진한 염기</td><td className="p-2">Nickel 200 · Inconel 600 · Monel 400 · 묽은 용액이면 탄소강</td><td className="p-2 text-rose-700">알루미늄 · 아연. AISI 304 · 316 은 뜨거운 진한 용액에서 균열이 생긴다</td></tr>
                <tr><td className="p-2 font-medium">700 °C 넘는 온도</td><td className="p-2">공기, 연소 가스</td><td className="p-2">Inconel 617 · 625 · Hastelloy X · Haynes 230 · MA956 · CMSX-4</td><td className="p-2 text-rose-700">탄소강 · AISI 4140 · 알루미늄 · 일반 스테인리스강</td></tr>
                <tr><td className="p-2 font-medium">낮은 온도</td><td className="p-2">LNG (−162 °C), 액체 수소 · 헬륨</td><td className="p-2">Inconel 718 · AISI 316L · 9 % 니켈강 · AA 5083 · 구리</td><td className="p-2 text-rose-700">탄소강 · AISI 4140 같은 BCC 금속. 어느 온도 아래에서 갑자기 잘 깨진다({sec('9.1')})</td></tr>
                <tr><td className="p-2 font-medium">방사선</td><td className="p-2">중성자, 감마선</td><td className="p-2">AISI 304L · Inconel 718 · Zircaloy-4 · MA956</td><td className="p-2 text-rose-700">폴리머. 금속도 쬐는 양이 많으면 부풀고 깨지기 쉬워진다</td></tr>
                <tr><td className="p-2 font-medium">닳으면서 부식</td><td className="p-2">슬러리, 고운 입자</td><td className="p-2">Stellite · 초경합금 (WC-Co) · CoCrMo · 표면을 덧씌운 강 · 알루미나 코팅</td><td className="p-2 text-rose-700">연강 · 알루미늄 · 폴리머</td></tr>
                <tr><td className="p-2 font-medium">수소</td><td className="p-2">높은 압력의 수소 가스</td><td className="p-2">AISI 316L · AISI 304L · AISI 4130 (낮은 강도로 열처리한 라이너) · 탄소섬유로 감은 용기</td><td className="p-2 text-rose-700">강도가 높은 강 (AISI 4340 · 마레이징강). 수소가 스며들어 갑자기 깨진다. 석출 강화한 니켈 합금도 조심한다</td></tr>
                <tr><td className="p-2 font-medium">서로 다른 금속이 맞닿음</td><td className="p-2">젖은 곳에서 접촉</td><td className="p-2">같은 재료군으로 통일 · 절연 와셔 · 희생 양극 ({tool('galvanic', '두 금속 넣어 보기')})</td><td className="p-2 text-rose-700">알루미늄과 강, 알루미늄과 탄소섬유 복합재의 직접 접촉</td></tr>
                <tr><td className="p-2 font-medium">미생물 부식</td><td className="p-2">고인 물, 황화수소</td><td className="p-2">몰리브덴 6 % 스테인리스강 (254 SMO) · 티타늄</td><td className="p-2 text-rose-700">탄소강 · AISI 304 · 알루미늄 · 구리 합금(황화물에 약하다)</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">출처: ASM Handbook Vol. 13 (Corrosion) · NACE MR0175 (황화물 응력 균열) · ASME B&PV Sec. VIII · NASA TM-2001-210803 (극저온용 합금).</p>
          <GuideFigure id="ex-temp" caption="그림 · 사용온도를 정하면 검토할 family 가 먼저 줄어든다. 이 앱에 실린 금속의 최고 사용온도 안내값이다. 색 띠는 가운데 80 %, 굵은 선은 가운데값, 마름모는 LPBF 재료다. 같은 family 안에서도 폭이 넓으므로 마지막에는 그 온도에서 잰 강도와 크리프 값으로 확인한다." />

          <Note tone="warn" title="환경이 여러 가지 겹치면">
            바닷물과 높은 온도, 마모가 함께 걸리는 부품처럼 조건이 겹치면 표의 각 줄에서 모두 맞는 재료만 남긴다. 그래도 한 가지 합금으로 다 견디기 어려우면 표면 처리(코팅 · 양극 산화)와 주기적인 검사를 함께 계획한다.
          </Note>
  </>);
}
