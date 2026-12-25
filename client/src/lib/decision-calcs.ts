/*
 * LPBF 대체 판단·시험 해석·환산 도구의 순수 수식 커널 (화면은 pages/tools/*.tsx, 설명은 가이드 12장).
 * 규칙은 engineering-calcs.ts 와 같다 — 입력 검증은 validate*(), 모델 밖 입력은 숫자로 돌려주지 않는다.
 * 출처: Tang·Pistorius·Beuth 2017(겹침) · Murakami √area · NIST e-Handbook 7.2.6.3(허용한계) · ISO 2566-1/-2:2021 · ASTM B311-22 표 2.
 */
import type { ValidationIssue } from './engineering-calcs';

/** 받침에 맞춘 '은/는' — 한글로 끝나지 않는 이름(기호·영문)은 '값은' 으로 받는다. */
export function topic(label: string): string {
  const last = label.charCodeAt(label.length - 1) - 0xac00;
  return last >= 0 && last < 11172 ? label + (last % 28 ? '은' : '는') : `${label} 값은`;
}
const positive = (inp: Record<string, number>, labels: Record<string, string>): ValidationIssue[] =>
  Object.entries(labels).flatMap(([field, label]) =>
    Number.isFinite(inp[field]) && inp[field] > 0 ? [] : [{ field, msg: `${topic(label)} 0 보다 커야 합니다.` }]);

/* ── LPBF 공정 지표 ── */
export interface LpbfWindowInput { P: number; v: number; h: number; t: number; W: number; D: number }
/** 용융풀을 재기 전에도 구할 수 있는 지표. */
export function lpbfEnergy({ P, v, h, t }: Omit<LpbfWindowInput, 'W' | 'D'>) {
  const rate = v * (h / 1000) * (t / 1000);                 // mm³/s
  return { ved: P / rate, rate, rateCm3h: rate * 3.6 };
}
/** P[W] v[mm/s] h·t·W·D[µm]. D 는 분말층 윗면에서 용융풀 바닥까지의 깊이. */
export function lpbfWindow({ P, v, h, t, W, D }: LpbfWindowInput) {
  const overlap = (h / W) ** 2 + (t / D) ** 2;
  const hMax = t < D ? W * Math.sqrt(1 - (t / D) ** 2) : null;   // µm. t ≥ D 면 어떤 해치로도 못 붙는다
  return { ...lpbfEnergy({ P, v, h, t }), overlap, hMax, fused: overlap <= 1 };
}
export const validateLpbfWindow = (i: LpbfWindowInput) => positive({ ...i }, {
  P: '출력 P', v: '속도 v', h: '해치 간격 h', t: '층 두께 t', W: '용융풀 폭 W', D: '용융풀 깊이 D',
});

export interface BuildTimeInput { volume: number; height: number; t: number; rate: number; recoat: number; lasers: number }
/** volume[cm³] height[mm] t[µm] rate[mm³/s, 레이저 1대] recoat[s/층]. 여러 레이저가 늘 함께 일한다고 본 하한 시간. */
export function buildTime({ volume, height, t, rate, recoat, lasers }: BuildTimeInput) {
  const layers = Math.ceil(height / (t / 1000) - 1e-9);
  const meltH = (volume * 1000) / (rate * lasers) / 3600;
  const recoatH = (layers * recoat) / 3600;
  return { layers, meltH, recoatH, totalH: meltH + recoatH };
}
export function validateBuildTime(i: BuildTimeInput): ValidationIssue[] {
  const out = positive({ ...i }, { volume: '녹일 부피', height: '빌드 높이', t: '층 두께 t', rate: '빌드레이트', lasers: '레이저 수' });
  if (!Number.isFinite(i.recoat) || i.recoat < 0) out.push({ field: 'recoat', msg: '층당 부가 시간은 0 이상이어야 합니다.' });
  if (Number.isFinite(i.lasers) && !Number.isInteger(i.lasers)) out.push({ field: 'lasers', msg: '레이저 수는 정수여야 합니다.' });
  return out;
}

/** 계산은 되지만 입력을 다시 볼 만한 값 — 단위 실수가 대부분이다. */
export function buildTimeWarnings({ volume, height, t }: BuildTimeInput): string[] {
  const out: string[] = [];
  if (t < 20 || t > 120) out.push(`층 두께 ${t} µm — LPBF 에서는 보통 20~120 µm 입니다. 단위를 확인하세요.`);
  const area = volume * 1000 / height;                        // 평균 단면 mm²
  if (area > 600 * 600) out.push(`평균 단면이 ${(area / 1e6).toFixed(2)} m² 로 대형 장비의 판(600×600 mm)보다 넓습니다. 부피와 높이를 확인하거나 여러 판으로 나누세요.`);
  return out;
}

