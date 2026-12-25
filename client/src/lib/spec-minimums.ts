/*
 * 자주 바꾸는 기존 금속의 규격 최소값 — 대체 후보 비교 도구가 대표값 대신 채울 수 있게 한다.
 * 키는 안정 ID. 규격 원문이 아니라 제조사 데이터시트·규격 요약에서 옮긴 값이라 화면에 그 사실을 적는다.
 */
export interface SpecMinimum { spec: string; form: string; yield_strength: number; uts: number; elongation: number; src: string; url: string; note?: string; form_en: string; src_en: string; note_en?: string }

const IN718: SpecMinimum = { spec: 'AMS 5662·5663', form: '봉·단조, 길이 방향', form_en: 'bar and forging, longitudinal', yield_strength: 1034, uts: 1276, elongation: 12, src: 'EOS NickelAlloy IN718 데이터시트의 규격 비교 표', src_en: 'spec comparison table in the EOS NickelAlloy IN718 datasheet', url: 'https://www.flightmetals.com/products/nickel/nickel-718-aged-bar-per-ams-5663/' };
const S316L: SpecMinimum = { spec: 'ASTM A240 (316L)', form: '판·박판', form_en: 'plate and sheet', yield_strength: 170, uts: 485, elongation: 40, src: 'ASTM A240 요약표', src_en: 'ASTM A240 summary table', url: 'https://www.testcert.co/standards/astm-a240' };
const S304L: SpecMinimum = { spec: 'ASTM A240 (304L)', form: '판·박판', form_en: 'plate and sheet', yield_strength: 170, uts: 485, elongation: 40, src: 'worldstainless 강종표', src_en: 'worldstainless grade sheets', url: 'https://worldstainless.org/wp-content/uploads/2025/02/stainless-steel-grade-sheets.pdf' };
const A6061: SpecMinimum = { spec: 'ASTM B209 (6061-T6)', form: '판, 두께 6.35 mm 초과', form_en: 'plate, over 6.35 mm thick', yield_strength: 240, uts: 290, elongation: 10, src: 'ASTM B209 요약', src_en: 'ASTM B209 summary', url: 'https://americansteelandaluminum.com/resources/materials/6061-t6-aluminum/' };
const PH174 = 'https://www.upmet.com/sites/default/files/products/datasheet/17-4-ph-datasheet.pdf';

const A7075: SpecMinimum = { spec: 'ASTM B211 (7075-T6 · T651)', form: '압연·냉간마무리 봉, 3.2~102 mm', form_en: 'rolled or cold-finished bar, 3.2–102 mm', yield_strength: 455, uts: 531, elongation: 7, src: 'ASTM B211 · AMS-QQ-A-225/9 요약표', src_en: 'ASTM B211 · AMS-QQ-A-225/9 summary table', url: 'https://www.theworldmaterial.com/al-7075-aluminum-alloy/' };

/** 한 금속에 여럿이면 치수·제품 형태에 따라 최소값이 다른 것이다. */
export const SPEC_MINIMUMS: Record<string, SpecMinimum[]> = Object.fromEntries(Object.entries({
  'MET-0211': A7075, 'MET-0212': A7075,
  'MET-0568': IN718, 'MET-0571': IN718,
  'MET-0738': S316L, 'MET-0742': S316L,
  'MET-0717': S304L, 'MET-0723': S304L,
  'MET-0713': { ...S304L, spec: 'ASTM A240 (304)', yield_strength: 205, uts: 515 },
  'MET-0183': A6061, 'MET-0184': A6061,
  'MET-0826': { spec: 'ASTM A564 · AMS 5643 (H900)', form: '봉', form_en: 'bar', yield_strength: 1170, uts: 1310, elongation: 10, src: 'Upmet 17-4 PH 데이터시트', src_en: 'Upmet 17-4 PH datasheet', url: PH174 },
  'MET-0823': { spec: 'AMS 5643 (H1025)', form: '봉', form_en: 'bar', yield_strength: 1000, uts: 1070, elongation: 12, src: 'Upmet 17-4 PH 데이터시트', src_en: 'Upmet 17-4 PH datasheet', url: PH174, note: 'LPBF 17-4PH 를 H1025 로 처리한 자료는 이 앱에 없습니다. H900 이 통과해도 그대로 바꾸지 마세요 — H1025 는 보통 강도를 조금 내주고 인성과 응력부식 저항을 얻으려고 고릅니다. 공급사에 H1025 처리 시편의 값을 요청하세요(가이드 14.5).', note_en: 'No LPBF 17-4PH data treated to H1025 is in this app. Even if H900 passes, do not swap one for the other — H1025 is usually chosen to give up a little strength for toughness and stress-corrosion resistance. Ask the supplier for values from H1025-treated coupons (Guide 14.5).' },
  'MET-0928': [
    { spec: 'AMS 4928 (50.8 mm 이하)', form: '봉·단조, Annealing, 단면 2 in 이하', form_en: 'bar and forging, annealed, section up to 2 in', yield_strength: 862, uts: 931, elongation: 10, src: 'AMS 4928 치수별 표(Service Steel Aerospace)', src_en: 'AMS 4928 size table (Service Steel Aerospace)', url: 'https://www.ssa-corp.com/en/Ti-6Al-4V-Titanium-AMS-4928-UNSR56400.php' },
    { spec: 'AMS 4928 (50.8 mm 초과) · ASTM B348 Gr5', form: '봉·단조, Annealing, 단면 2 in 초과 6 in 이하', form_en: 'bar and forging, annealed, section over 2 in to 6 in', yield_strength: 828, uts: 895, elongation: 10, src: 'AMS 4928 치수별 표(Service Steel Aerospace)', src_en: 'AMS 4928 size table (Service Steel Aerospace)', url: 'https://www.ssa-corp.com/en/Ti-6Al-4V-Titanium-AMS-4928-UNSR56400.php' },
  ],
  'MET-0178': { spec: 'ASTM B26 (A356.0-T6)', form: '사형 주물, 별도 주조 시험편', form_en: 'sand casting, separately cast test bar', yield_strength: 165, uts: 235, elongation: 3.5, src: 'ASTM B26 표 2 요약', src_en: 'ASTM B26 Table 2 summary', url: 'https://www.bohua-casting.com/materials/a356' },
  'MET-0520': { spec: 'ASTM B435 (N06002)', form: '판·박판', form_en: 'plate and sheet', yield_strength: 240, uts: 655, elongation: 35, src: 'ASTM B435-06 표 2', src_en: 'ASTM B435-06 Table 2', url: 'https://hr.jcoepipe.com/Content/upload/pdf/2020161977/ASTM-B435.pdf' },
} satisfies Record<string, SpecMinimum | SpecMinimum[]>).map(([id, s]) => [id, Array.isArray(s) ? s : [s]]));
