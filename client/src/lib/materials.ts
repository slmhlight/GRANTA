/*
 * AM Materials Explorer — Data Types & Utilities
 * Scientific Precision Design System
 */

import type { LiteratureRecord } from './am-literature';
import { estimateHV } from './hardness-convert';

export interface Material {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  manufacturer: string;
  process: string;
  density: number | null;
  yield_strength: number | null;
  uts: number | null;
  elongation: number | null;
  modulus: number | null;
  hardness: number | null;
  thermal_conductivity: number | null;
  // Chemical composition - can be either numeric dict, string dict (ranges), or range list format
  composition: Array<[string, string]> | {
    C: number | string | null;
    O: number | string | null;
    Fe: number | string | null;
    Cr: number | string | null;
    Ni: number | string | null;
    Mo: number | string | null;
    Mn: number | string | null;
    Si: number | string | null;
    Cu: number | string | null;
    Al: number | string | null;
    Ti: number | string | null;
    V: number | string | null;
    Co: number | string | null;
    W: number | string | null;
    Nb: number | string | null;
    N: number | string | null;
    P: number | string | null;
    S: number | string | null;
    Mg: number | string | null;
    Zn: number | string | null;
    Sn: number | string | null;
    Be: number | string | null;
    Ta: number | string | null;
    La: number | string | null;
    Ce: number | string | null;
  }
  // Additional properties
  fatigue_strength?: number | null;
  impact_strength?: number | null;
  // R56-fix #1: Sprint 4 C2 KIC family fallback 데이터 노출.
  fracture_toughness?: number | null;
  corrosion_resistance?: string | null;
  machinability?: string | null;
  weldability?: string | null;
  electrical_conductivity?: number | null;
  max_service_temp?: number | null;
  thermal_expansion?: number | null;
  poisson_ratio?: number | null;
  specific_heat?: number | null;
  melting_point?: number | null;
  /** R110 — Polymer 한정 Tg (Glass Transition Temperature, °C). DSC (ISO 11357) 표준. */
  glass_transition_temp?: number | null;
  /** R110 — Polymer HDT @ 1.82 MPa (ISO 75-A) — Tg 보다 약간 낮은 처짐 한계. */
  hdt_182?: number | null;
  /** R116 — 다차원 가격 모델: condition / form / grade 별 multiplier. */
  price_condition_factor?: number | null;
  price_form_factor?: number | null;
  price_grade_premium?: number | null;
  /** R116 — delivered price = raw × condition × form × grade (HT/form 적용 후 단가, 사용자 비교 기준). */
  delivered_price_per_kg?: number | null;
  price_per_kg?: number | null;
  price_per_cm3?: number | null;
  /** F4: 가공 비용 가중치 — raw material × machining_cost_factor 가 가공 후 단가 추정. 1.0=기본,
   *  >1=가공성 낮음(공구강·티타늄·니켈 합금), <1=쉬움(저탄소강·알루미늄). */
  machining_cost_factor?: number | null;
  /** F4: 열처리/후공정 비용 가중치 — 열처리·HIP·코팅 적용 시 raw 대비 추가비용 (1.0=없음). */
  ht_cost_factor?: number | null;
  /** F4: 총 추정 가공 단가 = price_per_kg × machining × ht. 빌드 단계에서 사전 계산. */
  total_cost_estimate?: number | null;
  /** R15: 제조 attributes (Granta 격차 보완). 시제품 단계 설계자가 '내가 이 정밀도로 만들 수 있나' 즉시 판단. */
  /** 최소 벽 두께 (mm) — AM 출력 가능 / 주조 깰림 한계 / 사출 단형 가능. process 별 휴리스틱. */
  min_wall_thickness?: number | null;
  /** 표면 거칠기 typical Ra (μm) — 마감 전 출하 상태. AM as-built / 단조 표면 / 주조 표면 / 정밀 가공. */
  surface_finish_typical?: number | null;
  /** 일반 공차 등급 (ISO 286 IT grade) — 5 가공 정밀 ~ 16 거친 주조. */
  tolerance_class?: string | null;
  /** R16: RoHS 통과 여부. composition 에서 Pb < 0.1% / Cd < 0.01% / Hg < 0.1% / Cr⁶⁺ < 0.1% /
   *  PBB·PBDE < 0.1% 검출. 합금에서 Cr 은 통상 Cr³⁺/0가 — Cr⁶⁺는 도금/표면처리 단계 위험. */
  /** RoHS(Pb·Cd·Hg 한계) 판정 — true=기재된 값이 한계 이내 · false=초과 · null=자료 부족(조성에 세 원소 기재 없음). AUD-3 D05. */
  rohs_compliant?: boolean | null;
  /** AUD-3 D05 — 판정 근거: declared_within_limits | declared_exceeds | no_regulated_element_data | no_composition. */
  rohs_basis?: 'declared_within_limits' | 'declared_exceeds' | 'no_regulated_element_data' | 'no_composition';
  /** R16: REACH SVHC / EU 규제 우려 항목 목록. 합금에 Pb/Cd/Be/Co/Ni-allergen 등 있으면 노출. */
  svhc_concerns?: string[];
  /** 안정 ID (MET-0183 …) — 빌드 순서가 바뀌어도 같다. */
  stable_id?: string;
  popularity?: number | null; // 0–5, 산업 사용 빈도 휴리스틱 (5 = 가장 흔히 쓰이는 표준 합금)
  /** R20: Tensile properties at elevated temperature. E (Young's modulus, GPa) 추가. */
  elevated_temp?: Array<{ temp: number; ys?: number | null; uts?: number | null; E?: number | null }>;
  /** H6 G3-1 — 고온 데이터(곡선·크리프) 출처. 인라인 배치(R20~C3)·REAL_PROPS·by_id(Granta) 전파. */
  elevated_temp_src?: string;
  /** 고온 곡선이 LPBF 시편을 시험한 값일 때만 true. */
  elevated_temp_lpbf?: boolean;
  /** LPBF 논문 실측 — 대표값과 섞지 않고 나란히 보인다 (data/am-literature.json). */
  literature?: LiteratureRecord[];
  /** R20: Creep rupture data — Larson-Miller / stress-time-temperature 표면용. 100h, 1000h, 10000h, 100000h 표준. */
  creep_rupture?: Array<{ temp: number; stress: number; hours: number }>;
  heat_treatment?: string | null;
  source?: string | null;
  // ── range-based schema (v2 data pipeline) ──
  ranges?: Record<string, PropertyRange | null>;
  sources?: MaterialSource[];
  tier?: 'curated' | 'am_vendor' | 'generic' | 'reference';
  /** R133b — overall confidence tier. 규칙 SSOT 는 `scripts/lib/confidence-tier.mjs` 이고,
      build-from-registry 가 **교정·정합이 끝난 뒤** 재계산한다 (C3 — 모놀리스가 찍는 시점은
      교정이 검증 출처를 덧붙이기 전이라 등급이 낡았다. 배포본에서 205 entry 가 어긋나 있었다).

      핵심 물성(density·σy·UTS·El·E·경도·열전도)은 measured/handbook **개수**를 세고,
      안전 물성(fatigue·impact·KIC)은 가중치 합(measured 4 · handbook 3 · subfamily 1.5 ·
      family 0.5 · class 0.2 · derived 0.1)을 safetyScore 로 쓴다.

      high:       verified ≥2 OR (measured ≥4 AND verified ≥1) — 안전 임계 사용 가능
      medium:     verified ≥1 OR (handbook ≥6 AND safetyScore ≥3) — 표준 의사결정 사용 가능
      medium-low: verified=0 AND (handbook ≥4 OR safetyScore ≥1.5) — sanity check 용
      low:        그 외 — 안전 물성이 거의 fallback. UI 기본 hide (filter toggle 로 노출). */
  confidence_tier?: 'high' | 'medium' | 'medium-low' | 'low';
  manufacturers?: string[];
  machines?: string[];
  processes?: string[];
  aliases?: string[];
  families?: string[];
  fatigue_estimated?: boolean;
  /** R226e/C3 — 데이터 포인트 행렬 [density, σy, uts, El, modulus, hardness, k] × 조건 (Ashby envelope·chart 용). */
  points?: number[][];
  /** R226f/축4c — UNS 정규 코드 (별칭·이름·specs 에서 빌드가 도출; 외부 시스템 연동 키). */
  uns?: string[];
  /** R226j/C6 — 공정 프로파일 할당 (stable_id 기반, 빌드 스탬프 — 런타임 name-regex 추론 제거).
   *  mach: 절삭성 프로파일 키 (data/process-profiles.json) · weld: 용접성 모델(ce|schaeffler|none)
   *  ht: HT family (ht-alloy-specific.ts familyName) · htc: 조건 클래스 · insight: 선택 인사이트 그룹 */
  profiles?: {
    mach?: string;
    weld?: 'ce' | 'schaeffler' | 'none';
    ht?: string;
    htc?: string;
    insight?: string;
    /** R226k — HT 주의사항 가이드 키 (ht-guidance.json) · 합금별 용접 권고 키 (welding-guidance.json) */
    htg?: string;
    wg?: string;
    /** R226s/E10 — 후공정 추천 그룹 키 (data/coating-recommendations.json groups; 빌드 스탬프) */
    cg?: string;
    /** R226p Phase 5b — family-color 분류 key (material-colors.ts CLASSES; 빌드 스탬프). 'Other'는 생략. */
    colorFamily?: string;
  };
  /** R75 → R226t — 개발 역사·스토리 본문 (다단락). SSOT data/alloy-stories.json 에서 **stable_id** 로 부착 (name 매칭 은퇴). */
  story?: string | null;
  /** R75 — story 의 출처 (저자/특허/표준/handbook). 각 entry 는 markdown link 가능. */
  story_refs?: string[];
  /** R226t/E13 — 스토리 SSOT 키 (data/alloy-stories.json; stable_id 부착 — name 매칭 없음). */
  story_key?: string;
  /** R226t/E13 — 구조화 스토리 v2 (Opus 작문 회차에서 legacy_text 를 섹션으로 승격).
   *  sections: hook/origin/breakthrough/adoption/today/fun_fact (표준 순서), timeline.ref = story_refs 1-base 인덱스. */
  story_v2?: {
    sections: Partial<Record<'hook' | 'origin' | 'breakthrough' | 'adoption' | 'today' | 'fun_fact', string>>;
    timeline?: Array<{ year: number | string; event: string; ref?: number }>;
  };
  /** R72/R73/R74 — industry-standard application 한 줄. supplementary entry 의 industry_note 필드 그대로. */
  industry_note?: string | null;
  /** R157 — Primary composition class (legacy filter 호환 — 현재 build pipeline 이 채우지 않음). */
  primary_composition?: string;
  meta?: Record<string, unknown> & {
    /** AUD F08 — 구성비 기준: 'wt%'(기본, 원소 화학조성) | 'vol%'(복합재 구성 부피분율) | 'at%'. */
    composition_basis?: 'wt%' | 'vol%' | 'at%';
    /** AUD R02 — 취성 재료: 항복점이 없어 yield_strength 를 비운 이유. */
    no_yield?: string;
    /** R144c — Standard spec refs (AMS, ASTM, ASME, DNV, EN, DIN, JIS, MIL, UNS, API, NACE) extracted from name+heat_treatment+sources. */
    specs?: Array<{ id: string; org: 'AMS' | 'ASTM' | 'ASME' | 'DNV' | 'EN' | 'DIN' | 'JIS' | 'MIL' | 'UNS' | 'API' | 'NACE' | 'OTHER'; grade?: string; description?: string; wrought?: boolean }>;
    applications?: string[] | string;
    /** R146 — Q2 2026 verified price (YYYY-MM format) — UI 에 ✓ verified 2026-04 badge 표시. */
    price_verified_date?: string;
    /** R146 — Source identifier (e.g., "Inconel 718"). */
    price_verified_source?: string;
    /** 금속 단가표(data/metal-prices.json)의 기준 월 (YYYY-MM) — 어림값이라 verified 와 구분한다. */
    price_date?: string;
    /* F2 (2026-09-20) — 상세 패널이 읽는 키를 선언한다. 예전엔 meta 를 `Record<string, any>` 로 읽어
       키 오타·데이터에 없는 키가 컴파일을 통과했다(실제로 `heat_treatments` 는 어떤 재료에도 없는데
       렌더 블록이 남아 있었다). 타입은 산출물 실측(materials.json 의 meta 키·값 타입)과 같다. */
    /** AM 이방성 플래그 (build 방향 의존) · HIP 처리로 감소된 경우 anisotropy_reduced. */
    anisotropy?: boolean;
    anisotropic?: boolean;
    anisotropy_note?: string;
    anisotropy_reduced?: boolean;
    /** LPBF — 제조사 자료의 방향별 가운데값 (가로 XY · 세로 Z). 항복·인장 MPa, 연신 %. */
    directions?: Partial<Record<'xy' | 'z', { ys?: number; uts?: number; el?: number }>>;
    /** LPBF — 이 상태에 묶인 제조사 데이터시트. xy·z 는 [항복, 인장, 연신], lxy·lz 는 그 자료가 적은 항복 최저. */
    datasheets?: Array<{ by: string; on: string; t?: number; post: string; cycle?: string; xy: (number | null)[] | null; z: (number | null)[] | null; lxy?: number; lz?: number; url?: string }>;
    /** 복합재 적층 — 섬유 체적분율(0~1) · 적층 방향(UD 0° 등). W4-2b. */
    fiber_vf?: number;
    ply_direction?: string;
    /** 폴리머 한정 카드 (R113) — UL94 난연 등급 · UV 내성 · 24h 흡습률(%). */
    flame_ul94?: string;
    uv_resistance?: string;
    moisture_24h?: number;
    /** 사용 한계·주의 (W4-2b C-3) — 열충격 한계, 저온 열화 등. */
    limitations?: string;
    /** 값이 몇 vendor 의 데이터를 합친 것인지 (curated AM entry). */
    vendor_count?: number;
  };
}

