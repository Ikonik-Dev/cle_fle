/* Tests des schémas. Lancer : node tests/visuels.test.js */
'use strict';
const assert = require('assert');
const V = require('../assets/js/visuels.js');

let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const propre = (svg, contexte) => assert.ok(!/NaN|undefined|Infinity/.test(svg), 'SVG invalide : ' + contexte);

test('decomposer : 234, 305, 40, 7', () => {
  assert.deepStrictEqual(V.decomposer(234), [200, 30, 4]);
  assert.deepStrictEqual(V.decomposer(305), [300, 5]);
  assert.deepStrictEqual(V.decomposer(40), [40]);
  assert.deepStrictEqual(V.decomposer(7), [7]);
});

test('sautsMontee : exemples 47→75, 47→50, 41→47, 98→130', () => {
  assert.deepStrictEqual(V.sautsMontee(47, 75).sauts.map(s => s.valeur), [3, 20, 5]);
  assert.deepStrictEqual(V.sautsMontee(47, 50).sauts.map(s => s.valeur), [3]);
  assert.deepStrictEqual(V.sautsMontee(41, 47).sauts.map(s => s.valeur), [6]);
  assert.deepStrictEqual(V.sautsMontee(98, 130).sauts.map(s => s.valeur), [2, 30]);
  assert.deepStrictEqual(V.sautsMontee(50, 75).sauts.map(s => s.valeur), [20, 5]);
});
test('sautsMontee : 20 000 couples, somme juste, ≤ 3 sauts, atterrit sur des dizaines', () => {
  let n = 0;
  for (let de = 1; de <= 250; de += 3) for (let vers = de + 1; vers <= de + 130; vers++) {
    const r = V.sautsMontee(de, vers);
    const somme = r.sauts.reduce((s, x) => s + x.valeur, 0);
    assert.strictEqual(somme, vers - de, de + '→' + vers);
    assert.ok(r.sauts.length >= 1 && r.sauts.length <= 3, de + '→' + vers + ' : ' + r.sauts.length + ' sauts');
    assert.strictEqual(r.points[0], de); assert.strictEqual(r.points[r.points.length - 1], vers);
    r.sauts.forEach(s => assert.ok(s.valeur > 0));
    r.points.slice(1, -1).forEach(p => assert.strictEqual(p % 10, 0, de + '→' + vers + ' point ' + p));
    n++;
  }
  assert.ok(n > 10000);
});
test('sautsMontee : refuse un départ ≥ arrivée', () => {
  assert.throws(() => V.sautsMontee(10, 10), /plus grand/);
  assert.throws(() => V.sautsMontee(12, 5), /plus grand/);
});
test('droiteSauts : texte juste, indices partiels cachent le résultat', () => {
  const t = V.droiteSauts(47, 75);
  assert.ok(t.svg.includes('+3') && t.svg.includes('+20') && t.svg.includes('+5') && t.svg.includes('>75<'));
  const h = V.droiteSauts(47, 75, { visibles: 1 });
  assert.ok(h.svg.includes('+3') && !h.svg.includes('+20') && !h.svg.includes('>75<') && h.svg.includes('>?<'));
  const z = V.droiteSauts(47, 75, { visibles: 0 });
  assert.ok(!z.svg.includes('+3') && z.svg.includes('>47<') && z.svg.includes('>?<'));
  propre(t.svg, 'droite'); propre(h.svg, 'droite indice'); propre(z.svg, 'droite zéro');
});
test('droiteSauts : aucun SVG invalide sur 2 000 couples', () => {
  for (let de = 1; de <= 200; de += 7) for (let vers = de + 1; vers <= de + 100; vers += 5) propre(V.droiteSauts(de, vers).svg, de + '→' + vers);
});

test('produitsPartiels : somme = a × b pour toutes les paires (11–99) × (2–99)', () => {
  for (let a = 11; a <= 99; a++) for (let b = 2; b <= 99; b++) {
    const r = V.produitsPartiels(a, b);
    assert.strictEqual(r.total, a * b, a + '×' + b);
    assert.strictEqual(r.cellules.length, r.lignes.length * r.colonnes.length);
    assert.strictEqual(r.cellules.reduce((s, c) => s + c.p, 0), a * b);
    r.cellules.forEach(c => assert.strictEqual(c.p, c.a * c.b));
  }
});
test('produitsPartiels : 3 chiffres (234 × 5, 305 × 12)', () => {
  assert.strictEqual(V.produitsPartiels(234, 5).total, 1170);
  assert.strictEqual(V.produitsPartiels(305, 12).total, 3660);
});
test('rectangle : le dessin contient chaque produit partiel, SVG valide', () => {
  for (const [a, b] of [[14, 6], [23, 14], [48, 7], [99, 99], [12, 10], [305, 12]]) {
    const r = V.rectangle(a, b);
    r.cellules.forEach(c => assert.ok(r.svg.includes('= ' + c.p), a + '×' + b + ' manque ' + c.p));
    propre(r.svg, a + '×' + b);
  }
});

