/*
 * R66 Sprint A — Guide 검색 인덱스.
 * 각 entry: chapter anchor (#chXX) + section title + keywords + snippet.
 * Search 시 fuzzy-substring 매칭 → 결과 dropdown.
 * 새 chapter/sub-section 추가 시 이 파일에 entry 추가 (chapter 본문 hard-coded 텍스트는 검색 대상에서 빠짐).
 * H5-D2 (W6+) — 글로서리 117용어는 GLOSSARY.terms 에서 자동 파생(termSlug → /guide/term/:slug).
 *   수동 용어 목록 이중관리 제거: 신규 용어 추가 시 무손질로 검색 편입.
 * H6 W3-5 (H8) — 챕터 본문 H3 헤딩도 자동 파생(index-derived.ts). 위 주석의 "chapter 본문
 *   hard-coded 텍스트는 검색 대상에서 빠짐" 제약이 이것으로 해소됐다 — 수동 엔트리는
 *   개요·의도 설명용으로 남기고, 헤딩 커버리지는 생성기가 책임진다.
 */
import { GLOSSARY } from '@/lib/glossary';
import { HEADING_ENTRIES } from './index-derived';
import { TOC } from './toc';
import { LINEAGE, nodeHref } from '@/lib/alloy-lineage';

/** 용어 사전의 장 번호 — 목차가 SSOT(장이 늘면 번호가 밀린다). */
const GLOSS_N = TOC.find((t) => t.id === 'chGloss')!.n;

export interface GuideIndexEntry {
  ch: string;       // anchor id (e.g. 'ch3')
  chapterN: number; // displayed chapter number
  chapterLabel: string;
  section?: string; // optional sub-section
  keywords: string[]; // search keywords (한국어 + 영어 + 약어)
  snippet: string;  // 결과 dropdown 에 보여줄 한 줄 요약
  href?: string;    // 있으면 이 주소로 이동 (계보 노드)
  termSlug?: string; // 있으면 글로서리 용어 — /guide/term/:slug 로 이동 (앵커 스크롤 대신)
  /** H8 확장 — 본문 구조 요소에서 파생된 엔트리의 종류(노트·사례·단계·FAQ). 없으면 헤딩/수동/용어. */
  kind?: 'note' | 'scenario' | 'step' | 'faq';
}