/** A property aggregated across a material's data points (conditions/vendors/build directions). */
export interface PropertyRange {
  min: number;
  max: number;
  typical: number;
  n: number;
  estimated?: boolean;
  /** 데이터 신뢰도 단계. 'measured' = 실측 다수, 'handbook' = 표준 데이터시트, 'subfamily/family/class' = fallback 단계, 'derived' = 다른 물성에서 유도(예: 피로 ~UTS×ratio). */
  confidence?: 'measured' | 'handbook' | 'subfamily' | 'family' | 'class' | 'derived';
  /** R129 — fallback 출처 trace. 예: "alloy:174ph × HT:H1025 (f×0.9, i×1.4)" / "class:PH stainless × HT:H1150 (i×3.0)" / "family:Fe-based σf≈0.45·UTS". UI tooltip 에 노출. */
  provenance?: string;
  /* R139b `spec_type` 은 W4-2b 에서 은퇴 — 47 range 전부 'typical' 한 값뿐이고 읽는 코드가 없었다.
     값의 성격은 아래 `basis`(E4)가 담당한다. 산출물에서도 제거된다(build-from-registry 1e). */
  /** R139b — vendor 보증 최소 spec (min_spec 값이 typical 와 다를 때). 예: Maraging 250 impact min spec 18 J (AMS 6512) vs typical 32 J (ASM Vol.4). UI 에 별도 표시. */
  min_spec_value?: number;
  /** R139b — min_spec 출처 (예: "AMS 6512", "EN 10025-2", "ASTM A553"). */
  min_spec_source?: string;
  /**
   * R226h/축4a · E4 — **typical 값 자체의 성격**. 'min_spec' = 이 값이 평균이 아니라
   * 규격이 보증하는 **최소값(floor)** 이다(min-spec 표 매칭 + typical 이 spec-min ±2%).
   *
   * `min_spec_value` 와 다르다: 저쪽은 "평균은 따로 있고 보증 최소가 이것" 이라 두 숫자를 병기하지만,
   * 이쪽은 **표에 실린 숫자 하나가 곧 하한**이다. 표기하지 않으면 같은 표 안에서 어떤 행은 평균,
   * 어떤 행은 하한이 되어 재료 간 비교가 성립하지 않는다.
   */
  basis?: 'min_spec';
  /** AUD-3 D04 — 표시값이 인용 규격의 최소값 ±2% 안. "대표값인지 하한인지 출처 확인 대상" 이라는 표시일 뿐, 하한 선언이 아니다. */
  near_min_spec?: boolean;
  /** A3 철강/D04 — 규격 하한 선언의 원문 대조 기록(무엇을 확인했는가)·대조일. */
  basis_note?: string;
  basis_verified?: string;
  /** 같은 합금의 강도가 다른 열처리 상태들이 함께 쓰는 값 — 이 상태를 시험한 근거가 없다. */
  shared_state?: boolean;
  /** 이 재료에 묶인 데이터시트가 아닌 곳에서 온 값 */
  source_kind?: 'other_maker' | 'literature';
  /** 이 상태에 맞춰 고쳤지만 가공재를 시험한 값. */
  wrought_ref?: boolean;
  /** E4 — basis 의 근거 규격 (예: "ASTM A240/A240M", "EN 10025-2"). min-spec 표의 std. */
  basis_source?: string;
}

