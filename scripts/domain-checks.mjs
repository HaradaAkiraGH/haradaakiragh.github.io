// Run from the repository root after npm ci: node scripts/domain-checks.mjs
// Vite supplies the same import.meta.env as the application. No network/API calls.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
try {
  const [{ CHARACTERS }, rolls, score, elems, damage, compare, pulls, crops, profiles] = await Promise.all([
    'data/characters', 'utils/echoRolls', 'utils/echoScore', 'utils/echoElements', 'utils/echoDamageScenario',
    'utils/echoCompare', 'utils/pullAnalytics', 'utils/profileImage', 'utils/echoProfiles',
  ].map(path => server.ssrLoadModule(`/src/${path}.ts`)));
  assert.equal(CHARACTERS.length, 61);
  const roo = CHARACTERS.find(c => c.id === 'camellya');
  const slots = [{ statId: 'cr', value: 6.3 }];
  assert.equal(rolls.SUBSTATS.length, 13);
  assert.equal(rolls.SUBSTATS.flatMap(s => s.rolls).length, 96);
  for (const def of rolls.SUBSTATS) {
    for (const [i, n] of def.rolls.entries()) {
      assert.equal(rolls.snapRollValue(def.id, n), n);
      assert.equal(rolls.getRollIndex(def.id, n), i);
    }
    assert.equal(rolls.snapRollValue(def.id, -100), def.rolls[0]);
    assert.equal(rolls.snapRollValue(def.id, 100000), def.rolls.at(-1));
  }
  assert.equal(rolls.snapRollValue('cr', 8.52), 8.7);
  const low = score.evaluateEcho(slots, roo, 4, 'Crit DMG 44%');
  assert.equal(low.slots[0].rollPercent, 0); assert.equal(low.slots[0].capPercent, 60); assert.equal(low.cv, 12.6);
  for (const c of CHARACTERS) for (const tier of ['mid', 'good', 'ideal']) for (const weapon of ['auto','cr','cd','other']) {
    const preset = score.makePresetSlots(c, tier, weapon);
    assert.equal(new Set(preset.map(s => s.statId)).size, 5);
    for (const s of preset) assert.ok(rolls.SUBSTAT_MAP.get(s.statId).rolls.includes(s.value));
    const ev = score.evaluateEcho(preset, c, 4, 'Crit DMG 44%', weapon);
    assert.ok(Number.isFinite(ev.score) && ev.score <= 60 && ev.score >= 0);
  }
  assert.equal(rolls.MAIN_STATS_BY_COST[3].filter(s => elems.mainElement(s)).length, 6);
  assert.equal(elems.resolveEchoMain('Element DMG 30%', 3, 'Havoc'), 'Havoc DMG 30%');
  assert.equal(elems.resolveEchoMain('DEF 22.8%', 1, 'Havoc'), 'DEF 18%');
  const wrong = score.evaluateEcho(slots, roo, 3, 'Fusion DMG 30%');
  assert.equal(wrong.mainVerdict.tier, 'mismatch');
  const right = score.evaluateEcho(slots, roo, 3, 'Havoc DMG 30%');
  assert.equal(right.mainVerdict.tier, score.evaluateEcho(slots, roo, 3, 'Element DMG 30%').mainVerdict.tier);
  const snap = { cost: 3, mainStat: 'Fusion DMG 30%', slots: [{ statId: 'heavy_dmg', value: 6.4 }] };
  const b = damage.echoScenarioStats([snap], 'Havoc', 'basic_dmg');
  assert.equal(b.elemBonusPct, 0); assert.equal(b.baseAtk, 1000);
  assert.equal(damage.echoScenarioStats([snap], 'Fusion', 'heavy_dmg').elemBonusPct, 36.4);
  assert.equal(damage.echoScenarioStats([snap], 'Fusion', 'echo_skill').elemBonusPct, 30);
  const r = damage.estimateAttack({ baseAtk: 1000, critRatePct: 50, critDmgPct: 200, elemBonusPct: 0 }, 100);
  assert.deepEqual(r, { nonCrit: 480, critHit: 960, avgDmg: 720 });
  assert.equal(compare.compareEchoes(snap, snap, roo).damageScenario.percent, 0);
  assert.equal(compare.compareEchoes(snap, snap, CHARACTERS.find(c => c.id === 'cartethyia')).damageScenario, null);
  assert.equal(profiles.getEchoCharacterProfile(CHARACTERS.find(c => c.id === 'denia')).sigStat, 'cr');
  assert.equal(profiles.getEchoCharacterProfile(CHARACTERS.find(c => c.id === 'sigrika')).dmgFocus, 'echo_skill');
  const items = [[1,5],[2,3],[3,4],[4,3]].map(([pullNumber,rarity]) => ({ pullNumber, rarity, bannerId: '1' }));
  assert.deepEqual(pulls.fourStarStreaks(items).get('1'), { count: 1, exact: true });
  assert.deepEqual(pulls.fourStarStreaks(items.slice(3)).get('1'), { count: 1, exact: false });
  assert.deepEqual(crops.cropRect(1000, 500, 300, 300, 1, 50, 50), { x: 250, y: 0, w: 500, h: 500 });
  assert.deepEqual(crops.cropRect(1000, 500, 300, 300, 2, 100, 100), { x: 750, y: 250, w: 250, h: 250 });
  console.log('Domain regression checks passed: 96 roll values, 732 hero/preset/weapon combinations, six elements, damage scenarios, pity and crop bounds.');
} finally { await server.close(); }
