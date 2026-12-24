/*
 * R226e/D1 — golden-values 회귀. 인기·대표 합금의 표준 σy/UTS/밀도를 고정, 빌드 산출(materials.json)과 대조.
 *
 * A588 형 in-range 오염(σy 를 다른 합금 값으로 오기 — anomaly 검출은 통과) 방어. bound 는 표준값 중심 ±수%
 * (정상 조건 변동은 허용, 그러나 다른 합금 값으로 바뀌는 gross 오류는 검출). 조건별 편차는 ht 로 좁힘.
 * client/public/materials.json 은 CI 가 test 전 build:data 로 생성(ci.yml).
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const all: any[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'client', 'public', 'materials.json'), 'utf8'));
const V = (m: any, k: string) => m.ranges?.[k]?.typical;

/* y=항복 · u=인장 · d=밀도 · e=탄성계수 · el=연신율(W2-2 추가 — 조건별 연성 오염 검출) · yMax=최소 상한 */
type G = { name: string; ht?: string; y?: [number, number]; u?: [number, number]; d?: [number, number]; e?: [number, number]; el?: [number, number]; yMax?: number };
const GOLDEN: G[] = [
  { name: 'A588 Grade A', y: [330, 360], u: [475, 510], d: [7.75, 7.95] },   // ← A588 오염 방어 (σy 250 오기 재발 차단)
  { name: 'ASTM A36', y: [235, 270], d: [7.75, 7.95] },
  { name: 'ASTM A572 Grade 50', y: [335, 360] },
  { name: 'A516 Grade 70', y: [250, 275], u: [478, 510] },
  { name: 'AA 6061', ht: 'T6', y: [260, 290], u: [298, 325], d: [2.65, 2.75] },
  { name: 'AA 7075', ht: 'T6', y: [470, 540], u: [545, 600] },
  { name: 'AA 2024 ', ht: 'T3', y: [325, 360], u: [465, 500], d: [2.72, 2.85] },
  { name: 'AA 5052', ht: 'Anneal', y: [75, 110], u: [180, 215] },
  { name: 'Ti-6Al-4V (Grade 5)', ht: 'Anneal', y: [850, 1050], d: [4.35, 4.5] },   // A3 Ti: '(Gr5)' 중복 base 제거 → 표기 변형 예외 소멸
  /* A3 스테인리스(2026-09-29): 구 밴드는 ASTM A240/A564 **최소값**(304·316 205/515 · 17-4 H900 1170/1310) 중심이었다 —
     generic 행이 최소값을 대표값 칸에 싣고 있었기 때문. 제조사 대표값(CLF 304 290/655 · CLF 316 290/627 · Carpenter Custom 630 H900
     1262/1365)으로 재캘리브레이션. 최소값은 min_spec 축으로 따로 병기된다. */
  { name: 'AISI 304 ', ht: 'Anneal', y: [270, 310], u: [620, 690], d: [7.9, 8.05] },
  { name: 'AISI 316 ', ht: 'Anneal', y: [270, 310], u: [600, 660] },
  { name: '17-4 PH', ht: 'H900', y: [1200, 1320], u: [1310, 1420], d: [7.7, 7.85] },
  { name: 'C11000', y: [55, 90], u: [200, 240], d: [8.85, 8.98] },
  { name: 'AISI 1045', y: [490, 570], d: [7.75, 7.95] },
  { name: 'Ti Grade 2 —', ht: 'Anneal', y: [310, 380], u: [440, 520], d: [4.4, 4.6] },   // A3 Ti: 구 밴드는 B265 최소값(275/345) 중심 — TIMET 50A 대표값(345/485)으로 재캘리브레이션
  { name: 'Inconel 718 ', d: [8.1, 8.3], yMax: 1000 },       // aged 조건 σy ≥ 1000 존재
  { name: 'Inconel 625', d: [8.35, 8.5] },
  { name: 'Maraging 300', d: [7.95, 8.2], yMax: 1700 },     // aged 조건 σy ≥ 1700 존재

  // ── R226e 확장 (18 → 51): 표준 앵커 — 철강(AISI/ASTM)·Al(AA temper)·Ti(ASTM grade)·Ni(AMS)·Mg·주조·AM vendor ──
  { name: 'AISI 1018', y: [340, 400], u: [415, 470], d: [7.8, 7.9] },            // cold drawn 370/440
  { name: '42CrMo4', ht: 'Quench', y: [620, 820], u: [880, 1100] },              // 4140 Q&T
  /* A3 철강 reference 2027Q3 재캘리브레이션 — 구 밴드(820~1000 / 960~1130)는 저장 오류값 "Q+T 550°C 900/1050" 기준이었다.
     원전: Modern Steels 4340 1 in. 봉 1000 F(540°C) 뜨임 1145/1207 · Shigley A-21 540°C 1080/1170. */
  { name: 'SNCM439', y: [1050, 1200], u: [1140, 1260] },                          // 4340 Q&T 540°C
  /* A3 스테인리스(2026-09-29) — 구 밴드는 A240 최소값(170/485) 중심. CLF 판재 대표값(304L 276/655 · 316/316L 290/627 · 321 241/586)으로.
     SS410 은 소둔 행이 AISI 410 소둔과 중복이라 제거돼 649°C 뜨임 행(Carpenter 3/4 in. 봉 621/752)을 앵커로 쓴다. */
  { name: 'AISI 304L ', ht: 'Anneal', y: [255, 300], u: [620, 690] },             // CLF 304L 276/655 (min 170/485)
  { name: 'AISI 316L (Wrought)', ht: 'Anneal', y: [270, 310], u: [600, 660] },    // CLF 316/316L 290/627 (min 170/485)
  { name: 'AISI 321', ht: 'Anneal', y: [225, 260], u: [560, 620] },               // CLF 321 241/586
  { name: 'AISI 310', ht: 'Anneal', y: [185, 260], u: [485, 600] },
  { name: 'SS410', y: [590, 650], u: [720, 790] },                                // Q+T 982°C + 649°C 621/752
  { name: 'AISI 304 — 1/2 Hard', y: [700, 800], u: [1050, 1200] },                // R226n — 냉간가공 temper 를 R199 clobber 회귀로부터 고정 (Granta/A666)
  { name: 'AISI 304 — 1/4 Hard', y: [560, 660], u: [880, 1000] },
  { name: '17-7 PH', y: [1350, 1620], u: [1550, 1750] },                          // RH950/CH900 급
  { name: 'AA 1100', ht: 'Anneal', y: [25, 45], u: [75, 100], d: [2.69, 2.73] },  // O 34/90
  { name: 'AA 5052', ht: 'H32', y: [170, 215], u: [215, 250] },
  { name: 'AA 5083', ht: 'H116', y: [205, 245], u: [290, 330], d: [2.6, 2.7] },
  { name: 'AA 6063', ht: 'T6', y: [195, 235], u: [225, 260] },
  { name: 'AA 2014', ht: 'T6', y: [390, 445], u: [455, 510] },
  { name: 'AA 2219', ht: 'T87', y: [365, 420], u: [445, 500] },
  { name: 'AA 7050', ht: 'T7451', y: [440, 500], u: [500, 560] },
  { name: 'Ti Grade 1', ht: 'Anneal', y: [200, 260], u: [320, 380], d: [4.48, 4.54] },   // A3 Ti: 구 밴드는 B265 최소값 중심 — TIMET 35A 대표값(220/345)
  { name: 'Ti Grade 9', y: [460, 560], u: [580, 680], d: [4.44, 4.52] },          // 3Al-2.5V ann
  { name: 'Ti-6Al-4V Grade 23 ELI', ht: 'Anneal', y: [760, 830], u: [830, 900] },   // A3 Ti: generic 'Ti Grade 23' 중복 base 제거 → ELI 소둔(AZoM/MatWeb 790/860)
  { name: 'Inconel 718 — Wrought, Aged (AMS 5662)', y: [1030, 1180], u: [1240, 1400] },   // AMS 5662 min 1034/1276 (A3 Ni: 구 'AMS 5662 STA spec' 중복 entry 제거)
  /* A3 Ni(2026-09-22) — Special Metals 718 bulletin Table 8 열간압연 바 5개 지름 평균. 두 표준 사이클을 분리해 고정:
     1750°F 어닐 + 1325/1150°F 시효(AMS 5662) 1196/1400 · 1950°F 어닐 + 1400/1200°F 시효(AMS 5664) 1082/1328. */
  { name: 'Inconel 718 — Solution 980°C + Double age', y: [1130, 1250], u: [1320, 1440], el: [17, 22] },
  { name: 'Inconel 718 — Solution 1065°C + Double age', y: [1040, 1140], u: [1290, 1350], el: [20, 24] },
  { name: 'Inconel 718 — Solution treated (1065°C', y: [330, 380], u: [770, 830], el: [58, 64] },
  { name: 'Inconel 751', y: [930, 1020], u: [1250, 1370], el: [20, 25] },                  // Special Metals Table 3: 976/1310/22.5
  { name: 'Incoloy 925', y: [790, 870], u: [1100, 1200], el: [24, 30] },                   // SM Table 6 SA+aged round 832/1154/27
  { name: 'Inconel 783', y: [740, 820], u: [1140, 1250], el: [21, 27] },                   // SM Table 6 70°F 779/1194/24
  { name: 'GRX-810', ht: 'HIP', y: [490, 540], u: [810, 890], el: [40, 46] },              // Nature 2023 Ext. Data Table 1 HIP 515/848/43
  { name: 'Inconel 625 — Anneal', y: [410, 640], u: [820, 990] },                 // Gr1 min 414/827
  { name: 'Inconel 600', ht: 'Anneal', y: [200, 320], u: [540, 700], d: [8.4, 8.52] },
  { name: 'Monel 400', ht: 'Anneal', y: [200, 300], u: [500, 620], d: [8.75, 8.9] },
  { name: 'Hastelloy C-276', ht: 'Anneal', y: [320, 420], u: [740, 860], d: [8.85, 8.94] },
  { name: 'C17200', d: [8.2, 8.4], yMax: 950 },                                   // BeCu aged σy ≥ 950 존재
  { name: 'AZ31B', y: [160, 235], u: [235, 295], d: [1.74, 1.81] },
  { name: 'AZ91D', y: [130, 170], u: [200, 245], d: [1.78, 1.84] },
  { name: 'A356', ht: 'T6', y: [175, 230], u: [250, 300], d: [2.65, 2.72] },      // min 186/262
  { name: 'CF8 ', y: [190, 260], u: [460, 560], d: [7.7, 7.8] },                  // SFSA 대표값 255/531 (A351 min 205/485)
  { name: 'WCB ', y: [235, 290], u: [480, 600] },                                 // A216 min 250/485-655
  { name: 'AlSi10Mg', ht: 'As-built', y: [210, 290], u: [380, 480], d: [2.6, 2.72] },
  { name: 'AISI 316L (AM)', ht: 'As-built', y: [440, 600], u: [540, 720] },
  { name: 'H13', ht: 'Harden', y: [1250, 1550], u: [1420, 1750] },                // 44-48 HRC Q&T

  // ── R226g tranche 3 (51 → 89): 탄소강 어닐드 사다리·Ni 초합금·Cu 계열·폴리머(밀도 앵커)·세라믹(ρ/E 앵커) ──
  /* 'AISI 1010' / 'AISI 1025' 의 Anneal 앵커는 A3 철강 2027Q3 에서 삭제했다. bound 자체가 DB 의 합성값
     (158.4/281.6 · 198/303.6)에 맞춰 잡혀 있었고, 두 강종은 Modern Steels 데이터 페이지에도 ASM 탄소강
     대표물성 표(1015~1144)에도 소둔행이 없다 — 대조할 표준값이 없어 앵커가 성립하지 않는다. entry 는 제거. */
  { name: 'AISI 1015', ht: 'Anneal', y: [255, 315], u: [345, 430] },   // R226l 재캘리브레이션 — 구 bound 는 오염값(167/286) 기준. ASM annealed 284/386 + Granta MI 255~315/345~430
  /* 재캘리브레이션 — 구 bound(200~280 / 300~400)는 DB 의 합성 오염값 기준이었다.
     사다리에 물리 모순이 있어서 드러났다: 1015 소둔 UTS 345~430 인데 1030 이 300~400 이면
     탄소가 두 배인 강이 더 약하다는 뜻이 된다. 1015 는 R226l 에서 재보정했는데 1030 은 빠졌다.
     실제: YS 305~375 · TS 410~515 · El 25~38% · 120~145 HV (MatWeb 845°C 로냉 어닐 · Modulus Metal). */
  { name: 'AISI 1030', ht: 'Anneal', y: [305, 375], u: [410, 515] },
  { name: 'AISI 1050', ht: 'Anneal', y: [280, 400], u: [490, 660] },
  { name: 'AISI 1080', ht: 'Anneal', y: [350, 560], u: [580, 770] },              // 펄라이트강 소스 산포 커버
  { name: 'AISI 1095', ht: 'Anneal', y: [380, 600], u: [640, 840] },
  { name: 'AISI 8620', ht: 'Anneal', y: [310, 400], u: [480, 600] },
  /* A3 철강 reference 2027Q3 재캘리브레이션 — 구 인장 밴드(560~700)는 저장 오류값(소둔 UTS 620)에 맞춰져 있었다.
     원전: Modern Steels E9310 소둔 1550 F, 1 in. 봉 440/820 · 17.3% · HB 241. */
  { name: 'AISI 9310', y: [400, 480], u: [760, 880] },
  { name: 'HY-80', y: [530, 620], u: [620, 760] },                                // MIL-S-16216 YS min 550
  { name: 'AISI 347', ht: 'Anneal', y: [235, 275], u: [590, 650] },               // A3 스테인리스: Carpenter 347 봉 255/621 (구 밴드는 A240 최소 중심)
  { name: 'SS420', ht: 'Q+T', y: [1400, 1560], u: [1650, 1800] },                 // Carpenter 1038°C OQ + 204°C 1482/1724 (150°C 행은 원전 없음 — 제거)
  { name: 'PH13-8', y: [1350, 1480], u: [1450, 1590] },                           // H950 1410/1520
  { name: 'AA 6082', ht: 'T6', y: [235, 290], u: [280, 330] },
  { name: 'AA 7475', ht: 'T7351', y: [370, 460], u: [440, 530] },
  { name: 'Waspaloy', ht: 'aged', y: [730, 880], u: [1180, 1380] },
  { name: 'Hastelloy X', ht: 'Anneal', y: [280, 400], u: [650, 800], d: [8.15, 8.3] },
  { name: 'Nimonic 80A', y: [560, 700], u: [900, 1100] },
  { name: 'Rene 41', y: [950, 1150], u: [1300, 1520] },
  { name: 'Incoloy 901', y: [800, 980], u: [1080, 1300] },
  { name: 'C36000', y: [270, 360], u: [340, 430], d: [8.4, 8.6] },                // free-cutting brass H02
  { name: 'C46400', y: [150, 220], u: [360, 450] },                               // naval brass ann
  { name: 'C63000', y: [320, 520], u: [660, 820] },                               // NAB
  { name: 'C93200', y: [110, 150], u: [215, 270], d: [8.85, 9.0] },               // SAE 660 125/240
  { name: 'C95400', y: [185, 260], u: [480, 590] },                               // B148 min 205/515
  { name: 'WE43', y: [145, 200], u: [220, 280], d: [1.8, 1.87] },
  { name: 'ZK60', ht: 'T5', y: [255, 320], u: [330, 380] },                       // ← 오염 교정 검증 (was 195/305)
  { name: 'Zircaloy-4', y: [480, 620], u: [620, 760], d: [6.5, 6.6] },            // CWSR 연료피복
  { name: 'Invar 36', y: [280, 420], u: [380, 500], d: [8.0, 8.2] },              // AM as-built
  { name: 'Molybdenum (Mo', y: [340, 470], u: [470, 590], d: [10.1, 10.3] },
  { name: 'PEEK —', ht: 'As-supplied', y: [80, 105], u: [90, 115], d: [1.28, 1.34] },
  { name: 'Polycarbonate', y: [55, 70], u: [60, 78], d: [1.18, 1.22] },
  { name: 'PTFE', y: [8, 16], u: [18, 36], d: [2.1, 2.25] },
  { name: 'Acetal (POM)', y: [58, 75], u: [62, 82], d: [1.39, 1.44] },
  { name: 'PEI', ht: 'As-supplied', y: [90, 112], u: [98, 118], d: [1.25, 1.29] },
  { name: 'Silicon Carbide', d: [3.0, 3.22], e: [370, 460] },
  { name: 'Silicon Nitride', d: [3.15, 3.35], e: [290, 330] },
  { name: 'Zirconia (Y-TZP', d: [5.95, 6.15], e: [195, 215] },
  { name: 'Tungsten Carbide (WC-Co', d: [14.5, 15.3], e: [580, 660] },

  /* ── H6 W2-2 tranche 4 (89 → 114) ──────────────────────────────────────────
   * 인기 상위인데 앵커가 없던 base. 이번 확장이 **검증 스윕을 겸해** 오염 3종을 잡았다:
   *  (a) 냉간인발 6종 — annealed × 합성배율로 찍혀 "냉간가공인데 연신율 상승"(물리 위배)
   *  (b) 페라이트계 405·434 annealed — UTS 가 ASTM A240 최소 미달 (430 과 동일 오염값 242/365.2)
   *  (c) 고탄소 1080·1095 냉간인발 — 구상화+인발 실제값 대비 UTS 8~19% 과대
   * 아래 bound 는 전부 **표준·핸드북 출처**에서 온 값이며 DB 를 보고 정한 것이 아니다. */

  // 냉간인발 탄소강 사다리 (MakeItFrom ← ASM Specialty Handbook: Carbon and Alloy Steels)
  { name: 'AISI 1010', ht: 'Strain', y: [300, 360], u: [370, 430], el: [19, 25] },
  { name: 'AISI 1020', ht: 'Strain', y: [345, 410], u: [415, 490], el: [14, 20] },
  { name: 'AISI 1025', ht: 'Strain', y: [385, 450], u: [460, 530], el: [14, 20] },
  { name: 'AISI 1030', ht: 'Strain', y: [450, 525], u: [545, 630], el: [11, 17] },
  { name: 'AISI 1040', ht: 'Strain', y: [490, 570], u: [590, 690], el: [10, 16] },
  { name: 'AISI 1050', ht: 'Strain', y: [600, 700], u: [730, 840], el: [8, 14] },
  // 고탄소 = 구상화 어닐링 후 냉간인발(펄라이트로는 인발 불가)
  { name: 'AISI 1080', ht: 'Strain', y: [540, 640], u: [710, 830], el: [9, 14] },
  { name: 'AISI 1095', ht: 'Strain', y: [540, 640], u: [710, 830], el: [9, 14] },

  // 페라이트계 스테인리스 — ASTM A240 최소 위 typical (min 미달 오염 재발 차단)
  { name: 'AISI 405', ht: 'Anneal', y: [200, 320], u: [420, 500], el: [20, 30] },     // A240 min 170/415
  { name: 'AISI 434 —', ht: 'Anneal', y: [280, 450], u: [455, 560], el: [25, 35] },     // A240 min 240/450
  { name: 'AISI 302', y: [205, 280], u: [515, 640], d: [7.85, 7.95] },               // A240 min 205/515
  { name: 'AISI 430', ht: 'Anneal', y: [270, 390], u: [455, 530], el: [22, 32] },     // A240 min 205/450 (교정 회귀 고정)

  // 구리 합금 — ASTM B36/B122/B152 템퍼 사다리
  { name: 'OFE Copper C10100', ht: 'Anneal', y: [55, 90], u: [200, 245], d: [8.9, 8.98] },
  { name: 'C21000', ht: 'Anneal', y: [60, 100], u: [220, 260], d: [8.8, 8.92] },
  { name: 'C21000', ht: 'H (Full', y: [310, 370], u: [355, 405] },
  { name: 'C75200', ht: 'Anneal', y: [140, 200], u: [380, 440], d: [8.65, 8.8] },
  { name: 'C75200', ht: 'H (Full', y: [500, 580], u: [570, 640] },

  /* W2-5(A3) Cu 족보 re-verify — copper.org(CDA) 대조로 잡은 오염을 앵커로 고정.
   * 어닐드 구리합금은 **연신율이 크다**는 것이 핵심 성질이라 el 앵커가 검출력을 갖는다. */
  { name: 'C26000', ht: 'Anneal', y: [85, 130], u: [300, 345], el: [55, 68] },   // OS050 103/324/62 — 세 템퍼 혼합 오염 차단
  { name: 'C17200 —', ht: 'Anneal', y: [130, 200], u: [440, 520], el: [30, 45], d: [8.2, 8.32] },  // TB00 — 시효값(1100/1300) 오기 차단
  { name: 'Phosphor Bronze C51000', y: [120, 165], u: [315, 360], el: [48, 66] },  // OS035 138/338/58
  { name: 'C95400 Aluminum Bronze', y: [195, 260], u: [505, 600], el: [10, 16] },  // B148 M01 min 207/517
  { name: 'Copper (Pure, C11000)', ht: 'Anneal', y: [55, 90], u: [200, 245], el: [40, 52], d: [8.9, 8.98] },

  // 고인기 금속 잔여
  { name: 'AISI 52100', y: [1600, 1900], u: [1900, 2200], d: [7.75, 7.9] },          // 경화 60 HRC 급
  { name: 'AISI 410', ht: 'Anneal', y: [250, 330], u: [480, 560], d: [7.7, 7.8] },   // A240 min 205/450
  { name: 'P20 mold steel', y: [800, 950], u: [950, 1100], d: [7.8, 7.9] },          // 프리하든 30-34 HRC
  { name: 'CoCrMo (ASTM F75)', y: [450, 620], u: [655, 1000], d: [8.2, 8.4] },       // F75 주조 min 450/655
  { name: 'Maraging C300', y: [1750, 2000], u: [1850, 2050], d: [7.95, 8.1] },       // 18Ni-300 시효

  // 폴리머 — 밀도는 재료 상수라 오염 검출력이 높다 (ISO 1183) + σy 는 ISO 527 datasheet 밴드
  { name: 'PC Standard MW', y: [55, 72], u: [60, 78], d: [1.18, 1.22] },
  { name: 'Nylon 66 —', y: [60, 90], u: [70, 95], d: [1.12, 1.16] },
  { name: 'PMMA Cast acrylic', y: [65, 82], u: [65, 85], d: [1.17, 1.21] },
  { name: 'PVC Rigid (uPVC)', y: [40, 55], u: [40, 58], d: [1.36, 1.45] },
  { name: 'POM Homopolymer', y: [60, 75], u: [62, 80], d: [1.39, 1.44] },
  { name: 'PET Semi-Crystalline', y: [55, 80], u: [60, 85], d: [1.33, 1.41] },
];