/* ── 부품 비용 ── */
export interface PartCostInput { volume: number; density: number; powder: number; loss: number; hours: number; machine: number; fixed: number; parts: number; post: number }
/** 한 판 기준 volume[cm³] density[g/cm³] powder[원/kg] loss[%] hours[h] machine[원/h] fixed[원/판], 부품당 post[원]. */
export function partCost({ volume, density, powder, loss, hours, machine, fixed, parts, post }: PartCostInput) {
  const mass = volume * density / 1000 * (1 + loss / 100);    // kg
  const items = { powder: mass * powder / parts, machine: hours * machine / parts, fixed: fixed / parts, post };
  return { mass, items, total: items.powder + items.machine + items.fixed + items.post };
}
export function validatePartCost(i: PartCostInput): ValidationIssue[] {
  const out = positive({ ...i }, { volume: '녹일 부피', density: '밀도', powder: '분말 단가', hours: '빌드 시간', machine: '장비 시간 단가', parts: '한 판의 부품 수' });
  for (const [field, label] of [['loss', '분말 손실'], ['fixed', '판마다 드는 비용'], ['post', '부품마다 드는 비용']] as const) {
    if (!Number.isFinite(i[field]) || i[field] < 0) out.push({ field, msg: `${topic(label)} 0 이상이어야 합니다.` });
  }
  if (Number.isFinite(i.parts) && i.parts > 0 && !Number.isInteger(i.parts)) out.push({ field: 'parts', msg: '한 판의 부품 수는 정수여야 합니다.' });
  return out;
}

/* ── 정규·t·비중심 t 분포 ── */
/** 표준정규 누적분포 — 보완오차함수의 연분수/급수(절대오차 < 1e-12). */
export function normCdf(x: number): number {
  const z = Math.abs(x);
  if (z > 38) return x > 0 ? 1 : 0;
  const pdf = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  let upper: number;
  if (z < 3) {
    let term = z, sum = z;
    for (let k = 1; k < 200; k++) { term *= z * z / (2 * k + 1); sum += term; if (term < 1e-17 * sum) break; }
    upper = 0.5 - pdf * sum;
  } else {
    let f = 0;
    for (let k = 60; k >= 1; k--) f = k / (z + f);
    upper = pdf / (z + f);
  }
  return x > 0 ? 1 - upper : upper;
}
const bisect = (f: (x: number) => number, target: number, lo: number, hi: number) => {
  let a = lo, b = hi;
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < target) a = m; else b = m; }
  return (a + b) / 2;
};
export const normQuantile = (p: number) => bisect(normCdf, p, -10, 10);
function lnGamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, ser = 1.000000000190015;
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  for (const cj of c) ser += cj / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}
/** 비중심 t 의 누적분포 P(T ≤ t; ν, δ) = ∫ Φ(t·s − δ)·f(s) ds, s = √(χ²/ν). ν ≥ 2. δ = 0 이면 Student t. */
export function noncentralTCdf(t: number, nu: number, delta: number): number {
  const lnC = Math.log(2) + (nu / 2) * Math.log(nu / 2) - lnGamma(nu / 2);
  const hi = 1 + 10 / Math.sqrt(2 * nu), N = 800, step = hi / N;
  let sum = 0;
  for (let i = 1; i <= N; i++) {
    const s = i * step;
    const f = Math.exp(lnC + (nu - 1) * Math.log(s) - nu * s * s / 2) * normCdf(t * s - delta);
    sum += f * (i === N ? 1 : i % 2 ? 4 : 2);
  }
  return sum * step / 3;
}
export const tQuantile = (p: number, nu: number) => bisect((x) => noncentralTCdf(x, nu, 0), p, -200, 200);
/** 정규분포 한쪽 허용한계 계수 — 모집단의 coverage 비율이 x̄ − k·s 이상임을 confidence 로 말할 수 있는 k. */
export function toleranceK(n: number, coverage: number, confidence = 0.95): number {
  const root = Math.sqrt(n);
  return bisect((x) => noncentralTCdf(x, n - 1, normQuantile(coverage) * root), confidence, 0, 400) / root;
}

