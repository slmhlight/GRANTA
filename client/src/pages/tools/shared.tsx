/*
 * 도구 카드 공용 입력·오류 표시 — Tools.tsx 의 기존 계산기와 tools/*.tsx 가 함께 쓴다.
 */
import { type ReactNode } from 'react';
import { Link } from 'wouter';
import { BookOpen, Calculator } from 'lucide-react';
import type { ValidationIssue } from '@/lib/engineering-calcs';
import { useLang } from '@/lib/i18n';

/* <select> 의 value 는 string 이다. 예전에는 `as any` 로 상태에 그대로 밀어 넣었는데,
   그러면 목록에 없는 값이 들어와도 컴파일도 런타임도 아무 말을 안 한다. 허용 목록에서
   찾아서 넣고, 못 찾으면 상태를 바꾸지 않는다. */
export function onPick<T extends string>(allowed: readonly T[], set: (v: T) => void) {
  return (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = allowed.find((a) => a === e.target.value);
    if (v !== undefined) set(v);
  };
}

export const W = 'rounded-lg border border-border bg-card p-4';
export const In = 'h-7 px-2 text-[12px] rounded border border-border bg-background focus:outline-none focus:border-accent';
export const Lab = 'text-[11px] font-semibold text-muted-foreground block mb-1';
export const Out = 'rounded bg-muted/30 p-2 text-[13px] space-y-0.5';

/* AUD F24 (2026-09-22) — 모든 입력은 <label htmlFor> 로 이름이 연결된다(스크린리더가 "spinbutton" 이 아니라
   "구멍 d (mm)" 를 읽는다). 검증 메시지는 aria-describedby 로 같은 칸에 묶인다(감사 F13). */
export function NumField({ id, label, value, onChange, step, issue, className }: {
  id: string; label: ReactNode; value: number; onChange: (v: number) => void; step?: number | string; issue?: ValidationIssue; className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={Lab}>{label}</label>
      <input
        id={id} type="number" step={step} className={In + ' w-full' + (issue ? ' border-rose-400' : '')} value={Number.isFinite(value) ? value : ''}
        aria-invalid={issue ? true : undefined} aria-describedby={issue ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value === '' ? Number.NaN : Number(e.target.value))}
      />
      {issue && <p id={`${id}-err`} className="text-[10.5px] text-rose-700 mt-0.5 leading-tight">{issue.msg}</p>}
    </div>
  );
}

export function Select<T extends string>({ id, label, value, options, onChange }: {
  id: string; label: ReactNode; value: T; options: ReadonlyArray<readonly [T, string]>; onChange: (v: T) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={Lab}>{label}</label>
      <select id={id} className={In + ' w-full'} value={value} onChange={onPick(options.map(([v]) => v), onChange)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}

/** 입력 오류가 하나라도 있으면 결과 대신 이 블록을 보여준다 — NaN·Infinity·모델 밖 수치를 결과처럼 내지 않는다. */
export function Issues({ issues, translated }: { issues: ValidationIssue[]; translated?: boolean }) {
  const en = useLang().lang === 'en' && translated;
  if (!issues.length) return null;
  return (
    <div role="alert" className="rounded border border-rose-200 bg-rose-50 p-2 text-[12px] text-rose-800">
      <p className="font-semibold">{en ? 'Check the inputs — no result was calculated.' : '입력을 확인하세요 — 결과를 계산하지 않았습니다.'}</p>
      <ul className="list-disc pl-4 mt-0.5 space-y-0.5">{issues.map((i) => <li key={i.field + i.msg}>{i.msg}</li>)}</ul>
    </div>
  );
}
export const issueOf = (issues: ValidationIssue[], field: string) => issues.find((i) => i.field === field);

/** 링크 글자의 번호로 주소를 만든다 — 'Guide 12.5 …' 는 12장의 12.5 절, 'Guide Ch.19 …' 는 19장. */
const guideHref = (label: string) => { const m = label.match(/(\d+)(\.\d+)?/); return m ? `/guide/ch${m[1]}${m[2] ? `#${m[0]}` : ''}` : '/guide'; };

/** 카드 틀 — 제목·한 줄 설명·본문·주의·가이드 링크. */
export function ToolCard({ title, intro, note, guideLabel, children }: {
  title: string; intro: ReactNode; note: ReactNode; guideLabel: string; children: ReactNode;
}) {
  return (
    <div className={W}>
      <h3 className="text-xs font-semibold tracking-wide text-accent mb-2 flex items-center gap-1.5"><Calculator className="w-3.5 h-3.5" /> {title}</h3>
      <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">{intro}</p>
      {children}
      <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">{note}</p>
      <Link href={guideHref(guideLabel)} className="text-[11px] text-accent hover:underline inline-flex items-center gap-0.5 mt-1"><BookOpen className="w-3 h-3" /> {guideLabel} →</Link>
    </div>
  );
}