test('decouperDivision : exemples 84÷4, 156÷6, 95÷4', () => {
  assert.deepStrictEqual(V.decouperDivision(84, 4), { parts: [20, 1], reste: 0, quotient: 21 });
  assert.deepStrictEqual(V.decouperDivision(156, 6), { parts: [20, 6], reste: 0, quotient: 26 });
  assert.deepStrictEqual(V.decouperDivision(95, 4), { parts: [20, 3], reste: 3, quotient: 23 });
});
test('decouperDivision : d ∈ 2..9, total 0..999 → quotient et reste justes', () => {
  for (let d = 2; d <= 9; d++) for (let t = 0; t <= 999; t++) {
    const r = V.decouperDivision(t, d);
    assert.strictEqual(r.quotient, Math.floor(t / d), t + '÷' + d);
    assert.strictEqual(r.reste, t % d, t + '÷' + d);
    assert.strictEqual(r.quotient * d + r.reste, t);
    for (let i = 1; i < r.parts.length; i++) assert.ok(r.parts[i - 1] > r.parts[i], 'parts décroissantes');
  }
});
test('rectangleDivision : SVG valide, y compris total plus petit que le diviseur', () => {
  for (const [t, d] of [[84, 4], [156, 6], [95, 4], [3, 5], [0, 4], [999, 9]]) propre(V.rectangleDivision(t, d).svg, t + '÷' + d);
});

test('regrouper : 6 dizaines + 15 unités → 7 dizaines + 5 unités, 1 échange', () => {
  const r = V.regrouper(0, 6, 15);
  assert.deepStrictEqual([r.c, r.d, r.u], [0, 7, 5]);
  assert.deepStrictEqual(r.echanges, [{ de: 'unités', vers: 'dizaines', fois: 1 }]);
});
test('regrouper : garde la valeur, chiffres < 10, pour 0..30 de chaque', () => {
  for (let c = 0; c <= 3; c++) for (let d = 0; d <= 30; d++) for (let u = 0; u <= 30; u++) {
    const r = V.regrouper(c, d, u);
    assert.strictEqual(r.c * 100 + r.d * 10 + r.u, c * 100 + d * 10 + u);
    assert.ok(r.d < 10 && r.u < 10);
  }
});
test('regrouper : 14 dizaines + 3 unités → 1 centaine + 4 dizaines', () => {
  const r = V.regrouper(0, 14, 3);
  assert.deepStrictEqual([r.c, r.d, r.u], [1, 4, 3]);
  assert.deepStrictEqual(r.echanges, [{ de: 'dizaines', vers: 'centaines', fois: 1 }]);
});

test('etapesSoustraction : exemple 83 − 47 (on casse une dizaine)', () => {
  const e = V.etapesSoustraction(83, 47);
  assert.strictEqual(e.casse, true);
  assert.deepStrictEqual(e.apresCasse, { d: 7, u: 13 });
  assert.deepStrictEqual(e.reste, { d: 3, u: 6 });
  assert.strictEqual(e.resultat, 36);
});
test('etapesSoustraction : 76 − 24 (pas besoin de casser)', () => {
  const e = V.etapesSoustraction(76, 24);
  assert.strictEqual(e.casse, false);
  assert.strictEqual(e.resultat, 52);
});
test('etapesSoustraction : toutes les paires a ≤ 99, b < a (avec b ≥ 1)', () => {
  for (let a = 2; a <= 99; a++) for (let b = 1; b < a; b++) {
    const e = V.etapesSoustraction(a, b);
    assert.strictEqual(e.resultat, a - b, a + '−' + b);
    assert.strictEqual(e.casse, (a % 10) < (b % 10), a + '−' + b);
    assert.ok(e.reste.d >= 0 && e.reste.u >= 0 && e.reste.u <= 19, a + '−' + b + ' ' + JSON.stringify(e));
    assert.strictEqual(e.reste.d * 10 + e.reste.u, a - b);
  }
});
test('etapesSoustraction : refuse a ≤ b, a > 99', () => {
  assert.throws(() => V.etapesSoustraction(10, 10));
  assert.throws(() => V.etapesSoustraction(120, 10));
});

test('aucun SVG ne dépend d\'un id (copie pour l\'impression sans risque)', () => {
  const svgs = [V.blocs(1, 7, 13, { retirees: { c: 1, d: 4, u: 7 } }), V.barres({ type: 'parties', total: 9, parties: [4, null], unite: 'euros' }),
    V.barres({ type: 'groupes', n: 8, valeur: null, total: 40, unite: 'km' }), V.droiteSauts(47, 75).svg, V.rectangle(23, 14).svg, V.rectangleDivision(84, 4).svg];
  svgs.forEach(s => assert.ok(!/ id="|url\(#/.test(s), 'id ou url(#) trouvé'));
});
test('blocs : description, retirés, SVG valides', () => {
  const s = V.blocs(1, 7, 13, { retirees: { d: 4, u: 7 } });
  assert.ok(s.includes('1 centaine, 7 dizaines, 13 unités') && s.includes('11 retirés'));
  for (const [c, d, u] of [[0, 0, 0], [0, 6, 15], [1, 9, 18], [2, 14, 3], [0, 0, 19]]) propre(V.blocs(c, d, u), c + ',' + d + ',' + u);
  assert.ok(V.blocs(0, 1, 1).includes('1 dizaine, 1 unité.'));
});

test('barres : parties (total inconnu / partie inconnue) et groupes (jusqu\'à 12)', () => {
  const a = V.barres({ type: 'parties', total: null, parties: [4, 7], unite: 'euros' });
  assert.ok(a.includes('stroke-dasharray') && a.includes('4 €') && a.includes('7 €') && a.includes('dont on cherche le total'));
  const b = V.barres({ type: 'parties', total: 20, parties: [13, null], unite: 'euros' });
  assert.ok(b.includes('20 €') && b.includes('13 €') && b.includes('une partie à trouver'));
  for (const n of [2, 3, 6, 7, 12]) {
    const g = V.barres({ type: 'groupes', n, valeur: 3, total: null, unite: 'euros' });
    assert.ok(g.includes(n + ' parts égales') && g.includes('3 €')); propre(g, 'groupes ' + n);
    propre(V.barres({ type: 'groupes', n, valeur: null, total: 3 * n, unite: 'km' }), 'groupes ? ' + n);
  }
});

console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