export const GUIDE_INDEX: GuideIndexEntry[] = [
  // Ch.1 — 물성 사전
  { ch: 'ch1', chapterN: 1, chapterLabel: '물성 사전', keywords: ['물성', 'property', 'σy', 'yield', 'UTS', 'tensile', 'E', 'modulus', '탄성계수', 'ρ', 'density', 'HV', 'hardness', '경도', '연신', 'elongation', 'CTE', '열전도', 'thermal conductivity'], snippet: '핵심 물성 8개 — σy/UTS/El/E/HV/ρ/k/CTE + 의미·범위·용도' },

  // Ch.2 — Ashby 재료 선택법과 차트
  { ch: 'ch2', chapterN: 2, chapterLabel: 'Ashby 재료 선택법과 차트', keywords: ['Ashby', '성능지수', 'material index', 'function', 'constraint', 'objective', '자유변수', 'free variable'], snippet: 'F·C·O·Free 4 요소로 문제 정리, 성능지수 M 도출' },
  { ch: 'ch2', chapterN: 2, chapterLabel: 'Ashby 재료 선택법과 차트', section: '성능지수 표', keywords: ['E/ρ', 'E^½/ρ', 'σy/ρ', 'σy²/E', 'k/ρ', '비강도', '비강성', 'specific strength', 'specific stiffness'], snippet: 'E/ρ · σy/ρ · σy²/E · k/ρ — 기능별 성능지수 8가지' },
  { ch: 'ch2', chapterN: 2, chapterLabel: 'Ashby 재료 선택법과 차트', section: '차트 인터랙션', keywords: ['zoom', 'pan', 'box select', 'spike lines', 'reset', 'PNG', '드래그', 'index slider', 'envelope'], snippet: '확대·패닝·박스선택·Spike Lines·PNG export·Index 드래그' },
  { ch: 'ch2', chapterN: 2, chapterLabel: 'Ashby 재료 선택법과 차트', section: 'Compare 활용', keywords: ['Compare', '비교', 'Radar', 'CSV', 'PNG', 'columns', '신뢰도', 'confidence'], snippet: '후보 추가→컬럼→정렬→Radar→신뢰도→Export→검증 8단계' },

  // Ch.3 — 용도·환경별 후보 family
  { ch: 'ch3', chapterN: 3, chapterLabel: '용도·환경별 후보 family', keywords: ['family', '매핑', 'mapping', 'mental shortcut', 'shortcut', '도메인', '환경'], snippet: '도메인 → 우선 검토 family 30초 매핑' },
  { ch: 'ch3', chapterN: 3, chapterLabel: '용도·환경별 후보 family', section: '도메인 매핑', keywords: ['구조', '경량', 'lightweight', 'aluminum', 'titanium', 'magnesium', '고온', 'high temp', '내식', 'corrosion', '전기전도', 'electrical', 'conductivity', '내마모', 'wear', '생체', 'biocompatible', 'CTE', 'low CTE', '방열', '히트싱크', '탄성에너지', 'spring', '압력용기'], snippet: '10 도메인 (구조·고온·내식·전기·내마모·생체·CTE·방열·스프링·압력) → family' },
  { ch: 'ch3', chapterN: 3, chapterLabel: '용도·환경별 후보 family', section: '환경 조건', keywords: ['해수', 'seawater', '산성', 'acid', '알칼리', 'alkaline', '저온', 'cryogenic', 'DBTT', '방사선', 'radiation', 'H2', '수소취화', 'embrittlement', '갈바닉', 'galvanic', 'MIC', '미생물'], snippet: '10 환경 (해수·산·알칼리·고온·저온·방사선·마모·H2·갈바닉·MIC) → 적합/회피' },

  // Ch.4 — 실전 사례 16선 · 산업 사례 7선
  { ch: 'ch4', chapterN: 4, chapterLabel: '실전 사례 16선 · 산업 사례 7선', keywords: ['사례', 'scenario', 'preset', '브래킷', 'bracket', '히트싱크', 'heatsink', '회전축', 'shaft', 'fatigue', '의료', 'medical', '극저온', 'cryogenic', '내마모', 'wear', '전기', 'electrical'], snippet: '16개 산업 설계 사례 — 클릭 한 번에 필터·차트 자동 적용' },
  { ch: 'ch4', chapterN: 4, chapterLabel: '실전 사례 16선 · 산업 사례 7선', keywords: ['case study', '사례 분석', 'GE LEAP', '연료 노즐', 'fuel nozzle', 'A350', '브래킷', 'GRCop-42', '연소실', 'Raptor', '금형', 'conformal cooling', 'JWST', 'beryllium', 'F1', 'Tesla', 'giga press', '인공 관절', 'hip replacement'], snippet: 'GE 연료 노즐 / A350 브래킷 / 연소실 / 금형 / JWST / F1·Tesla / 인공 고관절' },
  { ch: 'ch4', chapterN: 4, chapterLabel: '실전 사례 16선 · 산업 사례 7선', section: '구조 브래킷', keywords: ['brackt', '경량', '고강성', 'Scalmalloy', 'AlSi10Mg', 'Ti-6Al-4V', 'LPBF'], snippet: '경량 고강성 — 항공·드론용 LPBF 출력 브래킷' },
  { ch: 'ch4', chapterN: 4, chapterLabel: '실전 사례 16선 · 산업 사례 7선', section: '고온 부품', keywords: ['hightemp', '700도', '터빈', '배기', 'Inconel', 'Haynes', 'P91', '800H'], snippet: '700°C 부근 — 배기 매니폴드·터빈 디스크 (Inconel 718/625/617/800H)' },
  { ch: 'ch4', chapterN: 4, chapterLabel: '실전 사례 16선 · 산업 사례 7선', section: '의료 임플란트', keywords: ['임플란트', 'implant', '생체적합', 'CoCrMo', 'Ti6Al4V ELI', '316L', 'F75'], snippet: '생체적합 — Ti-6Al-4V ELI · CoCrMo · 316L (ISO 14801)' },

  // Ch.5 — 요구를 숫자로 · 안전계수
  { ch: 'ch5', chapterN: 5, chapterLabel: '요구를 숫자로 · 안전계수', keywords: ['σ=F/A', '응력', 'stress', 'F/A', '처짐', 'deflection', 'E·I', '안전계수', 'safety factor', 'SF'], snippet: '응력 σ=F/A 에서 필요 σy 산출 + 처짐 식에서 E 산출' },
  { ch: 'ch5', chapterN: 5, chapterLabel: '요구를 숫자로 · 안전계수', section: 'SF 사전', keywords: ['안전계수', '안전율', 'safety factor', 'SF', '항공', '자동차', '압력용기', 'ASME', 'AISC', 'FAR', 'EUROCODE', '의료', 'crane', '엘리베이터', '충격 계수'], snippet: '분야별 안전계수(항공 1.5 · 압력 용기 3.5 · 슬링 5 · 승강기 로프 12)와 규격이 없을 때 고르는 법' },

  // Ch.6 — 단면 · 보 · 비틀림 · 좌굴 · 압력
  { ch: 'ch6', chapterN: 6, chapterLabel: '단면 · 보 · 비틀림 · 좌굴 · 압력', section: '6.4 좌굴 (Euler 식) — 가는 기둥의 함정', keywords: ['좌굴', 'buckling', 'Euler', 'P_cr', '기둥'], snippet: '가는 기둥이 옆으로 휘는 하중 — Euler 식' },
  { ch: 'ch6', chapterN: 6, chapterLabel: '단면 · 보 · 비틀림 · 좌굴 · 압력', keywords: ['단면', 'cross section', 'A', 'I', 'Z', 'J', 'moment of inertia', 'section modulus', 'polar moment'], snippet: '면적 A · 2차 모멘트 I · 단면계수 Z · 극관성 J' },
  { ch: 'ch6', chapterN: 6, chapterLabel: '단면 · 보 · 비틀림 · 좌굴 · 압력', keywords: ['보', 'beam', '외팔', 'cantilever', '단순지지', 'simply supported', '고정-고정', 'fixed', '처짐', 'deflection', '모멘트', 'bending moment'], snippet: '6가지 표준 하중·지지조건 — 최대 처짐 / 최대 모멘트 식' },
  { ch: 'ch6', chapterN: 6, chapterLabel: '단면 · 보 · 비틀림 · 좌굴 · 압력', keywords: ['비틀림', 'torsion', 'TL/GJ', 'von Mises', 'σ_eq', 'Mohr', '주응력', 'principal stress', '압력용기', 'hoop'], snippet: '비틀림 · von Mises · Mohr · 압력용기 hoop' },

  // Ch.7 — 피로 · 노치 · 균열 · 고온 수명
  { ch: 'ch7', chapterN: 7, chapterLabel: '피로 · 노치 · 균열 · 고온 수명', keywords: ['피로', 'fatigue', 'S-N', 'Basquin', 'Goodman', '노치', 'notch', 'Kt', '균열', 'crack', 'Paris', '크리프', 'creep', 'Larson-Miller'], snippet: 'S-N 곡선·평균응력 보정·노치·균열 성장·고온 수명' },
  { ch: 'ch7', chapterN: 7, chapterLabel: '피로 · 노치 · 균열 · 고온 수명', section: '7.3 균열이 있는 부품', keywords: ['파괴역학', 'fracture mechanics', 'K', 'KIC', '임계 균열', 'critical crack', 'Paris', 'da/dN', '손상 허용', 'damage tolerance'], snippet: 'K = Yσ√(πa) 로 임계 균열을, Paris 식으로 남은 수명을 구한다' },

  // Ch.8 — 흔한 설계 실수 10선
  { ch: 'ch8', chapterN: 8, chapterLabel: '흔한 설계 실수 10선', keywords: ['실수', 'mistake', 'pitfall', 'failure', '실패', '취성', 'brittle', 'KIC', '갈바닉', 'galvanic', '노치', 'notch', '용접성', 'weldability', 'H 취화', 'embrittlement', 'DBTT', 'CTE mismatch'], snippet: 'KIC 무시·AM Z 피로·표면거칠기·갈바닉·노치·H 취화·DBTT 등 10가지' },

  // Ch.9 — 재료 기본기와 재료군
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', keywords: ['family', '계열', '재료군', '기본', 'steel', 'aluminum', 'titanium', 'nickel', 'copper', '폴리머', '세라믹', '복합재'], snippet: '결정 구조 · 강화 방법 · 상태도와, 재료군마다 왜 쓰고 어디가 약한지' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.1 금속은 어떻게 생겼나 — 결정 구조', keywords: ['결정 구조', 'FCC', 'BCC', 'HCP', '면심입방', '체심입방', '조밀육방', '전위', 'dislocation', '동소변태'], snippet: 'FCC · BCC · HCP 와 전위 — 잘 늘어나는지, 추울 때 깨지는지를 정한다' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.2 금속을 강하게 만드는 네 가지 방법', keywords: ['강화', '고용 강화', '석출 강화', '가공 경화', '결정립 미세화', 'Hall-Petch', 'strengthening', 'T6', 'H32'], snippet: '고용 · 석출 · 가공 · 결정립 — 방법마다 강도를 잃는 조건이 다르다' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.3 상태도와 열처리 — 조직은 온도로 바꾼다', keywords: ['상태도', 'phase diagram', '고상선', '액상선', 'T6', 'TTT', 'CCT', 'Hardenability', '마르텐사이트'], snippet: '상태도 읽는 법과 알루미늄 T6 · 강의 열처리가 되는 까닭' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.4 강과 스테인리스강', keywords: ['탄소강', '합금강', '스테인리스', 'carbon steel', 'alloy steel', 'stainless', 'AISI', 'Q+T', 'L 등급'], snippet: 'AISI 번호 읽는 법, 열처리 네 가지, 스테인리스강 다섯 계열과 약점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.5 알루미늄 합금', keywords: ['알루미늄', 'aluminum', 'temper', '상태 기호', 'AA', '2xxx', '5xxx', '6xxx', '7xxx', 'T6', 'H32'], snippet: '네 자리 번호와 상태 기호(O · H · T), 약점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.6 티타늄 합금', keywords: ['티타늄', 'titanium', 'CP', 'alpha', 'beta', 'α+β', 'Ti-6Al-4V', 'ELI', 'β 변태점'], snippet: 'α 와 β 두 조직, 계열, 열처리, 약점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.7 니켈 · 코발트 합금', keywords: ['니켈', 'nickel', 'superalloy', '초합금', 'gamma prime', "γ'", 'Inconel', 'Hastelloy', '코발트', 'Stellite'], snippet: '고용 강화형과 석출 강화형(γ′ · γ″), 코발트 합금, 약점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.8 구리 합금', keywords: ['구리', 'copper', '황동', 'brass', '청동', 'bronze', 'CuCrZr', '%IACS', '전도도'], snippet: 'UNS 번호, 전도도와 강도의 맞바꾸기, 약점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.9 한국 KS 강종 읽는 법', keywords: ['KS', '강종', 'SS275', 'SM355', 'SM490', 'SD400', 'SHN', '현대제철', 'POSCO', '국산'], snippet: 'KS 강종 기호의 글자와 숫자 — 일반 구조 · 용접 구조 · 철근 · 형강' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.10 금속이 아닌 재료 — 폴리머 · 세라믹 · 복합재', keywords: ['폴리머', '플라스틱', 'polymer', '세라믹', 'ceramic', '복합재', 'composite', 'CFRP', 'Tg', 'Weibull', '적층'], snippet: '폴리머 · 세라믹 · 복합재가 금속과 다른 점' },
  { ch: 'ch9', chapterN: 9, chapterLabel: '재료 기본기와 재료군', section: '9.11 순금속 물성표', keywords: ['순금속', 'pure metal', '밀도', '녹는점', '융점', '탄성계수', 'ASM Desk'], snippet: '순금속 11종의 결정 구조 · 밀도 · 녹는점 · 탄성계수' },

  // Ch.10 — 재료 개발 계보
  { ch: 'ch10', chapterN: 10, chapterLabel: '재료 개발 계보', keywords: ['계보', 'lineage', '개발 역사', '가계도', '후손', '대체'], snippet: '합금이 어떤 문제를 풀려고 나왔고 LPBF 로 이어진 후손은 무엇인지' },

  // Ch.11 — 옮기는 순서 · 방향 · 후처리
  { ch: 'ch11', chapterN: 11, chapterLabel: '옮기는 순서 · 방향 · 후처리', keywords: ['AM', 'additive', '적층', 'LPBF', '이방성', 'anisotropy', 'XY', 'Z', 'HIP', '잔류응력', 'residual stress', '분말', 'powder'], snippet: '파라미터·열처리·측정 세 관문 + 빌드 방향 이방성 + 7단계 후처리' },
  { ch: 'ch11', chapterN: 11, chapterLabel: '옮기는 순서 · 방향 · 후처리', section: '11.3 후처리 순서', keywords: ['stress relief', 'HIP', 'hot isostatic press', 'solution', 'aging', '기공', 'porosity', 'CT scan'], snippet: 'Stress relief → HIP → SA+Aging → 기계가공 → 표면처리 → CT 검사' },
  { ch: 'ch11', chapterN: 11, chapterLabel: '옮기는 순서 · 방향 · 후처리', section: '11.4 가공·제조 가능성', keywords: ['machinability', '절삭성', 'welding', '용접성', 'CET', '성형성', 'forming', 'forging', '단조', 'casting', '주조'], snippet: 'Machinability rating · CET · n-value · forging · casting · AM' },

  // Ch.12 — 대체 판단과 환산
  { ch: 'ch12', chapterN: 12, chapterLabel: '대체 판단과 환산', keywords: ['대체', 'substitution', '후보', '환산', 'Murakami', '빌드 시간', '비용', '게이지 길이', '전도도'], snippet: '요구값으로 후보 좁히기 · 결함과 피로 · 빌드 시간 · 숫자 환산' },
  { ch: 'ch12', chapterN: 12, chapterLabel: '대체 판단과 환산', section: '12.6 단위 변환', keywords: ['SI', 'imperial', 'MPa', 'ksi', 'GPa', 'Msi', 'Celsius', 'Fahrenheit', 'lb/in3', 'BTU'], snippet: 'MPa↔ksi · GPa↔Msi · °C↔°F · g/cm³↔lb/in³ · KIC' },
  { ch: 'ch12', chapterN: 12, chapterLabel: '대체 판단과 환산', section: '12.8 처음부터 끝까지 — 실제 질문 여섯 개', keywords: ['예제', '사례', 'example', '17-4PH', 'H1025', '7075', 'Scalmalloy', 'H13', '금형', '냉각 유로', 'CuCrZr', '전도도', 'CT', '기공', '비용', '수량'], snippet: '축·브래킷·금형 인서트·구리 부품·CT 기공·수량별 비용을 요구값에서 결론까지' },

  // Ch.13 — 공정 파라미터 개발
  { ch: 'ch13', chapterN: 13, chapterLabel: '공정 파라미터 개발', keywords: ['파라미터', 'parameter', '출력', '속도', '해치', '층 두께', 'VED', '키홀', 'keyhole', 'lack of fusion', 'DOE', '공정 창'], snippet: '결함이 생기는 원리와 공정 창을 찾는 12단계' },

  // Ch.14 — LPBF 부품 열처리
  { ch: 'ch14', chapterN: 14, chapterLabel: 'LPBF 부품 열처리', keywords: ['열처리', 'heat treatment', 'Stress relief', 'HIP', 'Aging', 'Solution treatment', 'AMS 2774', 'F3301'], snippet: 'As-built 조직의 이해와 합금별 LPBF 전용 열처리 경로' },
  { ch: 'ch14', chapterN: 14, chapterLabel: 'LPBF 부품 열처리', section: '14.2 상태 이름 사전', keywords: ['heat treatment', '열처리', 'H900', 'H1025', 'H1075', 'H1100', 'H1150', '17-4 PH', 'STA', 'aged', 'solution', 'Q+T', 'quenched', 'tempered', 'annealed', 'normalized', 'HIP', 'as-built', 'T6', 'T651', 'T7', 'T4', 'O temper', 'H-temper', 'mill annealed', 'beta annealed', 'SA aged'], snippet: '26 HT condition — H900·STA·Q+T·HIP·T6·MA·β-annealed 등 + 효과' },

  // Ch.15 — 측정의 기초 · 통계 · 시편
  { ch: 'ch15', chapterN: 15, chapterLabel: '측정의 기초 · 통계 · 시편', keywords: ['측정', '시험 방법', '통계', '신뢰구간', 'confidence interval', '표준편차', '시편', 'coupon', 'witness', 'ISO 17295', 'GRR', '게이지 R&R'], snippet: '무엇을 어떤 방법으로 재고, 시편을 어디에 몇 개 만들지' },

  // Ch.16 — 조성 · 조직 · 기공 · 분말 분석
  { ch: 'ch16', chapterN: 16, chapterLabel: '조성 · 조직 · 기공 · 분말 분석', keywords: ['조성', 'OES', 'ICP', 'EDS', 'EPMA', 'XPS', 'XRD', 'EBSD', 'TEM', 'DSC', '에칭', 'etching', '결정립도', 'grain size', '기공률', '아르키메데스', 'CT', '분말'], snippet: '조성·상·결정립·기공·분말을 재는 방법과 각 방법이 못 보는 것' },
  { ch: 'ch16', chapterN: 16, chapterLabel: '조성 · 조직 · 기공 · 분말 분석', section: '16.6 비파괴 검사', keywords: ['NDT', 'NDE', '비파괴', '초음파', 'ultrasonic', '와전류', 'eddy current', '침투', 'penetrant', 'FPI', '자분', 'magnetic particle', 'POD', 'a90/95'], snippet: 'CT·초음파·와전류·침투·자분의 자리와 탐지 확률' },
  { ch: 'ch16', chapterN: 16, chapterLabel: '조성 · 조직 · 기공 · 분말 분석', section: '16.7 분말 시험 — 로트 확인과 재사용 관리', keywords: ['분말', 'powder', '성적서', 'certificate', 'lot', '로트', '입도', 'PSD', 'D10', 'D50', 'D90', '유동도', 'Hall', 'Carney', '겉보기 밀도', '탭 밀도', 'Hausner', '산소', 'oxygen', 'ELI', 'Grade 23', '재사용', 'B213', 'B212', 'B215', 'B822', 'E1409', 'E1447', 'F3049', 'ISO 52907'], snippet: '분말 성적서를 규격과 대조하고 재사용 분말을 관리하는 법' },

  // Ch.17 — 기계 · 표면 · 응력 · 부식 시험
  { ch: 'ch17', chapterN: 17, chapterLabel: '기계 · 표면 · 응력 · 부식 시험', keywords: ['인장', 'tensile', '경도', 'hardness', '충격', 'Charpy', '피로', 'fatigue', '크리프', 'creep', '거칠기', 'Ra', 'Sa', '컷오프', 'cutoff', '잔류응력', 'residual stress', '부식', 'corrosion', '분극', '레이저 플래시', '열팽창', 'CTE', 'E228', '변형률 속도', 'strain rate', 'KV2', 'KV8'], snippet: '기계·열·표면·잔류응력·부식 시험의 조건과 함정' },
  { ch: 'ch17', chapterN: 17, chapterLabel: '기계 · 표면 · 응력 · 부식 시험', section: '17.1 시험 일람', keywords: ['ASTM E8', 'tensile', 'Charpy', 'E23', 'hardness', 'fatigue', 'E466', 'KIC', 'E399', 'CT scan', 'NDT', 'FPI'], snippet: '인장 E8 · Charpy E23 · 피로 E466 · KIC E399 · 균열 성장 E647 · 크리프 E139' },

  // Ch.18 — 판정 · 파손 분석 · 인증
  { ch: 'ch18', chapterN: 18, chapterLabel: '판정 · 파손 분석 · 인증', keywords: ['인증', 'certification', 'AS9100', 'NADCAP', 'ISO 13485', 'FDA', 'ASME', 'NACE', 'MMPDS', 'EUROCODE', 'FAR'], snippet: '데이터시트와 비교하는 6가지 질문 + 시험 계획표 + 파손 분석 + 산업별 인증' },
  { ch: 'ch18', chapterN: 18, chapterLabel: '판정 · 파손 분석 · 인증', section: '18.4 파면 읽기와 파손 분석', keywords: ['파면', 'fractography', '딤플', 'dimple', '벽개', 'cleavage', '줄무늬', 'striation', '파손 분석', 'failure analysis', '부식피로', '부식 피로', 'corrosion fatigue', '응력부식', 'SCC', '해수'], snippet: '파면 무늬의 뜻, 피로·응력부식·부식피로 가르기, 부러진 부품을 다루는 순서' },

  // Ch.19 — 데이터시트 읽기 · 출처 · FAQ
  { ch: 'ch19', chapterN: 19, chapterLabel: '데이터시트 읽기 · 출처 · FAQ', keywords: ['datasheet', 'typical', 'minimum', 'A-basis', 'B-basis', 'MMPDS', '신뢰도', 'confidence', 'measured', 'handbook', 'class', 'derived'], snippet: 'typical / min / A-basis / B-basis 의 의미 + 4 confidence 라벨' },
  { ch: 'ch19', chapterN: 19, chapterLabel: '데이터시트 읽기 · 출처 · FAQ', section: '19.2 통계 기준', keywords: ['MMPDS', 'A-basis', 'B-basis', 'S-basis', 'typical', '통계', 'allowable', '설계 허용치'], snippet: 'A/B/S-Basis 와 Typical 의 차이 — 항공 설계 허용치 통계' },
  { ch: 'ch19', chapterN: 19, chapterLabel: '데이터시트 읽기 · 출처 · FAQ', section: '19.3 항공 강재 허용값', keywords: ['4130', '4340', '8740', '300M', 'allowable', '항공강', 'MMPDS-08'], snippet: '항공 강재 설계 허용치 — AISI 4130·4340·8740·300M' },
  { ch: 'ch19', chapterN: 19, chapterLabel: '데이터시트 읽기 · 출처 · FAQ', section: '19.4 데이터 출처', keywords: ['ASM', 'MMPDS', 'Aluminum Association', 'Special Metals', 'Haynes', 'Carpenter', 'EOS', 'Renishaw', 'Shigley', 'ECCC', 'LME'], snippet: '11 출처 — ASM · MMPDS · vendor · 교과서 · 규격' },
  { ch: 'ch19', chapterN: 19, chapterLabel: '데이터시트 읽기 · 출처 · FAQ', section: '19.5 FAQ', keywords: ['FAQ', 'collection', 'shortcut', 'language', 'unit', 'reset', 'bookmark', 'URL'], snippet: '같은 합금 여러 row / class 신뢰성 / AM 방향 / 단위 / collection 등' },

  // 기술용어 사전 (chGloss). 개별 용어는 아래 GLOSSARY_ENTRIES 에서 자동 파생.
  { ch: 'chGloss', chapterN: GLOSS_N, chapterLabel: '기술용어 사전 (글로서리)', keywords: ['글로서리', 'glossary', '용어', '용어사전', 'term', '정의', 'definition', '전문용어'], snippet: '금속·재료 전문용어 — 미세조직·강화·열처리·부식·파괴·성형·AM 표준 정의 + 검색' },
];