/* ── 시편 통계 ── */
export const SAMPLE_MIN = 3;
export const SAMPLE_MAX = 200;
/** 쉼표·공백·줄바꿈으로 나눈 숫자. 숫자가 아닌 토큰은 bad 로 돌려준다(조용히 버리지 않는다). */
export function parseSamples(text: string): { values: number[]; bad: string[] } {
  const tokens = text.split(/[\s,;]+/).filter(Boolean);
  const values: number[] = [], bad: string[] = [];
  for (const tok of tokens) { const n = Number(tok); if (Number.isFinite(n)) values.push(n); else bad.push(tok); }
  return { values, bad };
}
export function validateSamples({ values, bad }: { values: number[]; bad: string[] }): ValidationIssue[] {
  if (bad.length) return [{ field: 'data', msg: `숫자로 읽을 수 없는 값이 있습니다: ${bad.slice(0, 3).join(', ')}` }];
  if (values.length < SAMPLE_MIN) return [{ field: 'data', msg: `값을 ${SAMPLE_MIN}개 이상 넣으세요 (지금 ${values.length}개).` }];
  if (values.length > SAMPLE_MAX) return [{ field: 'data', msg: `값은 ${SAMPLE_MAX}개까지 넣을 수 있습니다.` }];
  return [];
}
export function sampleStats(values: number[]) {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const half = tQuantile(0.975, n - 1) * sd / Math.sqrt(n);
  const k90 = toleranceK(n, 0.90), k99 = toleranceK(n, 0.99);
  return { n, mean, sd, min: Math.min(...values), half, k90, k99, lower90: mean - k90 * sd, lower99: mean - k99 * sd };
}
export type SampleVerdict = 'below' | 'mean-only' | 'mean-sure' | 'lower90' | 'lower99';
/** 요구 하한과 비교해 어디까지 말할 수 있는가 — 개별값 미달이 있으면 통계와 무관하게 below. */
export function sampleVerdict(s: ReturnType<typeof sampleStats>, required: number): SampleVerdict {
  if (s.min < required || s.mean < required) return 'below';
  if (s.lower99 >= required) return 'lower99';
  if (s.lower90 >= required) return 'lower90';
  return s.mean - s.half >= required ? 'mean-sure' : 'mean-only';
}

/* ── 아르키메데스 밀도 ── */
/** 공기를 뺀 물의 밀도[g/cm³] — ASTM B311-22 표 2 (가이드 16.5 와 같은 값). 사이는 선형 보간. */
export const WATER_DENSITY: ReadonlyArray<readonly [number, number]> = [
  [15, 0.9991], [18, 0.9986], [20, 0.9982], [22, 0.9978], [24, 0.9973], [25, 0.9970], [28, 0.9962],
];
export function waterDensity(T: number): number | null {
  for (let i = 1; i < WATER_DENSITY.length; i++) {
    const [t0, r0] = WATER_DENSITY[i - 1], [t1, r1] = WATER_DENSITY[i];
    if (T >= t0 && T <= t1) return r0 + (r1 - r0) * (T - t0) / (t1 - t0);
  }
  return null;
}
/** B311 의 같은 실험실 반복 한계 r[g/cm³] — 이보다 작은 차이는 구별되지 않는다. */
export const B311_REPEATABILITY = 0.025;
export interface ArchimedesInput { air: number; water: number; T: number; ref: number }
export function archimedes({ air, water, T, ref }: ArchimedesInput) {
  const rho = air * (waterDensity(T) as number) / (air - water);
  const relative = rho / ref * 100;
  return { rho, relative, porosity: 100 - relative, repeatPct: B311_REPEATABILITY / ref * 100 };
}
export function validateArchimedes({ air, water, T, ref }: ArchimedesInput): ValidationIssue[] {
  const out = positive({ air, water, ref }, { air: '공기 중 질량 A', water: '물속 질량 F', ref: '기준 밀도' });
  if (!out.length && water >= air) out.push({ field: 'water', msg: '물속 질량은 공기 중 질량보다 작아야 합니다.' });
  if (!Number.isFinite(T) || waterDensity(T) == null) out.push({ field: 'T', msg: '물 온도는 15~28 °C 사이여야 합니다 (B311 표에서 이 앱이 쓰는 범위).' });
  return out;
}