/** A provenance entry — verified datasheet URL or honest generic reference. */
export interface MaterialSource {
  label: string;
  url: string | null;
  verified: boolean;
  /** R226e/D3 — 출처 권위 등급 (build-from-registry 도출). */
  authority?: 'standard' | 'handbook' | 'manufacturer' | 'aggregator' | 'other';
  /** AUD F11 잔여 — 링크 접근 상태(verify:urls 원장, build 스탬프). verified(내용 검증)와 별개의 축. */
  link_status?: 'ok' | 'redirected' | 'dead' | 'bot-blocked' | 'bot-blocked-candidate' | 'error' | 'unchecked';
  /** 마지막 접근 검사일 (YYYY-MM-DD). */
  link_checked?: string;
}

export interface PropertyMeta {
  key: keyof Material;
  label: string;
  unit: string;
  description: string;
  group: 'mechanical' | 'thermal' | 'physical' | 'chemical' | 'qualitative' | 'cost';
  min?: number;
  max?: number;
}

export const MECHANICAL_PROPERTIES: PropertyMeta[] = [
  { key: 'yield_strength', label: 'Yield Strength', unit: 'MPa', description: '0.2% offset yield strength', group: 'mechanical' },
  { key: 'uts', label: 'UTS', unit: 'MPa', description: 'Ultimate Tensile Strength', group: 'mechanical' },
  { key: 'elongation', label: 'Elongation', unit: '%', description: 'Elongation at break', group: 'mechanical' },
  { key: 'modulus', label: "Young's Modulus", unit: 'GPa', description: 'Elastic modulus', group: 'mechanical' },
  { key: 'hardness', label: 'Hardness', unit: 'HV', description: 'Vickers hardness. 원자료가 Brinell/Rockwell 이면 ASTM E140-12b 표로 HV 환산(range.source_scale·conversion 에 기록); 표 밖 값은 원 스케일(HB 등)로 표기하고, 정렬·필터·차트에서는 가까운 표로 어림한 HV 로 견준다.', group: 'mechanical' },
  { key: 'fatigue_strength', label: 'Fatigue Strength', unit: 'MPa', description: 'Fatigue limit (R=-1)', group: 'mechanical' },
  { key: 'impact_strength', label: 'Impact Strength', unit: 'J', description: 'Charpy impact energy', group: 'mechanical' },
  // R56-fix #1: Sprint 4 C2 KIC 데이터를 UI 에서 사용 가능하도록 entry 추가.
  // 814 alloys 가 family fallback (confidence='class') 으로 채워져 있음 — Ashby chart KIC 축 / Detail / Compare 노출.
  { key: 'fracture_toughness', label: 'Fracture Toughness', unit: 'MPa√m', description: 'Plane-strain fracture toughness K_IC', group: 'mechanical' },
];

