/*
 * 환산 도구 — 단위 · 연신율 게이지 길이 · 전기/열전도도. 수식은 lib/decision-calcs.ts, 원리는 가이드 12.6.
 */
import { useState } from 'react';
import {
  UNIT_QUANTITIES, convertUnit, unitWarning, validateUnit, convertElongation, validateElongation, type ElongationSteel, type Gauge,
  convertConductivity, validateConductivity, type ConductivityUnit,
} from '@/lib/decision-calcs';
import { Issues, NumField, Out, Select, ToolCard, issueOf } from './shared';

const show = (v: number) => (v !== 0 && (Math.abs(v) >= 1e6 || Math.abs(v) < 1e-3) ? v.toExponential(3) : String(Number(v.toPrecision(5))));

export function UnitConvert() {
  const [qid, setQid] = useState('stress');
  const quantity = UNIT_QUANTITIES.find((q) => q.id === qid) ?? UNIT_QUANTITIES[0];
  const [from, setFrom] = useState('ksi');
  const [value, setValue] = useState(150);
  const issues = validateUnit(quantity, from, value);
  const warn = issues.length ? null : unitWarning(quantity, from, value);
  return (
    <ToolCard
      title="재료 데이터 단위 환산"
      intro={<>미국 규격·데이터시트의 ksi, °F, ft·lbf 를 한 번에 옮깁니다. 넣은 값이 같은 종류의 모든 단위로 나옵니다.</>}
      note={<>온도 <b>차이</b>는 이 환산을 쓰지 마세요 — 25 °F 차이는 13.9 °C 차이입니다(5/9 만 곱함). 규격 최소값을 옮길 때는 반올림으로 요구값이 낮아지지 않게 하세요.</>}
      guideLabel="Guide Ch.19 데이터 해석 · 단위"
    >
      <div className="grid grid-cols-3 gap-2 mb-3">
        <Select id="uc-q" label="종류" value={qid} options={UNIT_QUANTITIES.map((q) => [q.id, q.label] as const)}
          onChange={(id) => { setQid(id); setFrom(UNIT_QUANTITIES.find((q) => q.id === id)!.units[0].id); }} />
        <NumField id="uc-v" label="값" step="any" value={value} onChange={setValue} issue={issueOf(issues, 'value')} />
        <Select id="uc-from" label="단위" value={from} options={quantity.units.map((u) => [u.id, u.label] as const)} onChange={setFrom} />
      </div>
      <Issues issues={issues} />
      {warn && <p className="text-[11.5px] text-amber-700 mb-1" role="status">{warn}</p>}
      {!issues.length && (
        <dl className="rounded bg-muted/30 p-2 text-[13px] grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5" data-testid="uc-result">
          {convertUnit(quantity, from, value).filter((u) => u.id !== from).map((u) => (
            <div key={u.id} className="contents"><dt className="text-muted-foreground">{u.label}</dt><dd className="font-mono font-semibold">{show(u.value)}</dd></div>
          ))}
        </dl>
      )}
    </ToolCard>
  );
}

const GAUGE_OPTIONS: ReadonlyArray<readonly [Gauge, string]> = [
  ['5D', '5D = 5.65√S₀ (ISO · A5)'], ['4D', '4D (ASTM E8 둥근 시편)'], ['10D', '10D = 11.3√S₀ (A10)'], ['fixed', '고정 길이 (50 · 80 mm 등)'],
];

