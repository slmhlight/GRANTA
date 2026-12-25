/*
 * Guide 페이지의 모든 SVG 다이어그램 — 시나리오 도식·단면·보 케이스·큰 교육용 도식·아이콘.
 * Guide.tsx 가 너무 커서 분리. 시각 자료 위주이므로 한 파일에 묶음 (전부 export, named import 로 사용).
 */

import { useL } from '@/lib/i18n';

/** 사례 카드 그림은 탐색기의 영어 화면에도 나온다. */
const Txt = ({ ko, en }: { ko: string; en: string }) => <>{useL()(ko, en)}</>;

const stroke = 'stroke-foreground/70';
const accent = 'stroke-accent';
const force = 'stroke-rose-500';

/* ─── 시나리오 도식 SVG 8종 (사례 카드용) ─────────────────────────────────── */

export const SvgBracket = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <g className={stroke} strokeWidth="1.2"><line x1="14" y1="8" x2="14" y2="82" /><line x1="10" y1="12" x2="14" y2="16" /><line x1="10" y1="22" x2="14" y2="26" /><line x1="10" y1="32" x2="14" y2="36" /><line x1="10" y1="42" x2="14" y2="46" /><line x1="10" y1="52" x2="14" y2="56" /><line x1="10" y1="62" x2="14" y2="66" /><line x1="10" y1="72" x2="14" y2="76" /></g>
    <path d="M 14 14 L 96 14 L 96 30 L 30 30 L 30 82 L 14 82 Z" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <g className={force} strokeWidth="2" fill="none"><line x1="86" y1="34" x2="86" y2="64" /><polyline points="80,58 86,68 92,58" /></g>
    <text x="90" y="50" fontSize="10" className="fill-rose-500 svg-text-bg-sm">F</text>
  </svg>
);
export const SvgManifold = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <path d="M 16 60 L 100 60 M 30 60 L 30 22 M 50 60 L 50 22 M 70 60 L 70 22 M 90 60 L 90 22" className={`fill-none ${accent}`} strokeWidth="3.5" strokeLinecap="round" />
    <g className={force} strokeWidth="1.5" fill="none"><path d="M 30 18 q 3 -4 6 0 t 6 0" /><path d="M 50 18 q 3 -4 6 0 t 6 0" /><path d="M 70 18 q 3 -4 6 0 t 6 0" /></g>
    <text x="10" y="80" fontSize="9" className="fill-rose-500 svg-text-bg-sm">~700°C</text>
  </svg>
);
export const SvgShaft = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <rect x="14" y="38" width="92" height="18" rx="2" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <g className={stroke} strokeWidth="1.5" fill="none"><rect x="22" y="32" width="10" height="30" /><rect x="88" y="32" width="10" height="30" /></g>
    <path d="M 60 30 a 14 14 0 1 1 -10 6" className={accent} strokeWidth="1.5" fill="none" />
    <polygon points="48,32 52,38 56,32" className="fill-accent" />
    <text x="14" y="80" fontSize="9" className="fill-rose-500 svg-text-bg-sm"><Txt ko="±σ 반복" en="cyclic ±σ" /></text>
  </svg>
);
export const SvgPrecision = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <rect x="22" y="36" width="60" height="32" rx="2" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <g className={force} strokeWidth="1.5" fill="none"><circle cx="98" cy="40" r="5" /><line x1="98" y1="45" x2="98" y2="64" /><circle cx="98" cy="64" r="3.5" className="fill-rose-500" /></g>
    <text x="89" y="80" fontSize="9" className="fill-rose-500 svg-text-bg-sm">ΔT</text>
    <g className={stroke} strokeWidth="1" fill="none"><line x1="22" y1="76" x2="82" y2="76" /><line x1="22" y1="73" x2="22" y2="79" /><line x1="82" y1="73" x2="82" y2="79" /></g>
    <text x="38" y="86" fontSize="8" className="fill-foreground/70 svg-text-bg-sm">ΔL ≈ 0</text>
  </svg>
);
export const SvgMarine = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <path d="M 6 28 q 6 -6 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0" className="stroke-sky-500" strokeWidth="1.5" fill="none" />
    <circle cx="60" cy="58" r="18" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <g className={accent} strokeWidth="1.5"><line x1="60" y1="40" x2="60" y2="76" /><line x1="42" y1="58" x2="78" y2="58" /><line x1="47" y1="45" x2="73" y2="71" /><line x1="73" y1="45" x2="47" y2="71" /></g>
    <text x="20" y="86" fontSize="8" className="fill-sky-600 svg-text-bg-sm">Cl⁻ · NaCl</text>
  </svg>
);
export const SvgLowcost = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <g className={`fill-accent/15 ${accent}`} strokeWidth="1.5">
      <rect x="10" y="20" width="32" height="18" rx="1.5" /><rect x="10" y="42" width="32" height="18" rx="1.5" /><rect x="10" y="64" width="32" height="18" rx="1.5" />
      <rect x="48" y="20" width="32" height="18" rx="1.5" /><rect x="48" y="42" width="32" height="18" rx="1.5" /><rect x="48" y="64" width="32" height="18" rx="1.5" />
    </g>
    <text x="92" y="46" fontSize="22" className="fill-emerald-600 svg-text-bg-sm" fontFamily="serif" fontWeight="bold">$</text>
    <text x="86" y="64" fontSize="8" className="fill-foreground/60 svg-text-bg-sm">×10⁵</text>
  </svg>
);
export const SvgSpring = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <path d="M 18 45 q 6 -18 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0" className={accent} strokeWidth="2.5" fill="none" />
    <line x1="14" y1="22" x2="14" y2="68" className={stroke} strokeWidth="2.5" />
    <line x1="106" y1="22" x2="106" y2="68" className={stroke} strokeWidth="2.5" />
    <g className={force} strokeWidth="1.5" fill="none"><line x1="6" y1="45" x2="14" y2="45" /><polyline points="8,42 4,45 8,48" /><line x1="106" y1="45" x2="114" y2="45" /><polyline points="112,42 116,45 112,48" /></g>
    <text x="44" y="82" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">σy² / E ↑</text>
  </svg>
);
export const SvgHeatsink = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    <g className={`fill-accent/20 ${accent}`} strokeWidth="1.2">
      <rect x="20" y="14" width="6" height="40" /><rect x="32" y="14" width="6" height="40" /><rect x="44" y="14" width="6" height="40" /><rect x="56" y="14" width="6" height="40" /><rect x="68" y="14" width="6" height="40" /><rect x="80" y="14" width="6" height="40" /><rect x="92" y="14" width="6" height="40" />
    </g>
    <rect x="14" y="54" width="92" height="10" className={`fill-accent/30 ${accent}`} strokeWidth="1.5" />
    <rect x="50" y="68" width="20" height="6" className="fill-rose-500/70" stroke="none" />
    <g className={force} strokeWidth="1.5" fill="none"><path d="M 36 12 q 2 -4 4 0 t 4 0" /><path d="M 58 8 q 2 -4 4 0 t 4 0" /><path d="M 78 12 q 2 -4 4 0 t 4 0" /></g>
  </svg>
);
/* 새 사례 (라운드 6) — wear/medical/cryogenic/electrical */
export const SvgWear = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 기어 한 쌍 — 마모/접촉의 대표 도식 */}
    <g className={`fill-accent/15 ${accent}`} strokeWidth="1.5">
      <circle cx="40" cy="48" r="20" />
      {Array.from({ length: 12 }).map((_, i) => { const a = (i * 30) * Math.PI / 180; return <rect key={i} x={40 + Math.cos(a) * 20 - 2} y={48 + Math.sin(a) * 20 - 2} width="4" height="4" transform={`rotate(${i * 30} ${40 + Math.cos(a) * 20} ${48 + Math.sin(a) * 20})`} />; })}
      <circle cx="40" cy="48" r="3" className="fill-accent" />
      <circle cx="85" cy="48" r="13" />
      {Array.from({ length: 8 }).map((_, i) => { const a = (i * 45) * Math.PI / 180; return <rect key={i} x={85 + Math.cos(a) * 13 - 1.5} y={48 + Math.sin(a) * 13 - 1.5} width="3" height="3" />; })}
      <circle cx="85" cy="48" r="2" className="fill-accent" />
    </g>
    <text x="14" y="80" fontSize="9" className="fill-rose-500 svg-text-bg-sm">Hertz · HV ↑</text>
  </svg>
);
export const SvgMedical = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 골절판 스크류 — 임플란트 대표 도식 */}
    <path d="M 18 24 Q 60 14 102 24 L 102 38 Q 60 30 18 38 Z" className={`fill-accent/15 ${accent}`} strokeWidth="1.5" />
    {[28, 50, 72, 94].map(x => <g key={x}><circle cx={x} cy={31} r={3} className="fill-background stroke-accent" strokeWidth="1.2" /><line x1={x} y1={34} x2={x} y2={64} className={accent} strokeWidth="2" /><polyline points={`${x - 3},60 ${x},66 ${x + 3},60`} className={accent} strokeWidth="1" fill="none" /></g>)}
    <text x="14" y="84" fontSize="8" className="fill-emerald-600 svg-text-bg-sm">Ti / CoCr / 316L</text>
  </svg>
);
export const SvgCryogenic = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* LNG 탱크 + 눈송이 (저온) */}
    <rect x="14" y="32" width="76" height="40" rx="6" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <rect x="14" y="32" width="76" height="40" rx="6" className="fill-sky-200/40" stroke="none" />
    <text x="22" y="56" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">LNG</text>
    <text x="22" y="68" fontSize="8" className="fill-sky-700 svg-text-bg-sm">−162°C</text>
    {/* 눈송이 */}
    <g className="stroke-sky-500" strokeWidth="1.3" fill="none">
      <line x1="102" y1="20" x2="102" y2="38" /><line x1="93" y1="29" x2="111" y2="29" />
      <line x1="95" y1="22" x2="109" y2="36" /><line x1="109" y1="22" x2="95" y2="36" />
    </g>
  </svg>
);
export const SvgElectrical = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 버스바 + 전류 + 번개 표시 */}
    <rect x="16" y="38" width="78" height="14" className={`fill-amber-300/40 ${accent}`} strokeWidth="1.5" />
    <line x1="10" y1="45" x2="98" y2="45" className="stroke-accent" strokeWidth="0.8" strokeDasharray="3 2" />
    <text x="16" y="31" fontSize="9" className="fill-foreground/80 svg-text-bg-sm">Cu 100A</text>
    {/* 번개 */}
    <path d="M 100 18 L 92 38 L 100 38 L 96 58 L 110 32 L 102 32 L 108 18 Z" className="fill-amber-500" stroke="none" />
    <text x="14" y="80" fontSize="9" className="fill-rose-500 svg-text-bg-sm">I²R · ΔT</text>
  </svg>
);
/* 라운드 7 추가: 압력용기·기어·체결구·금형 */
export const SvgPressureVesselSmall = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 원통형 압력용기 (양 끝 반구) + 내부압 화살표 */}
    <path d="M 30 30 a 15 15 0 0 0 0 30 L 90 60 a 15 15 0 0 0 0 -30 Z" className={`fill-accent/15 ${accent}`} strokeWidth="2" />
    <g className={force} strokeWidth="1.5" fill="none">
      <line x1="51" y1="41" x2="44" y2="35" /><polyline points="44,39 44,35 48,35" />
      <line x1="69" y1="41" x2="76" y2="35" /><polyline points="72,35 76,35 76,39" />
      <line x1="51" y1="49" x2="44" y2="55" /><polyline points="44,51 44,55 48,55" />
      <line x1="69" y1="49" x2="76" y2="55" /><polyline points="72,55 76,55 76,51" />
    </g>
    <text x="60" y="48.5" fontSize="10" textAnchor="middle" className="fill-rose-500 font-bold svg-text-bg-sm">P</text>
    <text x="12" y="80" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">σ_h = PD/2t</text>
  </svg>
);
export const SvgGear = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 큰 기어 (12 톱니) + 토크 화살 */}
    <g className={`fill-accent/15 ${accent}`} strokeWidth="1.5">
      <circle cx="60" cy="48" r="26" />
      {Array.from({ length: 14 }).map((_, i) => { const a = (i * 360 / 14) * Math.PI / 180; const cx = 60 + Math.cos(a) * 28; const cy = 48 + Math.sin(a) * 28; return <rect key={i} x={cx - 2} y={cy - 2} width="4" height="4" transform={`rotate(${i * 360 / 14} ${cx} ${cy})`} />; })}
      <circle cx="60" cy="48" r="4" className="fill-accent" />
    </g>
    {/* 회전 화살 */}
    <path d="M 78 38 a 22 22 0 1 1 -6 -22" className={force} strokeWidth="1.6" fill="none" />
    <polygon points="74,16 78,12 80,18" className="fill-rose-500" />
    <text x="14" y="87" fontSize="9" className="fill-rose-500 svg-text-bg-sm">T · F_t</text>
  </svg>
);
export const SvgFastener = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 헥스 볼트 + 나사산 */}
    <polygon points="20,28 36,18 52,28 52,46 36,56 20,46" className={`fill-accent/20 ${accent}`} strokeWidth="1.6" />
    <line x1="36" y1="56" x2="36" y2="74" className={accent} strokeWidth="3" />
    {/* 나사산 */}
    <g className={accent} strokeWidth="1.2" fill="none">
      <line x1="28" y1="58" x2="44" y2="58" /><line x1="28" y1="62" x2="44" y2="62" /><line x1="28" y1="66" x2="44" y2="66" /><line x1="28" y1="70" x2="44" y2="70" />
    </g>
    {/* 너트 */}
    <polygon points="68,52 80,46 92,52 92,62 80,68 68,62" className={`fill-foreground/10 ${stroke}`} strokeWidth="1.5" />
    <circle cx="80" cy="57" r="5" className="fill-background" stroke="none" />
    <text x="14" y="84" fontSize="9" className="fill-foreground/70 svg-text-bg-sm"><Txt ko="UTS · σy · 등급" en="UTS · σy · grade" /></text>
  </svg>
);
export const SvgDieMold = () => (
  <svg viewBox="0 0 120 90" className="w-full h-full">
    {/* 상하 다이 + 캐비티 (사출 금형 도식) */}
    <rect x="14" y="18" width="92" height="22" className={`fill-foreground/15 ${stroke}`} strokeWidth="1.5" />
    <path d="M 36 40 L 36 52 L 50 60 L 70 60 L 84 52 L 84 40" className="fill-rose-100/60 stroke-rose-500" strokeWidth="1.5" />
    <rect x="14" y="60" width="92" height="22" className={`fill-foreground/15 ${stroke}`} strokeWidth="1.5" />
    {/* 분할선 */}
    <line x1="14" y1="50" x2="106" y2="50" strokeDasharray="3 2" className="stroke-accent/60" strokeWidth="1" />
    <text x="60" y="14" textAnchor="middle" fontSize="8" className="fill-foreground/70 svg-text-bg-sm"><Txt ko="HV ≥ 600 · 인성" en="HV ≥ 600 · toughness" /></text>
  </svg>
);

