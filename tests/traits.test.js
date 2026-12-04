/* Tests des fiches « multiplication avec des traits ». Lancer : node tests/traits.test.js */
'use strict';
const assert = require('assert');
const T = require('../assets/js/traits.js');
const E = require('../assets/js/exercices.js');

let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const toutes = [].concat(...T.NIVEAUX.map(n => n.exercices), [T.EXEMPLES.simple, T.EXEMPLES.retenue, T.EXEMPLES.double]);

test('3 niveaux, 4 exercices chacun, sans doublon', () => {
  assert.strictEqual(T.NIVEAUX.length, 3);
  T.NIVEAUX.forEach(n => assert.strictEqual(n.exercices.length, 4));
  const cles = toutes.map(p => p.join('x'));
  assert.strictEqual(new Set(cles.slice(0, 12)).size, 12);
});
test('résolution : résultat = a × b pour tous les exercices et exemples', () => {
  toutes.forEach(([a, b]) => assert.strictEqual(T.resolution(a, b).resultat, a * b, a + '×' + b));
});
test('résolution : somme des zones pondérées = a × b (sur 2×1 et 2×2 chiffres, sans 0)', () => {
  for (let a = 11; a <= 99; a++) { if (/0/.test(a)) continue;
    for (let b = 2; b <= 99; b++) { if (/0/.test(b)) continue;
      assert.strictEqual(T.resolution(a, b).resultat, a * b, a + '×' + b); } }
});
test('niveaux 1 et 2 : aucune zone ≥ 10 ; niveau 3 : au moins une retenue', () => {
  T.NIVEAUX[0].exercices.concat(T.NIVEAUX[1].exercices).forEach(([a, b]) => {
    const r = T.resolution(a, b);
    assert.ok(!r.avecRetenue && r.zones.every(z => z <= 9), a + '×' + b + ' ' + r.zones);
  });
  T.NIVEAUX[2].exercices.forEach(([a, b]) => assert.ok(T.resolution(a, b).avecRetenue, a + '×' + b));
});
test('niveau 1 : 2 chiffres × 1 chiffre ; niveaux 2 et 3 : jamais le chiffre 0', () => {
  T.NIVEAUX[0].exercices.forEach(([a, b]) => assert.ok(a >= 10 && a <= 99 && b >= 2 && b <= 9));
  toutes.forEach(([a, b]) => assert.ok(!/0/.test(a + '' + b), a + '×' + b));
});
test('phrases : 14 × 6 → 24 points : j\'écris 4, je retiens 2, puis 8', () => {
  const r = T.resolution(14, 6);
  assert.deepStrictEqual(r.zones, [6, 24]);
  assert.strictEqual(r.phrases[0], 'unités : 24 points. J\'écris 4. Je retiens 2.');
  assert.strictEqual(r.phrases[1], 'dizaines : 6 points + 2 de retenue = 8. J\'écris 8.');
  assert.strictEqual(r.resultat, 84);
});
test('phrases : 32 × 15 (double retenue) → 480, le dernier chiffre est écrit devant seulement s\'il y a retenue', () => {
  const r = T.resolution(32, 15);
  assert.strictEqual(r.resultat, 480);
  assert.strictEqual(r.phrases.length, 3);
  assert.ok(!r.phrases[2].includes('devant'));
});
test('retenue finale écrite devant (ex. 99 × 99)', () => {
  const r = T.resolution(99, 99);
  assert.strictEqual(r.resultat, 9801);
  assert.ok(r.phrases[r.phrases.length - 1].includes('devant'));
});
test('dessin : SVG valide à chaque étape, sans id ni url(#)', () => {
  toutes.forEach(([a, b]) => [1, 2, 3, 4].forEach(et => {
    const s = T.dessin(a, b, { etape: et });
    assert.ok(!/NaN|undefined|Infinity/.test(s), a + '×' + b + ' étape ' + et);
    assert.ok(!/ id="|url\(#/.test(s));
    assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'));
  }));
});
test('dessin : nombre de traits et de points justes', () => {
  const comptes = (s, re) => (s.match(re) || []).length;
  [[12, 13], [14, 6], [32, 15]].forEach(([a, b]) => {
    const j = E.japonaise(a, b), na = j.chiffresA.reduce((x, y) => x + y, 0), nb2 = j.chiffresB.reduce((x, y) => x + y, 0);
    const s = T.dessin(a, b, { etape: 4 });
    assert.strictEqual(comptes(s, /stroke="#0b4fc0"/g), na);
    assert.strictEqual(comptes(s, /stroke-dasharray="11 9"/g), nb2);
    assert.strictEqual(comptes(s, /<circle/g), na * nb2);
    assert.strictEqual(comptes(s, /stroke-dasharray="3 7"/g), j.zones.length - 1);
  });
  assert.strictEqual((T.dessin(12, 3, { etape: 1 }).match(/<circle/g) || []).length, 0);
  assert.ok(!/11 9/.test(T.dessin(12, 3, { etape: 1 })), 'étape 1 : pas encore de traits du 2e nombre');
});
test('dessin étape 4 : le nombre de points de chaque zone est écrit', () => {
  const s = T.dessin(23, 14, { etape: 4 });
  ['>2<', '>11<', '>12<', '>centaines<', '>dizaines<', '>unités<'].forEach(x => assert.ok(s.includes(x), x));
});
test('géométrie : les zones ne se chevauchent jamais (chiffres 1 à 9, 2 et 3 chiffres)', () => {
  // même formule que le dessin : position u = groupe × (2 × plus grand chiffre) + rang
  function ok(da, db) {
    const M = Math.max(...da, ...db), SG = 2 * M, zones = {};
    da.forEach((ca, ga) => db.forEach((cb, gb) => {
      for (let i = 0; i < ca; i++) for (let k = 0; k < cb; k++) {
        const s = ga * SG + i + gb * SG + k, z = ga + gb;
        (zones[z] = zones[z] || []).push(s);
      }
    }));
    const ks = Object.keys(zones).map(Number).sort((x, y) => x - y);
    for (let i = 0; i < ks.length - 1; i++) if (Math.max(...zones[ks[i]]) >= Math.min(...zones[ks[i + 1]])) return false;
    return true;
  }
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) for (let c = 1; c <= 9; c++) for (let d = 1; d <= 9; d++) {
    assert.ok(ok([a, b], [c, d]), [a, b, c, d].join());
    assert.ok(ok([a, b], [c]), [a, b, c].join());
  }
});
test('grille : valide, sans id', () => {
  const g = T.grille(10, 8);
  assert.ok(g.includes('<circle') && !/NaN|undefined| id="|url\(#/.test(g));
});
test('exercices + : 3 niveaux × 8, sans doublon (ni avec la fiche de base), mêmes règles', () => {
  const plus = [].concat(...T.NIVEAUX_PLUS.map(n => n.exercices));
  assert.strictEqual(plus.length, 24);
  const base = new Set(toutes.map(p => p.join('x')));
  assert.strictEqual(new Set(plus.map(p => p.join('x'))).size, 24);
  plus.forEach(p => assert.ok(!base.has(p.join('x')), p.join('x')));
  plus.forEach(([a, b]) => { assert.strictEqual(T.resolution(a, b).resultat, a * b); assert.ok(!/0/.test(a + '' + b)); });
  T.NIVEAUX_PLUS[0].exercices.forEach(([a, b]) => assert.ok(a >= 10 && a <= 99 && b <= 9 && !T.resolution(a, b).avecRetenue, a + 'x' + b));
  T.NIVEAUX_PLUS[1].exercices.forEach(([a, b]) => assert.ok(a >= 10 && b >= 10 && !T.resolution(a, b).avecRetenue, a + 'x' + b));
  T.NIVEAUX_PLUS[2].exercices.forEach(([a, b]) => { const r = T.resolution(a, b); assert.ok(r.avecRetenue && Math.max(...r.zones) <= 25, a + 'x' + b); });
});
console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
