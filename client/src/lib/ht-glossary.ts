/*
 * Sprint 4 C7 — Heat Treatment glossary.
 * 각 HT 조건에 한 줄 효과 설명 — MaterialDetail 에 hover tooltip 으로 노출.
 *
 * 데이터 출처: ASM Handbook Vol. 4 (Heat Treating), Vol. 1 (Properties);
 * AMS spec; MMPDS-2018; Vendor datasheets (EOS, Renishaw, Sandvik).
 *
 * lookup 은 normalize 된 lowercase key 로 prefix match — order matters
 * (longest prefix first). 미매칭 시 undefined → MaterialDetail 에서 일반 표시.
 */

export interface HtEntry {
  short: string;
  effect: string;
  effectEn: string;
  appliesTo?: string[];
}

const ENTRIES: Array<[string[], HtEntry]> = [
  // 17-4 PH H-temper (강도 1차)
  [['h900'], { short: '17-4PH H900', effect: '최대 σy (~1170 MPa), 인성·연성 ↓, 부식 ↓', effectEn: 'Highest σy (~1170 MPa), lower toughness, ductility and corrosion resistance', appliesTo: ['17-4 PH', '15-5 PH'] }],
  [['h1025'], { short: '17-4PH H1025', effect: 'σy ~1000 MPa, 연성 ↑, 일반적 균형 조건', effectEn: 'σy ~1000 MPa, more ductile, the usual balanced condition' }],
  [['h1075'], { short: '17-4PH H1075', effect: 'σy ~860 MPa, 충격인성 우수', effectEn: 'σy ~860 MPa, good impact toughness' }],
  [['h1100'], { short: '17-4PH H1100', effect: 'σy ~795 MPa, 내응력부식 ↑', effectEn: 'σy ~795 MPa, better resistance to stress corrosion' }],
  [['h1150'], { short: '17-4PH H1150', effect: '최대 연성, σy ~720 MPa, 내응력부식 최대', effectEn: 'Highest ductility, σy ~720 MPa, best resistance to stress corrosion' }],
  // PH conditions
  [['solution treated', 'sa', 'condition a'], { short: 'Solution Annealed', effect: 'PH 강 출발조건, 시효 전 가공·용접 적합 (σy 낮음, El ↑)', effectEn: 'Starting condition for PH steel, good for machining and welding before aging (low σy, high El)' }],
  [['aged', 'precipitation hardened', 'ph'], { short: 'Aged / PH', effect: '시효 경화 — σy·강도 ↑, El ↓', effectEn: 'Age-hardened — σy and strength ↑, El ↓' }],
  /* R205 F5 — STA 는 Ti·PH강·Ni superalloy 모두 사용 — 합금별 cycle 상이 (Ti64: 900-955°C+480-595°C / IN718: 980°C+720/620°C). 특정 합금 언급 제거. */
  [['sta'], { short: 'Solution + Aged', effect: '용체화 + 시효 강화 — σy ↑ (합금별 cycle 상이, 상세는 합금별 카드 참조)', effectEn: 'Solution treated + age-hardened — σy ↑ (the cycle depends on the alloy; see the heat-treatment card)' }],
  // Steel
  [['quenched and tempered', 'q&t', 'qt', 'quenched + tempered'], { short: 'Q & T', effect: '담금질 후 템퍼링 — 강도·인성 균형, 일반 구조강 기본', effectEn: 'Quenched, then tempered — strength and toughness balanced, the default for structural steel' }],
  [['normalized'], { short: 'Normalized', effect: '균질 미세조직, 응력 완화, σy·연성 모두 중간', effectEn: 'Uniform microstructure, stress relieved, medium σy and ductility' }],
  [['annealed', 'soft annealed', 'full annealed'], { short: 'Annealed', effect: '최대 연성·가공성, σy ↓ (시작점)', effectEn: 'Highest ductility and workability, σy ↓ (starting point)' }],
  [['stress relieved', 'stress-relieved'], { short: 'Stress relieved', effect: 'AM 잔류응력 완화, 미세조직 변화 미미', effectEn: 'Relieves residual stress from AM, little change in microstructure' }],
  // AM 후처리
  [['hip', 'hot isostatic press'], { short: 'HIP', effect: '기공 제거 → 피로 강도·연신 ↑ (AM 표준)', effectEn: 'Closes pores → fatigue strength and elongation ↑ (standard for AM)' }],
  [['as-built', 'as built', 'as-printed', 'asb'], { short: 'As-built', effect: 'AM 후처리 없음 — 잔류응력 + 일부 기공, 피로 ↓', effectEn: 'No post-processing after AM — residual stress and some pores, fatigue ↓' }],
  // Al / Mg / Cu
  [['t6'], { short: 'T6', effect: 'Al 합금 표준 시효 (peak hardness)', effectEn: 'Standard aging for Al alloys (peak hardness)' }],
  [['t651'], { short: 'T651', effect: 'T6 + stress-relieved (잔류응력 ↓)', effectEn: 'T6 + stress-relieved (residual stress ↓)' }],
  [['t73', 't74', 't7'], { short: 'T7', effect: 'Over-aged — 내응력부식성(SCC 저항) ↑, σy 약간 ↓', effectEn: 'Over-aged — resistance to stress corrosion (SCC) ↑, σy slightly ↓' }],
  [['t4'], { short: 'T4', effect: 'Solution + 자연시효 — El ↑, σy 중간', effectEn: 'Solution + natural aging — El ↑, medium σy' }],
  [['o temper', 'temper o', '-o'], { short: 'O', effect: 'Annealed Al — 최대 연성', effectEn: 'Annealed Al — highest ductility' }],
  /* R205 F7 — DB 에 존재하는 H19/H321/H116/H34/H111 등 키 보강. */
  [['h14', 'h16', 'h18', 'h19', 'h22', 'h24', 'h32', 'h34', 'h36', 'h111', 'h112', 'h116', 'h321'], { short: 'H-temper', effect: 'Al cold-work strengthened (변형 경화 — 숫자 클수록 hard)', effectEn: 'Cold-worked Al (work-hardened — a larger number is harder)' }],
  // Ti
  [['mill annealed', 'ma'], { short: 'Mill Annealed', effect: 'Ti 합금 출발 조건 — α+β 미세조직 균질', effectEn: 'Starting condition for Ti alloys — uniform α+β microstructure' }],
  [['beta annealed'], { short: 'β-annealed', effect: 'β-transus 위 균질화, 인성 ↑, El ↓', effectEn: 'Homogenized above the β-transus, toughness ↑, El ↓' }],
  // Ni-base
  [['solution + aged', 'solution treated + aged'], { short: 'SA + Aged', effect: 'Inconel/HSF 강화 — γ\' 석출', effectEn: 'Strengthened Inconel/HSF — γ\' precipitation' }],
  [['homogenized'], { short: 'Homogenized', effect: '주조·AM 미세편석 균질화', effectEn: 'Evens out microsegregation from casting or AM' }],
  // Cu
  [['precipitation strengthened'], { short: 'PH (Cu)', effect: 'CuBe / Cu-Cr 시효 — 강도·전도성 균형', effectEn: 'Aged CuBe / Cu-Cr — strength and conductivity balanced' }],
];