/* ─── 단면 형상 SVG (Chapter 6 카드) ─────────────────────────────────────── */
export const SvgRect = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <rect x="22" y="10" width="46" height="60" className="fill-accent/15 stroke-accent" strokeWidth="2"/>
    <line x1="14" y1="40" x2="76" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="11" className="fill-foreground/70 svg-text-bg-sm">b</text>
    <text x="79" y="44" fontSize="11" className="fill-foreground/70 svg-text-bg-sm">h</text>
  </svg>
);
export const SvgSquare = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <rect x="24" y="14" width="42" height="52" className="fill-accent/15 stroke-accent" strokeWidth="2"/>
    <line x1="16" y1="40" x2="74" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="11" className="fill-foreground/70 svg-text-bg-sm">a</text>
  </svg>
);
export const SvgCircle = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <circle cx="45" cy="40" r="26" className="fill-accent/15 stroke-accent" strokeWidth="2"/>
    <line x1="14" y1="40" x2="76" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="11" className="fill-foreground/70 svg-text-bg-sm">d</text>
  </svg>
);
export const SvgBox = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <rect x="16" y="10" width="58" height="60" className="fill-accent/15 stroke-accent" strokeWidth="2"/>
    <rect x="30" y="22" width="30" height="36" className="fill-background stroke-accent" strokeWidth="1.5"/>
    <line x1="10" y1="40" x2="80" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="10" className="fill-foreground/70 svg-text-bg-sm">B,b</text>
  </svg>
);
export const SvgTube = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <circle cx="45" cy="40" r="28" className="fill-accent/15 stroke-accent" strokeWidth="2"/>
    <circle cx="45" cy="40" r="16" className="fill-background stroke-accent" strokeWidth="1.5"/>
    <line x1="12" y1="40" x2="78" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="10" className="fill-foreground/70 svg-text-bg-sm">D,d</text>
  </svg>
);
export const SvgIBeam = () => (
  <svg viewBox="0 0 90 88" className="w-full h-full">
    <g className="fill-accent/15 stroke-accent" strokeWidth="1.6">
      <rect x="14" y="12" width="62" height="10"/>
      <rect x="40" y="22" width="10" height="36"/>
      <rect x="14" y="58" width="62" height="10"/>
    </g>
    <line x1="8" y1="40" x2="82" y2="40" strokeDasharray="3 2" className="stroke-foreground/40"/>
    <text x="45" y="84" textAnchor="middle" fontSize="10" className="fill-foreground/70 svg-text-bg-sm">I-빔</text>
  </svg>
);

