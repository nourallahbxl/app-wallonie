import test from 'node:test'; import assert from 'node:assert/strict';
import { createServer } from 'vite';
const s = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } }); const L = await s.ssrLoadModule('/src/lieux.ts'); test.after(() => s.close());
const g = id => L.LIEUX.find(l => l.id === id);
test('musées : fermeture, premier dimanche, férié', () => { assert.ok(!L.dispo(g('curtius'), '2027-01-05')); assert.ok(L.gratuit(g('curtius'), '2027-01-03')); assert.ok(!L.gratuit(g('curtius'), '2027-01-10')); assert.match(L.quand(g('curtius'), '2027-01-01'), /férié/); assert.equal(L.quand(g('viewallonne'), '2027-01-02'), 'De 9 h 30 à 18 h'); assert.ok(L.dispo(g('archeo'), '2027-01-03') && !L.dispo(g('archeo'), '2027-01-10')); assert.ok(!L.dispo(g('mulum'), '2027-01-30') && L.dispo(g('mulum'), '2027-01-23')); });
test('fériés mobiles 2027', () => { for (const j of ['2027-03-28', '2027-03-29', '2027-05-06', '2027-05-17', '2027-07-21']) assert.ok(L.ferie(j), j); assert.ok(!L.ferie('2027-01-04')); });
test('soirée : enchaînement et conflits', () => { const r = L.derouler([g('verre'), g('billie')], '2027-01-09', 18); assert.deepEqual(r.etapes.map(e => e.h), [18, 22]); assert.equal(r.etapes[0].souci, null); assert.match(L.derouler([g('curtius')], '2027-01-09', 19).etapes[0].souci, /Ferme à 18 h/); });
test('chaque jour de janvier a de quoi faire', () => { for (let i = 1; i <= 31; i++) assert.ok(L.LIEUX.filter(l => L.dispo(l, `2027-01-${String(i).padStart(2, '0')}`)).length >= 20, 'jour ' + i); });
