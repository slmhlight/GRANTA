/*
 * R67/R110 — Welding (CE_IIW · CET · Pcm · Schaeffler) + Machinability rating helpers.
 *
 * 용접성 평가 — 4가지 보완 지표 (모두 동시 계산하면 정확도 ↑):
 *
 * 1) CE_IIW (Carbon Equivalent — IIW formula, IIW Doc IX-535-67) — 가장 일반적
 *    CE = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15
 *    < 0.40  → cold cracking 우려 낮음
 *    0.40 - 0.50 → moderate, 두꺼운 plate 에서 preheat 권장
 *    > 0.50  → preheat 필수 + low-hydrogen 용접봉
 *
 * 2) CET (Carbon Equivalent — Thyssen formula, IIW Doc IX-1086-87) — modern HSLA 용
 *    CET = C + (Mn + Mo)/10 + (Cr + Cu)/20 + Ni/40
 *    < 0.40 / 0.40-0.60 / > 0.60 의 3 band 는 어림 구분이다. 예열 온도는 판 두께·수소량·입열에
 *    따라 달라지므로 cetPreheatTemp(EN 1011-2 부속서 C 방법 B)로 따로 셈한다.
 *    CE_IIW 보다 high-strength low-alloy steel 에 더 정확.
 *
 * 3) Pcm (Ito-Bessyo formula, JIS 표기) — 저합금 강 (low CE) 에 권장
 *    Pcm = C + Si/30 + (Mn + Cu + Cr)/20 + Ni/60 + Mo/15 + V/10 + 5B
 *    < 0.20 / 0.20-0.30 / > 0.30 의 3 band.
 *    C 비중 1.0 으로 가장 높음 — 미량합금강 평가에 정확.
 *
 * 4) Schaeffler diagram (오스테나이트계 스테인리스 용접 부위 phase prediction)
 *    Cr_eq = Cr + Mo + 1.5·Si + 0.5·Nb
 *    Ni_eq = Ni + 30·C + 0.5·Mn
 *    Output: phase (Austenite / Martensite / Ferrite / A+M / A+F / M+F / Mixed)
 *    Source: AWS A3.0 · ASM Vol. 6 (Welding) · Schaeffler 1949.
 *
 * Machinability rating — AISI 1212 = 100% baseline (Machining Data Handbook · ASM Vol. 16).
 *   (R205 정정: 이전 '1018 = 100%' 표기는 오류 — 1018 은 ~70%.)
 */

import type { Material } from './materials';
import { schaefflerRegion } from './engineering-calcs';

/* ───────── CET 계산 ───────── */

/* 조성은 원소 딕셔너리 또는 [원소, 값] 목록으로 온다. 키가 런타임 문자열이라 조회 한 번은
   타입을 벗어나지만, 매개변수를 any 로 받으면 comp 의 **나머지 접근까지** 무검사가 된다. */