/* ─── 보 케이스 SVG 헬퍼 ─────────────────────────────────────────────────── */
const wallHatch = (x: number) => (
  <g className={stroke} strokeWidth="1">
    <line x1={x} y1={12} x2={x} y2={60}/>
    {[16,24,32,40,48,56].map(y => <line key={y} x1={x-4} y1={y-2} x2={x} y2={y+2}/>)}
  </g>
);
const wallHatchR = (x: number) => (
  <g className={stroke} strokeWidth="1">
    <line x1={x} y1={12} x2={x} y2={60}/>
    {[16,24,32,40,48,56].map(y => <line key={y} x1={x} y1={y-2} x2={x+4} y2={y+2}/>)}
  </g>
);
const udl = (x1: number, x2: number) => (
  <g className={force} strokeWidth="1.5" fill="none">
    {Array.from({length: Math.floor((x2-x1)/14)+1}, (_,i)=>x1+8+i*14).filter(x=>x<x2-4).map(x => (
      <g key={x}><line x1={x} y1={14} x2={x} y2={28}/><polyline points={`${x-2},26 ${x},30 ${x+2},26`}/></g>
    ))}
  </g>
);

/* 좌굴 다이어그램 (Chapter 8) */
export const SvgColumn = () => (
  <svg viewBox="0 0 120 100" className="w-full h-full">
    <g className={stroke} strokeWidth="1"><line x1="20" y1="88" x2="100" y2="88"/>{[24,34,44,54,64,74,84].map(x => <line key={x} x1={x} y1={88} x2={x-4} y2={96}/>)}</g>
    <rect x="55" y="18" width="10" height="70" className={`fill-accent/15 ${accent}`} strokeWidth="2"/>
    <g className={force} strokeWidth="2.4" fill="none"><line x1="60" y1="4" x2="60" y2="18"/><polyline points="55,14 60,20 65,14"/></g>
    <text x="42" y="14" fontSize="12" className="fill-rose-500 svg-text-bg-sm">P</text>
  </svg>
);

/* ─── 큰 교육용 도식 (Chapter 인트로용) ─────────────────────────────────── */

/** R188 — viewBox height 200 → 215 (연신율 label y=200 잘림 fix). */
export const SvgStressStrain = () => (
  <svg viewBox="0 0 320 215" className="w-full h-full">
    <g className="stroke-foreground/80" strokeWidth="1.5" fill="none">
      <line x1="40" y1="20" x2="40" y2="180" />
      <line x1="40" y1="180" x2="300" y2="180" />
      <polyline points="36,28 40,18 44,28" />
      <polyline points="292,176 302,180 292,184" />
    </g>
    <text x="28" y="24" textAnchor="end" fontSize="11" className="fill-foreground font-semibold">σ</text>
    <text x="305" y="184" fontSize="11" className="fill-foreground font-semibold">ε</text>
    <line x1="40" y1="70" x2="100" y2="70" className="stroke-emerald-600" strokeDasharray="3 2" strokeWidth="1.2" />
    <line x1="100" y1="70" x2="100" y2="180" className="stroke-emerald-600" strokeDasharray="3 2" strokeWidth="1.2" />
    <line x1="40" y1="40" x2="220" y2="40" className="stroke-violet-600" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 40 180 L 100 70 Q 115 60 145 60 Q 195 65 220 40 Q 245 40 260 130" fill="none" className="stroke-accent" strokeWidth="2.6" />
    <g className="stroke-rose-500" strokeWidth="2"><line x1="255" y1="125" x2="265" y2="135" /><line x1="265" y1="125" x2="255" y2="135" /></g>
    <text x="260" y="150" textAnchor="middle" fontSize="10" className="fill-rose-500">파단</text>
    <circle cx="100" cy="70" r="3.5" className="fill-emerald-600" />
    <text x="35" y="74" textAnchor="end" fontSize="11" className="fill-emerald-600 font-bold">σy</text>
    <circle cx="220" cy="40" r="3.5" className="fill-violet-600" />
    <text x="35" y="44" textAnchor="end" fontSize="11" className="fill-violet-600 font-bold">UTS</text>
    {/* 기울기 삼각형 — 이름은 곡선 밖에 두고 선으로 잇는다 */}
    <path d="M 60 143.3 H 84 V 99.3" fill="none" className="stroke-amber-600" strokeWidth="1.4" />
    <line x1="86" y1="122" x2="106" y2="122" className="stroke-amber-600" strokeWidth="0.8" />
    <text x="109" y="126" fontSize="10" className="fill-amber-600 font-semibold">E = 기울기 (강성)</text>
    <g className="stroke-sky-500" strokeWidth="1.2" fill="none">
      <line x1="40" y1="192" x2="260" y2="192" />
      <polyline points="44,189 40,192 44,195" />
      <polyline points="256,189 260,192 256,195" />
    </g>
    <text x="150" y="208" textAnchor="middle" fontSize="10" className="fill-sky-600 font-semibold">연신율 (파단 변형률)</text>
    <text x="76" y="172" textAnchor="middle" fontSize="9" className="fill-foreground/60">탄성</text>
    <text x="112" y="80" fontSize="9" className="fill-foreground/60">소성(가공경화)</text>
    <text x="254" y="64" fontSize="9" className="fill-foreground/60">네킹</text>
  </svg>
);

