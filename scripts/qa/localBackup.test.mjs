import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, inspectBackup, restoreBackup } from '../../src/utils/localBackup.ts';

function memoryStorage(values = {}, fail = () => false) {
  const valuesByKey = new Map(Object.entries(values));
  return {
    getItem: key => valuesByKey.get(key) ?? null,
    setItem(key, value) { if (fail(key,value)) throw new Error('QuotaExceeded'); valuesByKey.set(key,value); },
    removeItem: key => valuesByKey.delete(key),
  };
}
const validProfile = {uid:'',nickname:'Ровер',unionLevel:0,signature:'',roster:[]};
test('old JSON-string snapshot roundtrips without account or unrelated local data', () => {
  const raw = JSON.stringify(validProfile);
  const old = {profile: raw, mapCollected:'["point-1"]',settings:null};
  const store = memoryStorage({ ww_token:'private', local_note:'keep' });
  restoreBackup(inspectBackup(JSON.stringify(old)),store);
  const result = makeBackup(store);
  assert.equal(result.profile,raw);
  assert.equal(result.mapCollected,old.mapCollected);
  assert.equal(result.settings,null);
  assert.equal(result.profileCustom,null);
  assert.ok(!JSON.stringify(result).includes('private'));
  assert.ok(!JSON.stringify(result).includes('keep'));
});
test('missing portions are preserved, not reset', () => {
  const store=memoryStorage({ww_settings:'{"showMetaBadge":true}'});
  restoreBackup(inspectBackup('{"mapCollected":"[]"}'),store);
  assert.equal(store.getItem('ww_settings'),'{"showMetaBadge":true}');
});
test('malformed, cross-shaped or empty sections fail inspection', () => {
  for(const sample of [null, [], {},{settings: 'false'},{profile:'{"roster":false}'},{mapCollected:'[3]'},
    {mapCollected:'[]',profileCustom:'{"favoriteCharIds":2}'},{profile:JSON.stringify({...validProfile,roster:[{}]})}])
    assert.throws(()=>inspectBackup(JSON.stringify(sample)));
});
test('a later write failure restores pre-existing values and removes newly inserted values',()=>{
  const store=memoryStorage({ww_profile:'original'},k=>k==='ww_settings');
  const batch=inspectBackup(JSON.stringify({profile:JSON.stringify(validProfile), mapCollected:'[]', settings:'{"palette":"gold"}'}));
  assert.throws(()=>restoreBackup(batch,store),/записать/);
  assert.equal(store.getItem('ww_profile'),'original');
  assert.equal(store.getItem('ww_map_collected'),null);
});
