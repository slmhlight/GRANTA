/*
 * R226j/C6 — 공정 가이드 프로파일 분류기 (빌드타임 전용).
 *
 * 목적: 이전에 클라이언트 런타임에서 name-regex 로 매번 추론하던 절삭성/용접성 모델/HT family/
 * 인사이트 그룹을 "레지스트리 재생성 시 1회" 분류해 data/process-profile-assignments.json 에
 * stable_id 키로 동결한다. 런타임은 조회만 — regex 오분류가 사용자에게 도달할 경로가 없다.
 *
 * 규칙:
 *  - 여기의 휴리스틱은 부트스트랩이다. 산출물(assignments)은 커밋되어 리뷰·수동교정 대상이며,
 *    교정은 data/process-profile-overrides.json (stable_id 키 + src 인용) 에만 쓴다.
 *  - 프로파일 키는 data/process-profiles.json 콘텐츠 키와 1:1 (테스트 게이트가 parity 검증).
 *  - R226i 견고성 유지: 측정치 토큰 제거(machiningKey) + 지정번호 단어경계.
 */

/** 매칭 키 — 측정치 토큰(수치+°C/HV/HRC/MPa/ksi)과 PH 시효코드(H900~H1150)를 제거해
 *  grade 번호 오인 방지 (R226i; "H 1050" 이 탄소강 10xx 에 오매칭되던 사례 포함). */
export function machiningKey(name, subcategory) {
  return `${subcategory || ''} ${name || ''}`
    .replace(/\d+(?:[.,]\d+)?\s*(?:°\s*[cf]?|h(?:v|rc|rb|ra|b)|[mg]pa|ksi)\b/gi, ' ')
    .replace(/\bh\s?(?:9\d{2}|1[01]\d{2})\b/gi, ' ');
}