describe('golden-values 회귀 (D1) — 표준값 대조', () => {
  for (const g of GOLDEN) {
    it(`${g.name.trim()}${g.ht ? ' [' + g.ht + ']' : ''}`, () => {
      const matches = all.filter((m) => (m.name || '').includes(g.name) && (!g.ht || (m.heat_treatment || '').toLowerCase().includes(g.ht.toLowerCase())));
      expect(matches.length, `${g.name} 매칭 entry`).toBeGreaterThan(0);
      const inR = (v: any, r?: [number, number]) => !r || (typeof v === 'number' && v >= r[0] && v <= r[1]);
      if (g.y || g.u || g.d || g.e || g.el) {
        const ok = matches.some((m) => inR(V(m, 'yield_strength'), g.y) && inR(V(m, 'uts'), g.u) && inR(V(m, 'density'), g.d) && inR(V(m, 'modulus'), g.e) && inR(V(m, 'elongation'), g.el));
        const seen = matches.slice(0, 3).map((m) => `σy${V(m, 'yield_strength')}/uts${V(m, 'uts')}/ρ${V(m, 'density')}/E${V(m, 'modulus')}/El${V(m, 'elongation')}`).join(' , ');
        expect(ok, `${g.name}: 표준 범위 만족 조건 없음 (실제 ${seen})`).toBe(true);
      }
      if (g.yMax != null) {
        const maxY = Math.max(...matches.map((m) => V(m, 'yield_strength') || 0));
        expect(maxY, `${g.name}: max σy`).toBeGreaterThanOrEqual(g.yMax);
      }

    });
  }
});

