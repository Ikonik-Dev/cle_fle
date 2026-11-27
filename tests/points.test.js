/* Tests de la fiche division « points et cases ». Lancer : node tests/points.test.js */
'use strict';
const assert = require('assert');
const P = require('../assets/js/points.js');
let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const ex = [].concat(...P.NIVEAUX.map(n => n.exercices));
const tous = ex.concat([P.EXEMPLES.simple, P.EXEMPLES.casse, P.EXEMPLES.reste]);

test('3 niveaux × 4 exercices, sans doublon, diviseur 2 à 9', () => {
  assert.strictEqual(P.NIVEAUX.length, 3);
  P.NIVEAUX.forEach(n => assert.strictEqual(n.exercices.length, 4));
  assert.strictEqual(new Set(ex.map(e => e.join('/'))).size, 12);
  tous.forEach(([a, d]) => assert.ok(d >= 2 && d <= 9));
});
test('résolution juste pour tout a 1..999 et d 2..9', () => {
  for (let d = 2; d <= 9; d++) for (let a = 1; a <= 999; a++) {
    const r = P.resolution(a, d);
    assert.strictEqual(r.quotient, Math.floor(a / d)); assert.strictEqual(r.reste, a % d);
    assert.strictEqual(Number(r.cases.map(k => k.paquets).join('')), r.quotient, a + '÷' + d);
    r.cases.forEach(k => { assert.strictEqual(k.paquets * d + k.reste, k.total); assert.ok(k.reste < d); });
  }
});
test('niveau 1 : aucune casse, aucun reste ; niveau 2 : casse, pas de reste ; niveau 3 : reste ou 3 chiffres', () => {
  P.NIVEAUX[0].exercices.forEach(([a, d]) => { const r = P.resolution(a, d); assert.ok(!r.avecCasse && !r.reste, a + '÷' + d); });
  P.NIVEAUX[1].exercices.forEach(([a, d]) => { const r = P.resolution(a, d); assert.ok(r.avecCasse && !r.reste, a + '÷' + d); });
  P.NIVEAUX[2].exercices.forEach(([a, d]) => { const r = P.resolution(a, d); assert.ok(r.reste || a >= 100, a + '÷' + d); });
});
test('pas plus de 25 points dans une case (dessin faisable à la main)', () => {
  tous.forEach(([a, d]) => P.resolution(a, d).cases.forEach(k => assert.ok(k.total <= 25, a + '÷' + d + ' ' + k.total)));
});
test('phrases : 402 ÷ 3 = 134 (exemple de référence)', () => {
  const r = P.resolution(402, 3);
  assert.strictEqual(r.quotient, 134);
  assert.strictEqual(r.phrases[0], 'centaines : 4 points. 1 paquet de 3. Il reste 1 point : je le casse. 1 point = 10 points à droite.');
  assert.strictEqual(r.phrases[1], 'dizaines : 0 point + 10 nouveaux points = 10 points. 3 paquets de 3. Il reste 1 point : je le casse. 1 point = 10 points à droite.');
  assert.strictEqual(r.phrases[2], 'unités : 2 points + 10 nouveaux points = 12 points. 4 paquets de 3.');
});
test('phrases : reste final et case sans paquet', () => {
  assert.ok(P.resolution(47, 2).phrases[1].endsWith('Il reste 1 point : c\'est le reste.'));
  assert.ok(P.resolution(25, 3).phrases[0].includes('Pas de paquet de 3'));
});
test('dessin : SVG valide, sans id, aux 3 étapes', () => {
  tous.forEach(([a, d]) => [1, 2, 3].forEach(e => {
    const s = P.dessin(a, d, { etape: e });
    assert.ok(!/NaN|undefined|Infinity| id="|url\(#/.test(s), a + '÷' + d + ' ' + e);
  }));
});
test('dessin : nombre de points, croix, paquets', () => {
  const c = (s, re) => (s.match(re) || []).length;
  const s1 = P.dessin(54, 3, { etape: 1 }), s3 = P.dessin(54, 3, { etape: 3 });
  assert.strictEqual(c(s1, /<circle/g), 9);                       // 5 + 4
  assert.strictEqual(c(s3, /<circle/g), 5 + 4 + 20);               // + 20 nouveaux
  assert.strictEqual(c(s3, /<circle[^>]*fill="#ffffff"/g), 20);
  assert.strictEqual(c(s3, /stroke="#c75f00" stroke-width="4"/g), 2); // 2 points cassés
  assert.strictEqual(c(s3, /stroke-dasharray="7 4"/g), 1 + 8);    // 1 + 8 paquets
  assert.ok(s3.includes('>18<') === false && s3.includes('>1<') && s3.includes('>8<'));
  assert.ok(P.dessin(47, 2).includes('reste : 1'));
});
test('cases vides : 2 et 3 cases, sans id', () => {
  assert.strictEqual((P.casesVides(2).match(/<rect/g) || []).length, 2);
  assert.strictEqual((P.casesVides(3).match(/<rect/g) || []).length, 3);
  assert.ok(!/ id="/.test(P.casesVides(3)));
});
console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