/* ── 금속 절삭성 프로파일 (키는 process-profiles.json machinability.metal 과 1:1) ── */
const METAL_MACH = [
  [/\b303\b|sus\s?303|1\.?4305|303se/i, 'ss-303'],
  [/free.?machining|leaded|12L14|11SMnPb|c36000|brass.*free|1144|stressproof|c14500|tellurium/i, 'fm-steel'],
  [/416\b.*stainless|stainless.*416/i, 'ss-416'],
  [/aluminum.*2011|\b6262\b/i, 'al-fm'],
  // R226v — 청동은 al-* fallback("aluminum" 단어) 앞에서 판정 (Aluminum Bronze 오분류 방지)
  [/bearing bronze|c93[0-9]{3}/i, 'bronze-bearing'],
  [/phosphor bronze|c5[01]\d{3}|silicon bronze|c65[15]00|alumini?um bronze|c6[13]\d{3}|c95[48]\d{2}/i, 'bronze-wrought'],
  [/aluminum.*6\d{3}|\b6061\b|\b6063\b|\b6082\b/i, 'al-6xxx'],
  [/aluminum.*7\d{3}|\b7075\b|\b7050\b/i, 'al-7xxx'],
  [/aluminum.*2\d{3}|\b2024\b|\b2219\b/i, 'al-2xxx'],
  [/aluminum.*5\d{3}|\b5052\b|\b5083\b/i, 'al-5xxx'],
  [/aluminum.*1\d{3}|\b1100\b|aluminum.*3\d{3}/i, 'al-soft'],
  [/alsi10mg|alsi7mg|aluminum/i, 'al-cast-am'],
  [/brass|c[34]\d{4}|c2[28]\d{3}|muntz|commercial bronze/i, 'brass'],
  [/cupronickel|c70600|c71500|cuni\s?30|nickel silver|c75200/i, 'cuni'],
  [/beryllium|c17200|\bbecu\b|cube2|be-?cu\b/i, 'becu'],
  [/copper.*pure|ofhc|c11000|c10100|c10200|c12200|c10300|c12000|\bdlp\b|\bdhp\b/i, 'cu-pure'],
  [/copper.*cr.?zr|cucrzr|cuni2sicr|c18000|c1815\d|c18200|grcop|narloy|c19400/i, 'cu-crzr'],
  [/\b1018\b|\b1020\b|carbon steel.*low|sae 10[12]\d|\b10(08|10|15|16|22|25)\b/i, 'carbon-low'],
  // R226v — 저탄소 구조·판재·조선·라인파이프·한국 KS 강 (분류 근거: 조성 저탄소 C-Mn — carbon-low 급)
  [/\ba36\b|\ba57[02]\b|\ba99[26]\b|\ba51[67]\b|\ba537\b|sa51[67]|\bs27[05]j?r?\b|\bs355j?\d?\b|\bs690q?l?\b|\bah36\b|\bdh36\b|\beh36\b|api\s?(5l|2h)|line pipe|psl\s?2|\bwc[bc]\b/i, 'carbon-low'],
  [/\bsm(275|355|420|490|570)[abc]?\b|\bss(275|315|400|490)\b|\bshn\d{3}\b|\bshp\d{3}w?\b|\bsd[4-7]00[sw]?\b|\bsg\s?325\b|\bsgcc?\b|sgc\d{3}|saph\d{3}|spfh\d{3}|\bstkm?\s?\d|spa-h|\ba588\b|weathering|zn-mg-al|hot-dip galvanized/i, 'carbon-low'],
  [/\b10[3-8]\d\b|\bs45c\b/i, 'carbon-medhigh'],   // SK 계(탄소 공구강)는 subcategory 'Tool Steel' 행이 담당
  [/\b109[05]\b|\bs[35]5c\b|\bs30c\b|music wire|\ba228\b|\b9260\b|chrome.?silicon|38mnvs6|railway wheel|rail steel|\br260\b|\br350ht?\b/i, 'carbon-medhigh'],
  [/\b413[05]\b|41[45][05]|42crmo|scm4[1345]\d|31crmov|\b51[346]0\b|\b5155\b|\b6150\b|\bsup\s?(9|10)\b|grade\s?9[12]|\bp9[12]\b|\bt9[12]\b|\bt22\b|\bf22v?\b|sa213|sa336|2\.25\s?cr/i, 'crmo'],
  [/4340|sncm|\b8740\b|\b300m\b|d6ac|hp\s?9-?4|aermet|hy-?(80|100)\b|sa508|armox|hardox|\brha\b|9\s?%\s?ni|\ba553\b/i, 'nicrmo'],
  /* H6 W3-4b — AHSS·PHS·전기강판: 강도가 아니라 **가공경화율·공정 형태**가 절삭성을 정하는 무리.
     case-hard 앞에 두어 'press-harden' 이 case.hardening 에 먹히지 않게 한다. */
  [/\bdp\s?\d{3,4}\b|\btwip\s?\d{3,4}\b|\btrip\s?\d{3,4}\b|\bcp\s?\d{3,4}\b|dual-?phase|twinning-?induced|advanced high-?strength/i, 'ahss'],
  [/22mnb5|usibor|press-?harden|\bphs\b/i, 'phs'],
  [/electrical steel|grain-?oriented|goss|\bcgo\b|\bhgo\b/i, 'electrical-steel'],
  [/8620|9310|carburizing|case.hardening/i, 'case-hard'],
  [/52100|100cr6|bearing steel/i, 'bearing'],
  [/maraging/i, 'maraging'],
  [/magnesium|\baz\d{2}\b|\bwe43\b|\bzk60\b|\bam60\b|\belektron\b/i, 'magnesium'],
  [/tool steel|\bd2\b|\bd3\b|\bh1[13]\b|\bm[24]\b|skd|cpm/i, 'tool-steel'],
  [/stainless.*ph|17-?4|15-?5|13-?8|custom 465/i, 'ss-ph'],
  // 조합 subcategory "Ferritic/Martensitic" 는 subcat 단어로 구분 불가(둘 다 매칭) → **grade 번호**로 판정.
  //   마르텐사이트(경화형: 410/420/422/431/440·SS4x0·13Cr)를 페라이트보다 먼저. 410S(페라이트)·FSX-414(Co)는 제외.
  [/\b410\b|\b420\b|\b422\b|\b431\b|\b440[a-c]?\b|\bss4[124]0[a-c]?\b|13\s*cr/i, 'ss-martensitic'],
  [/\b40[59]\b|\b430\b|\b434\b|\b436\b|\b439\b|\b44[246]\b|\b410s\b|stainless.*ferritic|fecral|ma956/i, 'ss-ferritic'],
  [/stainless.*austenitic|\b304l?\b|\b316l?\b|\b309\b|\b310s?\b|\b321\b/i, 'ss-austenitic'],
  [/stainless.*duplex|\b2205\b|\b2507\b/i, 'ss-duplex'],
  [/inconel 617|haynes 230|hastelloy x|haynes 282/i, 'ni-super-solidsol'],
  [/nickel.*super|inconel|hastelloy|nimonic|waspaloy|udimet|rene|incoloy/i, 'ni-super'],
  [/cobalt|stellite|cocrmo|l605|f-?75|mp35n/i, 'cobalt'],
  [/titanium.*pure|cp.?ti|ti grade [12]\b/i, 'ti-cp'],
  [/titanium|ti6al4v|ti-6al-4v/i, 'ti-alloy'],
  [/zircaloy|zirconium|\br60[78]\d{2}\b/i, 'zirconium'],   // R226v — Zr 은 Ti 유사 절삭 (구 refractory 18% 과대 교정)
  [/tungsten/i, 'tungsten'],
  [/tantalum|niobium/i, 'ta-nb'],
  [/molybdenum|tzm|mo-?la|moly/i, 'moly'],
  [/refractory/i, 'refractory'],
  // R226v — 신규 클래스 (배열 끝: 위 기존·확장 패턴이 못 잡은 잔여 지정자 전용)
  [/invar|kovar|fe-?ni36|controlled expansion/i, 'ni-fe-lowexp'],
  [/hadfield|\bmn13\b|x120mn12|manganese steel/i, 'hadfield'],
  [/gr[ae]y (cast )?iron/i, 'cast-iron-gray'],
  [/ductile iron|nodular|\ba536\b|ggg\d{2}/i, 'cast-iron-ductile'],
  [/zamak|\bza-?\d{1,2}\b|zinc/i, 'zinc-diecast'],
];

