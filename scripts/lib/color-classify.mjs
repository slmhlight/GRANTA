/*
 * R226p Phase 5b — family-color 빌드타임 분류기 (런타임 name-regex 제거용).
 *
 * client/src/lib/material-colors.ts 의 CLASSES(순수 데이터: key·color·category|pattern)를 파싱해
 * 각 재료의 color key 를 계산 → m.profiles.colorFamily 로 스탬프. 런타임은 CLASS_COLOR 조회만.
 *
 * behavior identical: 구 classOf 와 동일 — concat = lower(subcategory + ' ' + name), category
 * 클래스는 category 일치, pattern 클래스는 regex(플래그 없음; concat 이 이미 소문자) first-match.
 */
import fs from 'node:fs';

/** material-colors.ts 파싱 → [{key, color, category|null, re|null}] (CLASSES 순서 보존) */
export function parseColorClasses(tsPath) {
  const src = fs.readFileSync(tsPath, 'utf8');
  const start = src.indexOf('export const CLASSES');
  const end = src.indexOf('];', start);
  if (start < 0 || end < 0) throw new Error('material-colors.ts CLASSES 파싱 실패');
  const body = src.slice(start, end);
  const out = [];
  // 각 { key:'..', color:'..', category:'..'? , pattern:'..'? } (필드 순서 규약)
  const re = /\{\s*key:\s*'([^']+)',\s*color:\s*'([^']+)'(?:,\s*category:\s*'([^']+)')?(?:,\s*pattern:\s*'((?:[^'\\]|\\.)*)')?\s*\}/g;
  let m;
  while ((m = re.exec(body))) {
    const key = m[1], color = m[2], category = m[3] || null;
    let reg = null;
    if (m[4]) {
      const pattern = m[4].replace(/\\'/g, "'").replace(/\\\\/g, '\\');   // JS 문자열 escape 해제
      reg = new RegExp(pattern);   // 플래그 없음 (구 코드와 동일; concat 이 소문자)
    }
    out.push({ key, color, category, re: reg });
  }
  return out;
}

/* subcategory 가 금속 계열을 이미 말하면 그것이 색을 정한다. 이름 키워드를 먼저 보면
   'Aluminum - Cu Alloys (2xxx)' 의 cu → Copper, CuNi30 의 nickel → Nickel, AA 5xxx 의 Mg 계열명 → Magnesium,
   C-103 (Nb-Hf-Ti) 의 ti → Titanium, Aheadd(Al-Fe-Zr) → Steel 처럼 79 entry 가 남의 색을 받았다.
   계열이 이름에만 있는 subcategory(Controlled Expansion·Shape Memory·Zinc·Beryllium)는 아래 패턴으로. */
const SUBCAT_COLOR = [
  [/^aluminum\b/, 'Aluminum'], [/^copper alloy\b/, 'Copper'], [/^nickel (?:superalloy|alloy)\b/, 'Nickel'],
  [/^titanium\b/, 'Titanium'], [/^zirconium alloy\b/, 'Titanium'], [/^cobalt alloy\b/, 'Cobalt'],
  [/^magnesium\b/, 'Magnesium'], [/^refractory metal\b/, 'Refractory'],
  [/^(?:[\w/ -]*\bsteel|cast iron|maraging steel)\b/, 'Steel'],
];

/** 재료 → color key. 금속은 subcategory 계열 우선, 그 외 CLASSES first-match. */
export function classifyColorKey(classes, subcategory, name, category) {
  const sub = String(subcategory || '').toLowerCase();
  if (category === 'Metal' || !category) for (const [re, key] of SUBCAT_COLOR) if (re.test(sub)) return key;
  const s = `${subcategory || ''} ${name || ''}`.toLowerCase();
  for (const c of classes) {
    if (c.category) { if (category === c.category) return c.key; }
    else if (c.re && c.re.test(s)) return c.key;
  }
  return 'Other';
}
