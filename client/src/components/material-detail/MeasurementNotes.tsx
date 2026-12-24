/* 물성 표 아래 접이식 안내 — 다른 자료와 견주기 전에 맞출 시험 조건. */
import { Link } from 'wouter';
import { useLang } from '@/lib/i18n';
import { StandardText } from '@/lib/ref-link';
import type { PropertyMeta } from '@/lib/materials';
import { PROPERTY_MEASUREMENT } from '@/lib/property-measurement';

export function MeasurementNotes({ props }: { props: PropertyMeta[] }) {
  const { lang } = useLang();
  const rows = props.filter((p) => PROPERTY_MEASUREMENT[String(p.key)]);
  if (!rows.length) return null;
  return (
    <details className="mt-1.5 group/measure" data-testid="measurement-notes">
      <summary className="text-[11px] text-accent cursor-pointer hover:underline list-none flex items-center gap-1 select-none">
        <span className="transition-transform group-open/measure:rotate-90">▸</span>
        {lang === 'en' ? 'Test conditions to match before comparing' : '다른 값과 비교하기 전에 맞출 시험 조건'}
      </summary>
      <dl className="mt-1 pl-3 space-y-1.5 text-[11px] leading-snug">
        {rows.map((p) => {
          const m = PROPERTY_MEASUREMENT[String(p.key)];
          return (
            <div key={p.key}>
              <dt className="font-medium text-foreground/80">{p.label}{m.std && <span className="font-normal text-muted-foreground"> — <StandardText text={m.std} /></span>}</dt>
              <dd className="text-muted-foreground">
                {m.match[lang]}
                {m.sections.map((no) => <Link key={no} href={`/guide/ch${no.split('.')[0]}#${no}`} className="ml-1.5 text-accent hover:underline whitespace-nowrap">{lang === 'en' ? `Guide ${no}` : `가이드 ${no}`}</Link>)}
              </dd>
            </div>
          );
        })}
      </dl>
    </details>
  );
}
