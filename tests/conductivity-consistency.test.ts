/*
 * 전기전도도 ↔ 열전도도 정합 게이트 (Wiedemann–Franz).
 * 금속의 열전도도는 전자 몫 k = L·σ·T 보다 한참 낮을 수 없고, 격자 몫을 더해도 3배를 넘지 않는다. 벗어나면 다른 재료의
 * 물성을 물려받은 것이다 — 'Super 304H (… 18Cr-9Ni)' → 9 % 니켈강, 'C10300 (Phosphorus-…)' → 인청동 이 실제로 그랬다.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { convertConductivity } from '@/lib/decision-calcs';

interface Row { name: string; stable_id: string; subcategory: string; electrical_conductivity?: number; thermal_conductivity?: number }
const metals: Row[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'client/public/materials/metal.json'), 'utf8'));
const ratio = (m: Row) => m.thermal_conductivity! / convertConductivity('IACS', m.electrical_conductivity!).kElectron;
const both = metals.filter((m) => m.electrical_conductivity && m.thermal_conductivity);

describe('전기전도도와 열전도도', () => {
  it('모든 금속에서 비가 0.7 ~ 3 안에 있다', () => {
    expect(both.length).toBeGreaterThan(800);
    expect(both.filter((m) => ratio(m) < 0.7 || ratio(m) > 3).map((m) => `${m.stable_id} ${m.name}: ${ratio(m).toFixed(2)}`)).toEqual([]);
  });

  it('이름 속 숫자·낱말로 다른 재료의 값을 물려받지 않는다', () => {
    const find = (re: RegExp) => metals.find((m) => re.test(m.name))!;
    expect(find(/^Super 304H/).electrical_conductivity).toBeLessThan(3);
    expect(find(/^C10300/).electrical_conductivity).toBeGreaterThan(95);
    for (const m of metals.filter((x) => x.subcategory === 'Aluminum - Lithium')) expect(m.electrical_conductivity, m.name).toBeLessThanOrEqual(20);
  });
});