/* R190 — viewBox 180→200, σ_max label 사각형 outside, formula 2 줄. */
export const SvgBendingStress = () => (
  <svg viewBox="0 0 320 200" className="w-full h-full">
    <text x="6" y="14" fontSize="10" className="fill-foreground/70 font-semibold svg-text-bg-sm">① 굽힘 받은 보</text>
    <path d="M 10 50 Q 80 90 150 50" fill="none" className="stroke-accent" strokeWidth="2.2" />
    <path d="M 10 70 Q 80 110 150 70" fill="none" className="stroke-accent/50" strokeWidth="2" strokeDasharray="3 2" />
    <path d="M 14 38 a 8 8 0 1 1 0 16" fill="none" className="stroke-foreground/70" strokeWidth="1.3" />
    <polygon points="13,38 18,38 16,33" className="fill-foreground/70" />
    <path d="M 146 38 a 8 8 0 1 0 0 16" fill="none" className="stroke-foreground/70" strokeWidth="1.3" />
    <polygon points="146,38 142,38 144,33" className="fill-foreground/70" />
    <text x="20" y="34" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">M</text>
    <text x="138" y="34" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">M</text>
    <text x="172" y="14" fontSize="10" className="fill-foreground/70 font-semibold svg-text-bg-sm">② 단면 + 응력 분포</text>
    <rect x="180" y="30" width="50" height="120" className="fill-accent/15 stroke-accent" strokeWidth="2" />
    <line x1="172" y1="90" x2="312" y2="90" className="stroke-foreground/60" strokeDasharray="3 2" strokeWidth="1.2" />
    <text x="168" y="94" fontSize="9" className="fill-foreground/70 svg-text-bg-sm" textAnchor="end">중립축</text>
    <polygon points="230,30 280,30 230,90" className="fill-rose-500/20 stroke-rose-500" strokeWidth="1.5" />
    <polygon points="230,90 280,150 230,150" className="fill-sky-500/20 stroke-sky-500" strokeWidth="1.5" />
    <g className="stroke-rose-500" strokeWidth="1.4" fill="rose-500">
      <line x1="232" y1="32" x2="278" y2="32" /><polyline points="274,28 278,32 274,36" fill="none" />
      <line x1="232" y1="50" x2="266" y2="50" /><polyline points="262,46 266,50 262,54" fill="none" />
      <line x1="232" y1="70" x2="250" y2="70" /><polyline points="246,66 250,70 246,74" fill="none" />
    </g>
    <g className="stroke-sky-500" strokeWidth="1.4" fill="none">
      <line x1="232" y1="110" x2="252" y2="110" /><polyline points="248,106 252,110 248,114" />
      <line x1="232" y1="130" x2="268" y2="130" /><polyline points="264,126 268,130 264,134" />
      <line x1="232" y1="148" x2="278" y2="148" /><polyline points="274,144 278,148 274,152" />
    </g>
    {/* R190 — σ_max labels 사각형 outside (x=286), svg-text-bg white outline 으로 가독성 보장 */}
    <text x="286" y="34" fontSize="9" className="fill-rose-500 font-semibold svg-text-bg">σ_max</text>
    <text x="290" y="46" fontSize="8" className="fill-rose-500 svg-text-bg-sm">(압축)</text>
    <text x="286" y="150" fontSize="9" className="fill-sky-500 font-semibold svg-text-bg">σ_max</text>
    <text x="290" y="162" fontSize="8" className="fill-sky-500 svg-text-bg-sm">(인장)</text>
    <g className="stroke-foreground/60" strokeWidth="1" fill="none">
      <line x1="174" y1="30" x2="178" y2="30" /><line x1="174" y1="90" x2="178" y2="90" /><line x1="176" y1="30" x2="176" y2="90" />
    </g>
    <text x="160" y="62" fontSize="10" className="fill-foreground/70 svg-text-bg-sm">c</text>
    {/* formula 2 줄 분리 — viewBox 320 width 안 가독성 확보 */}
    <text x="6" y="180" fontSize="11" className="fill-foreground svg-text-bg-sm">σ_max = M · c / I</text>
    <text x="6" y="195" fontSize="10" className="fill-foreground/70 svg-text-bg-sm">→ I 가 크면 σ가 작아짐</text>
  </svg>
);

/** Ashby 차트 샘플 — 한계선·외피·등지수선·통과 영역 라벨
 *  R196: viewBox 확대, 라벨 위치 분리 (겹침 fix), font size up */
export const SvgAshbyChart = () => (
  <svg viewBox="0 0 480 300" className="w-full h-full">
    {/* Title */}
    <text x="14" y="20" fontSize="13" fontWeight="700" fill="#374151">샘플: ρ vs σy (log–log)</text>
    {/* Axes */}
    <g stroke="#6b7280" strokeWidth="1.6" fill="none">
      <line x1="50" y1="40" x2="50" y2="250" />
      <line x1="50" y1="250" x2="450" y2="250" />
      <polyline points="46,48 50,38 54,48" />
      <polyline points="442,246 452,250 442,254" />
    </g>
    <text x="20" y="44" fontSize="14" fontWeight="700" fill="#374151">σy</text>
    <text x="458" y="252" fontSize="14" fontWeight="700" fill="#374151">ρ</text>
    {/* Constraint line (horizontal) */}
    <line x1="50" y1="150" x2="450" y2="150" stroke="#d97706" strokeWidth="2" strokeDasharray="6 4" />
    <text x="324" y="144" fontSize="12" fontWeight="700" fill="#b45309" className="svg-text-bg-sm">σy ≥ 한계 (필터)</text>
    {/* R209 B-1 — Material clusters. X=ρ (오른쪽=고밀도). 실제 밀도순 폴리머<Al<Ti<강 으로 cx 배치. */}
    <ellipse cx="110" cy="222" rx="44" ry="20" fill="#d1fae5" stroke="#059669" strokeWidth="1.8" />
    <text x="110" y="228" fontSize="13" fontWeight="700" fill="#047857" textAnchor="middle">폴리머</text>
    <ellipse cx="195" cy="185" rx="42" ry="18" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
    <text x="195" y="191" fontSize="13" fontWeight="700" fill="#b45309" textAnchor="middle">알루미늄</text>
    <ellipse cx="275" cy="118" rx="38" ry="22" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
    <text x="275" y="123" fontSize="13" fontWeight="700" fill="#1d4ed8" textAnchor="middle">티타늄</text>
    <ellipse cx="370" cy="98" rx="52" ry="26" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.8" />
    <text x="370" y="103" fontSize="13" fontWeight="700" fill="#6d28d9" textAnchor="middle">강·고합금</text>
    {/* Performance index arrow — M=σy/ρ ↑ 는 경량·고강도 = 좌상 방향 (고밀도 저강도 우하 → 좌상). */}
    <line x1="380" y1="232" x2="110" y2="72" stroke="#e11d48" strokeWidth="2.6" />
    <polygon points="110,72 119,76 116,84" fill="#e11d48" />
    <text x="150" y="62" fontSize="13" fontWeight="700" fill="#be123c" className="svg-text-bg-sm">M = σy/ρ ↑ 더 좋음</text>
    {/* Legend at bottom */}
    <g fontSize="11">
      <text x="60" y="278" fill="#d97706" fontWeight="700">─ 한계(제약)</text>
      <text x="200" y="278" fill="#e11d48" fontWeight="700">→ 성능지수 방향</text>
      <text x="350" y="278" fill="#374151" fontWeight="600">통과 = 두 조건 모두</text>
    </g>
  </svg>
);

/** Function · Constraint · Objective · Free → M 흐름도
 *  R195: inline hex (Tailwind dynamic class purge 회피) + 더 큰 viewBox + 일관 light bg */