/* ── 결함 크기 → 피로한도 (Murakami √area) ── */
export const DEFECT_LOCATIONS = ['surface', 'subsurface', 'internal'] as const;
export type DefectLocation = typeof DEFECT_LOCATIONS[number];
const MURAKAMI_C: Record<DefectLocation, number> = { surface: 1.43, subsurface: 1.41, internal: 1.56 };
export interface MurakamiInput { HV: number; area: number; R: number; location: DefectLocation }
/**
 * σw[MPa, 진폭] = C·(HV+120)/(√area)^(1/6)·[(1−R)/2]^α, α = 0.226 + HV·10⁻⁴, √area[µm].
 * 결함이 작으면 식이 재료 자체의 한도(≈1.6·HV, R=−1)를 넘으므로 그 값에서 자른다(capped).
 */
export function murakami({ HV, area, R, location }: MurakamiInput) {
  const meanFactor = ((1 - R) / 2) ** (0.226 + HV * 1e-4);
  const raw = MURAKAMI_C[location] * (HV + 120) / area ** (1 / 6) * meanFactor;
  const ideal = 1.6 * HV * meanFactor;
  const amplitude = Math.min(raw, ideal);
  return { amplitude, max: 2 * amplitude / (1 - R), ideal, capped: raw > ideal, hardSteel: HV > 400 };
}
/** 응력진폭 sa 를 견디는 가장 큰 √area[µm]. */
export const murakamiAllowableArea = (sa: number, { HV, R, location }: Omit<MurakamiInput, 'area'>) =>
  (MURAKAMI_C[location] * (HV + 120) * ((1 - R) / 2) ** (0.226 + HV * 1e-4) / sa) ** 6;
export const MURAKAMI_AREA_MAX = 1000;
export function validateMurakami({ HV, area, R }: MurakamiInput): ValidationIssue[] {
  const out = positive({ HV, area }, { HV: '경도 HV', area: '결함 크기 √area' });
  if (area > MURAKAMI_AREA_MAX) out.push({ field: 'area', msg: `√area 가 ${MURAKAMI_AREA_MAX} µm 를 넘으면 작은 결함 식의 범위 밖입니다 — 임계 균열 도구를 쓰세요.` });
  if (!Number.isFinite(R) || R < -1 || R >= 1) out.push({ field: 'R', msg: '응력비 R 은 −1 이상 1 미만이어야 합니다.' });
  return out;
}

/* ── 평균응력 보정 ── */
export interface MeanStressInput { smax: number; R: number; sf: number; su: number; sy: number }
/** 하중을 같은 비율로 키운다고 볼 때의 안전율. 압축 평균응력은 이득으로 세지 않는다(σm<0 → 0). */
export function meanStress({ smax, R, sf, su, sy }: MeanStressInput) {
  const sa = smax * (1 - R) / 2, sm = smax * (1 + R) / 2, m = Math.max(0, sm);
  const goodman = 1 / (sa / sf + m / su);
  const soderberg = 1 / (sa / sf + m / sy);
  const q = (m / su) ** 2, p = sa / sf;                       // Gerber: q·n² + p·n = 1
  const gerber = q > 0 ? (-p + Math.sqrt(p * p + 4 * q)) / (2 * q) : 1 / p;
  const equivalent = m < su ? sa / (1 - m / su) : null;      // Goodman 등가 완전반복 진폭
  return { sa, sm, goodman, soderberg, gerber, equivalent, yieldSF: sy / Math.max(smax, sa - sm) };
}
/** σf 는 비워도 된다 — R 환산에는 쓰이지 않는다(안전율만 못 낸다). */
export function validateMeanStress({ smax, R, sf, su, sy }: MeanStressInput): ValidationIssue[] {
  const out = positive({ smax, su, sy }, { smax: '최대응력 σmax', su: '인장강도 σu', sy: '항복강도 σy' });
  if (sf <= 0) out.push({ field: 'sf', msg: '피로한도 σf 값은 0 보다 커야 합니다. 모르면 비워 두세요.' });
  if (!Number.isFinite(R) || R < -1 || R >= 1) out.push({ field: 'R', msg: '응력비 R 은 −1 이상 1 미만이어야 합니다.' });
  if (!out.length && sy > su) out.push({ field: 'sy', msg: '항복강도가 인장강도보다 큽니다.' });
  return out;
}

