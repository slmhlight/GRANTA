/*
 * 검색창의 재료군 · 공정 낱말과 한글 이름.
 *
 * 검색은 재료 이름과 별칭만 본다(R180 — 범위를 넓히면 엉뚱한 재료가 딸려 온다). 그래서 '알루미늄' · '스테인리스' 처럼
 * 재료군을 치면 0건이었고, 'aluminum' 은 이름에 그 낱말이 든 알루미늄 청동만 나왔다. 여기 적힌 낱말과 **정확히 같은**
 * 검색어일 때만 그 재료군 · 공정의 재료를 함께 보인다(부분 일치 · 오타 보정 없음 — 검색 범위는 넓히지 않는다).
 * 한글로 부르는 합금 이름은 재료 이름에 쓰인 영문으로 바꿔 찾는다.
 */
import type { Material } from './materials';

type Test = (m: Material) => boolean;
const sub = (re: RegExp): Test => (m) => re.test(m.subcategory ?? '');
const cat = (c: string): Test => (m) => m.category === c;
const proc = (re: RegExp): Test => (m) => [m.process, ...(m.processes ?? [])].some((p) => re.test(String(p ?? '')));

/** 낱말은 소문자 · 구분자 없이 적는다(squash 와 같은 꼴). */
const GROUPS: ReadonlyArray<readonly [readonly string[], Test]> = [
  [['알루미늄', '알미늄', '알루미늄합금', 'aluminum', 'aluminium', 'aluminumalloy'], sub(/^Aluminum/)],
  [['두랄루민', 'duralumin'], sub(/^Aluminum - Cu Alloys/)],
  [['티타늄', '타이타늄', '티탄', '티타늄합금', 'titanium', 'titaniumalloy'], sub(/^Titanium/)],
  [['스테인리스', '스테인레스', '스테인리스강', '스테인레스강', '스텐', '서스', 'stainless', 'stainlesssteel', 'sus', 'sts'], sub(/^Stainless Steel/)],
  [['탄소강', 'carbonsteel'], sub(/^Carbon Steel|^Carbon\/Low-alloy/)],
  [['합금강', '저합금강', 'alloysteel'], sub(/^Alloy Steel|^Carbon\/Low-alloy|^Low-Alloy/)],
  [['공구강', '금형강', 'toolsteel'], sub(/^Tool Steel/)],
  [['마레이징', '마레이징강', '마르에이징', 'maraging', 'maragingsteel'], sub(/^Maraging/)],
  [['스프링강', 'springsteel'], sub(/^Spring Steel/)],
  [['주철', 'castiron'], sub(/^Cast Iron/)],
  [['강', '철강', '강철', 'steel'], sub(/Steel|^Cast Iron/)],
  [['니켈', '니켈합금', '초합금', '초내열합금', '슈퍼알로이', 'nickel', 'nickelalloy', 'superalloy'], sub(/^Nickel/)],
  [['코발트', '코발트합금', '코발트크롬', 'cobalt', 'cobaltalloy'], sub(/^Cobalt/)],
  [['구리', '동', '구리합금', '동합금', 'copper', 'copperalloy'], sub(/^Copper/)],
  [['황동', '놋쇠', 'brass'], sub(/^Copper Alloy - Brass/)],
  [['청동', 'bronze'], sub(/^Copper Alloy - Bronze/)],
  [['마그네슘', '마그네슘합금', 'magnesium'], sub(/^Magnesium/)],
  [['고융점금속', '내화금속', 'refractory', 'refractorymetal'], sub(/^Refractory/)],
  [['아연', '아연합금', 'zinc'], sub(/^Zinc/)],
  [['지르코늄', 'zirconium'], sub(/^Zirconium/)],
  [['금속', 'metal', 'metals'], cat('Metal')],
  [['폴리머', '플라스틱', '고분자', '수지', 'polymer', 'polymers', 'plastic', 'plastics'], cat('Polymer')],
  [['세라믹', '세라믹스', 'ceramic', 'ceramics'], cat('Ceramic')],
  [['복합재', '복합재료', 'composite', 'composites'], cat('Composite')],
  [['lpbf', 'slm', 'dmls', '적층', '적층제조', '금속적층', '3d프린팅', '금속3d프린팅'], proc(/LPBF/i)],
  [['주조', '주물', 'casting'], proc(/^Cast|\bCast\b/i)],
  [['단조', 'forging', 'forged'], proc(/Forg/i)],
  [['소결', 'sintered', 'sintering'], proc(/Sinter/i)],
  [['사출', '사출성형', 'injectionmolding'], proc(/Injection/i)],
];

/** 한글로 부르는 이름 → 재료 이름에 쓰인 영문. 긴 낱말이 먼저 바뀌도록 길이순으로 둔다. */
const WORDS: ReadonlyArray<readonly [string, string]> = ([
  ['슈퍼듀플렉스', 'superduplex'], ['듀플렉스', 'duplex'], ['하스텔로이', 'hastelloy'], ['스텔라이트', 'stellite'], ['와스팔로이', 'waspaloy'],
  ['인콜로이', 'incoloy'], ['인코넬', 'inconel'], ['헤인즈', 'haynes'], ['모넬', 'monel'], ['인바', 'invar'], ['코바', 'kovar'], ['니티놀', 'nitinol'],
  ['스칼말로이', 'scalmalloy'], ['텅스텐카바이드', 'tungsten carbide'], ['초경합금', 'tungsten carbide'], ['텅스텐', 'tungsten'], ['몰리브덴', 'molybdenum'],
  ['탄탈럼', 'tantalum'], ['탄탈', 'tantalum'], ['니오븀', 'niobium'], ['베릴륨', 'beryllium'], ['하프늄', 'hafnium'], ['바나듐', 'vanadium'],
  ['탄화규소', 'silicon carbide'], ['질화규소', 'silicon nitride'], ['알루미나', 'alumina'], ['지르코니아', 'zirconia'],
  ['나일론', 'nylon'], ['에폭시', 'epoxy'], ['아세탈', 'acetal'], ['피크', 'peek'],
] as Array<[string, string]>).sort((a, b) => b[0].length - a[0].length);
/** 현장에서 줄여 부르는 이름 — 구분자를 뺀 검색어 전체가 같을 때만. */
const SHORT: Record<string, string> = { ti64: 'ti-6al-4v', 'ti6-4': 'ti-6al-4v', '티타늄64': 'ti-6al-4v', '6al4v': 'ti-6al-4v' };

const squash = (s: string) => s.toLowerCase().replace(/[\s\-_.()/]+/g, '');

/** 검색어가 재료군 · 공정 낱말이면 그 술어. 아니면 null. */
export function groupOf(query: string): Test | null {
  const q = squash(query.trim());
  if (!q) return null;
  return GROUPS.find(([terms]) => terms.includes(q))?.[1] ?? null;
}

/** 이름 · 별칭과 견줄 검색어 — 한글 이름과 줄임말을 영문으로 바꾼다. 바꿀 것이 없으면 그대로. */
export function nameQueryOf(query: string): string {
  const q = query.toLowerCase().trim();
  const short = SHORT[q.replace(/\s+/g, '')];
  if (short) return short;
  return WORDS.reduce((s, [ko, en]) => (s.includes(ko) ? s.split(ko).join(`${en} `).replace(/\s+/g, ' ').trim() : s), q);
}
