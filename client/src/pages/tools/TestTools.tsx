/*
 * 시험·결함 판정 도구 — 시편 통계 · 아르키메데스 · √area 피로 · 평균응력 · 임계 균열. 수식은 lib/decision-calcs.ts, 원리는 가이드 12장 · 15~18장.
 */
import { useState } from 'react';
import {
  parseSamples, validateSamples, sampleStats, sampleVerdict, type SampleVerdict,
  archimedes, validateArchimedes, murakami, murakamiAllowableArea, validateMurakami, type DefectLocation,
  meanStress, validateMeanStress, criticalCrack, validateCrack, type CrackShape,
} from '@/lib/decision-calcs';
import { In, Issues, Lab, NumField, Out, Select, ToolCard, issueOf } from './shared';

const VERDICT: Record<SampleVerdict, { tone: string; text: string }> = {
  below: { tone: 'text-rose-700', text: '미달 — 요구값보다 낮은 시편이 있거나 평균이 낮습니다. 원인을 찾기 전에는 합격으로 둘 수 없습니다.' },
  'mean-only': { tone: 'text-amber-700', text: '평균은 넘지만 평균의 95 % 신뢰구간이 요구값에 걸칩니다. 시편을 늘려 다시 판단하세요.' },
  'mean-sure': { tone: 'text-amber-700', text: '평균은 요구값을 넘는다고 말할 수 있습니다. 개별 부품의 90 % 가 넘는다고는 아직 말할 수 없습니다.' },
  lower90: { tone: 'text-emerald-700', text: '90 % 이상이 요구값을 넘는다고 95 % 신뢰로 말할 수 있습니다. 99 % 까지는 아닙니다.' },
  lower99: { tone: 'text-emerald-700', text: '99 % 이상이 요구값을 넘는다고 95 % 신뢰로 말할 수 있습니다.' },
};

export function SampleStats() {
  const [text, setText] = useState('905, 921, 889, 930, 912');
  const [required, setRequired] = useState(860);
  const parsed = parseSamples(text);
  const issues = validateSamples(parsed);
  if (!Number.isFinite(required)) issues.push({ field: 'required', msg: '요구 하한을 입력하세요.' });
  const s = issues.length ? null : sampleStats(parsed.values);
  const v = s && VERDICT[sampleVerdict(s, required)];
  const dataIssue = issueOf(issues, 'data');
  return (
    <ToolCard
      title="시편 통계와 합격 판정"
      intro={<>같은 방향·같은 상태의 시편 값을 넣으면 평균의 신뢰구간과 <b>개별값의 허용 하한</b>(평균 − k·s)을 함께 보여 줍니다. 처음 값은 가이드 15.3 의 연습 자료입니다.</>}
      note={<>정규분포이고 같은 모집단에서 뽑았다고 가정합니다. 90 %·99 % 하한은 B-basis·A-basis 와 같은 확률 정의지만, <b>공식 허용값이 아닙니다</b> — MMPDS 는 시편 수·lot 수·분포 검정을 따로 요구합니다. XY 와 Z 를 섞어 넣지 마세요.</>}
      guideLabel="Guide 15.3 기초 통계"
    >
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2 mb-3">
        <div>
          <label htmlFor="ss-data" className={Lab}>측정값 (쉼표·공백·줄바꿈으로 구분)</label>
          <textarea id="ss-data" rows={2} className={In + ' w-full h-auto py-1 font-mono' + (dataIssue ? ' border-rose-400' : '')} value={text} onChange={(e) => setText(e.target.value)} aria-invalid={dataIssue ? true : undefined} />
        </div>
        <NumField id="ss-req" label="요구 하한" value={required} onChange={setRequired} issue={issueOf(issues, 'required')} />
      </div>
      <Issues issues={issues} />
      {s && v && (
        <div className={Out}>
          <div>n = {s.n} · 평균 <b>{s.mean.toFixed(1)}</b> · 표준편차 s {s.sd.toFixed(1)} · 최소 {s.min}</div>
          <div>평균의 95 % 신뢰구간: {(s.mean - s.half).toFixed(1)} ~ {(s.mean + s.half).toFixed(1)}</div>
          <div>개별값 하한 (90 %, 95 % 신뢰): <b>{s.lower90.toFixed(1)}</b> <span className="text-muted-foreground">k = {s.k90.toFixed(2)}</span></div>
          <div>개별값 하한 (99 %, 95 % 신뢰): <b>{s.lower99.toFixed(1)}</b> <span className="text-muted-foreground">k = {s.k99.toFixed(2)}</span></div>
          <div className={`font-semibold pt-1 border-t border-border/40 ${v.tone}`} data-testid="ss-verdict">{v.text}</div>
        </div>
      )}
    </ToolCard>
  );
}

