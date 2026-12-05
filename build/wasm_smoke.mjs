import createForestEngine from '../web/src/engine/forestEngine.js';
const m = await createForestEngine();
const score = m.cwrap('fs_score', 'string', ['string']);
const catalog = m.cwrap('fs_catalog', 'string', []);
console.log(JSON.parse(catalog()).length, 'species');
// Tests.cpp block 2 through WASM: birch(badger L, owl T, raccoon R), douglas fir, cave 2; empty player 2
console.log(score('2\n2 2\n4 3 11 2 0 38 0 0 10 3 0\n7 0\n0 0'));
console.log(score('7'));