export const SvgFCOF = () => {
  const cards = [
    { x: 20,  y: 30,  fill: '#dbeafe', stroke: '#2563eb', textColor: '#1d4ed8', label: '기능 (Function)',     sub: '인장재 / 보 / 패널 / 축' },
    { x: 20,  y: 110, fill: '#fef3c7', stroke: '#d97706', textColor: '#b45309', label: '제약 (Constraints)',  sub: 'σy ≥ X · 온도 ≥ Y · 공정' },
    { x: 220, y: 30,  fill: '#d1fae5', stroke: '#059669', textColor: '#047857', label: '목적 (Objective)',    sub: '무게↓ · 원가↓ · 강성↑' },
    { x: 220, y: 110, fill: '#ede9fe', stroke: '#7c3aed', textColor: '#6d28d9', label: '자유변수 (Free)',     sub: '단면적 · 두께 · 재료' },
  ];
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full">
      {cards.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width="160" height="58" rx="8" fill={b.fill} stroke={b.stroke} strokeWidth="2" />
          <text x={b.x + 10} y={b.y + 22} fontSize="14" fontWeight="700" fill={b.textColor}>{b.label}</text>
          <text x={b.x + 10} y={b.y + 42} fontSize="11" fontWeight="600" fill="#374151">{b.sub}</text>
        </g>
      ))}
      {/* connectors → M */}
      <g stroke="#e11d48" strokeWidth="2" fill="none">
        <path d="M 180 60  Q 210 70  198 100" />
        <path d="M 180 140 Q 210 130 198 120" />
        <path d="M 220 60  Q 210 70  222 100" />
        <path d="M 220 140 Q 210 130 222 120" />
      </g>
      {/* M circle */}
      <circle cx="210" cy="110" r="18" fill="#fce7f3" stroke="#e11d48" strokeWidth="2.5" />
      <text x="210" y="116" fontSize="18" fontWeight="800" fill="#be123c" textAnchor="middle">M</text>
      {/* Bottom result bar */}
      <rect x="60" y="190" width="300" height="24" rx="6" fill="#fce7f3" stroke="#e11d48" strokeWidth="1.5" />
      <text x="210" y="207" fontSize="12" fontWeight="700" fill="#be123c" textAnchor="middle">자유변수 소거 → 성능지수 M (물성 조합)</text>
    </svg>
  );
};

/** 비틀림 축 + 단면 전단응력 분포 */
export const SvgTorsion = () => (
  <svg viewBox="0 0 320 160" className="w-full h-full">
    <text x="6" y="14" fontSize="10" className="fill-foreground/70 font-semibold">① 토크 T 작용</text>
    <g className="fill-accent/15 stroke-accent" strokeWidth="2">
      <ellipse cx="30" cy="84" rx="10" ry="28" />
      <rect x="30" y="56" width="110" height="56" />
      <ellipse cx="140" cy="84" rx="10" ry="28" />
    </g>
    <g className="stroke-rose-500" strokeWidth="2" fill="none">
      <path d="M 128 46 C 128 28 156 26 160 44" />
      <polygon points="155,43 165,43 160.5,51" className="fill-rose-500" stroke="none" />
    </g>
    <text x="118" y="42" textAnchor="middle" fontSize="11" className="fill-rose-500 font-bold">T</text>
    <line x1="30" y1="64" x2="140" y2="72" className="stroke-foreground/50" strokeDasharray="3 2" strokeWidth="1" />
    <line x1="30" y1="104" x2="140" y2="96" className="stroke-foreground/50" strokeDasharray="3 2" strokeWidth="1" />
    <text x="186" y="14" fontSize="10" className="fill-foreground/70 font-semibold">② 단면 전단응력</text>
    <circle cx="250" cy="72" r="44" className="fill-accent/10 stroke-accent" strokeWidth="2" />
    {/* 전단응력은 중심에서 0, 표면에서 가장 크다 — 화살표 길이가 반지름에 비례 */}
    <line x1="250" y1="72" x2="294" y2="98" className="stroke-rose-500/50" strokeWidth="0.8" strokeDasharray="2 2" />
    {[11, 22, 33, 44].map((r) => (
      <g key={r} className="stroke-rose-500" strokeWidth="1.4" fill="none">
        <line x1={250 + r} y1="72" x2={250 + r} y2={72 + r * 0.59} />
        <polyline points={`${247.8 + r},${69 + r * 0.59} ${250 + r},${72 + r * 0.59} ${252.2 + r},${69 + r * 0.59}`} />
      </g>
    ))}
    <line x1="250" y1="72" x2="294" y2="72" className="stroke-foreground/60" strokeWidth="1" />
    <circle cx="250" cy="72" r="2" className="fill-foreground/70" />
    <text x="272" y="67" textAnchor="middle" fontSize="9" className="fill-foreground/70">c = D/2</text>
    <text x="250" y="134" textAnchor="middle" fontSize="10" className="fill-rose-600 font-bold">τ_max = T·c/J</text>
    <text x="250" y="150" textAnchor="middle" fontSize="9" className="fill-foreground/70 italic">중심에서는 τ = 0</text>
  </svg>
);

/** Mohr 원 + 응력 요소 */
export const SvgMohr = () => (
  <svg viewBox="0 0 330 180" className="w-full h-full">
    <text x="6" y="14" fontSize="10" className="fill-foreground/70 font-semibold">① 응력 요소</text>
    <rect x="42" y="58" width="64" height="64" className="fill-accent/10 stroke-accent" strokeWidth="2" />
    <g className="stroke-sky-600" strokeWidth="1.8" fill="none">
      <line x1="40" y1="90" x2="16" y2="90" /><polyline points="21,86 15,90 21,94" />
      <line x1="108" y1="90" x2="132" y2="90" /><polyline points="127,86 133,90 127,94" />
    </g>
    <text x="22" y="80" textAnchor="middle" fontSize="11" className="fill-sky-700 font-bold">σx</text>
    <text x="126" y="80" textAnchor="middle" fontSize="11" className="fill-sky-700 font-bold">σx</text>
    <g className="stroke-rose-500" strokeWidth="1.6" fill="none">
      <line x1="48" y1="50" x2="100" y2="50" /><polyline points="96,46 100,50 96,54" />
      <line x1="48" y1="130" x2="100" y2="130" /><polyline points="52,126 48,130 52,134" />
    </g>
    <text x="74" y="43" textAnchor="middle" fontSize="10" className="fill-rose-500 font-bold">τ</text>
    <text x="170" y="14" fontSize="10" className="fill-foreground/70 font-semibold">② Mohr 원</text>
    <g className="stroke-foreground/80" strokeWidth="1.4" fill="none">
      <line x1="176" y1="92" x2="316" y2="92" />
      <line x1="232" y1="36" x2="232" y2="146" />
      <polyline points="310,88 317,92 310,96" />
      <polyline points="228,43 232,35 236,43" />
    </g>
    <text x="320" y="96" fontSize="10" className="fill-foreground/70">σ</text>
    <text x="232" y="29" textAnchor="middle" fontSize="10" className="fill-foreground/70">τ</text>
    <circle cx="250" cy="92" r="36" className="fill-violet-500/10 stroke-violet-600" strokeWidth="2" />
    <circle cx="286" cy="92" r="3" className="fill-violet-600" />
    <text x="291" y="107" fontSize="10" className="fill-violet-700">σ₁</text>
    <circle cx="214" cy="92" r="3" className="fill-violet-600" />
    <text x="209" y="107" textAnchor="end" fontSize="10" className="fill-violet-700">σ₂</text>
    <circle cx="250" cy="56" r="3" className="fill-rose-500" />
    <text x="255" y="50" fontSize="10" className="fill-rose-500">τ_max</text>
    <text x="165" y="170" textAnchor="middle" fontSize="11" className="fill-foreground">σ_eq = √(σx² + 3τ²) ≤ σy/SF</text>
  </svg>
);