/* ── 임계 균열 ── */
export const CRACK_SHAPES = ['surface', 'internal', 'edge', 'through'] as const;
export type CrackShape = typeof CRACK_SHAPES[number];
/** K = Y·σ·√(πa). 반원 표면균열 1.12·2/π, 원판형 내부균열 2/π, 긴 모서리 균열 1.12, 넓은 판의 관통균열 1. */
export const CRACK_Y: Record<CrackShape, number> = { surface: 1.12 * 2 / Math.PI, internal: 2 / Math.PI, edge: 1.12, through: 1 };
export interface CrackInput { KIC: number; sigma: number; sy: number; shape: CrackShape; width: number }
/** KIC[MPa√m] σ[MPa] width[mm, CT 로 볼 부위의 가장 넓은 치수]. 길이는 모두 mm. */
export function criticalCrack({ KIC, sigma, sy, shape, width }: CrackInput) {
  const a = (KIC / (CRACK_Y[shape] * sigma)) ** 2 / Math.PI * 1000;
  const planeStrainB = 2.5 * (KIC / sy) ** 2 * 1000;
  const ctPore = 3 * width / 2000;                            // 폭의 1/2000 voxel × 3 voxel (du Plessis 외 2018)
  return { a, full: shape === 'surface' || shape === 'edge' ? a : 2 * a, planeStrainB, ctPore, yieldRatio: sigma / sy };
}
export function validateCrack({ KIC, sigma, sy, width }: CrackInput): ValidationIssue[] {
  const out = positive({ KIC, sigma, sy, width }, { KIC: '파괴인성 KIC', sigma: '작용 응력 σ', sy: '항복강도 σy', width: 'CT 부위 폭' });
  if (!out.length && sigma >= sy) out.push({ field: 'sigma', msg: '작용 응력이 항복강도 이상이면 균열보다 항복이 먼저입니다 — 이 식을 쓸 수 없습니다.' });
  return out;
}

/* ── 단위 환산 ── */
interface UnitDef { id: string; label: string; k: number; c?: number }
export interface UnitQuantity { id: string; label: string; units: UnitDef[] }
/** 값[기준 단위] = 값·k + c. 각 묶음의 첫 단위가 기준. */
export const UNIT_QUANTITIES: UnitQuantity[] = [
  { id: 'stress', label: '응력·강도', units: [{ id: 'MPa', label: 'MPa (N/mm²)', k: 1 }, { id: 'ksi', label: 'ksi', k: 6.894757 }, { id: 'psi', label: 'psi', k: 0.006894757 }, { id: 'kgf', label: 'kgf/mm²', k: 9.80665 }, { id: 'bar', label: 'bar', k: 0.1 }, { id: 'GPa', label: 'GPa', k: 1000 }, { id: 'Msi', label: 'Msi', k: 6894.757 }] },
  { id: 'temp', label: '온도', units: [{ id: 'C', label: '°C', k: 1 }, { id: 'F', label: '°F', k: 5 / 9, c: -160 / 9 }, { id: 'K', label: 'K', k: 1, c: -273.15 }] },
  { id: 'tough', label: '파괴인성', units: [{ id: 'MPam', label: 'MPa·√m', k: 1 }, { id: 'ksiin', label: 'ksi·√in', k: 1.098843 }, { id: 'Nmm', label: 'N/mm^1.5', k: 0.0316227766 }] },
  { id: 'energy', label: '충격 에너지', units: [{ id: 'J', label: 'J', k: 1 }, { id: 'ftlb', label: 'ft·lbf', k: 1.355818 }, { id: 'kgfm', label: 'kgf·m', k: 9.80665 }] },
  { id: 'length', label: '길이·거칠기', units: [{ id: 'mm', label: 'mm', k: 1 }, { id: 'um', label: 'µm', k: 0.001 }, { id: 'in', label: 'in', k: 25.4 }, { id: 'mil', label: 'mil (0.001 in)', k: 0.0254 }, { id: 'uin', label: 'µin', k: 2.54e-5 }] },
  { id: 'density', label: '밀도', units: [{ id: 'gcc', label: 'g/cm³', k: 1 }, { id: 'kgm3', label: 'kg/m³', k: 0.001 }, { id: 'lbin3', label: 'lb/in³', k: 27.67990 }] },
  { id: 'cond', label: '열전도도', units: [{ id: 'WmK', label: 'W/m·K', k: 1 }, { id: 'btuft', label: 'BTU/(h·ft·°F)', k: 1.730735 }, { id: 'btuin', label: 'BTU·in/(h·ft²·°F)', k: 0.1442279 }, { id: 'cal', label: 'cal/(s·cm·°C)', k: 418.4 }] },
  { id: 'cte', label: '열팽창계수', units: [{ id: 'perK', label: '10⁻⁶/K', k: 1 }, { id: 'perF', label: '10⁻⁶/°F', k: 1.8 }] },
  { id: 'rate', label: '빌드레이트', units: [{ id: 'mm3s', label: 'mm³/s', k: 1 }, { id: 'cm3h', label: 'cm³/h', k: 1 / 3.6 }, { id: 'in3h', label: 'in³/h', k: 16.387064 / 3.6 }] },
];
export function convertUnit(quantity: UnitQuantity, from: string, value: number): Array<{ id: string; label: string; value: number }> {
  const src = quantity.units.find((u) => u.id === from) ?? quantity.units[0];
  const base = value * src.k + (src.c ?? 0);
  return quantity.units.map((u) => ({ id: u.id, label: u.label, value: (base - (u.c ?? 0)) / u.k }));
}
/** 물리적으로 없는 값만 막는다 — 절대영도 아래, 음수일 수 없는 양의 음수. */
export function validateUnit(quantity: UnitQuantity, from: string, value: number): ValidationIssue[] {
  if (!Number.isFinite(value)) return [{ field: 'value', msg: '값을 입력하세요.' }];
  if (quantity.id === 'temp') {
    const C = convertUnit(quantity, from, value)[0].value;
    return C < -273.15 - 1e-9 ? [{ field: 'value', msg: '절대영도(−273.15 °C)보다 낮습니다.' }] : [];
  }
  return value < 0 && !['stress', 'cte'].includes(quantity.id) ? [{ field: 'value', msg: `${topic(quantity.label)} 음수일 수 없습니다.` }] : [];
}