export const PHYSICAL_PROPERTIES: PropertyMeta[] = [
  { key: 'density', label: 'Density', unit: 'g/cm³', description: 'Mass density', group: 'physical' },
  { key: 'thermal_conductivity', label: 'Thermal Conductivity', unit: 'W/m·K', description: 'Thermal conductivity at RT', group: 'thermal' },
  { key: 'electrical_conductivity', label: 'Electrical Conductivity', unit: '%IACS', description: 'Electrical conductivity (% IACS), typical', group: 'physical' },
  { key: 'max_service_temp', label: 'Max Service Temp', unit: '°C', description: 'Max continuous service temperature, typical', group: 'thermal' },
  { key: 'thermal_expansion', label: 'Thermal Expansion (CTE)', unit: '10⁻⁶/K', description: 'Linear coefficient of thermal expansion near RT — class-typical', group: 'thermal' },
  { key: 'specific_heat', label: 'Specific Heat', unit: 'J/kg·K', description: 'Specific heat capacity — class-typical', group: 'thermal' },
  { key: 'melting_point', label: 'Melting / Liquidus', unit: '°C', description: 'Melting or liquidus temperature — class-typical', group: 'thermal' },
  { key: 'poisson_ratio', label: "Poisson's Ratio", unit: '–', description: "Poisson's ratio — class-typical", group: 'physical' },
  /* R110 — Polymer 한정: Glass Transition Temperature (Tg). DSC (ISO 11357) 표준 측정. */
  { key: 'glass_transition_temp', label: 'Glass Transition (Tg)', unit: '°C', description: 'Polymer Tg — amorphous chain mobility onset. ISO 11357 (DSC) typical. Polymer 외 N/A.', group: 'thermal' },
  { key: 'hdt_182', label: 'HDT @ 1.82 MPa', unit: '°C', description: 'Polymer Heat Deflection Temp under 1.82 MPa load (ISO 75-A). 보통 Tg 보다 약간 낮음.', group: 'thermal' },
];

