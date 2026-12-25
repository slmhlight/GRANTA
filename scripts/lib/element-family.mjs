// P3 — element-family 를 subcategory 기반으로 재도출 (composition 의 Fe="balance" 오태깅 회피;
//   예: Inconel 718 은 Fe 가 balance 표기지만 base 는 Ni → "Nickel Superalloy" subcat 이 신뢰 신호).
export function subcatElFam(sub) {
  const s = String(sub || '').toLowerCase();
  if (/cobalt|stellite|\bl-?605\b/.test(s)) return 'Cobalt-based';
  if (/iron-nickel|invar/.test(s)) return 'Iron-based';
  if (/nickel|inconel|incoloy|hastelloy|haynes|monel|nimonic|superalloy|waspaloy/.test(s)) return 'Nickel-based';
  if (/titanium|\bti[\s-]/.test(s)) return 'Titanium-based';
  if (/alumin/.test(s)) return 'Aluminum-based';
  if (/magnesium/.test(s)) return 'Magnesium-based';
  if (/copper|bronze|brass|cupro|cu[\s-]/.test(s)) return 'Copper-based';
  if (/refractory|tungsten|tantalum|niobium|molybden|rhenium|zirconium/.test(s)) return 'Refractory';
  if (/zinc/.test(s)) return 'Zinc-based';
  if (/berylli/.test(s)) return 'Beryllium-based';
  if (/shape memory|nitinol/.test(s)) return 'Nickel-based';   // Nitinol Ni-Ti
  if (/steel|iron|ferritic|martensitic|austenitic|duplex|stainless|maraging|invar|kovar|controlled expansion|expansion alloy/.test(s)) return 'Iron-based';
  return null;
}