/* ── 연신율 게이지 길이 환산 (ISO 2566) ── */
export const GAUGES = ['5D', '4D', '10D', 'fixed'] as const;
export type Gauge = typeof GAUGES[number];
export const ELONGATION_STEELS = ['ferritic', 'austenitic'] as const;
export type ElongationSteel = typeof ELONGATION_STEELS[number];
const OLIVER_N: Record<ElongationSteel, number> = { ferritic: 0.4, austenitic: 0.127 };
export interface GaugeSpec { gauge: Gauge; L0: number; S0: number }
/** 게이지 비 L₀/√S₀ — 5D·10D 는 ISO 2566 이 쓰는 5.65·11.3, 4D 는 둥근 시편의 4/√(π/4). */
export const gaugeRatio = ({ gauge, L0, S0 }: GaugeSpec) =>
  gauge === 'fixed' ? L0 / Math.sqrt(S0) : { '5D': 5.65, '4D': 4 / Math.sqrt(Math.PI / 4), '10D': 11.3 }[gauge];
export const GAUGE_RATIO_MAX = 25;
export function convertElongation(A: number, steel: ElongationSteel, from: GaugeSpec, to: GaugeSpec) {
  const factor = (gaugeRatio(from) / gaugeRatio(to)) ** OLIVER_N[steel];
  return { factor, value: A * factor };
}
export function validateElongation(A: number, from: GaugeSpec, to: GaugeSpec): ValidationIssue[] {
  const out: ValidationIssue[] = [];
  if (!Number.isFinite(A) || A <= 0 || A > 100) out.push({ field: 'A', msg: '연신율은 0 초과 100 % 이하여야 합니다.' });
  for (const [side, g] of [['from', from], ['to', to]] as const) {
    if (g.gauge !== 'fixed') continue;
    if (!(g.L0 > 0)) out.push({ field: `${side}L0`, msg: '게이지 길이 L₀ 는 0 보다 커야 합니다.' });
    if (!(g.S0 > 0)) out.push({ field: `${side}S0`, msg: '단면적 S₀ 는 0 보다 커야 합니다.' });
    if (g.L0 > 0 && g.S0 > 0 && gaugeRatio(g) > GAUGE_RATIO_MAX) out.push({ field: `${side}L0`, msg: '게이지 길이가 25√S₀ 를 넘어 ISO 2566 의 적용 범위 밖입니다.' });
  }
  return out;
}

/* ── 전기전도도 ↔ 열전도도 ── */
export const CONDUCTIVITY_UNITS = ['IACS', 'MSm', 'uOhmcm'] as const;
export type ConductivityUnit = typeof CONDUCTIVITY_UNITS[number];
const IACS_100_MSM = 58.0;
const LORENZ = 2.44e-8;                                        // W·Ω/K² (Sommerfeld 값)
export function convertConductivity(unit: ConductivityUnit, value: number, T = 20) {
  const msm = unit === 'IACS' ? value / 100 * IACS_100_MSM : unit === 'MSm' ? value : 100 / value;
  return { iacs: msm / IACS_100_MSM * 100, msm, uohmcm: 100 / msm, kElectron: LORENZ * msm * 1e6 * (T + 273.15) };
}
export function validateConductivity(unit: ConductivityUnit, value: number): ValidationIssue[] {
  if (!Number.isFinite(value) || value <= 0) return [{ field: 'value', msg: '값은 0 보다 커야 합니다.' }];
  return convertConductivity(unit, value).iacs > 110 ? [{ field: 'value', msg: '은(약 106 %IACS)보다 높은 값입니다 — 단위를 확인하세요.' }] : [];
}