/*
 * W2 재점검 — 앵커 **정밀도** 게이트. 위 회귀는 `.some()`(한 조건만 범위에 들면 통과)이라,
 * 앵커가 다른 합금까지 잡으면 **그 합금이 대신 통과시켜** 정작 대상의 오염을 못 잡는다.
 * 실사고: 'AISI 434'→AISI 4340 · 'Ti-6Al-4V'→Grade 23 ELI/Cast · 'Inconel 718'→718Plus ·
 *        'AISI 304L'→304LN · 'Molybdenum'→Mo-41Re · 'PEEK'→PEEK GF30 · 'Nylon 66'→GF30.
 * 규칙: 앵커 하나가 잡는 base 는 하나여야 한다. 같은 합금의 표기·등급 변형만 예외.
 */
describe('golden 앵커 정밀도 — 한 앵커 = 한 합금 (검출력 상실 차단)', () => {
  const SAME_ALLOY: Record<string, string> = {
    'C17200': 'C17200 표기 변형(단독 vs Beryllium Copper 접두) — 동일 합금, yMax 는 시효 조건이 만족',
    'H13': 'LPBF H13 과 단조 H13 Tool Steel 의 Hardened + Tempered — 동일 합금, 둘 다 앵커 범위 안',
    'Invar 36': 'Invar 36 표기 변형(Fe-36Ni vs FeNi36) — 동일 합금',
    'Silicon Carbide': 'SiC 소결법 변형(sintered · reaction-bonded) — 동일 재료, ρ/E 앵커는 공통',
    'Silicon Nitride': 'Si₃N₄ 소결법 변형(HIP · sintered) — 동일 재료',
    'Tungsten Carbide (WC-Co': 'WC-Co 바인더 함량 변형(6% · 12%) — 동일 재료계, ρ 앵커는 6% 가 만족',
    'AISI 304L ': '304L 표기 변형(— · / STS304L) — 동일 합금. 304LN 은 후행 공백으로 배제됨 (A3 스테인리스: (Wrought)·STS304 ULC 중복 base 제거)',
  };
  const baseOf = (m: any) => (m.name || '').split('—')[0].trim();

  it('앵커가 둘 이상의 base 를 잡으면 SAME_ALLOY 에 사유가 있어야 한다', () => {
    const bad: string[] = [];
    for (const g of GOLDEN) {
      const ms = all.filter((m) => (m.name || '').includes(g.name) && (!g.ht || (m.heat_treatment || '').toLowerCase().includes(g.ht.toLowerCase())));
      const bases = [...new Set(ms.map(baseOf))];
      if (bases.length > 1 && !SAME_ALLOY[g.name]) {
        bad.push(`"${g.name}"${g.ht ? ` [${g.ht}]` : ''} → ${bases.length} base: ${bases.join(' | ')}`);
      }
    }
    expect(bad, `앵커가 여러 합금을 잡는다 — 이름을 좁히거나(예 'AISI 434 —'), 같은 합금의 변형이면 SAME_ALLOY 에 사유 등재:\n${bad.join('\n')}`).toEqual([]);
  });

  it('SAME_ALLOY 예외는 stale 하지 않다', () => {
    const stale: string[] = [];
    for (const [name, why] of Object.entries(SAME_ALLOY)) {
      const g = GOLDEN.find((x) => x.name === name);
      if (!g) { stale.push(`${name}: 앵커가 없음`); continue; }
      const ms = all.filter((m) => (m.name || '').includes(g.name) && (!g.ht || (m.heat_treatment || '').toLowerCase().includes(g.ht.toLowerCase())));
      if (new Set(ms.map(baseOf)).size <= 1) stale.push(`${name}: 더는 다중 매칭 아님 — 예외 삭제 가능`);
      expect(why.length, `${name}: 사유가 너무 짧다`).toBeGreaterThan(10);
    }
    expect(stale, stale.join('\n')).toEqual([]);
  });
});