export function Archimedes() {
  const [air, setAir] = useState(14.93);
  const [water, setWater] = useState(11.56);
  const [T, setT] = useState(22);
  const [ref, setRef] = useState(4.43);
  const inp = { air, water, T, ref };
  const issues = validateArchimedes(inp);
  const r = issues.length ? null : archimedes(inp);
  return (
    <ToolCard
      title="아르키메데스 밀도 → 상대밀도"
      intro={<>D = A·ρw/(A − F). 물의 밀도는 ASTM B311 표에서 온도로 읽습니다. 처음 값은 가이드 16.5 의 Ti-6Al-4V 연습 자료입니다.</>}
      note={<>같은 실험실에서 되풀이해도 0.025 g/cm³ 까지는 다르게 나올 수 있습니다(B311). 그보다 작은 차이로 “더 치밀하다”고 말할 수 없습니다. 기공의 크기와 위치는 단면이나 CT 로 봐야 합니다.</>}
      guideLabel="Guide 16.5 밀도와 기공"
    >
      <div className="grid grid-cols-2 gap-2 mb-3">
        <NumField id="ar-a" label="공기 중 질량 A (g)" step="0.001" value={air} onChange={setAir} issue={issueOf(issues, 'air')} />
        <NumField id="ar-f" label="물속 질량 F (g)" step="0.001" value={water} onChange={setWater} issue={issueOf(issues, 'water')} />
        <NumField id="ar-t" label="물 온도 (°C)" step="0.5" value={T} onChange={setT} issue={issueOf(issues, 'T')} />
        <NumField id="ar-ref" label="기준 밀도 (g/cm³)" step="0.01" value={ref} onChange={setRef} issue={issueOf(issues, 'ref')} />
      </div>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>밀도 D = <b>{r.rho.toFixed(3)}</b> g/cm³</div>
          <div>상대밀도 = <b className="text-base">{r.relative.toFixed(2)} %</b> <span className="text-muted-foreground">(반복 한계 ±{r.repeatPct.toFixed(2)} %p)</span></div>
          {r.porosity >= 0
            ? <div>기공률 ≈ {r.porosity.toFixed(2)} %{r.porosity < r.repeatPct && <span className="text-amber-700"> — 반복 한계보다 작아 이 값만으로 기공률을 구별할 수 없습니다.</span>}</div>
            : <div className="text-amber-700">100 % 를 넘었습니다 — 기준 밀도가 낮게 잡혔거나 표면 틈에 물이 들어갔을 수 있습니다.</div>}
        </div>
      )}
    </ToolCard>
  );
}