/** 얇은 압력 용기 — 후프·축 응력 */
export const SvgPressureVessel = () => (
  <svg viewBox="0 0 320 166" className="w-full h-full">
    <ellipse cx="90" cy="80" rx="14" ry="40" className="fill-accent/15 stroke-accent" strokeWidth="2" />
    <line x1="90" y1="40" x2="220" y2="40" className="stroke-accent" strokeWidth="2" />
    <line x1="90" y1="120" x2="220" y2="120" className="stroke-accent" strokeWidth="2" />
    <ellipse cx="220" cy="80" rx="14" ry="40" className="fill-accent/15 stroke-accent" strokeWidth="2" />
    <g className="stroke-rose-500" strokeWidth="1.4" fill="none">
      <line x1="150" y1="68" x2="150" y2="46" /><polyline points="146,52 150,45 154,52" />
      <line x1="150" y1="92" x2="150" y2="114" /><polyline points="146,108 150,115 154,108" />
      <line x1="138" y1="80" x2="116" y2="80" /><polyline points="122,76 115,80 122,84" />
      <line x1="162" y1="80" x2="184" y2="80" /><polyline points="178,76 185,80 178,84" />
    </g>
    <text x="150" y="84" textAnchor="middle" fontSize="12" className="fill-rose-500 font-bold">p</text>
    <g className="stroke-violet-600" strokeWidth="1.6" fill="none">
      <path d="M 122 34 Q 150 20 178 33" /><polyline points="170,32 179,33.5 174,26" />
    </g>
    <text x="150" y="16" textAnchor="middle" fontSize="10" className="fill-violet-700 font-semibold">σ_h (후프)</text>
    <g className="stroke-emerald-600" strokeWidth="1.6" fill="none">
      <line x1="72" y1="80" x2="50" y2="80" /><polyline points="56,76 49,80 56,84" />
      <line x1="238" y1="80" x2="260" y2="80" /><polyline points="254,76 261,80 254,84" />
    </g>
    <text x="45" y="84" textAnchor="end" fontSize="9" className="fill-emerald-700 font-semibold">σ_a (축)</text>
    <text x="265" y="84" fontSize="9" className="fill-emerald-700 font-semibold">σ_a (축)</text>
    <line x1="220" y1="80" x2="220" y2="120" className="stroke-foreground/60" strokeWidth="1" />
    <text x="223" y="105" fontSize="9" className="fill-foreground/70">r</text>
    <line x1="190" y1="121" x2="200" y2="130" className="stroke-foreground/50" strokeWidth="0.8" />
    <text x="203" y="136" fontSize="9" className="fill-foreground/70">벽 두께 t (얇음)</text>
    <text x="150" y="158" textAnchor="middle" fontSize="11" className="fill-foreground">σ_h = p·r/t · σ_a = p·r/(2t)</text>
  </svg>
);

/* ─── 물성 카드용 작은 아이콘 ───────────────────────────────────────────── */
const _box = "w-full h-full";

export const IconYield = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <g className="stroke-foreground/70" strokeWidth="1.2" fill="none"><line x1="10" y1="42" x2="10" y2="8" /><line x1="10" y1="42" x2="74" y2="42" /></g>
    <path d="M 10 42 L 32 20 Q 40 17 56 20 Q 62 25 60 38" fill="none" className="stroke-accent" strokeWidth="2" />
    <circle cx="32" cy="20" r="3" className="fill-emerald-600" />
    <text x="38" y="14" fontSize="10" className="fill-emerald-600 font-bold svg-text-bg-sm">σy</text>
  </svg>
);
export const IconUTS = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <g className="stroke-foreground/70" strokeWidth="1.2" fill="none"><line x1="10" y1="42" x2="10" y2="8" /><line x1="10" y1="42" x2="74" y2="42" /></g>
    <path d="M 10 42 L 28 18 Q 36 14 50 14 Q 60 16 64 36" fill="none" className="stroke-accent" strokeWidth="2" />
    <circle cx="48" cy="13" r="3" className="fill-violet-600" />
    <text x="54" y="12" fontSize="9" className="fill-violet-600 font-bold svg-text-bg-sm">UTS</text>
  </svg>
);
export const IconElongation = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <g className="stroke-foreground/70" strokeWidth="1.2" fill="none"><line x1="10" y1="42" x2="10" y2="8" /><line x1="10" y1="42" x2="74" y2="42" /></g>
    <path d="M 10 42 L 22 14" fill="none" className="stroke-rose-500" strokeWidth="2" />
    <line x1="22" y1="13" x2="24" y2="11" className="stroke-rose-500" strokeWidth="2" />
    <text x="28" y="11" fontSize="8" className="fill-rose-500">취성</text>
    <path d="M 10 42 L 30 24 Q 40 22 58 22 L 62 38" fill="none" className="stroke-emerald-600" strokeWidth="2" />
    <text x="52" y="18" fontSize="8" className="fill-emerald-600">연성</text>
  </svg>
);
export const IconE = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <g className="stroke-foreground/70" strokeWidth="1.2" fill="none"><line x1="10" y1="42" x2="10" y2="8" /><line x1="10" y1="42" x2="74" y2="42" /></g>
    <line x1="10" y1="42" x2="32" y2="10" className="stroke-amber-600" strokeWidth="2" />
    <text x="36" y="14" fontSize="8" className="fill-amber-600 svg-text-bg-sm">E ↑</text>
    <line x1="10" y1="42" x2="70" y2="30" className="stroke-sky-600" strokeWidth="2" />
    <text x="54" y="27" fontSize="8" className="fill-sky-600 svg-text-bg-sm">E ↓</text>
  </svg>
);
export const IconHardness = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <line x1="6" y1="36" x2="74" y2="36" className="stroke-foreground/70" strokeWidth="1.4" />
    <polygon points="40,8 30,30 50,30" className="fill-accent/30 stroke-accent" strokeWidth="1.6" />
    <polygon points="30,36 40,42 50,36" className="fill-rose-500/30 stroke-rose-500" strokeWidth="1.4" />
    <g className="stroke-rose-500" strokeWidth="1.6" fill="none">
      <line x1="40" y1="2" x2="40" y2="10" /><polyline points="37,8 40,11 43,8" />
    </g>
    <text x="56" y="26" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">HV</text>
  </svg>
);
export const IconFatigue = () => (
  <svg viewBox="0 0 80 54" className={_box}>
    <g className="stroke-foreground/70" strokeWidth="1.2" fill="none"><line x1="10" y1="42" x2="10" y2="6" /><line x1="10" y1="42" x2="74" y2="42" /></g>
    <text x="14" y="8" fontSize="7" className="fill-foreground/60">σ_a</text>
    <text x="74" y="51" textAnchor="end" fontSize="7" className="fill-foreground/60">log N</text>
    <path d="M 12 12 Q 28 15 40 24 Q 50 31 70 31" fill="none" className="stroke-accent" strokeWidth="2" />
    <line x1="12" y1="31" x2="50" y2="31" className="stroke-rose-500" strokeWidth="1.2" strokeDasharray="2 2" />
    <text x="14" y="39" fontSize="7" className="fill-rose-500">한도</text>
  </svg>
);
export const IconDensity = () => (
  <svg viewBox="0 0 80 54" className={_box}>
    <g className="fill-accent/20 stroke-accent" strokeWidth="1.4">
      <polygon points="14,20 36,8 60,20 60,40 38,52 14,40" />
      <line x1="14" y1="20" x2="38" y2="32" />
      <line x1="60" y1="20" x2="38" y2="32" />
      <line x1="38" y1="32" x2="38" y2="52" />
    </g>
    <g className="fill-foreground/70">
      <circle cx="24" cy="26" r="1.2" /><circle cx="32" cy="24" r="1.2" /><circle cx="40" cy="22" r="1.2" />
      <circle cx="48" cy="24" r="1.2" /><circle cx="28" cy="34" r="1.2" /><circle cx="36" cy="36" r="1.2" /><circle cx="44" cy="34" r="1.2" /><circle cx="52" cy="32" r="1.2" />
    </g>
    <text x="64" y="42" fontSize="9" className="fill-foreground/70 svg-text-bg-sm">ρ</text>
  </svg>
);
export const IconCTE = () => (
  <svg viewBox="0 0 80 62" className={_box}>
    <rect x="6" y="14" width="36" height="14" className="fill-sky-500/20 stroke-sky-600" strokeWidth="1.4" />
    <rect x="6" y="30" width="56" height="14" className="fill-rose-500/20 stroke-rose-500" strokeWidth="1.4" />
    <g className="stroke-foreground/70" strokeWidth="1" fill="none">
      <line x1="42" y1="50" x2="62" y2="50" />
      <polyline points="44,48 42,50 44,52" /><polyline points="60,48 62,50 60,52" />
    </g>
    <text x="42" y="58" fontSize="7" className="fill-foreground/70 svg-text-bg-sm">ΔL</text>
    <text x="62" y="10" fontSize="8" className="fill-rose-500 font-bold svg-text-bg-sm">+ΔT</text>
  </svg>
);
export const IconK = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <rect x="6" y="20" width="68" height="14" className="fill-accent/15 stroke-accent" strokeWidth="1.4" />
    <circle cx="10" cy="27" r="6" className="fill-rose-500/30 stroke-rose-500" strokeWidth="1.2" />
    <circle cx="70" cy="27" r="6" className="fill-sky-500/30 stroke-sky-600" strokeWidth="1.2" />
    <g className="stroke-rose-500" strokeWidth="1.4" fill="none">
      <line x1="22" y1="27" x2="34" y2="27" /><polyline points="30,24 34,27 30,30" />
      <line x1="38" y1="27" x2="50" y2="27" /><polyline points="46,24 50,27 46,30" />
      <line x1="54" y1="27" x2="62" y2="27" /><polyline points="58,24 62,27 58,30" />
    </g>
  </svg>
);
export const IconMaxTemp = () => (
  <svg viewBox="0 0 80 50" className={_box}>
    <rect x="36" y="4" width="8" height="32" rx="4" className="fill-rose-500/20 stroke-rose-500" strokeWidth="1.4" />
    <circle cx="40" cy="40" r="6" className="fill-rose-500 stroke-rose-500" strokeWidth="1.4" />
    <line x1="20" y1="18" x2="56" y2="18" className="stroke-rose-500" strokeDasharray="3 2" strokeWidth="1.2" />
    <text x="58" y="22" fontSize="9" className="fill-rose-500 font-bold svg-text-bg-sm">한계</text>
    <g className="stroke-foreground/50" strokeWidth="0.8"><line x1="32" y1="12" x2="36" y2="12" /><line x1="32" y1="22" x2="36" y2="22" /><line x1="32" y1="30" x2="36" y2="30" /></g>
  </svg>
);