export const COST_PROPERTIES: PropertyMeta[] = [
  { key: 'price_per_kg', label: 'Raw price (per kg)', unit: 'USD/kg', description: 'Raw material spot price (LME / vendor list, family base). condition/form 차별화 X.', group: 'cost' },
  /* R116 — delivered price = raw × condition × form × grade. 사용자 비교 기준 (HT/process 적용 후 단가). */
  { key: 'delivered_price_per_kg', label: 'Delivered price (HT+form)', unit: 'USD/kg', description: 'raw × condition × form × grade premium. As-supplied < Q+T < STA < HIP. Wrought < Cold-drawn. LPBF 는 분말 판매가 × condition.', group: 'cost' },
  { key: 'price_per_cm3', label: 'Price (per cm³)', unit: 'USD/cm³', description: 'Approximate price per unit volume (raw 기준)', group: 'cost' },
  /* R111/R116 — factor 들은 의미 카드 (제조성 섹션) 로 옮김. 여기 cost 영역엔 숫자만 표시 (참고용). */
  { key: 'price_condition_factor', label: 'Condition × (HT/temper)', unit: '×', description: 'R116: heat treatment / temper 가격 증가. As-supplied 1.0 / Annealed 1.02 / Q+T 1.18 / STA 1.25 / HIP 1.60 / Coating 1.50', group: 'cost' },
  { key: 'price_form_factor', label: 'Form × (process)', unit: '×', description: 'R116: process 형태 가격. Cast 1.0 / Wrought 1.05 / Cold-drawn 1.20 / Forged 1.15 / AM powder 2.5 / EBM 3.0', group: 'cost' },
  { key: 'price_grade_premium', label: 'Grade × (premium)', unit: '×', description: 'R116: 같은 family 내 grade 차이. Single crystal 4.0 / DS cast 2.0 / Scalmalloy 2.0 / Al-Li 1.30 / aerospace 7xxx 1.10', group: 'cost' },
  { key: 'machining_cost_factor', label: 'Machining factor', unit: '×', description: 'F4: 가공 비용 가중치 (1.0 = 표준 강) — 자세한 의미는 아래 "제조성" 카드 참조', group: 'cost' },
  { key: 'ht_cost_factor', label: 'HT factor', unit: '×', description: 'F4: 열처리·후공정 비용 가중치 (1.0 = 없음) — 자세한 의미는 아래 "제조성" 카드 참조', group: 'cost' },
  { key: 'total_cost_estimate', label: 'Total cost est. (material + machining)', unit: 'USD/kg', description: '추정 모델: delivered price × (1 + machining index). 가공비를 "소재비 × 상대 가공비 지수(탄소강 1.0)" 로 가정한 상대 지표 — 실제 가공비는 형상·수량·공정에 따라 다르다. 항상 delivered price 이상.', group: 'cost' },
  /* R111 — Min wall / Surface Ra 는 process-aware (Wrought 에서는 의미 없음). build-materials 에서 Cast/AM/Injection 만 채움. */
  { key: 'min_wall_thickness', label: 'Min wall', unit: 'mm', description: '공정마다 하나로 잡은 최소 벽 두께의 어림값 — 이 재료를 잰 값이 아니다. 파라미터 세트의 데이터시트로 확인한다', group: 'cost' },
  { key: 'surface_finish_typical', label: 'Surface Ra', unit: 'μm', description: '공정마다 하나로 잡은 제조 그대로의 거칠기 어림값 — 이 재료를 잰 값이 아니다. 면의 방향과 파라미터에 따라 몇 배씩 달라진다', group: 'cost' },
  { key: 'popularity', label: 'Popularity', unit: '0–5', description: 'Industry usage heuristic — higher = more commonly used standard alloy', group: 'qualitative' },
];

