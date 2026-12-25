/* LPBF 논문 실측을 대표값 옆에 병기하는 상세 패널 블록. */
import type { Material } from '@/lib/materials';
import { ALL_NUMERIC_PROPERTIES } from '@/lib/materials';
import { useLang, useT } from '@/lib/i18n';
import { useUnitSystem, displayNumber, displayUnit } from '@/lib/unit-context';
import { nonLpbfProps, shownValue, summarizeLiterature, type LiteratureRecord, type LiteratureRow } from '@/lib/am-literature';

const num = (v: number) => String(+v.toFixed(1));
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const cyclesText = (n: number) => {
  const e = Math.floor(Math.log10(n)), m = +(n / 10 ** e).toFixed(1);
  return `${m === 1 ? '' : `${m}×`}10${String(e).replace(/\d/g, (d) => SUP[d])}`;
};

export function LiteratureValues({ material, elevated }: { material: Material; elevated: boolean }) {
  const t = useT();
  const en = useLang().lang === 'en';
  const sys = useUnitSystem();
  const recs = (material.literature ?? []).filter((r) => (r.temp_C != null) === elevated);
  if (!recs.length) return null;
  const labelOf = (r: LiteratureRecord) => {
    const base = ALL_NUMERIC_PROPERTIES.find((p) => p.key === r.property)?.label ?? r.property;
    return r.temp_C == null ? base : `${base}, ${num(displayNumber('temp', r.temp_C, sys)!)} ${displayUnit('temp', '°C', sys)}`;
  };
  const local = (r: LiteratureRow): LiteratureRow => (en ? { ...r, ...r.en } : r);
  const conditions = (r: LiteratureRow) => [
    r.heat_treatment,
    r.surface && `${t('detail.lit.surface')} ${r.surface}`,
    r.orientation,
    r.R != null && `R = ${String(r.R).replace('-', '−')}`,
    r.cycles != null && `${cyclesText(r.cycles)} ${t('detail.lit.cycles')}`,
    r.loading,
    r.n != null && `n = ${r.n}`,
    r.standard,
    r.machine,
    r.as_printed && `${t('detail.lit.asPrinted')} ${r.as_printed}`,
  ].filter(Boolean).join(' · ');
  return (
    <div className="rounded border border-sky-200 bg-sky-50/50 p-2 space-y-2" data-testid={elevated ? 'literature-elevated' : 'literature-room'}>
      <h4 className="text-[11px] font-semibold text-sky-900">{t('detail.lit.title')}</h4>
      {recs.map((rec) => {
        const shown = shownValue(material, rec);
        const s = summarizeLiterature(rec, shown);
        const v = (x: number) => num(displayNumber(rec.property, x, sys)!);
        const unit = displayUnit(rec.property, rec.unit, sys);
        const rows: Array<[LiteratureRow['group'], string]> = [
          ['main', t('detail.lit.main')], ['as-built', t('detail.lit.asBuilt')], ['polished', t('detail.lit.polished')], ['other', t('detail.lit.other')],
        ];
        return (
          <div key={`${rec.property}-${rec.temp_C ?? ''}`} className="text-[11px] leading-relaxed" data-testid={`literature-${rec.property}`}>
            <p>
              <b className="text-foreground/80">{labelOf(rec)}</b>{' '}
              <span className="font-mono">{v(s.range[0])}–{v(s.range[1])} {unit}</span>{' '}
              <span className="text-muted-foreground">({t('detail.lit.studies').replace('{n}', String(s.studies))})</span>
            </p>
            {s.asBuilt && <p>{t('detail.lit.asBuilt')} <span className="font-mono">{v(s.asBuilt[0])}–{v(s.asBuilt[1])} {unit}</span></p>}
            {shown != null && s.verdict && (
              <p className={s.verdict === 'above' || s.aboveAsBuilt ? 'text-amber-800 font-medium' : 'text-muted-foreground'} data-testid="literature-verdict">
                {t(`detail.lit.${s.verdict}`).replace('{v}', `${v(shown)} ${unit}`)}{s.verdict !== 'above' && s.aboveAsBuilt && <> {t('detail.lit.aboveAsBuilt')}</>}
              </p>
            )}
            <p className="text-muted-foreground">{(en && rec.en?.note) || rec.note}</p>
            <details className="mt-0.5 group/lit">
              <summary className="text-accent cursor-pointer hover:underline list-none flex items-center gap-1 select-none">
                <span className="transition-transform group-open/lit:rotate-90">▸</span>{t('detail.lit.rows').replace('{n}', String(rec.rows.length))}
              </summary>
              {rows.map(([g, title]) => {
                const items = rec.rows.filter((r) => r.group === g).map(local);
                if (!items.length) return null;
                return (
                  <div key={g} className="mt-1 pl-3">
                    <p className="font-medium text-foreground/70">{title}</p>
                    <ul className="space-y-1">
                      {items.map((r, i) => (
                        <li key={i} className="leading-snug">
                          <span className="font-mono font-medium">{v(r.value)} {unit}</span> — {conditions(r)}{r.excluded && <> ({r.excluded})</>} ·{' '}
                          <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{r.study}</a>, {r.location}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </details>
          </div>
        );
      })}
      <p className="text-[10px] text-muted-foreground">{t('detail.lit.foot')}</p>
    </div>
  );
}

/** 피로·충격·파괴인성이 LPBF 시험값이 아님을 물성 이름과 함께 적는다. */
export function NonLpbfNote({ material }: { material: Material }) {
  const t = useT();
  const items = nonLpbfProps(material);
  if (!items.length) return null;
  const names = (o: string) => items.filter((i) => i.origin === o).map((i) => t(`detail.origin.${i.key}`)).join(' · ');
  return (
    <p className="text-[10.5px] leading-relaxed text-amber-800" data-testid="non-lpbf-note">
      {(['handbook', 'estimated'] as const).filter((o) => names(o)).map((o) => (
        <span key={o} className="block"><b>{names(o)}</b>: {t(`detail.origin.${o}`)}</span>
      ))}
    </p>
  );
}
