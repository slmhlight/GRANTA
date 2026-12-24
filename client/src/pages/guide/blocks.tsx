/*
 * 장 본문이 같이 쓰는 표·소제목·링크. 컴포넌트가 아니라 JSX 를 돌려주는 함수다 —
 * 자동링크 walker 는 완성된 트리의 글자를 걷기 때문에 안 풀린 컴포넌트 안은 보지 못한다.
 */
import type { ReactNode } from 'react';
import { Link } from 'wouter';

export const P = 'text-sm leading-relaxed';
export const UL = 'list-disc pl-6 mt-1 space-y-1 text-sm leading-relaxed';
export const OL = 'list-decimal pl-6 mt-1 space-y-1 text-sm leading-relaxed';

/** 표 한 장. widths: 열 너비 클래스(선택). */
export function tbl(head: string[], rows: ReactNode[][], widths?: string[]) {
  return (
    <div className="overflow-x-auto mt-2">
      <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
        <thead className="bg-muted/50 text-left">
          <tr>{head.map((h, i) => <th key={i} className={`p-2 font-semibold ${widths?.[i] ?? ''}`}>{h}</th>)}</tr>
        </thead>
        <tbody className="[&>tr]:border-t [&>tr]:border-border align-top text-[12.5px]">
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={`p-2 ${j === 0 ? 'font-medium' : ''}`}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function h4(children: ReactNode) {
  return <h4 className="text-sm font-bold text-foreground mt-4 mb-1">{children}</h4>;
}

/** 표 아래 출처·단서 한 줄. */
export function small(children: ReactNode) {
  return <p className="text-[11px] text-muted-foreground mt-1">{children}</p>;
}

/** 가이드 안의 절 링크 — sec('16.5') 는 /guide/ch16#16.5 로 간다. */
export function sec(no: string, label?: string) {
  return <Link href={`/guide/ch${no.split('.')[0]}${no.includes('.') ? `#${no}` : ''}`} className="text-accent hover:underline">{label ?? (no.includes('.') ? no : `Ch.${no}`)}</Link>;
}

/** 계산 도구 링크 — /tools?calc=<id>. */
export function tool(id: string, label: string) {
  return <Link href={`/tools?calc=${id}`} className="text-accent hover:underline">{label}</Link>;
}
