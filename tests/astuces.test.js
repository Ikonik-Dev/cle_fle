/* Chaque ligne « A op B = C » affichée dans les astuces est recalculée. Lancer : node tests/astuces.test.js */
'use strict';
const assert = require('assert');
const A = require('../assets/js/astuces.js');

let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
const RE = /^(\d+) ([+−×÷]) (\d+) = (\d+)(?!\d)/;

test('9 astuces, ids uniques, textes remplis', () => {
  assert.strictEqual(A.liste.length, 9);
  assert.strictEqual(new Set(A.liste.map(t => t.id)).size, 9);
  A.liste.forEach(t => { assert.ok(t.titre && t.quand && t.regle && typeof t.exemple === 'function', t.id); });
});

for (const tip of A.liste) {
  test(tip.id + ' : 500 exemples, chaque ligne de calcul est juste', () => {
    for (let k = 0; k < 500; k++) {
      const ex = tip.exemple();
      assert.ok(ex.etapes.length >= 2 && ex.depart && Number.isInteger(ex.exact), tip.id);
      let calculs = 0;
      ex.etapes.forEach(e => {
        assert.ok(!/NaN|undefined/.test(e), e);
        const m = e.match(RE);
        if (m) {
          calculs++;
          assert.strictEqual(OPS[m[2]](+m[1], +m[3]), +m[4], tip.id + ' : « ' + e + ' »');
          assert.ok(Number.isInteger(+m[4]), e);
        }
      });
      assert.ok(calculs >= 1, tip.id + ' : au moins un calcul vérifiable');
      if (tip.estimation) {
        const ecart = Math.abs(ex.resultat - ex.exact) / ex.exact;
        assert.ok(ecart < 0.3, tip.id + ' : estimation trop loin ' + ex.depart + ' → ' + ex.resultat + ' / ' + ex.exact);
        assert.ok(ex.etapes[ex.etapes.length - 1].includes('= ' + ex.exact), 'le vrai résultat est affiché');
      } else {
        assert.strictEqual(ex.resultat, ex.exact, tip.id + ' ' + ex.depart);
        const dernier = ex.etapes[ex.etapes.length - 1].match(RE);
        assert.strictEqual(+dernier[4], ex.exact, tip.id + ' : la dernière ligne donne le résultat');
      }
      // le calcul de départ (« A op B ») donne bien le résultat annoncé
      const d = ex.depart.match(/^(\d+) ([+−×÷]) (\d+)$/);
      if (d) { assert.strictEqual(OPS[d[2]](+d[1], +d[3]), ex.exact, 'départ : ' + ex.depart); }
    }
  });
}

test('remise : le prix final est cohérent avec le pourcentage annoncé', () => {
  const t = A.parId('remise');
  for (let k = 0; k < 500; k++) {
    const ex = t.exemple();
    const m = ex.depart.match(/^(\d+) € avec −(\d+) %$/);
    assert.ok(m, ex.depart);
    assert.strictEqual(+m[1] - (+m[1] * +m[2]) / 100, ex.exact);
    assert.strictEqual(ex.resultat, ex.exact);
  }
});
test('completer : on dépasse bien la dizaine (b > unités restantes)', () => {
  const t = A.parId('completer');
  for (let k = 0; k < 500; k++) {
    const ex = t.exemple(); const m = ex.depart.match(/^(\d+) \+ (\d+)$/);
    assert.ok((+m[1] % 10) + +m[2] > 10, ex.depart);
  }
});
test('proche-rond : le second nombre finit par 8 ou 9', () => {
  const t = A.parId('proche-rond');
  for (let k = 0; k < 300; k++) { const m = t.exemple().depart.match(/\+ (\d+)$/); assert.ok([8, 9].includes(+m[1] % 10)); }
});
test('parId : inconnu → null', () => assert.strictEqual(A.parId('nope'), null));

console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