/* ─── R196: 큰 교육용 SVG 추가 (글자 압박 완화) ───────────────────────── */

/** AM 빌드 방향 이방성 — XY vs Z 피로 강도 차이 시각화 */
export const SvgAMAnisotropy = () => (
  <svg viewBox="0 0 480 250" className="w-full h-full">
    <text x="240" y="22" fontSize="14" fontWeight="800" fill="#374151" textAnchor="middle">AM 이방성 — 같은 부품, 하중과 층의 방향에 따라 피로 차이</text>
    {/* XY plane 빌드 — 좋은 방향 */}
    <g>
      <text x="100" y="46" fontSize="13" fontWeight="700" fill="#047857" textAnchor="middle">하중 ∥ 층 (XY)</text>
      <g transform="translate(0 14)">
      <rect x="40" y="60" width="120" height="100" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      {/* layers - horizontal */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <line key={i} x1="40" y1={70 + i * 12} x2="160" y2={70 + i * 12} stroke="#059669" strokeWidth="0.6" opacity="0.5" />
      ))}
      {/* load arrow - parallel to layers */}
      <g stroke="#e11d48" strokeWidth="2.5" fill="none">
        <line x1="38" y1="110" x2="20" y2="110" />
        <polyline points="24,106 20,110 24,114" />
        <line x1="162" y1="110" x2="180" y2="110" />
        <polyline points="176,106 180,110 176,114" />
      </g>
      <text x="100" y="180" fontSize="12" fontWeight="700" fill="#e11d48" textAnchor="middle">층을 따라 당김</text>
      <text x="100" y="200" fontSize="13" fontWeight="800" fill="#047857" textAnchor="middle">층 경계 결함이 하중과 나란함</text>
      <text x="100" y="218" fontSize="11" fill="#374151" textAnchor="middle">(대개 유리)</text>
      </g>
    </g>
    {/* Z direction build - bad */}
    <g>
      <text x="340" y="46" fontSize="13" fontWeight="700" fill="#b45309" textAnchor="middle">하중 ⟂ 층 (Z)</text>
      <g transform="translate(0 14)">
      <rect x="280" y="60" width="120" height="100" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
      {/* layers - horizontal still (same build), but load is perpendicular */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <line key={i} x1="280" y1={70 + i * 12} x2="400" y2={70 + i * 12} stroke="#d97706" strokeWidth="0.6" opacity="0.5" />
      ))}
      {/* load arrow - perpendicular to layers */}
      <g stroke="#e11d48" strokeWidth="2.5" fill="none">
        <line x1="340" y1="40" x2="340" y2="58" />
        <polyline points="336,44 340,40 344,44" />
        <line x1="340" y1="162" x2="340" y2="180" />
        <polyline points="336,176 340,180 344,176" />
      </g>
      <text x="340" y="200" fontSize="13" fontWeight="800" fill="#b45309" textAnchor="middle">층 경계 결함이 하중에 수직</text>
      <text x="340" y="218" fontSize="11" fill="#374151" textAnchor="middle">(차이 크기는 합금·후처리별)</text>
      </g>
    </g>
  </svg>
);

/** HIP 처리 효과 — porosity 제거 시각화 */
export const SvgHIPEffect = () => (
  <svg viewBox="0 0 480 220" className="w-full h-full">
    <text x="240" y="22" fontSize="14" fontWeight="800" fill="#374151" textAnchor="middle">HIP (Hot Isostatic Press) — 기공 제거 + 피로 ↑</text>
    {/* Before — has pores */}
    <g>
      <text x="100" y="50" fontSize="13" fontWeight="700" fill="#b45309" textAnchor="middle">As-built (HIP 전)</text>
      <rect x="30" y="60" width="140" height="100" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
      {/* pores - randomized circles */}
      {[
        [55, 80, 5], [88, 92, 4], [120, 78, 3.5], [148, 102, 4.5],
        [65, 125, 3.5], [105, 115, 5.5], [135, 138, 4], [80, 150, 3],
        [115, 152, 3.5], [50, 105, 3],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#1f2937" opacity="0.7" />
      ))}
      <text x="100" y="183" fontSize="11" fill="#b45309" textAnchor="middle">미세 기공 (융합 불량·가스 기공)</text>
      <text x="100" y="200" fontSize="13" fontWeight="800" fill="#b45309" textAnchor="middle">피로 강도 ↓ (균열 시발점)</text>
    </g>
    {/* Arrow */}
    <g stroke="#7c3aed" strokeWidth="3" fill="none">
      <line x1="185" y1="110" x2="290" y2="110" />
      <polyline points="282,103 290,110 282,117" />
    </g>
    <text x="237" y="100" fontSize="13" fontWeight="800" fill="#6d28d9" textAnchor="middle">HIP</text>
    <text x="237" y="128" fontSize="10" fill="#6d28d9" textAnchor="middle">합금별 온도 · ≥100 MPa</text>
    {/* After — clean */}
    <g>
      <text x="380" y="50" fontSize="13" fontWeight="700" fill="#047857" textAnchor="middle">HIP 후</text>
      <rect x="310" y="60" width="140" height="100" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="380" y="183" fontSize="11" fill="#047857" textAnchor="middle">속에 갇힌 기공만 닫힌다</text>
      <text x="380" y="200" fontSize="13" fontWeight="800" fill="#047857" textAnchor="middle">피로 ↑·연신 ↑·σy 약간 ↓</text>
    </g>
  </svg>
);