export const ALL_NUMERIC_PROPERTIES: PropertyMeta[] = [
  ...PHYSICAL_PROPERTIES,
  ...MECHANICAL_PROPERTIES,
  ...COST_PROPERTIES,
];

export const CHEMICAL_ELEMENTS: Array<{ key: string; label: string }> = [
  { key: 'C', label: 'C' }, { key: 'Fe', label: 'Fe' }, { key: 'Cr', label: 'Cr' },
  { key: 'Ni', label: 'Ni' }, { key: 'Mo', label: 'Mo' }, { key: 'Mn', label: 'Mn' },
  { key: 'Si', label: 'Si' }, { key: 'Cu', label: 'Cu' }, { key: 'Al', label: 'Al' },
  { key: 'Ti', label: 'Ti' }, { key: 'V', label: 'V' }, { key: 'Co', label: 'Co' },
  { key: 'W', label: 'W' }, { key: 'Nb', label: 'Nb' }, { key: 'N', label: 'N' },
  { key: 'P', label: 'P' }, { key: 'S', label: 'S' }, { key: 'Mg', label: 'Mg' },
  { key: 'Zn', label: 'Zn' }, { key: 'Sn', label: 'Sn' }, { key: 'Be', label: 'Be' },
  { key: 'Ta', label: 'Ta' }, { key: 'La', label: 'La' }, { key: 'Ce', label: 'Ce' },
  { key: 'O', label: 'O' },
];

export const COMPOSITION_OPTIONS: string[] = ['Fe', 'Al', 'Ni', 'Ti', 'Co', 'Cu', 'Mg', 'Mo', 'Nb', 'Ta', 'V', 'W', 'Be', 'Other'];

export const COMPOSITION_COLORS: Record<string, string> = {
  Fe: '#EF4444',
  Al: '#F59E0B',
  Ni: '#8B5CF6',
  Ti: '#06B6D4',
  Co: '#EC4899',
  Cu: '#D97706',
  Mg: '#14B8A6',
  Mo: '#6366F1',
  Nb: '#F43F5E',
  Ta: '#A855F7',
  V: '#0EA5E9',
  W: '#64748B',
  Be: '#10B981',
  Other: '#9CA3AF',
};

export const CATEGORY_COLORS: Record<string, string> = {
  Metal: '#00A3E0',
  Polymer: '#22C55E',
  // R35a — 1차 family 4종 모두 노출 (이전: Metal/Polymer 만)
  Ceramic: '#F59E0B',
  Composite: '#A855F7',
};

/**
 * Composition-based Material Family tree
 * Structure: { groupLabel, color, families: string[] }
 */
export interface FamilyGroup {
  label: string;
  color: string;
  families: string[];
}

export const FAMILY_TREE: FamilyGroup[] = [
  {
    label: 'Iron-based (Fe)',
    color: '#60a5fa',
    families: [
      'Carbon Steel',
      'Alloy Steel',
      'Tool Steel',
      'Maraging Steel',
      'Cast Iron',
      'Stainless Steel - Austenitic',
      'Stainless Steel - Ferritic/Martensitic',
    ],
  },
  {
    label: 'Aluminum-based (Al)',
    color: '#fbbf24',
    families: [
      'Aluminum - Pure/Other',
      'Aluminum - Cu Alloys (2xxx)',
      'Aluminum - Mn Alloys (3xxx)',
      'Aluminum - Mg Alloys (5xxx)',
      'Aluminum - Mg-Si Alloys (6xxx)',
      'Aluminum - Zn Alloys (7xxx)',
      'Aluminum - Si Alloys (cast/AM 3xx·4xx)',
      'Aluminum - AM Alloys (Al-Mg-Sc·Al-Fe-Zr)',
      'Aluminum - Lithium',
    ],
  },
  {
    label: 'Nickel-based (Ni)',
    color: '#a78bfa',
    families: [
      'Nickel Superalloy',
      'Nickel - Inconel Superalloy',
      'Nickel - Hastelloy',
      'Nickel - Other Superalloy',
    ],
  },
  {
    label: 'Titanium-based (Ti)',
    color: '#34d399',
    families: [
      'Titanium - Pure/Other',
    ],
  },
  {
    label: 'Cobalt-based (Co)',
    color: '#f472b6',
    families: [
      'Cobalt-Chrome Alloy',
    ],
  },
  {
    label: 'Copper-based (Cu)',
    color: '#fb923c',
    families: [
      'Copper - Pure/Other',
      'Copper - Brass (Cu-Zn)',
    ],
  },
  {
    label: 'Refractory & Specialty',
    color: '#94a3b8',
    families: [
      'Refractory Metal',
      'Beryllium Alloy',
      'Magnesium Alloy',
      'Zinc Alloy',
      'Controlled Expansion Alloy',
      'Shape Memory Alloy',
      'Metal - Other',
    ],
  },
  {
    label: 'Polymers',
    color: '#4ade80',
    families: [
      'Polymer - ABS (FDM)',
      'Polymer - PLA (FDM)',
      'Polymer - PETG (FDM)',
      'Polymer - Nylon (FDM/SLS)',
      'Polymer - Nylon GF (FDM)',
      'Polymer - PEEK (FDM)',
      'Polymer - PEEK GF (FDM)',
      'Polymer - PP (FDM)',
      'Polymer - PP GF (FDM)',
      'Polymer - PEI/ULTEM (FDM)',
      'Polymer - PES (FDM)',
      'Polymer - TPU (FDM)',
      'Polymer - Polyethylene',
      'Polymer - Polycarbonate',
      'Polymer - Polystyrene',
      'Polymer - PMMA (Acrylic)',
      'Polymer - Silicone Rubber',
      'Polymer - Epoxy/Thermoset Resin',
      'Polymer - Photopolymer Resin (SLA)',
      'Polymer - Acetal (POM)',
      'Polymer - PVC',
      'Polymer - PVDF',
      'Polymer - Polysulfone (PSU)',
      'Polymer - PPSU',
      'Polymer - ASA (FDM)',
      'Polymer - PEKK (FDM)',
      'Polymer - PTFE',
      'Polymer - PAI',
      'Polymer - Polyimide',
      'Polymer - PBT',
      'Polymer - LCP',
      'Polymer - ETFE',
      'Polymer - Carbon-Fiber Reinforced',
      'Polymer - Glass-Fiber Reinforced',
      'Polymer - PET',
      'Polymer - PCL',
      'Polymer - EVA',
      'Polymer - PVB',
      'Polymer - PBI',
      'Polymer - Polyurethane',
      'Polymer - PHA',
    ],
  },
];

