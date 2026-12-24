/*
 * Guide ch16 본문 — LPBF 로 옮기기: 파라미터 개발 · 열처리 · 측정과 검증 · 판단과 환산.
 * 다른 챕터와 같이 컴포넌트가 아니라 호출되는 순수 함수다(훅 금지 · GlossaryText 자동링크 walker 가
 * 완성된 트리를 걸어야 한다). 네 부분은 chapters/ch16-<n>-<part>.tsx 에 나눠 두고 여기서 이어 붙인다.
 */
import { Link } from 'wouter';
import { Note, H3, Step } from '../components';
import ch16ParamsBody from './ch16-2-params';
import ch16HeatBody from './ch16-3-heat';
import ch16MeasureBody from './ch16-4-measure';
import ch16DecideBody from './ch16-5-decide';

export default function ch16Body() {
  return (<>
          <H3>16.1 기존 부품을 LPBF 로 옮기는 세 관문</H3>
          <p className="text-sm leading-relaxed">재료 후보를 골랐다고 해서 LPBF 부품이 되는 것은 아니다. 같은 이름의 합금이라도 분말을 어떤 레이저 조건으로 녹였는지, 녹인 뒤 어떤 열처리를 했는지, 그 결과를 어떤 시편으로 어떻게 쟀는지에 따라 강도·연신·피로가 크게 달라진다. 이 장은 그 세 관문을 순서대로 다룬다.</p>
          <Step n={1} title="파라미터 개발 — 분말을 빈틈없이, 균열 없이 녹이는 조건 찾기" result="목표 밀도에 이르고 균열이 없는 시편이 빌드마다 반복해서 나오는 고정된 파라미터 세트" />
          <Step n={2} title="열처리 — As-built 조직을 쓰임새에 맞는 조직으로 바꾸기" result="기존 부품의 요구 물성을 만족하는 LPBF 전용 열처리 경로" />
          <Step n={3} title="측정과 검증 — 정해진 방향·위치·상태의 시편으로 재고 판정하기" result="데이터시트와 같은 조건에서 비교할 수 있는 측정값과 합격 판정" />
          <p className="text-sm leading-relaxed">재료를 처음 배우는 사람은 각 절의 "원리" 부분과 그림으로 왜 그런지를 이해하고, 실무자는 "따라 하기" 부분의 절차와 점검표를 그대로 쓰면 된다. 후보를 숫자로 거르고, 남은 결함과 빌드 시간을 어림하고, 다른 방법으로 적힌 데이터시트 값을 맞추는 계산은 16.5 에 모았다. 재료 후보를 고르는 방법은 <Link href="/guide/ch14" className="text-accent hover:underline">Ch.14 재료 family 기본론</Link>과 <Link href="/guide/ch15" className="text-accent hover:underline">Ch.15 재료 개발 계보</Link>, AM 부품의 이방성과 후처리 개요는 <Link href="/guide/ch10" className="text-accent hover:underline">Ch.10 AM 특화</Link>, 시험 규격 일람은 <Link href="/guide/ch11" className="text-accent hover:underline">Ch.11 인증·가공·시제품 시험</Link>에 있다.</p>
          <Note tone="warn" title="이 장의 범위">
            <p>레이저 분말 베드 용융(LPBF) 한 공정만 다룬다. 수치는 규격·제조사 데이터시트·논문에서 온 것이며, 출처는 각 절 끝에 적었다. 장비·분말 lot 이 바뀌면 같은 절차를 다시 밟아 확인해야 한다.</p>
          </Note>

          {ch16ParamsBody()}
          {ch16HeatBody()}
          {ch16MeasureBody()}
          {ch16DecideBody()}
  </>);
}
