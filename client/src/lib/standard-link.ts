/*
 * 글 속의 규격 번호와 가이드 장·절 번호를 링크 조각으로 자른다.
 * 규격 주소는 data/standard-links.json 에 있는 것만 쓴다 — 번호로 주소를 지어내지 않는다.
 * 절 번호는 "15.4절" 처럼 절이 붙은 것만 본다. 맨 숫자는 물성값과 구별되지 않는다(정규화 엔탈피 7.3).
 */
import LINKS from '../../../data/standard-links.json';

export const STANDARD_LINKS: Readonly<Record<string, string>> = LINKS;

export type RefPart =
  | { kind: 'text'; s: string }
  | { kind: 'standard'; s: string; href: string }
  | { kind: 'guide'; s: string; href: string };

const STANDARD = [
  /(?<![\w/])ASTM ([A-G]\d{1,4})(?:\/\1M)?(?:-\d{2}[a-z]?)?(?![\dA-Za-z])/,
  /* "ASTM E10 (Brinell) · E92" 처럼 앞의 ASTM 을 함께 쓰는 번호 */
  /(?<=ASTM [A-G]\d[^가-힣]*[·/]\s?)([A-G]\d{1,4})(?![\dA-Za-z])/,
  /(?<![\w/])(ISO(?:\/ASTM)? \d{2,5}(?:-\d{1,2}(?!\d))?)(?::\d{4})?(?!\d)/,
  /(?<!\w)AMS ?(\d{4}(?:\/\d(?!\d))?)[A-Z]?(?![\dA-Za-z])/,
  /(?<!\w)(SAE J\d+)(?!\d)/,
  /(?<!\w)ASM Handbook,? Vol\. ?(\d+[A-E]?)(?!\w)/,
];
/* 측정 장은 표에서 ASTM 을 빼고 E 번호만 쓴다. 논문 쪽 번호(E21)가 있는 참고문헌에는 쓰지 않는다. */
const BARE_E = /(?<![\w-])(E\d{2,4})(?![\w-])/;
const GUIDE = [
  /(?<!MMPDS )Ch\.\s?(\d{1,2}(?:\.\d{1,2})?)(?!\d)/,
  /(?<=Ch\.\s?\d{1,2}\s?[~–·])(\d{1,2})(?![\d.])/,
  /(?<![\d.])(\d{1,2}\.\d{1,2})(?:\s?절|(?=(?:\s?[~–·]\s?\d{1,2}\.\d{1,2})+\s?절))/,
];

const join = (res: RegExp[]) => new RegExp(res.map((r) => `(?:${r.source})`).join('|'), 'g');
/* 여러 식을 하나로 이으면 \1 의 번호가 밀리므로 첫 식(ASTM)을 맨 앞에 둔다. */
const STANDARD_RE = join(STANDARD);
const BODY_RE = join([...STANDARD, BARE_E, ...GUIDE]);

function standardKey(hit: string, no: string): string {
  if (/^ASM /.test(hit)) return `ASM Handbook Vol.${no}`;
  if (/^AMS/.test(hit)) return `AMS ${no}`;
  return /^[A-G]\d/.test(no) ? `ASTM ${no}` : no;
}

function split(text: string, re: RegExp, seen?: Set<string>): RefPart[] {
  const out: RefPart[] = [];
  let pos = 0;
  for (const m of Array.from(text.matchAll(re))) {
    const no = m.slice(1).find((g) => g !== undefined) as string;
    const chapter = Number(no.split('.')[0]);
    const isGuide = /^Ch\./.test(m[0]) || /^\d/.test(m[0]);
    let href: string | undefined;
    if (isGuide) {
      if (chapter >= 1 && chapter <= 19) href = `/guide/ch${chapter}${no.includes('.') ? `#${no}` : ''}`;
    } else {
      const key = standardKey(m[0], no);
      href = STANDARD_LINKS[key];
      if (href && seen?.has(key)) continue;
      if (href) seen?.add(key);
    }
    if (!href) continue;
    if (m.index > pos) out.push({ kind: 'text', s: text.slice(pos, m.index) });
    out.push({ kind: isGuide ? 'guide' : 'standard', s: m[0], href });
    pos = m.index + m[0].length;
  }
  if (pos < text.length || !out.length) out.push({ kind: 'text', s: text.slice(pos) });
  return out;
}

/** 참고문헌 한 줄 — 규격과 ASM Handbook 권만. */
export const splitStandards = (text: string): RefPart[] => split(text, STANDARD_RE);

/** 가이드 본문 — 규격(seen 에 없는 첫 등장)과 장·절 번호. */
export const splitGuideText = (text: string, seen: Set<string>): RefPart[] => split(text, BODY_RE, seen);
