/*
 * 물성 → 측정 규격 · 비교 전에 맞출 조건 · 측정 절. 1장 카드, 용어 페이지, 재료 상세 패널이 함께 읽는다.
 * 조건마다 숫자가 얼마나 바뀌는지는 용어 문서의 "어떻게 재나" 절(data/glossary-articles.json)에 있다.
 */
import { PROPERTY_TERM } from './property-glossary';

export interface PropertyMeasurement {
  /** 대표 시험 규격. 시험 규격이 없는 물성은 null. */
  std: string | null;
  /** 숫자를 가장 크게 바꾸는 것 (한 문장). */
  vary: string;
  match: { ko: string; en: string };
  /** 측정 방법을 다루는 가이드 절 번호. */
  sections: string[];
}

export const PROPERTY_MEASUREMENT: Readonly<Record<string, PropertyMeasurement>> = {
  yield_strength: {
    std: 'ASTM E8 · ISO 6892-1',
    vary: '당기는 속도와 읽는 점. 빠르게 당기면 높고, 상항복점으로 읽으면 0.2 % 오프셋보다 높을 수 있다.',
    match: { ko: '0.2 % 오프셋인지 상·하항복점인지 · 속도 제어 방법 · 방향 · 표면', en: '0.2 % offset or upper/lower yield · rate-control method · direction · surface' },
    sections: ['17.2'],
  },
  uts: {
    std: 'ASTM E8 · ISO 6892-1',
    vary: '시편 방향과 표면. As-built 표면은 단면적이 실제보다 크게 재어져 강도가 낮게 계산된다.',
    match: { ko: '방향 · 표면 · 단면적을 잰 방법 · 항복 뒤의 속도', en: 'Direction · surface · how the cross-section was measured · rate after yield' },
    sections: ['17.2', '17.8'],
  },
  elongation: {
    std: 'ASTM E8 · ISO 6892-1',
    vary: '게이지 길이. 5D 에서 20 % 인 강이 4D 에서는 21.9 %, 10D 에서는 15.2 % 로 적힌다.',
    match: { ko: '게이지 길이(4D · 5D · 50 mm) · 방향 · 표면', en: 'Gauge length (4D · 5D · 50 mm) · direction · surface' },
    sections: ['17.2', '12.6'],
  },
  modulus: {
    std: 'ASTM E111 · E1876',
    vary: '신장계를 썼는지. 시험기 이동 거리로 계산하면 실제의 절반도 안 되는 값이 나온다.',
    match: { ko: '신장계 사용 여부 · 정적 시험인지 공진법인지 · 방향 · 온도', en: 'Extensometer or crosshead · static or resonance · direction · temperature' },
    sections: ['17.2'],
  },
  hardness: {
    std: 'ASTM E92 · E384 (HV) · E18 (HRC) · E10 (HB)',
    vary: '눈금과 하중. 하중이 작을수록 한 부분만 찍고, 자국을 잘못 읽은 오차도 커진다.',
    match: { ko: '눈금(HV · HRC · HB) · 하중 · 찍은 면 · 환산한 값인지', en: 'Scale (HV · HRC · HB) · load · measured face · measured or converted' },
    sections: ['17.3', '12.6'],
  },
  fatigue_strength: {
    std: 'ASTM E466 · ISO 12107',
    vary: '응력비와 표면. R = 0.1 의 최대응력 600 MPa 가 R = -1 의 진폭으로는 약 394 MPa 다.',
    match: { ko: '응력비 R · 진폭인지 최대응력인지 · 표면 · 멈춘 횟수', en: 'Stress ratio R · amplitude or maximum stress · surface · run-out cycles' },
    sections: ['17.5', '12.4'],
  },
  fracture_toughness: {
    std: 'ASTM E399 · E1820',
    vary: '시편 두께. 얇은 시편은 균열 끝이 더 늘어나 실제 KIC 보다 큰 값이 나온다.',
    match: { ko: 'KIC 인지 KQ · KJIc 인지 · 시편 두께 · 균열 방향 · 온도', en: 'KIC, KQ or KJIc · specimen thickness · crack orientation · temperature' },
    sections: ['17.4', '12.3'],
  },
  impact_strength: {
    std: 'ASTM E23 · ISO 148-1',
    vary: '온도와 시편 크기. 강은 어떤 온도 아래에서 값이 갑자기 떨어진다.',
    match: { ko: '온도 · 시편 크기(10 × 10 mm 인지) · 노치 모양 · 해머 날 반경(KV2 · KV8)', en: 'Temperature · specimen size (10 × 10 mm?) · notch · striker radius (KV2 · KV8)' },
    sections: ['17.4'],
  },
  density: {
    std: 'ASTM B311 · B962',
    vary: '표면에 붙은 기포와 물 온도. 상대밀도는 100 % 로 잡은 기준 밀도에 따라서도 바뀐다.',
    match: { ko: 'g/cm³ 인지 상대밀도 % 인지 · 기준 밀도 · 측정 방법', en: 'g/cm³ or relative density % · reference density · method' },
    sections: ['16.5'],
  },
  thermal_conductivity: {
    std: 'ASTM E1461 · E1269',
    vary: '열이 흐른 방향과 온도. 직접 재지 않고 열확산율 × 비열 × 밀도로 계산한 값이 많다.',
    match: { ko: '열이 흐른 방향 · 온도 · 직접 잰 값인지 전기전도도에서 환산한 값인지', en: 'Heat-flow direction · temperature · measured or converted from electrical conductivity' },
    sections: ['17.7', '12.6'],
  },
  thermal_expansion: {
    std: 'ASTM E228 · E831',
    vary: '온도 구간. 인바는 20~100 °C 평균이 1.5 지만 20~400 °C 평균은 8.4 다.',
    match: { ko: '온도 구간(20~100 °C 인지 20~400 °C 인지) · 평균인지 한 온도의 값인지 · 방향', en: 'Temperature range (20–100 °C or 20–400 °C) · mean or instantaneous · direction' },
    sections: ['17.7'],
  },
  electrical_conductivity: {
    std: 'ASTM B193 · E1004',
    vary: '온도와 열처리 상태. 100 %IACS 는 20 °C 의 58.0 MS/m 이고, 구리는 100 °C 에서 약 76 % 로 떨어진다.',
    match: { ko: '측정 온도(20 °C 로 보정했는지) · 상태 · 표면을 가공했는지', en: 'Temperature (corrected to 20 °C?) · condition · machined surface or not' },
    sections: ['17.7', '12.6'],
  },
  specific_heat: {
    std: 'ASTM E1269',
    vary: '온도. 철은 25 °C 에서 449, 527 °C 에서 678 J/kg·K 다.',
    match: { ko: '온도 · 한 온도의 값인지 구간 평균인지 · kg 기준인지 부피 기준인지', en: 'Temperature · at one temperature or averaged over a range · per kg or per volume' },
    sections: ['17.7'],
  },
  melting_point: {
    std: 'ASTM E794',
    vary: '읽은 점. 718 은 1260 °C 에서 녹기 시작해 1336 °C 에서 다 녹는다.',
    match: { ko: '고상선인지 액상선인지 · 데우며 쟀는지 식히며 쟀는지 · 편석이 남은 시편인지', en: 'Solidus or liquidus · on heating or cooling · homogenised or segregated specimen' },
    sections: ['17.7'],
  },
  poisson_ratio: {
    std: 'ASTM E132 · E1876',
    vary: '방법과 온도. E 와 G 로 계산하면 E 의 1 % 오차가 약 4 % 로 커진다.',
    match: { ko: '직접 쟀는지 E 와 G 로 계산했는지 · 온도 · 방향', en: 'Measured directly or calculated from E and G · temperature · direction' },
    sections: ['17.2'],
  },
  max_service_temp: {
    std: null,
    vary: '무엇을 한계로 보았는지. 크리프, 산화, 강도 저하 가운데 어느 것을 기준으로 삼느냐에 따라 달라진다.',
    match: { ko: '한계로 본 현상(크리프 · 산화 · 강도 저하) · 걸린 응력 · 시간', en: 'Limiting mechanism (creep · oxidation · strength loss) · stress · time' },
    sections: ['17.6', '7.4'],
  },
  glass_transition_temp: {
    std: 'ISO 11357-2 · ASTM D3418 (DSC) · D7028 (DMA)',
    vary: '측정 방법. 같은 재료도 DMA(1 Hz)가 DSC(10 K/min)보다 15 K 쯤 높게 나올 수 있다.',
    match: { ko: 'DSC 인지 DMA 인지 · 가열 속도나 진동수 · 건조 상태', en: 'DSC or DMA · heating rate or frequency · dry or conditioned' },
    sections: [],
  },
  hdt_182: {
    std: 'ISO 75 · ASTM D648',
    vary: '하중. 0.45 MPa 로 재면 1.8 MPa 보다 훨씬 높게 나온다.',
    match: { ko: '하중(1.8 MPa 인지 0.45 MPa 인지) · ISO 75 인지 ASTM D648 인지', en: 'Load (1.8 or 0.45 MPa) · ISO 75 or ASTM D648' },
    sections: [],
  },
};

/** 위 sections 가 가리키는 절의 이름. */
export const MEASUREMENT_SECTION: Readonly<Record<string, string>> = {
  '7.4': '고온 수명 예측',
  '12.3': '결함의 위험 판정',
  '12.4': '응력비 맞추기',
  '12.6': '데이터시트 숫자 옮기기',
  '16.5': '밀도와 기공',
  '17.2': '인장 시험',
  '17.3': '경도',
  '17.4': '충격 · 파괴인성',
  '17.5': '피로 시험',
  '17.6': '고온 · 크리프',
  '17.7': '열 · 전기 물성',
  '17.8': '거칠기와 치수',
};

const KEY_OF_TERM = new Map(Object.entries(PROPERTY_TERM).map(([key, slug]) => [slug, key]));

export function measurementOfTerm(slug: string | undefined): PropertyMeasurement | null {
  const key = slug && KEY_OF_TERM.get(slug);
  return key ? PROPERTY_MEASUREMENT[key] ?? null : null;
}