/* H5-D2 (W6+) — 글로서리 용어 자동 파생 검색 엔트리.
 * keywords = display + surface_forms (KO·EN·약어 전량 → 어떤 표기로도 검색). snippet = short 정의.
 * termSlug 로 /guide/term/:slug 이동. GLOSSARY.terms 가 SSOT 이므로 신규 용어는 자동 편입. */
export const GLOSSARY_ENTRIES: GuideIndexEntry[] = Object.entries(GLOSSARY.terms).map(([slug, t]) => ({
  ch: 'chGloss',
  chapterN: GLOSS_N,
  chapterLabel: '기술용어 사전',
  section: t.display,
  termSlug: slug,
  keywords: [t.display, ...(t.surface_forms || [])],
  snippet: t.short,
}));

/** 계보 노드 — 합금 이름으로 찾으면 그 합금의 계보 카드로 간다. */
export const LINEAGE_ENTRIES: GuideIndexEntry[] = LINEAGE.nodes.map((n) => ({
  ch: 'ch10',
  chapterN: 10,
  chapterLabel: '재료 개발 계보',
  section: n.name,
  href: nodeHref(n),
  keywords: [n.name, n.sub],
  snippet: n.why,
}));

/** H8 확장 — 검색어 토큰(공백 분리, 소문자). 2자 미만 토큰은 버린다. */
export function searchTokens(q: string): string[] {
  return q.trim().toLowerCase().split(/\s+/).filter((t) => t.length >= 2);
}