/* ── 폴리머 절삭성 프로파일 (Ensinger·Quadrant/MCAM 가공 가이드 검증 클래스) ── */
const POLYMER_MACH = [
  [/glass.?fib|carbon.?fib|\b(?:gf|cf|scf)\s*-?\s*\d{2,3}\b|\bgf\b|\bcf\b|-gf\b|-cf\b|\d{2}\s*%?\s*(?:gf|cf|glass|carbon)|reinforc|woven fabric|laminate|\bonyx\b/i, 'pol-filled'],
  [/epoxy|thermoset|phenolic|melamine|bakelite|polyester resin|resin.*cast|cast.*resin/i, 'pol-thermoset'],
  [/\bfoam\b|rohacell|\bpmi\b/i, 'pol-foam'],
  [/\btpu\b|\btpe\b|elastomer|silicone|rubber|\bnbr\b|hnbr|\beva\b|polyurethane|urethane/i, 'pol-elastomer'],
  [/ptfe|teflon|\bpfa\b|\bfep\b|pctfe|polyethylen|uhmw|hdpe|ldpe|\bpe\b|polypropylen|\bpp\b|\bpla\b|\bpcl\b|\bpha\b|petg|\bpvb\b/i, 'pol-soft'],
  [/pmma|acrylic|plexiglas|perspex|polystyren|\bps\b|gpps|hips/i, 'pol-brittle'],
  // 비정질 ESC 클래스 (Quadrant: PC·PPSU·PEI·PSU 는 수용성 절삭유 environmental stress-cracking — 순수 물/압축공기)
  [/polycarbonate|\bpc\b|lexan|makrolon|ppsu|radel|\bpei\b|ultem|\bpsu\b|udel|polysulfone|pesu|\bpes\b|polyethersulfone/i, 'pol-amorphous'],
];
const POLYMER_DEFAULT = 'pol-rigid';   // 강성 엔지니어링 열가소성 (POM/PA/PBT/PEEK/PPS/PET/LCP/PI…)