export const SUBCATEGORY_COLORS: Record<string, string> = {
  'Alloy Steel': '#3B82F6',
  'Stainless Steel - Austenitic': '#60A5FA',
  'Stainless Steel - Ferritic/Martensitic': '#93C5FD',
  'Aluminum - Cu Alloys (2xxx)': '#F59E0B',
  'Aluminum - Mn Alloys (3xxx)': '#FCD34D',
  'Aluminum - Mg Alloys (5xxx)': '#FDE68A',
  'Aluminum - Pure/Other': '#FEF3C7',
  'Aluminum - AM Alloys (Al-Mg-Sc·Al-Fe-Zr)': '#D97706',
  'Titanium - Pure/Other': '#8B5CF6',
  'Nickel Superalloy': '#A78BFA',
  'Nickel - Inconel Superalloy': '#C4B5FD',
  'Nickel - Hastelloy': '#DDD6FE',
  'Cobalt-Chrome Alloy': '#EC4899',
  'Maraging Steel': '#F9A8D4',
  'Tool Steel': '#6B7280',
  'Carbon Steel': '#9CA3AF',
  'Refractory Metal': '#374151',
  'Copper - Pure/Other': '#D97706',
  'Copper - Brass (Cu-Zn)': '#B45309',
  'Magnesium Alloy': '#10B981',
  'Beryllium Alloy': '#34D399',
  'Polymer - ABS (FDM)': '#22C55E',
  'Polymer - Nylon (FDM/SLS)': '#4ADE80',
  'Polymer - PEEK (FDM)': '#86EFAC',
  'Polymer - PLA (FDM)': '#BBF7D0',
  'Polymer - PETG (FDM)': '#D1FAE5',
  'Polymer - PP (FDM)': '#A7F3D0',
  'Polymer - Nylon GF (FDM)': '#6EE7B7',
  'Polymer - PP GF (FDM)': '#34D399',
  'Polymer - Polyethylene': '#10B981',
  'Polymer - Epoxy/Thermoset Resin': '#059669',
};

/* ── 물성 읽기 (단일 정의) ────────────────────────────────────────────────
 *
 * 재료 한 건에 같은 물성이 두 군데 있다: **top-level 평면값**(v1 스키마의 잔재)과
 * **ranges[key].typical**(v2 파이프라인 산출). 레지스트리에는 둘이 다른 쌍이 248 (재료×물성)
 * 있고, 그럴 때 **ranges 쪽이 정본**이다 — 교정·인용이 붙는 곳이 ranges 이기 때문이다.
 * (산출 단계 build-from-registry 1h 가 평면값을 ranges 에 맞춰 내보내지만, 리더는 그것과
 *  무관하게 ranges 를 먼저 본다 — 한쪽이 무너져도 화면 숫자는 정본을 따르도록.)
 *
 *   AlSi10Mg 주조   가격  flat 8      ← ranges 1   (measured, "HRC MetalMiner 2026-Q2 $700-900/ton")
 *   Tungsten Heavy  사용온도 flat 1700 ← ranges 600 (flat 은 순텅스텐 값이 물려 온 것)
 *   AFK Twaron      UTS   flat 1100   ← ranges 525 (measured)
 *
 * 그런데 화면마다 우선순위가 달랐다 — 표·카드·Ashby 는 flat 먼저, Compare·Radar·Goodman 은
 * ranges 먼저. 같은 재료의 같은 물성이 화면에 따라 다른 숫자로 보였다는 뜻이다.
 * 산출 파이프(build-from-registry 의 slim index)도 ranges 를 먼저 본다 — 그 순서로 통일한다.
 *
 * 동적 키 인덱싱은 여기 한 번만 하고, 호출부는 Material 타입을 그대로 유지한다.
 */