export function DefectFatigue() {
  const [HV, setHV] = useState(320);
  const [area, setArea] = useState(60);
  const [R, setR] = useState(-1);
  const [location, setLocation] = useState<DefectLocation>('surface');
  const [target, setTarget] = useState(300);
  const inp = { HV, area, R, location };
  const issues = validateMurakami(inp);
  if (!Number.isFinite(target) || target <= 0) issues.push({ field: 'target', msg: '필요한 응력진폭은 0 보다 커야 합니다.' });
  const r = issues.length ? null : murakami(inp);
  const allow = r && murakamiAllowableArea(target, inp);
  return (
    <ToolCard
      title="결함 크기 → 피로한도 (Murakami √area)"
      intro={<>결함을 하중 방향에서 본 그림자 넓이의 제곱근 √area 와 경도로 피로한도를 어림합니다. 지름 d 인 둥근 기공은 √area ≈ 0.89·d 입니다. 단면이나 CT 에서 찾은 <b>가장 큰</b> 결함을 넣으세요.</>}
      note={<>강의 시험에서 나온 경험식이며 √area 1000 µm 이하에서 씁니다. LPBF Ti-6Al-4V 에서는 10⁷ 회까지는 맞았지만 10⁸ 회에서는 위험 쪽(실제보다 높게)이었다는 보고가 있습니다(Metals 2021, 11, 964). 잔류응력은 들어 있지 않으며 시험을 대신하지 않습니다. <b>R 보정이 Goodman 과 다릅니다</b> — 아래 평균응력 도구로 옮긴 값과 섞지 말고 어느 쪽을 썼는지 보고서에 적으세요.</>}
      guideLabel="Guide 12.2 결함이 피로를 얼마나 깎나"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="mk-hv" label="경도 (HV)" value={HV} onChange={setHV} issue={issueOf(issues, 'HV')} />
        <NumField id="mk-area" label="결함 √area (µm)" value={area} onChange={setArea} issue={issueOf(issues, 'area')} />
        <NumField id="mk-r" label="응력비 R" step="0.1" value={R} onChange={setR} issue={issueOf(issues, 'R')} />
        <Select id="mk-loc" label="결함 위치" value={location} onChange={setLocation} options={[['surface', '표면에 닿음'], ['subsurface', '표면 바로 아래'], ['internal', '내부']]} />
        <NumField id="mk-target" label="필요한 응력진폭 (MPa)" value={target} onChange={setTarget} issue={issueOf(issues, 'target')} />
      </div>
      <Issues issues={issues} />
      {r && allow != null && (
        <div className={Out}>
          <div>피로한도 (응력진폭) ≈ <b className="text-base">{r.amplitude.toFixed(0)} MPa</b> · 최대응력으로 {r.max.toFixed(0)} MPa</div>
          <div>결함이 없을 때의 상한 (≈1.6·HV) {r.ideal.toFixed(0)} MPa 의 {(r.amplitude / r.ideal * 100).toFixed(0)} %</div>
          {r.capped && <div className="text-muted-foreground">결함이 작아 식이 상한을 넘었습니다 — 상한 값으로 표시했습니다.</div>}
          <div className={`pt-1 border-t border-border/40 ${r.amplitude >= target ? 'text-emerald-700' : 'text-rose-700'}`}>
            {target < r.ideal && <>입력한 √area {area} µm 는 {r.amplitude >= target ? '허용 크기 안입니다.' : <b>허용 크기를 넘습니다.</b>} </>}
            {target >= r.ideal
              ? <>응력진폭 {target} MPa 는 결함이 없어도 이 경도로는 견디기 어렵습니다.</>
              : <>응력진폭 {target} MPa 를 견디려면 √area ≤ <b>{allow > 1000 ? '1000 µm 이상도 가능 (식의 범위 밖)' : `${allow.toFixed(0)} µm`}</b></>}
          </div>
          {r.hardSteel && <div className="text-amber-700">HV 400 을 넘으면 작은 개재물에서도 깨져 이 식이 잘 맞지 않습니다.</div>}
        </div>
      )}
    </ToolCard>
  );
}

export function MeanStress() {
  const [smax, setSmax] = useState(400);
  const [R, setR] = useState(0.1);
  const [sf, setSf] = useState(Number.NaN) /* 예시 값을 넣어 두면 넣지도 않은 σf 로 안전율이 나온다 */;
  const [su, setSu] = useState(1000);
  const [sy, setSy] = useState(900);
  const inp = { smax, R, sf, su, sy };
  const issues = validateMeanStress(inp);
  const r = issues.length ? null : meanStress(inp);
  const tone = (n: number) => (n >= 1.5 ? 'text-emerald-700' : n >= 1 ? 'text-amber-700' : 'text-rose-700');
  return (
    <ToolCard
      title="평균응력 보정 (Goodman · Soderberg · Gerber)"
      intro={<>R = σmin/σmax 이 다른 피로 자료를 견주거나 안전율을 봅니다. 데이터시트의 R = 0.1 값을 완전반복(R = −1) 진폭으로 옮길 때도 씁니다. σf 는 <b>R = −1 의 응력진폭</b>입니다.</>}
      note={<>하중 전체가 같은 비율로 커진다고 본 안전율입니다. 압축 평균응력은 이득으로 세지 않습니다. LPBF 부품은 표면 상태와 결함이 σf 를 바꾸므로 같은 표면·같은 방향의 값을 넣으세요. Murakami 식의 R 보정과는 결과가 다릅니다(가이드 12.4 의 비교). 색은 1.5 와 1 을 경계로 나눈 표시이며 규격 기준이 아닙니다.</>}
      guideLabel="Guide 12.4 평균응력 · 7.1 반복하중"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="ms-max" label="최대응력 σmax (MPa)" value={smax} onChange={setSmax} issue={issueOf(issues, 'smax')} />
        <NumField id="ms-r" label="응력비 R" step="0.1" value={R} onChange={setR} issue={issueOf(issues, 'R')} />
        <NumField id="ms-sf" label="피로한도 σf (R=−1, 모르면 비움)" value={sf} onChange={setSf} issue={issueOf(issues, 'sf')} />
        <NumField id="ms-su" label="인장강도 σu (MPa)" value={su} onChange={setSu} issue={issueOf(issues, 'su')} />
        <NumField id="ms-sy" label="항복강도 σy (MPa)" value={sy} onChange={setSy} issue={issueOf(issues, 'sy')} />
      </div>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>응력진폭 σa = {r.sa.toFixed(0)} · 평균응력 σm = {r.sm.toFixed(0)} MPa</div>
          <div>완전반복(R = −1)으로 옮긴 진폭: {r.equivalent == null ? '평균응력이 인장강도 이상이라 옮길 수 없습니다.' : <><b>{r.equivalent.toFixed(0)}</b> MPa (Goodman)</>}</div>
          {Number.isFinite(sf) ? <div>안전율 (σf = {sf} MPa 로 계산) — Goodman <b className={tone(r.goodman)}>{r.goodman.toFixed(2)}</b> · Soderberg <b className={tone(r.soderberg)}>{r.soderberg.toFixed(2)}</b> · Gerber <b className={tone(r.gerber)}>{r.gerber.toFixed(2)}</b></div> : <div className="text-muted-foreground">피로 안전율은 σf 를 넣어야 나옵니다.</div>}
          <div>첫 하중에서의 항복 안전율 = <b className={tone(r.yieldSF)}>{r.yieldSF.toFixed(2)}</b></div>
        </div>
      )}
    </ToolCard>
  );
}