/* ── 용접성 모델 (CE 계열은 C-Mn/저합금강 전용 — R205 F2 물리 근거) ── */
const WELD_NONE_RE = /aluminum|copper|titanium|magnesium|nickel|cobalt|refractory|maraging|zinc|beryllium|controlled expansion|shape memory|zirconium|cast iron|electrical/i;
const WELD_SCHAEFFLER_RE = /stainless/i;

/* ── HT 조건 클래스 (구조 필드 heat_treatment → 클래스; 조건별 가공 노트 키) ── */
const HT_CLASSES = [
  /* E10(2026-09-22) — 'case' 가 "ASME Code Case 2702"(740H 의 STA 라벨)에도 걸려 시효재를 표면경화로 분류했다 → 'code case' 제외. */
  [/carburiz|nitrid|carbonitrid|(?<!code )case/i, 'case'],
  [/aged|aging|\bsta\b|\bt6\b|\bt5\b|\bt73?\b|\bt76\b|\bt8\b|h9[05]0|h1[01]\d{2}|precipitat/i, 'aged'],
  [/q\s*[+&]\s*t|quench|temper|hardened|austemper|martemper/i, 'qt'],
  [/anneal|normaliz|solution|spheroidiz|stress.reliev|\bo\b temper|soft/i, 'soft'],
  [/as.built|as.printed/i, 'as-built'],
  [/\bhip\b|hot isostatic/i, 'hip'],
  [/cold.work|strain.harden|\bh1[1-9]\b|half.hard|full.hard|spring temper|drawn/i, 'cold'],
];

export function classifyMachinability(category, name, subcategory) {
  const key = machiningKey(name, subcategory);
  if (category === 'Metal') {
    for (const [re, k] of METAL_MACH) if (re.test(key)) return k;
    /* H6 W3-4b 판정 — 남는 금속은 **의도적 공백**이다(커버리지 숫자를 위해 억지 배정하지 않는다):
       · 백주철(Ni-Hard·고Cr): HV 550-600 탄화물 덩어리라 절삭 공정이 성립하지 않는다 — 연삭 전용.
       · Nitinol: 초탄성이라 날이 재료를 밀어내고 되튄다. 절삭보다 방전(EDM)·레이저가 표준.
       두 경우 모두 '절삭성 등급'을 주면 오히려 잘못된 기대를 만든다. */
    return null;   // 미매칭 = 안전한 null (카드 미표시) — 커버리지 확장은 overrides 로
  }
  if (category === 'Polymer') {
    for (const [re, k] of POLYMER_MACH) if (re.test(key)) return k;
    return POLYMER_DEFAULT;
  }
  return null;   // Ceramic/Composite — 절삭 아닌 별도 공정 (R125)
}

/** 탄소당량(CE·CET·Pcm)은 C-Mn·저합금강 식이다 — Ni 7 % 이상(마레이징·9% Ni·AerMet)에 쓰면 탄소가 거의 없는 강도 '위험'으로 나온다. */
export function classifyWeldModel(category, subcategory, composition) {
  if (category !== 'Metal') return null;
  const sub = subcategory || '';
  if (WELD_SCHAEFFLER_RE.test(sub)) return 'schaeffler';
  if (WELD_NONE_RE.test(sub)) return 'none';
  const ni = Array.isArray(composition) ? composition.find(([el]) => el === 'Ni')?.[1] : composition?.Ni;
  if (Math.max(0, ...(String(ni ?? '').match(/[\d.]+/g) ?? []).map(Number)) >= 7) return 'none';
  return 'ce';
}