function pctOf(comp: Material['composition'] | null | undefined, el: string): number {
  const v = Array.isArray(comp)
    ? comp.find((it) => it[0] === el)?.[1]
    : (comp as Record<string, unknown> | null | undefined)?.[el];
  if (v == null) return 0;
  if (v === 'balance') return 0; // balance 는 base 가정, CET 에 반영 안 함
  // 'min~max' 또는 '0.5' 또는 '≤0.08' 형식
  const s = String(v).replace(/[≤<]/g, '').trim();
  const match = s.match(/[\d.]+/g);
  if (!match) return 0;
  const nums = match.map(Number).filter(n => !isNaN(n));
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export interface CETResult {
  cet: number;
  band: 'low' | 'med' | 'high';
  label: string;          // KO 라벨
  preheat: string;        // 권장 pre-heat
  note: string;           // 한 줄 설명
}

/* R205 F2 — CE 계열 식 (CE_IIW/CET/Pcm) 은 C-Mn / low-alloy 강 전용.
 * Stainless (Cr 18% → CE 4+ 로 '위험' 오표시) · maraging (Ni 18%) · 고합금은 무의미 → 제외.
 * Stainless 는 Schaeffler 만 적용. [AWS D1.1 적용범위]
 * R226j/C6 — 적격성 판단을 런타임 subcategory-regex 에서 빌드 스탬프 m.profiles.weld
 * ('ce'|'schaeffler'|'none', stable_id 기반 process-profile-assignments.json) 로 전환. */

/** EN 1011-2 부속서 C 방법 B 의 예열 온도(°C). d = 판 두께 mm, hd = 확산성 수소 mL/100 g, q = 입열 kJ/mm.
 *  식이 맞는 범위(CET 0.2~0.5 · d 10~90 · hd 1~20 · q 0.5~4) 밖이면 null. */
export function cetPreheatTemp(cet: number, d: number, hd = 5, q = 1): number | null {
  if (!(cet >= 0.2 && cet <= 0.5 && d >= 10 && d <= 90 && hd >= 1 && hd <= 20 && q >= 0.5 && q <= 4)) return null;
  return 697 * cet + 160 * Math.tanh(d / 35) + 62 * hd ** 0.35 + (53 * cet - 32) * q - 328;
}

export function computeCET(material: Material): CETResult | null {
  // CE 계열은 C-Mn/저합금강 전용 — 빌드가 stable_id 별로 판정한 weld 모델을 조회 (R226j).
  if (material.profiles?.weld !== 'ce') return null;

  const comp = material.composition || {};
  const C = pctOf(comp, 'C');
  const Mn = pctOf(comp, 'Mn');
  const Mo = pctOf(comp, 'Mo');
  const Cr = pctOf(comp, 'Cr');
  const Cu = pctOf(comp, 'Cu');
  const Ni = pctOf(comp, 'Ni');
  if (C === 0 && Mn === 0 && Cr === 0) return null; // 조성 없음

  const cet = C + (Mn + Mo) / 10 + (Cr + Cu) / 20 + Ni / 40;

  if (cet < 0.4) return {
    cet, band: 'low', label: '우수',
    preheat: '얇은 판은 Pre-heat 불요 · 두꺼운 판은 두께별 계산',
    note: 'CET < 0.40 — 균열 위험이 낮은 쪽. 예열은 판 두께·수소량·입열에 따라 달라진다 (EN 1011-2).',
  };
  if (cet < 0.6) return {
    cet, band: 'med', label: '주의',
    preheat: 'Pre-heat 100-200°C 권장',
    note: 'CET 0.40-0.60 — 두께·구속 조건 따라 hydrogen-induced cracking (HIC) 위험.',
  };
  return {
    cet, band: 'high', label: '위험',
    preheat: 'Pre-heat 200-300°C + post-weld heat treatment',
    note: 'CET > 0.60 — 균열 위험 高. 저수소 용접봉 + post-weld stress relief 필수.',
  };
}

/* R110 — 추가 용접성 지표 — CE_IIW, Pcm, Schaeffler */

export interface CEIIWResult {
  ce: number;
  band: 'low' | 'med' | 'high';
  label: string;
  preheat: string;
  note: string;
}

export function computeCEIIW(material: Material): CEIIWResult | null {
  if (material.profiles?.weld !== 'ce') return null; // R226j — 빌드 판정 weld 모델 조회 (R205 F2 대체)

  const comp = material.composition || {};
  const C = pctOf(comp, 'C');
  const Mn = pctOf(comp, 'Mn');
  const Cr = pctOf(comp, 'Cr');
  const Mo = pctOf(comp, 'Mo');
  const V = pctOf(comp, 'V');
  const Ni = pctOf(comp, 'Ni');
  const Cu = pctOf(comp, 'Cu');
  if (C === 0 && Mn === 0 && Cr === 0) return null;

  const ce = C + Mn / 6 + (Cr + Mo + V) / 5 + (Ni + Cu) / 15;

  if (ce < 0.40) return {
    ce, band: 'low', label: '우수',
    preheat: 'Pre-heat 불요',
    note: 'CE_IIW < 0.40 — 25 mm 이하 plate 에서 일반 용접 절차 가능.',
  };
  if (ce < 0.50) return {
    ce, band: 'med', label: '주의',
    preheat: 'Pre-heat 100-150°C (두께 ≥ 25 mm) 권장',
    note: 'CE_IIW 0.40-0.50 — 두께 + 구속 조건에 따라 cold cracking. low-H 용접봉 권장.',
  };
  return {
    ce, band: 'high', label: '위험',
    preheat: 'Pre-heat 150-250°C + low-H 용접봉 + PWHT 필수',
    note: 'CE_IIW > 0.50 — 균열 위험 高. interpass temp 통제 + post-weld heat treatment 필수.',
  };
}

export interface PcmResult {
  pcm: number;
  band: 'low' | 'med' | 'high';
  label: string;
  preheat: string;
  note: string;
}

export function computePcm(material: Material): PcmResult | null {
  if (material.profiles?.weld !== 'ce') return null; // R226j — 빌드 판정 weld 모델 조회 (R205 F2 대체)

  const comp = material.composition || {};
  const C = pctOf(comp, 'C');
  const Si = pctOf(comp, 'Si');
  const Mn = pctOf(comp, 'Mn');
  const Cu = pctOf(comp, 'Cu');
  const Cr = pctOf(comp, 'Cr');
  const Ni = pctOf(comp, 'Ni');
  const Mo = pctOf(comp, 'Mo');
  const V = pctOf(comp, 'V');
  const B = pctOf(comp, 'B');
  if (C === 0 && Mn === 0) return null;

  const pcm = C + Si / 30 + (Mn + Cu + Cr) / 20 + Ni / 60 + Mo / 15 + V / 10 + 5 * B;

  if (pcm < 0.20) return {
    pcm, band: 'low', label: '우수',
    preheat: 'Pre-heat 불요',
    note: 'Pcm < 0.20 — Ito-Bessyo 기준 cold cracking 위험 낮음 (저합금 강 표준).',
  };
  if (pcm < 0.30) return {
    pcm, band: 'med', label: '주의',
    preheat: 'Pre-heat 100-150°C 권장',
    note: 'Pcm 0.20-0.30 — 두꺼운 plate 또는 micro-alloy 첨가 시 위험 ↑.',
  };
  return {
    pcm, band: 'high', label: '위험',
    preheat: 'Pre-heat 150-250°C + low-H 용접봉',
    note: 'Pcm > 0.30 — 미세조직 변태 위험. Pcm + B 함량 동시 통제 필수.',
  };
}

/* Schaeffler diagram — stainless 용접 후 결정상 예측.
   AUD F14 (2026-09-22) — 영역 판정은 engineering-calcs 의 schaefflerRegion(그림·Tools 계산기와 같은 경계식) 하나만 쓴다.
   이전엔 여기 임계 3개 + 나머지 duplex 라는 별도 휴리스틱이 있어 2205(Cr_eq 26/Ni_eq 12)를 'Ferrite' 로 판정했다. */
export interface SchaefflerResult {
  cr_eq: number;
  ni_eq: number;
  phase: 'Austenite' | 'Ferrite' | 'Martensite' | 'A+F' | 'M+F';
  ferrite_pct: number | null;  // estimated % ferrite (A+F 영역 only)
  note: string;
}

export function computeSchaeffler(material: Material): SchaefflerResult | null {
  // Schaeffler 는 stainless 용접 weld metal phase 예측 — 빌드 판정 weld 모델 조회 (R226j).
  if (material.profiles?.weld !== 'schaeffler') return null;

  const comp = material.composition || {};
  const Cr = pctOf(comp, 'Cr');
  const Mo = pctOf(comp, 'Mo');
  const Si = pctOf(comp, 'Si');
  const Nb = pctOf(comp, 'Nb');
  const Ni = pctOf(comp, 'Ni');
  const C = pctOf(comp, 'C');
  const Mn = pctOf(comp, 'Mn');
  if (Cr === 0 && Ni === 0) return null;

  const N = pctOf(comp, 'N');
  const cr_eq = Cr + Mo + 1.5 * Si + 0.5 * Nb;
  /* R209 A-12 — Tools.tsx 와 식 통일 (DeLong 계열: N 의 강한 austenite 안정화 반영, 30·N).
     비표준 0.3·Cu 항은 양쪽 모두 제외. */
  const ni_eq = Ni + 30 * C + 30 * N + 0.5 * Mn;

  const region = schaefflerRegion(cr_eq, ni_eq);
  let phase: SchaefflerResult['phase'];
  let note: string;
  const ferrite_pct = region.ferritePct;
  switch (region.phase) {
    case "α' Martensite":
      phase = 'Martensite'; note = '410/420 류 — 용접부 martensite 다량 → preheat + low-H 필수.'; break;
    case 'M+F':
      phase = 'M+F'; note = '430/17-4 류 — martensite + δ-ferrite 혼합. coarse grain·경화 → preheat, interpass temp ≤ 200°C, PWHT 검토.'; break;
    case 'α Ferrite':
      phase = 'Ferrite'; note = '446 류 fully ferritic. 균열 위험 낮으나 grain growth + 부식(475°C 취화) 위험.'; break;
    case 'γ Austenite':
      phase = 'Austenite'; note = '310/Nitronic 류 사실상 100% austenite — 균열 위험 낮음. hot cracking(고온균열) 만 주의.'; break;
    default: {
      phase = 'A+F';
      const f = ferrite_pct ?? 0;
      note = f <= 3
        ? `거의 완전 austenite (δ-ferrite ≈ ${f}% 미량). 304 류 — hot cracking 주의 (소량 ferrite 가 오히려 균열 억제).`
        : f < 20
          ? `A+F. δ-ferrite ≈ ${f}% (직선 근사, FN 은 WRC-1992 로). 3-10% ferrite 가 hot cracking 억제에 유리 — σ-phase 는 장시간 고온에서만.`
          : `A+F dual-phase (duplex 영역). δ-ferrite ≈ ${f}% (근사). 열영향부 ferrite 과다·σ/χ-phase 회피 — 입열·냉각속도 관리.`;
    }
  }

  return { cr_eq, ni_eq, phase, ferrite_pct, note };
}

/* R111 — Machining/HT cost factor 의미 라벨화. 단순 숫자 (0.9× / 1.2× 등) 대신 정확한 의미 전달. */

export interface CostFactorResult {
  factor: number;
  band: 'easy' | 'normal' | 'hard' | 'very_hard';
  label: string;          // 한 단어 라벨
  detail: string;         // 비용 영향 한 줄 (e.g. "+50%")
  note: string;           // 의미 + 근거 한 줄
}

/** Machining cost factor (raw 단가 × machining factor = 가공 후 단가). 1.0 = 표준 강.
 *  R125: Ceramic / Composite 은 절삭 자체가 적용 안 됨 (grinding 등 별도 공정) → null 반환.
 *  R226i: Polymer 는 금속 tool-life 모델(ISO 3685·AISI baseline)이 무의미 → computePolymerMachinability 로 분리, 여기선 null. */
export function machiningCostBand(factor: number | null | undefined, category?: string | null): CostFactorResult | null {
  if (category === 'Ceramic' || category === 'Composite' || category === 'Polymer') return null;
  if (factor == null || !isFinite(factor) || factor <= 0) return null;
  /* R226v — 정확히 1.0 은 "산출 안 됨(파이프라인 기본값)"과 "진짜 표준"이 소스에서 구분 불가 + 정보량 0
     ("×1.00 보통"이 rating 과 모순 표시되던 혼란) → 표시하지 않음. 조건보정(adjMcf)으로 1.0 을 벗어나면 표시됨. */
  if (Math.abs(factor - 1) < 1e-9) return null;
  const f = factor;
  const pct = Math.round((f - 1) * 100);
  const pctStr = pct === 0 ? '기준' : pct > 0 ? `+${pct}%` : `${pct}%`;
  if (f < 0.85) return {
    factor: f, band: 'easy', label: '쉬움', detail: `${pctStr} (저렴)`,
    note: '저탄소강/free-machining/연한 Al 류 — 표준보다 가공시간·공구비 ↓.'
  };
  if (f < 1.25) return {
    factor: f, band: 'normal', label: '보통', detail: `${pctStr}`,
    note: '일반 carbon steel·stainless·Al alloy — 표준 절삭. 표준 carbide 공구.'
  };
  if (f < 1.80) return {
    factor: f, band: 'hard', label: '어려움', detail: `${pctStr} (가공비 ↑↑)`,
    note: '저합금강 high-C, 일부 stainless martensitic·duplex — coated carbide, 낮은 속도.'
  };
  return {
    factor: f, band: 'very_hard', label: '매우 어려움', detail: `${pctStr} (가공비 ↑↑↑)`,
    note: 'Ni superalloy / Ti / 공구강 / 코발트 — CBN/ceramic 공구, cryo cooling. 가공시간 3-8×.'
  };
}

/** HT (Heat Treatment + post-process) cost factor. 1.0 = 추가 비용 없음 (as-supplied 그대로).
 *  R125: Ceramic / Composite 은 별도 sintering 공정이 본체 — 후처리 HT 무의미 → null. */
export function htCostBand(factor: number | null | undefined, category?: string | null): CostFactorResult | null {
  if (category === 'Ceramic' || category === 'Composite') return null;
  if (factor == null || !isFinite(factor) || factor < 1.0) return null;
  /* R226v — 정확히 1.0 은 "미산출 기본값"과 "정말 HT 불요"가 구분 불가 → 표시하지 않음
     (HT 주의사항 htGuidanceTexts 는 카드에서 별도 유지 — MaterialDetail 참조). */
  if (Math.abs(factor - 1) < 1e-9) return null;
  const f = factor;
  const pct = Math.round((f - 1) * 100);
  const pctStr = pct === 0 ? '없음' : `+${pct}%`;
  if (f < 1.05) return {
    factor: f, band: 'easy', label: '불요', detail: `${pctStr}`,
    note: '추가 열처리 불필요 — as-supplied / annealed 그대로 사용.'
  };
  if (f < 1.20) return {
    factor: f, band: 'normal', label: '단순 HT', detail: `${pctStr}`,
    note: 'Stress relief / 단순 anneal — single furnace cycle (~2-4h).'
  };
  if (f < 1.50) return {
    factor: f, band: 'hard', label: '본격 HT', detail: `${pctStr}`,
    note: 'Q+T (강) / T6 aging (Al) — 다단 열처리 사이클 + quench, dimensional control 필요.'
  };
  return {
    factor: f, band: 'very_hard', label: '복잡 HT', detail: `${pctStr}`,
    note: 'STA + double aging (Ni superalloy) / HIP / 코팅 (TBC, MCrAlY) — 5+ 시간 furnace, vacuum 필요.'
  };
}

/* R226j/C6 — 절삭성 rating (금속 name-regex 테이블)·폴리머 절삭성 테이블은 제거됨.
 * 해석은 @/lib/process-guidance (resolveMachinability·resolvePolymerMachinability — m.profiles 조회),
 * 분류는 빌드타임 scripts/lib/process-classify.mjs → data/process-profile-assignments.json (stable_id 키). */
