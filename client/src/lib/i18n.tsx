/*
 * R31 — i18n 시스템. 한국어 (KO) ↔ 영어 (EN) 토글.
 *
 * 사용법:
 *   const t = useT();
 *   <span>{t('compare.title')}</span>  // "재료 비교" or "Material Comparison"
 *
 * 누락된 키는 키 자체 반환 (fallback). localStorage 'am_lang' 영속.
 */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { labelEn } from './label-en';

export type Lang = 'ko' | 'en';

/** Translation dictionary — 모든 사용자 노출 문자열. 키 형식: "domain.subkey". */
export const TRANSLATIONS: Record<string, Record<Lang, string>> = {
  // Header / nav
  'header.materials': { ko: '재료', en: 'materials' },
  'header.search.placeholder': { ko: '재료·합금·공정 검색…', en: 'Search materials, alloys, processes…' },
  'header.guide': { ko: '가이드', en: 'Guide' },
  'header.guide.tooltip': { ko: '가이드·사례 빠른 시작', en: 'Guide · scenario quick start' },
  'header.scenarioCompare': { ko: '사례 비교', en: 'Compare scenarios' },
  'header.scenarioCompare.tooltip': { ko: '두 사례 동시 입력 + 산출 비교', en: 'Side-by-side scenario inputs + outputs' },
  'header.compare': { ko: 'Compare', en: 'Compare' },
  'header.import': { ko: 'Import', en: 'Import' },
  'header.import.tooltip': { ko: '가공집 재료 목록 파일 → collection', en: 'Import shop material list file → collection' },
  'header.collections': { ko: 'Collections', en: 'Collections' },
  'header.exportCsv.tooltip': { ko: 'CSV 내보내기', en: 'Export to CSV' },
  'header.unit.si': { ko: 'SI', en: 'SI' },
  'header.unit.imperial': { ko: '영미식', en: 'IMP' },
  'header.viewMode.table': { ko: '테이블', en: 'Table' },
  'header.viewMode.cards': { ko: '카드', en: 'Cards' },
  'header.viewMode.ashby': { ko: 'Ashby', en: 'Ashby' },

  // Results / banner
  'results.count': { ko: '결과', en: 'results' },
  'results.clearFilters': { ko: '필터 초기화', en: 'clear filters' },
  'banner.scenarioApplied': { ko: '사례 적용', en: 'Scenario applied' },
  'banner.recommendedIndex': { ko: '권장 Index', en: 'Recommended index' },
  'banner.editAgain': { ko: '다시 편집', en: 'Edit again' },
  'banner.firstCandidate': { ko: '첫 후보', en: 'Top pick' },
  'banner.firstCandidateTip': { ko: '첫 후보 상세 보기', en: 'Open top-pick detail' },
  'banner.openCompareTip': { ko: 'Compare 패널 열기', en: 'Open Compare panel' },
  'banner.switchViewTip': { ko: '권장 뷰로 전환', en: 'Switch to recommended view' },
  'banner.resetFilters': { ko: '필터 초기화', en: 'Reset filters' },
  'banner.closeBanner': { ko: '배너 닫기', en: 'Dismiss banner' },
  'banner.switchTo.ashby': { ko: 'Ashby로 보기', en: 'Switch to Ashby' },
  'banner.switchTo.cards': { ko: 'Cards로 보기', en: 'Switch to Cards' },
  'banner.switchTo.table': { ko: 'Table로 보기', en: 'Switch to Table' },
  'banner.pinned': { ko: '재료 chart 선택 핀', en: 'materials pinned from chart' },
  'banner.save': { ko: '저장', en: 'Save' },
  'banner.share': { ko: '공유', en: 'Share' },
  'banner.copied': { ko: '복사됨!', en: 'Copied!' },
  'banner.clear': { ko: '비우기', en: 'Clear' },

  // Filter sidebar
  'filter.title': { ko: '필터', en: 'Filters' },
  /* AUD R11 (2026-09-22) — 'Reset' 은 기본값(인기도 4~5)으로 되돌리는 것이지 전체 보기가 아니다. 두 동작을 이름으로 가른다. */
  'filter.reset': { ko: '기본값 복원', en: 'Reset to defaults' },
  'filter.reset.tip': { ko: '모든 필터를 기본값으로 — 기본값은 인기도 4~5 (검증된 상용 합금 위주)', en: 'All filters back to defaults — default keeps popularity 4–5 (proven commercial alloys)' },
  'filter.showAll': { ko: '전체 보기', en: 'Show all' },
  'filter.showAll.tip': { ko: '기본 인기도 필터(4~5)를 해제해 모든 재료를 표시 — 다른 필터는 유지', en: 'Drop the default popularity filter (4–5) to show every material — other filters stay' },
  'results.hiddenByPopularity': { ko: '자주 쓰는 재료(인기도 {range})만 보이는 중 — 조건에 맞는 {n}개가 가려져 있습니다.', en: 'Showing common materials only (popularity {range}) — {n} more match but are hidden.' },
  'results.processHint': { ko: '공정 이름으로 찾으시나요? 이름에 적힌 것만 나옵니다.', en: 'Looking for a process? The search only matches names.' },
  'results.processHint.action': { ko: 'LPBF 재료 {n}개 모두 보기', en: 'Show all {n} LPBF materials' },
  'results.compareCount': { ko: '비교 {n}개 담음 (단축키 c)', en: '{n} selected for comparison (press c)' },
  'home.lpbfEntry': { ko: '지금 쓰는 금속 → LPBF 후보 찾기', en: 'Find LPBF substitutes for my metal' },
  'results.showHidden': { ko: '모두 보기', en: 'Show all' },
  'filter.defaultNote': { ko: '기본: 인기도 4~5', en: 'default: popularity 4–5' },
  'filter.category': { ko: '카테고리', en: 'Category' },
  'filter.elementRange': { ko: '원소 함량', en: 'Element Range' },
  'filter.process': { ko: '공정', en: 'Process' },
  // R57 — KO property 라벨에 영문 병기 (한국어 모드에서도 학술/표준 영문 한 눈에 확인 가능).
  'filter.density': { ko: '밀도 (Density)', en: 'Density' },
  'filter.yieldStrength': { ko: '항복강도 (Yield Strength)', en: 'Yield Strength' },
  'filter.uts': { ko: '인장 강도 (Ultimate Tensile Strength)', en: 'Ultimate Tensile Strength' },
  'filter.elongation': { ko: '연신율 (Elongation)', en: 'Elongation' },
  'filter.modulus': { ko: "탄성계수 (Young's Modulus)", en: "Young's Modulus" },
  'filter.hardness': { ko: '경도 (Hardness)', en: 'Hardness' },
  'filter.popularity': { ko: '인기도 (Popularity)', en: 'Popularity' },
  'filter.family': { ko: '소재 패밀리 (Family)', en: 'Family' },
  'filter.fatigueStrength': { ko: '피로 한도 (Fatigue Strength)', en: 'Fatigue Strength' },
  'filter.impactStrength': { ko: '충격 인성 (Impact / Charpy)', en: 'Impact (Charpy)' },
  'filter.thermalConductivity': { ko: '열전도도 (Thermal Conductivity)', en: 'Thermal Conductivity' },
  'filter.electricalConductivity': { ko: '전기전도도 (Electrical Conductivity)', en: 'Electrical Conductivity' },
  'filter.maxServiceTemp': { ko: '최대 사용 온도 (Max Service Temp)', en: 'Max Service Temp' },
  'filter.price': { ko: '단가 (Price)', en: 'Price' },
  'filter.thermalExpansion': { ko: '열팽창 (Thermal Expansion / CTE)', en: 'Thermal Expansion (CTE)' },
  'filter.meltingPoint': { ko: '용융점 (Melting / Liquidus)', en: 'Melting / Liquidus' },
  'filter.specificHeat': { ko: '비열 (Specific Heat)', en: 'Specific Heat' },
  'filter.poissonRatio': { ko: "푸아송비 (Poisson's Ratio)", en: "Poisson's Ratio" },
  'filter.fractureToughness': { ko: '파괴 인성 (Fracture Toughness)', en: 'Fracture Toughness' },
  'filter.totalCost': { ko: '총 추정 단가 (Total Cost est.)', en: 'Total Cost (est.)' },
  'filter.machiningFactor': { ko: '가공 비용 가중치 (Machining factor)', en: 'Machining factor' },
  'filter.htFactor': { ko: '열처리 비용 가중치 (HT factor)', en: 'HT factor' },
  'filter.minWall': { ko: '최소 벽 두께 (Min wall)', en: 'Min wall' },
  'filter.surfaceRa': { ko: '표면 거칠기 (Surface Ra)', en: 'Surface Ra' },
  'filter.corrosion': { ko: '내식성 (Corrosion resistance)', en: 'Corrosion resistance' },
  'filter.machinability': { ko: '가공성 (Machinability)', en: 'Machinability' },
  'filter.weldability': { ko: '용접성 (Weldability)', en: 'Weldability' },
  'filter.rohsOnly': { ko: 'RoHS 확인 적합만 (Pb·Cd·Hg 기재)', en: 'RoHS: confirmed only (Pb·Cd·Hg declared)' },
  'filter.rohsOnly.help': { ko: '조성에 Pb·Cd·Hg 가 기재되고 한계 이내인 재료만. 세 원소가 기재되지 않은 재료는 “자료 부족”이라 제외됩니다 — 부적합이라는 뜻이 아닙니다.', en: 'Only materials whose composition declares Pb·Cd·Hg within the limits. Materials that do not declare them are excluded as “no data” — that does not mean non-compliant.' },
  'detail.regulated.rohsUnknown': { ko: 'RoHS 자료 부족', en: 'RoHS: no data' },
  'detail.regulated.unknownNote': { ko: '이 재료의 조성표에 Pb·Cd·Hg 기재가 없어 적합 여부를 판정하지 않았습니다(0 과 미기재를 구분할 수 없습니다). RoHS 적합은 균질재료 기준 제한물질·제품 적용범위·면제까지 포함하므로 제조사 선언·시험 성적서로 확인하세요.', en: 'This material’s composition does not declare Pb·Cd·Hg, so compliance is not judged here (we cannot tell “0” from “not reported”). RoHS compliance covers homogeneous-material limits, product scope and exemptions — confirm with the supplier declaration or test report.' },

  // Compare panel
  'compare.title': { ko: '재료 비교', en: 'Material Comparison' },
  'compare.columns': { ko: '컬럼', en: 'Columns' },
  'compare.clearAll': { ko: '전체 비우기', en: 'Clear all' },
  'compare.empty': { ko: '비교할 재료를 선택하세요 (최대 30개)', en: 'Select materials to compare (up to 30)' },
  'compare.hint': { ko: '컬럼 헤더 클릭으로 정렬 · 가로 막대 = 컬럼 최댓값 대비 비율', en: 'Click a column header to sort · bar = value vs the highest in column' },
  'compare.material': { ko: '재료', en: 'MATERIAL' },

  // Chart / Ashby
  'chart.filter': { ko: '필터', en: 'Filter' },
  'chart.envelopes': { ko: '외피', en: 'Envelopes' },
  'chart.envelopes.show': { ko: '표시', en: 'Show' },
  'chart.envelopes.short': { ko: '외피', en: 'Env' },
  'chart.envelopes.metals': { ko: '전체 금속/폴리머', en: 'All metals/polymers' },
  'chart.envelopes.family1': { ko: '1차 family', en: '1st-level family' },
  'chart.envelopes.family2': { ko: '하위 family', en: 'Sub-family (2nd)' },
  'chart.pareto': { ko: 'Pareto', en: 'Pareto' },
  'chart.pareto.tooltip': { ko: 'Pareto frontier — X·Y 두 물성의 trade-off 외곽선', en: 'Pareto frontier — X·Y trade-off outline' },
  'chart.display': { ko: 'Display', en: 'Display' },
  'chart.allClasses': { ko: '전체 분류', en: 'All classes' },
  'chart.allFamilies': { ko: '전체 family', en: 'All families' },
  'chart.index': { ko: 'Index', en: 'Index' },
  'chart.indexOff': { ko: '없음', en: 'Off' },

  // Scenario
  'scenario.dialog.title': { ko: '사례 적용', en: 'Apply Scenario' },
  'scenario.apply': { ko: '적용하고 시작', en: 'Apply and start' },
  'scenario.cancel': { ko: '취소', en: 'Cancel' },
  'scenario.section': { ko: '단면 형상', en: 'Section shape' },
  /* AUD F17 (2026-09-22) — 축 이름은 방향(어느 치수가 하중과 나란한가)만 말하고, 어느 쪽이 실제 강축인지는
     현재 치수로 계산한 I 를 비교해 배지로 표시한다. 예전엔 h 방향을 무조건 "강축·가장 효율" 이라 불러
     b=20·h=10 에서 더 약한 방향을 강축이라고 안내했다. */
  'scenario.axisH': { ko: 'h/H 방향 하중', en: 'Load along h/H' },
  'scenario.axisB': { ko: 'b/B 방향 하중', en: 'Load along b/B' },
  'scenario.axis.strongBadge': { ko: '강축 (I 큼)', en: 'strong axis (larger I)' },
  'scenario.axis.weakBadge': { ko: '약축 (I 작음)', en: 'weak axis (smaller I)' },
  'scenario.axis.equalBadge': { ko: '동등 (I 같음)', en: 'equal (same I)' },
  'scenario.loadDirection': { ko: '하중 방향 (이 단면의 축)', en: 'Load direction (section axis)' },
  'scenario.result': { ko: '산출 결과 (라이브)', en: 'Result (live)' },
  'scenario.fillValues': { ko: '입력값을 확인해 주세요.', en: 'Please check input values.' },
  'scenario.appliesToFilter': { ko: '위 값들이 좌측 필터에 자동 입력됩니다. Index는 차트 상단에서 골라주세요.', en: 'Values above auto-populate the left filters. Pick Index at the chart top.' },
  'scenario.recommendedIndex': { ko: '권장 Index', en: 'Recommended Index' },
  'scenario.compare.title': { ko: '두 사례 동시 비교', en: 'Compare two scenarios' },
  'scenario.compare.description': { ko: '두 사례를 옆에 두고 산출치를 비교 — 예: bracket 외팔보 vs gear 굽힘 → 어느 σy 가 더 엄격한지 확인.', en: 'Place two scenarios side by side and compare outputs — e.g. bracket cantilever vs gear bending → which σy is stricter.' },
  'scenario.compare.bothNote': { ko: '"두 사례 모두 적용" 시 두 필터의 교집합 만 통과.', en: '"Apply both" passes only the intersection of the two filters.' },
  'scenario.compare.pick': { ko: '사례 선택…', en: 'Select scenario…' },
  'scenario.compare.empty': { ko: '왼쪽의 드롭다운에서 비교할 사례를 선택하세요.', en: 'Pick a scenario from the dropdown on the left to compare.' },
  'scenario.compare.summary': { ko: '산출 결과', en: 'Result' },
  'scenario.compare.invalid': { ko: '입력값 확인', en: 'Check inputs' },
  'scenario.compare.left': { ko: '좌측 (A)', en: 'Left (A)' },
  'scenario.compare.right': { ko: '우측 (B)', en: 'Right (B)' },
  'scenario.compare.applyLeft': { ko: 'A 만 적용', en: 'Apply A only' },
  'scenario.compare.applyRight': { ko: 'B 만 적용', en: 'Apply B only' },
  'scenario.compare.applyBoth': { ko: 'A ∩ B 적용 (교집합)', en: 'Apply A ∩ B (intersect)' },
  'scenario.compare.preview': { ko: '📐 교집합 미리보기', en: '📐 Intersection preview' },
  'scenario.compare.emptyWarn': { ko: '가 빈 교집합 → 적용 시 통과 재료 0개. 두 사례가 충돌함.', en: ' is empty intersection → 0 materials pass. The two scenarios conflict.' },
  'scenario.warn.label': { ko: '⚠ 입력 경고', en: '⚠ Input warning' },

  // Material detail
  'detail.properties': { ko: '물성', en: 'Properties' },
  'detail.composition': { ko: '조성', en: 'Composition' },
  'detail.process': { ko: '공정', en: 'Process' },
  'detail.history': { ko: 'History · 개발 배경', en: 'History & Background' },
  'detail.history.standard': { ko: '산업 표준 · 규격', en: 'Industry standard' },
  'detail.section.mechanical': { ko: '기계적 물성', en: 'Mechanical Properties' },
  'detail.section.physical': { ko: '물리적 물성', en: 'Physical Properties' },
  'detail.section.cost': { ko: '원가', en: 'Cost' },
  'detail.section.costEstimate': { ko: '(핸드북 추정)', en: '(handbook estimate)' },
  'detail.section.sources': { ko: '출처 · 데이터시트', en: 'Sources & Datasheets' },
  'detail.section.noData': { ko: '개 항목 데이터 없음', en: ' properties with no data' },
  'detail.confidence': { ko: '신뢰도', en: 'Confidence' },
  'detail.confidence.measured': { ko: '실측 (n=표본 수)', en: 'measured (n = sample count)' },
  'detail.confidence.handbook': { ko: '표준 데이터시트', en: 'handbook' },
  'detail.confidence.class': { ko: '클래스 대표(추정)', en: 'class typical (estimated)' },
  'detail.confidence.derived': { ko: '다른 물성에서 유도', en: 'derived from other properties' },
  'detail.tempCurve.title': { ko: '온도 의존성 — 강도·강성', en: 'Strength & Modulus vs Temperature' },
  'detail.tempCurve.conditionNote': { ko: '주의: 이 곡선은 합금 대표 곡선입니다. 곡선의 상온값이 이 조건의 대표값과 다릅니다 —', en: 'Note: this curve is the alloy-level reference curve; its room-temperature values differ from this condition —' },
  'detail.creep.title': { ko: '크리프 파단 (응력 vs 시간)', en: 'Creep Rupture (stress vs time)' },
  'detail.creep.dataPts': { ko: '데이터 포인트', en: 'data pts' },
  'detail.creep.sourceGeneric': { ko: 'Larson-Miller 로 보간한 합금 대표 곡선이며 이 재료의 시험 자료가 아닙니다. 설계에는 해당 상태의 크리프 자료를 따로 받으세요.', en: 'Representative alloy curve interpolated with Larson-Miller — not test data for this material. Obtain creep data for the actual condition before design.' },
  'detail.fatigueNote': { ko: '피로강도는 응력비 R · 반복 횟수 · 표면 상태가 자료마다 다릅니다. 조건을 모르는 값을 σf(R = −1)로 넣어 안전율을 내지 마세요.', en: 'Fatigue values differ in stress ratio R, cycles and surface. Do not use a value of unknown condition as σf (R = −1).' },
  'detail.origin.fatigue_strength': { ko: '피로', en: 'Fatigue' },
  'detail.origin.impact_strength': { ko: '충격', en: 'Impact' },
  'detail.origin.fracture_toughness': { ko: '파괴인성', en: 'Fracture toughness' },
  'detail.origin.handbook': { ko: '핸드북 대표값이며 LPBF 실측이 아닙니다(개별 인용 없음).', en: 'handbook typical, not measured on LPBF (no individual citation).' },
  'detail.origin.estimated': { ko: '합금 계열이나 열처리 계수로 어림한 추정값이며 LPBF 실측이 아닙니다.', en: 'estimated from alloy family or heat-treatment factors, not measured on LPBF.' },
  'detail.origin.wrought': { ko: '가공재 · 주조재 자료이며 LPBF 실측이 아닙니다.', en: 'wrought or cast material data, not measured on LPBF.' },
  'detail.lit.title': { ko: 'LPBF 논문 실측값', en: 'LPBF values from published tests' },
  'detail.lit.studies': { ko: '연구 {n}건', en: '{n} studies' },
  'detail.lit.main': { ko: '비교 범위에 넣은 값', en: 'Values in the range' },
  'detail.lit.asBuilt': { ko: 'As-built 표면', en: 'As-built surface' },
  'detail.lit.polished': { ko: '표면을 연마한 값', en: 'Polished surface' },
  'detail.lit.other': { ko: '조건이 달라 범위에서 뺀 값', en: 'Left out: different conditions' },
  'detail.lit.above': { ko: '위에 실린 값({v})은 논문 실측보다 높습니다. 설계에는 낮은 쪽을 먼저 보세요.', en: 'The value above ({v}) is higher than published LPBF tests. Start from the lower figure in design.' },
  'detail.lit.below': { ko: '위에 실린 값({v})은 이 범위보다 낮습니다.', en: 'The value above ({v}) is below this range.' },
  'detail.lit.within': { ko: '위에 실린 값({v})은 이 범위 안에 있습니다.', en: 'The value above ({v}) falls within this range.' },
  'detail.lit.aboveAsBuilt': { ko: '그러나 As-built 표면의 실측보다 높으므로, 표면을 가공하지 않는 부품에는 쓰지 마세요.', en: 'It is higher than as-built surface tests, so do not use it for parts left unmachined.' },
  'detail.lit.rows': { ko: '시험 조건과 출처 {n}개', en: '{n} values with conditions and sources' },
  'detail.lit.surface': { ko: '표면', en: 'surface' },
  'detail.lit.cycles': { ko: '회', en: 'cycles' },
  'detail.lit.asPrinted': { ko: '원문', en: 'as reported' },
  'detail.lit.foot': { ko: '시험 조건이 서로 다른 값을 모은 범위입니다. 적혀 있지 않은 조건은 원문에도 없습니다.', en: 'Ranges collect tests under different conditions. Conditions not listed are not given in the source.' },
  'detail.fatigueDerived': { ko: '이 값은 시험값이 아니라 같은 계열과 열처리로 어림한 것입니다.', en: 'This value is an estimate from alloy family and heat treatment, not a test result.' },
  'detail.creep.source': { ko: 'Larson-Miller 보간 — 데이터시트 (Special Metals SMC, Haynes International) 표준값. 실 사용 시 안전계수 적용.', en: 'Larson-Miller interpolation — datasheet (Special Metals SMC, Haynes International) values. Apply safety factor in practice.' },
  'detail.regulated.title': { ko: '⚠ 규제 우려', en: '⚠ Regulatory concern' },
  'detail.regulated.rohsFail': { ko: 'RoHS 미통과', en: 'RoHS non-compliant' },
  'detail.regulated.svhc': { ko: 'SVHC', en: 'SVHC' },
  'detail.regulated.note': { ko: '자동 검출 (composition 기반). EU·국내 전자제품 출시 시 실측 검증 필요.', en: 'Auto-detected (composition-based). Verify with measurements before EU/domestic electronics release.' },
  'detail.coatings.title': { ko: '권장 후공정', en: 'Recommended post-processing' },
  'detail.coatings.thickness': { ko: '두께', en: 'thickness' },
  'detail.coatings.cost': { ko: '비용', en: 'cost' },
  'detail.compare.added': { ko: 'Compare 에 추가됨', en: 'Added to Compare' },
  'detail.compare.add': { ko: 'Compare 에 추가', en: 'Add to Compare' },
  'detail.sources': { ko: '출처 · 데이터시트', en: 'Sources & Datasheets' },

  // Banner — restrict / pinned / saved collection
  'banner.materialsPinned': { ko: 'chart 선택에서 핀된 재료', en: 'materials pinned from chart selection' },
  'banner.tableCards': { ko: '(table & cards)', en: '(table & cards)' },
  'banner.collectionName': { ko: 'collection 이름', en: 'collection name' },

  // Toast
  'toast.ashbyIndexAuto': { ko: 'Ashby Index 자동 적용', en: 'Ashby index auto-applied' },
  'toast.ashbyAxisAuto': { ko: 'Ashby 축 자동 전환', en: 'Ashby axes auto-switched' },

  // Common buttons
  'common.cancel': { ko: '취소', en: 'Cancel' },
  'common.save': { ko: '저장', en: 'Save' },
  'common.delete': { ko: '삭제', en: 'Delete' },
  'common.close': { ko: '닫기', en: 'Close' },
  'common.apply': { ko: '적용', en: 'Apply' },
  'common.confirm': { ko: '확인', en: 'Confirm' },
  'common.required': { ko: '필수', en: 'Required' },
  'common.optional': { ko: '선택', en: 'Optional' },
  'common.loading': { ko: '로딩 중…', en: 'Loading…' },
  'common.error': { ko: '오류', en: 'Error' },

  // R144b/c/d/e — Query DSL · Spec · Wizard
  'query.placeholder': { ko: '빠른 검색: 밀도<8; 항복>500; T>300  ·  spec:AMS5662  ·  "Ti-6Al-4V"', en: 'Quick query: density<8; yield>500; T>300  ·  spec:AMS5662  ·  "Ti-6Al-4V"' },
  'query.help.title': { ko: 'Multi-constraint 빠른 검색', en: 'Multi-constraint query' },
  'query.help.intro': { ko: '`;` 또는 공백으로 구분된 token 들이 AND 로 결합. 숫자 비교, spec 매칭, 카테고리, 자연어 모두 지원.', en: 'Tokens separated by `;` or space, combined with AND. Supports numeric comparison, spec matching, category, and free text.' },
  'query.help.examples': { ko: '예시', en: 'Examples' },
  'query.help.naturalKo': { ko: '자연어 (한국어)', en: 'Natural language (Korean)' },
  'home.cardsHint.close': { ko: '닫기', en: 'Close' },
  'home.cardsHint.title': { ko: '모바일에서는 Cards 뷰가 보기 편함', en: 'Cards view works better on mobile' },
  'home.cardsHint.desc': { ko: '가로 스크롤 없이 한 줄씩 — 하단 바의 뷰 토글로 전환.', en: 'One row at a time, no horizontal scroll — switch via the bottom bar toggle.' },
  'home.cardsHint.action': { ko: 'Cards 로 전환', en: 'Switch to Cards' },
  'query.help.tokens': { ko: '지원 token', en: 'Supported tokens' },
  'query.help.rangeNote': { ko: '※ 범위 property 의 경우 > 는 max 비교, < 는 min 비교 (가장 너그러운 매칭). = 는 typical ±10%, ~ 는 ±20%.', en: 'Note: for range properties, > compares max, < compares min (most permissive). = matches typical ±10%, ~ ±20%.' },
  'query.siOnly': { ko: '이 칸의 숫자는 화면 단위와 상관없이 SI(MPa · GPa · g/cm³ · °C)로 읽습니다', en: 'Numbers typed here are always read as SI (MPa · GPa · g/cm³ · °C), whatever units are displayed' },
  'query.matched': { ko: '일치', en: 'match' },

  'spec.label': { ko: '표준 spec', en: 'Standards' },
  'spec.filter.placeholder': { ko: 'spec ID 입력 (예: AMS 5662)', en: 'Enter spec ID (e.g. AMS 5662)' },

  /* R186 — wizard.* keys 영구 제거 (Wizard 기능 삭제). */

  'query.editing': { ko: '입력 중 — Enter 로 적용', en: 'editing — press Enter to apply' },
  'cost.verified': { ko: '검증', en: 'verified' },
  'cost.handbookEstimate': { ko: '(handbook 추정)', en: '(handbook estimate)' },
};

const LanguageContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'ko',
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const s = localStorage.getItem('am_lang');
      return (s === 'en' ? 'en' : 'ko') as Lang;
    } catch { return 'ko'; }
  });
  useEffect(() => {
    try { localStorage.setItem('am_lang', lang); } catch { /* ignore */ }
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);
  const setLang = useCallback((l: Lang) => setLangState(l), []);
  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}

/** Translation hook. 누락 키는 key 자체 반환. */
export function useT() {
  const { lang } = useLang();
  return useCallback((key: string): string => {
    const entry = TRANSLATIONS[key];
    if (!entry) return key;  // 누락된 키 — 디버그용으로 key 반환
    return entry[lang] ?? entry.ko ?? key;
  }, [lang]);
}

/** 한 화면에서만 쓰는 문구 — 사전 키를 만들지 않고 두 언어를 나란히 적는다. */
export function useL() {
  const { lang } = useLang();
  return useCallback(<T,>(ko: T, en: T): T => (lang === 'en' ? en : ko), [lang]);
}

/** 데이터가 만든 짧은 이름표를 현재 언어로. */
export function useLabel() {
  const { lang } = useLang();
  return useCallback((s: string): string => (lang === 'en' ? labelEn(s) : s), [lang]);
}