export function ElongationConvert() {
  const [A, setA] = useState(20);
  const [steel, setSteel] = useState<ElongationSteel>('ferritic');
  const [from, setFrom] = useState({ gauge: 'fixed' as Gauge, L0: 50, S0: 75 });
  const [to, setTo] = useState({ gauge: '5D' as Gauge, L0: 80, S0: 75 });
  const issues = validateElongation(A, from, to);
  const r = issues.length ? null : convertElongation(A, steel, from, to);
  const side = (id: 'from' | 'to', label: string, spec: typeof from, set: (s: typeof from) => void) => (
    <div className="space-y-1.5">
      <Select id={`el-${id}`} label={label} value={spec.gauge} options={GAUGE_OPTIONS} onChange={(gauge) => set({ ...spec, gauge })} />
      {spec.gauge === 'fixed' && (
        <div className="grid grid-cols-2 gap-2">
          <NumField id={`el-${id}-l`} label="L₀ (mm)" value={spec.L0} onChange={(L0) => set({ ...spec, L0 })} issue={issueOf(issues, `${id}L0`)} />
          <NumField id={`el-${id}-s`} label="단면적 S₀ (mm²)" value={spec.S0} onChange={(S0) => set({ ...spec, S0 })} issue={issueOf(issues, `${id}S0`)} />
        </div>
      )}
    </div>
  );
  return (
    <ToolCard
      title="연신율 게이지 길이 환산 (ISO 2566)"
      intro={<>같은 재료라도 짧은 게이지로 재면 연신율이 크게 나옵니다. ISO 2566 의 식 A₂ = A₁·(r₁/r₂)ⁿ 으로 옮깁니다. r = L₀/√S₀, n 은 탄소·저합금강 0.4, 오스테나이트강 0.127 입니다.</>}
      note={<><b>쓸 수 있는 강이 정해져 있습니다.</b> 탄소·저합금강은 열간압연·Normalizing·Annealing 상태의 300–700 MPa, 오스테나이트강은 Solution treatment 상태의 450–750 MPa 입니다. Quenching + Tempering 강, 냉간압연강, 알루미늄·티타늄·니켈 합금에는 쓰지 마세요. LPBF 재료도 이 범위에서 확인된 것이 아니므로 어림으로만 보고, 합격 판정은 같은 게이지의 시험으로 하세요.</>}
      guideLabel="Guide 12.6 데이터시트 숫자 옮기기"
    >
      <div className="grid grid-cols-2 gap-2 mb-2">
        <NumField id="el-a" label="측정한 연신율 (%)" value={A} onChange={setA} issue={issueOf(issues, 'A')} />
        <Select id="el-steel" label="강 종류" value={steel} onChange={setSteel} options={[['ferritic', '탄소·저합금강 (n = 0.4)'], ['austenitic', '오스테나이트강 (n = 0.127)']]} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        {side('from', '측정한 게이지', from, setFrom)}
        {side('to', '옮길 게이지', to, setTo)}
      </div>
      <Issues issues={issues} />
      {r && <div className={Out}><div>옮긴 연신율 ≈ <b className="text-base">{r.value.toFixed(1)} %</b> <span className="text-muted-foreground">(계수 {r.factor.toFixed(3)})</span></div></div>}
    </ToolCard>
  );
}

export function ConductivityConvert() {
  const [unit, setUnit] = useState<ConductivityUnit>('IACS');
  const [value, setValue] = useState(44);
  const issues = validateConductivity(unit, value);
  const r = issues.length ? null : convertConductivity(unit, value);
  return (
    <ToolCard
      title="전기전도도 환산과 열전도도 어림"
      intro={<>%IACS, MS/m, µΩ·cm 를 서로 옮기고, 전자가 나르는 열전도도 k = L·σ·T (L = 2.44×10⁻⁸ W·Ω/K², 20 °C)를 함께 보여 줍니다. 처음 값은 EOS AlSi10Mg T6 의 44 %IACS 입니다.</>}
      note={<><b>알루미늄·구리 합금에만 어림으로 쓰세요.</b> 스테인리스·티타늄·니켈·코발트 합금은 격자가 나르는 열이 커서 실제 열전도도가 대체로 이 값의 1.6~2.1배입니다. 전기전도도는 와전류로 몇 초면 재므로 열처리 확인에 특히 쓸모 있습니다.</>}
      guideLabel="Guide 12.6 데이터시트 숫자 옮기기"
    >
      <div className="grid grid-cols-2 gap-2 mb-3">
        <NumField id="cd-v" label="값 (20 °C)" step="any" value={value} onChange={setValue} issue={issueOf(issues, 'value')} />
        <Select id="cd-u" label="단위" value={unit} onChange={setUnit} options={[['IACS', '%IACS'], ['MSm', 'MS/m'], ['uOhmcm', 'µΩ·cm (비저항)']]} />
      </div>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div><b>{show(r.iacs)}</b> %IACS = <b>{show(r.msm)}</b> MS/m = <b>{show(r.uohmcm)}</b> µΩ·cm</div>
          <div>전자가 나르는 열전도도 ≈ <b>{r.kElectron.toFixed(0)}</b> W/m·K</div>
          <div className="text-[11.5px] text-amber-700">측정값이 아닙니다. 알루미늄은 보통 이보다 5~15 % 낮습니다(EOS AlSi10Mg T6 는 44 %IACS 에 155–165 W/m·K). 열전도도 요구의 합격은 시험 값으로 정하세요.</div>
        </div>
      )}
    </ToolCard>
  );
}