function flatNumber(m: Material, key: string): number | null {
  const v = (m as unknown as Record<string, unknown>)[key];
  return typeof v === 'number' && isFinite(v) ? v : null;
}

/** 물성 대표값 — ranges.typical 우선, 없으면 top-level 평면값. */
/* AUD-3 D03 (2026-09-22) — 경도 값의 척도. 환산표(ASTM E140) 밖이라 HV 로 바꾸지 않고 원 스케일로 남긴 값이 있다
 * (알루미늄·Ti 등 20 entry, HB). 숫자만 읽는 소비자(CSV·수치 검색·Ashby 축)가 HV 와 섞지 않도록 한 곳에서 읽는다.
 * 비교하는 소비자는 compareValue 를 쓴다 — 원 스케일 값을 HV 로 어림해 같은 축에 놓는다.
 * slim 인덱스에는 `hardness_scale`(HV 가 아닐 때만), 샤드에는 `ranges.hardness.scale` 로 실린다. */
export function hardnessScale(m: Material): string {
  const r = (m.ranges as Record<string, { scale?: string } | undefined> | undefined)?.hardness;
  return r?.scale || (m as { hardness_scale?: string }).hardness_scale || 'HV';
}

export function propValue(m: Material, key: string): number | null {
  const t = m.ranges?.[key]?.typical;
  return (typeof t === 'number' && isFinite(t)) ? t : flatNumber(m, key);
}

/** 범위 객체 자체 — 신뢰도·n·provenance 를 **표시**하는 곳만 쓴다(값 해석은 propValue).
 *  동적 키 인덱싱을 여기 한 번으로 몰아, 호출부가 `(m.ranges as any)[k]` 를 다시 쓰지 않게 한다. */
export function propRange(m: Material, key: string): PropertyRange | null {
  return m.ranges?.[key] ?? null;
}

/** 물성 하한/상한 — 범위가 없으면 대표값으로 무너진다(점 하나로 취급). */
export function propBound(m: Material, key: string, side: 'min' | 'max'): number | null {
  const b = m.ranges?.[key]?.[side];
  return (typeof b === 'number' && isFinite(b)) ? b : propValue(m, key);
}

/** HV 가 아닌 경도(HB·HRB·HRC)를 HV 로 어림한 값과 근거. HV 로 실린 값이거나 어림할 표가 없으면 null. */
export interface HardnessEstimate { hv: number; min: number; max: number; scale: string; value: number; table: string; exact: boolean }
export function hardnessEstimate(m: Material): HardnessEstimate | null {
  const scale = hardnessScale(m), value = propValue(m, 'hardness');
  if (scale === 'HV' || value == null) return null;
  const sub = m.subcategory ?? '', est = estimateHV(sub, scale, value);
  if (!est) return null;
  const end = (side: 'min' | 'max') => estimateHV(sub, scale, propBound(m, 'hardness', side) ?? value)?.hv ?? est.hv;
  return { ...est, min: Math.min(end('min'), est.hv), max: Math.max(end('max'), est.hv), scale, value };
}

/** 비교용 값 — 정렬·범위 필터·차트 축·수치 검색이 읽는다. 경도만 HV 축으로 맞추고(HV 가 아니면 어림값, 어림할 수 없으면 null) 나머지는 propValue 와 같다. */
export function compareValue(m: Material, key: string): number | null {
  if (key !== 'hardness' || hardnessScale(m) === 'HV') return propValue(m, key);
  return hardnessEstimate(m)?.hv ?? null;
}
export function compareBound(m: Material, key: string, side: 'min' | 'max'): number | null {
  if (key !== 'hardness' || hardnessScale(m) === 'HV') return propBound(m, key, side);
  return hardnessEstimate(m)?.[side] ?? null;
}

export function formatValue(val: number | string | null | undefined, decimals = 1): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'string') return val;
  if (val === 0) return '0';
  return val.toFixed(decimals);
}

/** 전체 데이터의 물성 범위(양수만) — 슬라이더 기본 경계. 값은 공용 리더(propValue)로 읽는다:
 *  평면값만 보면 ranges 에만 값이 있는 재료(UHTC 의 T_max 2200~3000 등)가 경계 밖으로 밀려 슬라이더로 도달할 수 없었다. */
export function getPropertyRange(materials: Material[], key: keyof Material): [number, number] {
  const values = materials
    .map(m => compareValue(m, key as string))
    .filter((v): v is number => v !== null && v > 0);
  if (values.length === 0) return [0, 100];
  return [Math.min(...values), Math.max(...values)];
}

export function getUniqueValues(materials: Material[], key: keyof Material): string[] {
  const set = new Set<string>();
  materials.forEach(m => {
    const v = m[key];
    if (v !== null && v !== undefined && v !== '') set.add(String(v));
  });
  return Array.from(set).sort();
}