export function CriticalCrack() {
  const [KIC, setKIC] = useState(60);
  const [sigma, setSigma] = useState(500);
  const [sy, setSy] = useState(900);
  const [shape, setShape] = useState<CrackShape>('surface');
  const [width, setWidth] = useState(20);
  const inp = { KIC, sigma, sy, shape, width };
  const issues = validateCrack(inp);
  const r = issues.length ? null : criticalCrack(inp);
  const len = (mm: number) => (mm < 1 ? `${(mm * 1000).toFixed(0)} µm` : `${mm.toFixed(2)} mm`);
  return (
    <ToolCard
      title="임계 균열 크기와 CT 로 보이는 크기"
      intro={<>K = Y·σ·√(πa) 가 KIC 에 이르는 균열 크기를 구하고, CT 로 찾을 수 있는 최소 결함(부위 폭의 1/2000 voxel × 3)과 견줍니다.</>}
      note={<>한 번의 하중으로 갑자기 깨지는 크기입니다. 반복 하중에서는 훨씬 작은 결함도 자라므로 √area 도구를 함께 보세요. 판이 평면변형 두께보다 얇으면 실제 인성은 KIC 보다 높게 나옵니다.</>}
      guideLabel="Guide 12.3 이 결함은 위험한가"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <NumField id="cc-k" label="파괴인성 KIC (MPa√m)" value={KIC} onChange={setKIC} issue={issueOf(issues, 'KIC')} />
        <NumField id="cc-s" label="작용 응력 σ (MPa)" value={sigma} onChange={setSigma} issue={issueOf(issues, 'sigma')} />
        <NumField id="cc-sy" label="항복강도 σy (MPa)" value={sy} onChange={setSy} issue={issueOf(issues, 'sy')} />
        <Select id="cc-shape" label="균열 모양" value={shape} onChange={setShape} options={[['surface', '반원 표면 (깊이 a)'], ['internal', '원판 내부 (지름 2a)'], ['edge', '긴 모서리 (깊이 a)'], ['through', '관통 (길이 2a)']]} />
        <NumField id="cc-w" label="CT 부위의 폭 (mm, voxel = 폭/2000)" value={width} onChange={setWidth} issue={issueOf(issues, 'width')} />
      </div>
      <Issues issues={issues} />
      {r && (
        <div className={Out}>
          <div>임계 크기 {shape === 'surface' || shape === 'edge' ? '(깊이 a)' : '(전체 2a)'} ≈ <b className="text-base">{len(r.full)}</b></div>
          <div>CT 로 믿고 잡히는 최소 크기 ≈ <b>{len(r.ctPore)}</b> {r.ctPore < r.full
            ? <span>— 한 번에 깨지는 크기의 1/{(r.full / r.ctPore).toFixed(0)} 입니다.</span>
            : <span className="text-rose-700">— 임계 크기보다 커서 CT 로 거를 수 없습니다. 부위를 나눠 찍으세요.</span>}</div>
          {r.ctPore < r.full && <div className="text-amber-700">반복 하중을 받는 부품은 이 크기로 판정하지 마세요. √area 도구의 허용 크기가 CT 로 잡히는 {len(r.ctPore)} 보다 작으면, CT 에 안 보여도 안전하다고 할 수 없습니다.</div>}
          <div className="text-muted-foreground">평면변형에 필요한 두께 ≥ {len(r.planeStrainB)}</div>
          {r.yieldRatio > 0.8 && <div className="text-amber-700">응력이 항복강도의 80 % 를 넘어 균열 끝의 소성역이 큽니다 — 실제 임계 크기는 이보다 작을 수 있습니다.</div>}
        </div>
      )}
    </ToolCard>
  );
}
