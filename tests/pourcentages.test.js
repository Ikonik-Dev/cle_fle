/* Tests de la fiche pourcentages. Lancer : node tests/pourcentages.test.js */
'use strict';
const assert = require('assert');
const P = require('../assets/js/pourcentages.js');
let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const ex = [].concat(...P.NIVEAUX.map(n => n.exercices));
test('3 niveaux × 6 exercices, sans doublon', () => {
  P.NIVEAUX.forEach(n => assert.strictEqual(n.exercices.length, 6));
  assert.strictEqual(new Set(ex.map(e => e.p + '/' + e.n + '/' + (e.texte || ''))).size, 18);
});
test('fr : écriture française', () => {
  assert.strictEqual(P.fr(600), '6'); assert.strictEqual(P.fr(105), '1,05'); assert.strictEqual(P.fr(950), '9,5'); assert.strictEqual(P.fr(0), '0');
});
test('résultats justes et entiers pour les 18 exercices', () => {
  ex.forEach(e => { const r = P.resolution(e); assert.strictEqual(r.valeur, e.p * e.n / 100); assert.ok(Number.isInteger(r.valeur), e.p + '% de ' + e.n); assert.strictEqual(r.texte, String(e.p * e.n / 100)); });
});
test('exemple de Fabien : 20 % de 30 = 6 ; 15 % de 40 = 6 ; 4 % de 50 = 2', () => {
  assert.strictEqual(P.resolution({ p: 20, n: 30 }).texte, '6');
  assert.deepStrictEqual(P.resolution({ p: 15, n: 40 }).phrases, ['Je multiplie : 15 × 40 = 600.', 'J\'enlève 2 zéros : 6.']);
  assert.ok(P.resolution({ p: 4, n: 50 }).phrases.join(' ').includes('50 % de 4'));
});
test('réduction : 20 % de 40 € → je paie 32 €', () => {
  const r = P.resolution(P.NIVEAUX[2].exercices[4]);
  assert.strictEqual(r.reponse, '32 €'); assert.ok(r.phrases.join(' ').includes('40 − 8 = 32 €'));
});
test('virgule : 15 % de 7 = 1,05 (règle complète)', () => {
  assert.strictEqual(P.resolution({ p: 15, n: 7 }).texte, '1,05');
  assert.ok(P.resolution({ p: 15, n: 7 }).phrases[1].includes('105 ÷ 100 = 1,05'));
});
test('règle « je multiplie puis j\'enlève 2 zéros » = vraie valeur, p 1..100, n 1..500', () => {
  for (let p = 1; p <= 100; p++) for (let n = 1; n <= 500; n++) {
    const t = P.resolution({ p, n }).texte;
    assert.strictEqual(Number(t.replace(',', '.')), Math.round(p * n) / 100, p + '% de ' + n);
  }
});
test('barres : valides, sans id, parts justes', () => {
  ex.filter(P.avecBarre).forEach(e => {
    const s = P.barre(e);
    assert.ok(!/NaN|undefined| id="|url\(#/.test(s));
    assert.strictEqual((s.match(/#cfe0ff/g) || []).length, e.p / 10, e.p + '% de ' + e.n);
    assert.ok(s.includes(e.p + ' % = ' + (e.p * e.n / 100)));
  });
  assert.ok(!/#cfe0ff/.test(P.barre({ p: 20, n: 30 }, { vide: true })));
});
test('grille 100 : p cases coloriées', () => {
  assert.strictEqual((P.grille100(20).match(/#0b4fc0/g) || []).length, 20);
});
console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