/** H8 확장 — 엔트리 점수. 0 = 미매칭. 모든 토큰이 어딘가에 있어야 한다(AND).
 *  제목(section/용어 표시명)에 걸리면 높고, 키워드 → 스니펫 순으로 낮아진다. 용어는 표시명 정확 일치 시 최고점. */
export function scoreEntry(e: GuideIndexEntry, tokens: string[]): number {
  if (!tokens.length) return 0;
  const title = (e.section || e.chapterLabel).toLowerCase();
  const kw = e.keywords.join(' ').toLowerCase();
  const snip = e.snippet.toLowerCase();
  const label = e.chapterLabel.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (title === t) score += 10;
    else if (title.startsWith(t)) score += 6;
    else if (title.includes(t)) score += 4;
    else if (kw.includes(t)) score += 3;
    else if (label.includes(t)) score += 2;
    else if (snip.includes(t)) score += 1;
    else return 0;   // AND — 한 토큰이라도 없으면 미매칭
  }
  return score;
}

/** R66 — substring match (fuzzy 는 너무 노이즈). 다국어 (KO+EN) 동시 매칭 위해 keywords 가 다국어 포함.
 *  W6+ — 챕터 우선, 이어서 글로서리 용어(자동 파생) 매칭.
 *  H8 확장(2026-09-22) — 다중 토큰 AND + 점수 정렬(제목 > 키워드 > 스니펫), 동점은 수동 → 헤딩 → 본문 요소 → 용어 순.
 *  최대 `limit`(기본 12). */
export function searchGuide(q: string, limit = 12): GuideIndexEntry[] {
  const tokens = searchTokens(q);
  if (!tokens.length || q.trim().length < 2) return [];
  /* H6 W3-5 — 같은 챕터의 같은 섹션이 수동에도 있으면 수동을 남기고 파생은 뺀다(중복 표시 방지). */
  const manualKey = new Set(GUIDE_INDEX.map((e) => `${e.ch}|${e.section || ''}`));
  const derived = HEADING_ENTRIES.filter((e) => !manualKey.has(`${e.ch}|${e.section || ''}`));
  const ordered = [...GUIDE_INDEX, ...derived.filter((e) => !e.kind), ...derived.filter((e) => !!e.kind), ...GLOSSARY_ENTRIES, ...LINEAGE_ENTRIES];
  const scored = ordered.map((e, i) => ({ e, i, s: scoreEntry(e, tokens) })).filter((x) => x.s > 0);
  scored.sort((a, b) => (b.s - a.s) || (a.i - b.i));
  return scored.slice(0, limit).map((x) => x.e);
}