/* ── LPBF 대체 후보 비교 ── */
export const METAL_BASES = ['Al', 'Ti', 'Fe', 'Ni', 'Co', 'Cu', 'Other'] as const;
export type MetalBase = typeof METAL_BASES[number];
const BASE_PREFIX: Array<[RegExp, MetalBase]> = [
  [/^Aluminum/, 'Al'], [/^Titanium/, 'Ti'], [/^Nickel/, 'Ni'], [/^Cobalt/, 'Co'], [/^Copper/, 'Cu'], [/Steel/, 'Fe'],
];
export const metalBase = (subcategory: string | undefined): MetalBase =>
  BASE_PREFIX.find(([re]) => re.test(subcategory ?? ''))?.[1] ?? 'Other';

export const MATCH_PROPS = [
  { key: 'yield_strength', label: '항복강도', labelEn: 'Yield strength', unit: 'MPa', dir: 'min' },
  { key: 'uts', label: '인장강도', labelEn: 'UTS', unit: 'MPa', dir: 'min' },
  { key: 'elongation', label: '연신율', labelEn: 'Elongation', unit: '%', dir: 'min' },
  { key: 'hardness', label: '경도', labelEn: 'Hardness', unit: 'HV', dir: 'min' },
  { key: 'fatigue_strength', label: '피로강도', labelEn: 'Fatigue strength', unit: 'MPa', dir: 'min' },
  { key: 'thermal_conductivity', label: '열전도도', labelEn: 'Thermal conductivity', unit: 'W/m·K', dir: 'min' },
  { key: 'max_service_temp', label: '최고 사용온도', labelEn: 'Max service temp.', unit: '°C', dir: 'min' },
  { key: 'density', label: '밀도', labelEn: 'Density', unit: 'g/cm³', dir: 'max' },
] as const;
export type MatchKey = typeof MATCH_PROPS[number]['key'];
/** 경도만 위아래를 함께 건다 — 축·볼트·금형은 '28~32 HRC' 처럼 너무 단단해도 불합격이다. */
export type Requirements = Partial<Record<MatchKey | 'hardness_max', number>>;
/** 있을 수 없는 요구값과 단위 실수를 막는다. 상한은 금속의 실제 값보다 넉넉히 크다. */
const REQ_MAX: Record<MatchKey, number> = { yield_strength: 4000, uts: 4500, elongation: 100, hardness: 1200, fatigue_strength: 2500, thermal_conductivity: 450, max_service_temp: 2500, density: 25 };
export function validateRequirements(req: Requirements, en = false): ValidationIssue[] {
  const out: ValidationIssue[] = [];
  for (const p of MATCH_PROPS) {
    const v = req[p.key];
    if (v == null) continue;
    if (!Number.isFinite(v) || v <= 0) out.push({ field: p.key, msg: en ? `${p.labelEn} must be above 0. Leave the box empty to skip it.` : `${topic(p.label)} 0 보다 커야 합니다. 비교하지 않으려면 칸을 비우세요.` });
    else if (v > REQ_MAX[p.key]) out.push({ field: p.key, msg: en ? `${p.labelEn} ${v} ${p.unit} — no metal reaches this. Check the unit.` : `${p.label} ${v} ${p.unit} — 금속에서 나올 수 없는 값입니다. 단위를 확인하세요.` });
  }
  const cap = req.hardness_max;
  if (cap != null) {
    if (!Number.isFinite(cap) || cap <= 0) out.push({ field: 'hardness_max', msg: en ? 'Maximum hardness must be above 0. Leave the box empty to skip it.' : '경도 상한 값은 0 보다 커야 합니다. 비교하지 않으려면 칸을 비우세요.' });
    else if (cap > REQ_MAX.hardness) out.push({ field: 'hardness_max', msg: en ? `Maximum hardness ${cap} HV — no metal reaches this. Check the unit.` : `경도 상한 ${cap} HV — 금속에서 나올 수 없는 값입니다. 단위를 확인하세요.` });
    else if (req.hardness != null && cap < req.hardness) out.push({ field: 'hardness_max', msg: en ? 'Maximum hardness is below the minimum.' : '경도 상한이 하한보다 낮습니다.' });
  }
  if (!out.length && req.yield_strength != null && req.uts != null && req.uts < req.yield_strength) out.push({ field: 'uts', msg: en ? 'UTS is below the yield strength. Check that the two boxes are not swapped.' : '인장강도가 항복강도보다 작습니다. 두 칸이 바뀌지 않았는지 보세요.' });
  return out;
}
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
/** 구분자를 무시하고 이름 일부가 맞는 후보 — '6061T6' → 'AA 6061 — T6'. */
export function suggestNames(names: string[], query: string, limit = 5): string[] {
  const q = squash(query);
  return q.length < 3 ? [] : names.filter((n) => squash(n).includes(q)).sort((a, b) => a.length - b.length).slice(0, limit);
}
type AlloyIds = { uns?: string[] | null; aliases?: string[] | null };
/** 규격 번호나 다른 이름이 하나라도 같으면 같은 합금이다. 상태(열처리)는 보지 않는다. */
export function sameAlloy(a: AlloyIds, b: AlloyIds): boolean {
  const ids = (m: AlloyIds) => [...(m.uns ?? []), ...(m.aliases ?? [])].map(squash).filter((s) => s.length >= 5);
  const other = new Set(ids(b));
  return ids(a).some((id) => other.has(id));
}
/** 한 물성의 허용 구간. 요구가 없으면 null. */
export function requiredRange(p: typeof MATCH_PROPS[number], req: Requirements): { min?: number; max?: number } | null {
  const of = (k: MatchKey | 'hardness_max') => (Number.isFinite(req[k]) ? req[k] : undefined);
  const min = p.dir === 'min' ? of(p.key) : undefined;
  const max = p.dir === 'max' ? of(p.key) : p.key === 'hardness' ? of('hardness_max') : undefined;
  return min == null && max == null ? null : { min, max };
}
export interface MatchCell { value: number | null; pass: boolean | null }
export interface MatchRow<T> { item: T; cells: Partial<Record<MatchKey, MatchCell>>; failed: number; unknown: number; worst: number }
/**
 * 요구값마다 통과·미달·값 없음을 가른다. 점수로 합치지 않는다 — 확인되지 않은 칸(미달 + 값 없음)의 수, 가장 크게 모자란 비율 순으로만 늘어놓는다.
 * 값 없음을 통과처럼 앞세우면 밀도를 모르는 구리 합금이 경량 후보의 맨 위에 온다 — 같은 수면 조금 모자란 쪽이 먼저다.
 */