const NORMALIZE = (s: string) => String(s || '').toLowerCase().trim().replace(/[_]/g, ' ').replace(/\s+/g, ' ');

export function htGlossaryFor(ht: string): HtEntry | undefined {
  const k = NORMALIZE(ht);
  if (!k) return undefined;
  // A10 — 두 단계 모두 "매칭된 키 최장(최특이) 우선". 삽입 순서 의존이던 기존 방식은
  // 짧은 키가 앞서면 더 특이한 항목을 가리는 T651→T6 류 버그 소지 (htAlloySpecificFor H5 교훈 일반화).
  let best: { len: number; entry: HtEntry } | null = null;
  for (const [keys, entry] of ENTRIES) {
    for (const key of keys) {
      if ((k === key || k.startsWith(key + ' ') || k.endsWith(' ' + key)) && (!best || key.length > best.len)) {
        best = { len: key.length, entry };
      }
    }
  }
  if (best) return best.entry;
  // partial match (포함) — 동일하게 최장 우선
  for (const [keys, entry] of ENTRIES) {
    for (const key of keys) {
      if (k.includes(key) && (!best || key.length > best.len)) best = { len: key.length, entry };
    }
  }
  return best?.entry;
}

/** A10 감사 전용 — 매처 후보 전수 산출용 (읽기 전용). */
export const HT_GLOSSARY_ENTRIES = ENTRIES;