export function classifyHtClass(heatTreatment) {
  const ht = String(heatTreatment || '');
  if (!ht) return null;
  for (const [re, cls] of HT_CLASSES) if (re.test(ht)) return cls;
  return null;
}

/** HT alloy-specific family — 클라이언트 ht-alloy-specific.ts 의 alloyPattern 을 파싱해 받은
 *  [{pattern: RegExp, familyName}] 목록으로 1회 매칭 (패턴 SSOT = 그 파일, 여기 중복 없음). */
export function classifyHtFamily(name, htFamilies) {
  for (const f of htFamilies) if (f.pattern.test(name || '')) return f.familyName;
  return null;
}

/* ── 선택 인사이트 그룹 (subcategory 기반; 콘텐츠는 data/selection-insights.json) ── */
export function classifyInsightGroup(category, subcategory) {
  const sub = subcategory || '';
  if (category === 'Metal') {
    if (/structural|shipbuilding|weathering|microalloyed|hsla|high-strength low|rail|pipeline|pressure vessel|armor/i.test(sub)) return 'structural-steel';
    if (/stainless.*(duplex|ph)/i.test(sub)) return 'stainless-highperf';
    if (/stainless/i.test(sub)) return 'stainless';
    if (/aluminum/i.test(sub)) return 'aluminum';
    if (/titanium/i.test(sub)) return 'titanium';
    if (/nickel superalloy/i.test(sub)) return 'ni-superalloy';
    if (/cobalt/i.test(sub)) return 'cobalt';
    if (/copper/i.test(sub)) return 'copper';
    if (/magnesium/i.test(sub)) return 'magnesium';
    if (/tool steel|maraging/i.test(sub)) return 'tool-steel';
    if (/refractory/i.test(sub)) return 'refractory';
    /* H6 W3-4b — 구조 강도가 아니라 특정 물성·용도가 선택을 지배하는 무리.
       'alloy steel' 포괄 규칙보다 **앞에** 둔다 (Zinc/Shape Memory/Controlled Expansion Alloy 가 먹히지 않도록). */
    if (/cast iron/i.test(sub)) return 'cast-iron';
    if (/controlled expansion|shape memory|electrical steel|beryllium/i.test(sub)) return 'functional-alloy';
    if (/zirconium/i.test(sub)) return 'zirconium';
    if (/zinc/i.test(sub)) return 'zinc-diecast';
    if (/carbon|alloy steel|spring|bearing|case|cr-mo|wear|heat-resistant|advanced high|press-harden|cryogenic/i.test(sub)) return 'carbon-alloy-steel';
    return null;
  }
  if (category === 'Polymer') {
    if (/ptfe|pvdf|etfe|fluoro/i.test(sub)) return 'pol-fluoro';
    if (/peek|pekk|pei|ultem|pai|pbi|pps|ppsu|psu|pes|lcp|polyimide/i.test(sub)) return 'pol-highperf';
    if (/elastomer|tpu|tpe|silicone|rubber/i.test(sub)) return 'pol-elastomer';
    /* E9 확장(2026-09-22) — 구조용 폼(PMI Rohacell 등)은 샌드위치 코어라 복합재 그룹의 코어 시나리오가 답이다
       (Composite 카테고리의 Foam Core·Honeycomb 도 'composite'). 단열·포장 폼은 DB 에 없다(구조재 전용). */
    if (/foam/i.test(sub)) return 'composite';
    if (/polyamide|pom|polycarbonate|pbt|pet\b|pmma|abs|asa|acetal|nylon|ppa/i.test(sub)) return 'pol-engineering';
    if (/polyethylene|uhmwpe|\bpp\b|pvc|polystyrene|pla|petg|eva|pcl|polyester|epoxy|pvb/i.test(sub)) return 'pol-commodity';
    return null;
  }
  // R226r — 세라믹·복합재 인사이트 그룹 (구조 세라믹 / 섬유·금속기지 복합재 when-to-use). 구조재 전용.
  if (category === 'Ceramic') return 'ceramic';
  if (category === 'Composite') return 'composite';
  return null;
}