export function matchCandidates<T>(items: T[], req: Requirements, read: (item: T, key: MatchKey) => number | null): MatchRow<T>[] {
  const active = MATCH_PROPS.flatMap((p) => { const range = requiredRange(p, req); return range ? [{ key: p.key, ...range }] : []; });
  return items.map((item) => {
    const cells: MatchRow<T>['cells'] = {};
    let failed = 0, unknown = 0, worst = 0;
    for (const { key, min, max } of active) {
      const value = read(item, key);
      if (value == null) { unknown++; cells[key] = { value, pass: null }; continue; }
      const low = min != null && value < min, high = max != null && value > max;
      if (low || high) { failed++; const edge = (low ? min : max) as number; worst = Math.max(worst, Math.abs(value - edge) / edge); }
      cells[key] = { value, pass: !low && !high };
    }
    return { item, cells, failed, unknown, worst };
  }).sort((a, b) => (a.failed + a.unknown) - (b.failed + b.unknown) || a.unknown - b.unknown || a.worst - b.worst);
}

/** 막지는 않지만 단위를 잘못 고른 것으로 보이는 크기. */
export function unitWarning(quantity: UnitQuantity, from: string, value: number): string | null {
  if (quantity.id !== 'stress' || !Number.isFinite(value)) return null;
  const MPa = from === 'MPa' ? value : convertUnit(quantity, from, value).find((u) => u.id === 'MPa')?.value;
  if (MPa == null) return null;
  if (MPa < 0) return '음수(압축)는 크기만 옮겼습니다.';
  return MPa > 5000 ? '강도라면 금속에서 나올 수 없는 크기입니다. ksi 와 Msi 를 바꿔 고르지 않았는지 보세요(탄성계수라면 맞을 수 있습니다).' : null;
}