/** 안전계수 (Safety Factor) — σy / SF → 허용응력 시각화 */
export const SvgSafetyFactor = () => (
  <svg viewBox="0 0 480 220" className="w-full h-full">
    <text x="240" y="22" fontSize="14" fontWeight="800" fill="#374151" textAnchor="middle">안전계수 — 항복강도 σy 를 SF 로 나눠 허용응력 산정</text>
    {/* Big bar at top — σy */}
    <rect x="40" y="50" width="400" height="32" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
    <text x="240" y="71" fontSize="14" fontWeight="800" fill="#b45309" textAnchor="middle">σy (재료 항복강도)</text>
    {/* Safety factor division */}
    <g stroke="#374151" strokeWidth="1.4" fill="none">
      <line x1="240" y1="88" x2="240" y2="132" />
      <polyline points="235,125 240,133 245,125" />
    </g>
    <text x="254" y="116" fontSize="14" fontWeight="800" fill="#374151">÷ SF</text>
    {/* Allowable stress bar */}
    <rect x="40" y="140" width="200" height="32" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
    <text x="140" y="161" fontSize="13" fontWeight="800" fill="#047857" textAnchor="middle">σ_allow (허용응력)</text>
    {/* Safety margin shaded */}
    <rect x="240" y="140" width="200" height="32" fill="#fecaca" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 2" />
    <text x="340" y="161" fontSize="13" fontWeight="700" fill="#be123c" textAnchor="middle">안전 여유 (margin)</text>
    {/* SF guide */}
    <g fontSize="11" fill="#374151">
      <text x="40" y="200" fontWeight="700">SF 기준:</text>
      <text x="100" y="200">일반 ≥ 2 · 항공 ≥ 1.5 · 압력용기 ≥ 3.5 (ASME) · 인명 안전 ≥ 4</text>
    </g>
  </svg>
);

/* 개선된 LoadCard 처짐 곡선 오버레이 (Chapter 7) — 변형 모양·δ_max 표시 */
export const SvgCantileverV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    {wallHatch(20)}
    <line x1="20" y1="38" x2="180" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 20 38 Q 110 38 180 64" fill="none" className="stroke-accent" strokeWidth="3" />
    <g className={force} strokeWidth="2.4" fill="none"><line x1="180" y1="67" x2="180" y2="86"/><polyline points="176,80 180,88 184,80"/></g>
    <text x="187" y="84" fontSize="11" className="fill-rose-500 svg-text-bg-sm">F</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="180" y1="38" x2="180" y2="62" /><polyline points="177,42 180,38 183,42" /><polyline points="177,58 180,62 183,58" /></g>
    <text x="172" y="76" textAnchor="end" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
    <path d="M 20 24 H 180 M 20 21 V 27 M 180 21 V 27" className="stroke-foreground/50" strokeWidth="1" />
    <text x="100" y="20" textAnchor="middle" fontSize="11" className="fill-foreground/70">L</text>
  </svg>
);
export const SvgCantileverUDLV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    {wallHatch(20)}
    <line x1="20" y1="38" x2="180" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 20 38 Q 110 40 180 56" fill="none" className="stroke-accent" strokeWidth="3" />
    {udl(28, 180)}
    <text x="94" y="14" fontSize="12" className="fill-rose-500 svg-text-bg-sm">w</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="170" y1="38" x2="170" y2="56" /><polyline points="167,42 170,38 173,42" /><polyline points="167,52 170,56 173,52" /></g>
    <text x="150" y="72" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
  </svg>
);
export const SvgSimpleCenterV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    <line x1="14" y1="38" x2="186" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 14 38 Q 100 60 186 38" fill="none" className="stroke-accent" strokeWidth="3" />
    <polygon points="14,38 6,52 22,52" className={`fill-foreground/30 ${stroke}`} strokeWidth="1"/>
    <polygon points="186,38 178,52 194,52" className={`fill-foreground/30 ${stroke}`} strokeWidth="1"/>
    <g className={force} strokeWidth="2.4" fill="none"><line x1="100" y1="14" x2="100" y2="34"/><polyline points="95,28 100,36 105,28"/></g>
    <text x="92" y="11" fontSize="12" className="fill-rose-500 svg-text-bg-sm">F</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="106" y1="38" x2="106" y2="49" /></g>
    <text x="100" y="66" textAnchor="middle" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
  </svg>
);
export const SvgSimpleUDLV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    <line x1="14" y1="38" x2="186" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 14 38 Q 100 56 186 38" fill="none" className="stroke-accent" strokeWidth="3" />
    <polygon points="14,38 6,52 22,52" className={`fill-foreground/30 ${stroke}`} strokeWidth="1"/>
    <polygon points="186,38 178,52 194,52" className={`fill-foreground/30 ${stroke}`} strokeWidth="1"/>
    {udl(22, 180)}
    <text x="94" y="11" fontSize="12" className="fill-rose-500 svg-text-bg-sm">w</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="106" y1="38" x2="106" y2="47" /></g>
    <text x="100" y="64" textAnchor="middle" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
  </svg>
);
export const SvgFixedCenterV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    {wallHatch(20)}{wallHatchR(180)}
    <line x1="20" y1="38" x2="180" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 20 38 C 60 38 80 50 100 50 C 120 50 140 38 180 38" fill="none" className="stroke-accent" strokeWidth="3" />
    <g className={force} strokeWidth="2.4" fill="none"><line x1="100" y1="14" x2="100" y2="34"/><polyline points="95,28 100,36 105,28"/></g>
    <text x="92" y="11" fontSize="12" className="fill-rose-500 svg-text-bg-sm">F</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="108" y1="38" x2="108" y2="50" /></g>
    <text x="100" y="67" textAnchor="middle" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
  </svg>
);
export const SvgFixedUDLV2 = () => (
  <svg viewBox="0 0 200 90" className="w-full h-full">
    {wallHatch(20)}{wallHatchR(180)}
    <line x1="20" y1="38" x2="180" y2="38" className="stroke-foreground/30" strokeDasharray="3 2" strokeWidth="1.2" />
    <path d="M 20 38 C 60 38 80 46 100 46 C 120 46 140 38 180 38" fill="none" className="stroke-accent" strokeWidth="3" />
    {udl(28, 180)}
    <text x="94" y="11" fontSize="12" className="fill-rose-500 svg-text-bg-sm">w</text>
    <g className="stroke-emerald-600" strokeWidth="1" fill="none"><line x1="106" y1="38" x2="106" y2="46" /></g>
    <text x="100" y="63" textAnchor="middle" fontSize="9" className="fill-emerald-700 font-bold svg-text-bg-sm">δ_max</text>
  </svg>
);
