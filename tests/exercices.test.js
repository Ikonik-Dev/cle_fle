/* Tests du générateur. Lancer : node tests/exercices.test.js */
'use strict';
const assert = require('assert');
const E = require('../assets/js/exercices.js');

let nb = 0;
function test(nom, fn) {
  try { fn(); nb++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}

// ---- Les 4 opérations : bornes, exactitude, niveaux ----
const calc = { add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b };
for (const op of ['add', 'sub', 'mul', 'div']) {
  for (const niv of [1, 2, 3]) {
    test(`${op} niveau ${niv} : 500 exercices justes`, () => {
      for (let i = 0; i < 500; i++) {
        const ex = E.generer(op, niv);
        assert.strictEqual(ex.reponse, calc[op](ex.a, ex.b), ex.texte);
        assert.ok(Number.isInteger(ex.reponse), 'réponse entière : ' + ex.texte);
        assert.ok(ex.reponse > 0, 'réponse positive : ' + ex.texte);
        assert.ok(ex.a >= 1 && ex.b >= 1, 'opérandes positifs : ' + ex.texte);
      }
    });
  }
}

test('addition niveau 1 : somme ≤ 20', () => {
  for (let i = 0; i < 500; i++) { const e = E.generer('add', 1); assert.ok(e.reponse <= 20, e.texte); }
});
test('addition niveaux 2 et 3 : il y a une retenue aux unités', () => {
  for (const niv of [2, 3]) for (let i = 0; i < 300; i++) {
    const e = E.generer('add', niv); assert.ok((e.a % 10) + (e.b % 10) >= 10, e.texte);
  }
});
test('soustraction niveaux 2 et 3 : il y a un emprunt aux unités', () => {
  for (const niv of [2, 3]) for (let i = 0; i < 300; i++) {
    const e = E.generer('sub', niv); assert.ok((e.a % 10) < (e.b % 10), e.texte);
  }
});
test('division : toujours exacte, diviseur ≥ 2', () => {
  for (const niv of [1, 2, 3]) for (let i = 0; i < 300; i++) {
    const e = E.generer('div', niv); assert.strictEqual(e.a % e.b, 0, e.texte); assert.ok(e.b >= 2);
  }
});
test('série : pas de doublon, bonne taille', () => {
  const s = E.serie('mul', 1, 8);
  assert.strictEqual(s.length, 8);
  assert.strictEqual(new Set(s.map(x => x.texte)).size, 8);
});
test('opération inconnue : erreur claire', () => {
  assert.throws(() => E.generer('pow', 1), /inconnue/);
});

// ---- Saisie ----
test('lireSaisie : espaces, vide, texte', () => {
  assert.strictEqual(E.lireSaisie('1 234'), 1234);
  assert.strictEqual(E.lireSaisie(' 56 '), 56);
  assert.strictEqual(E.lireSaisie('1 234'), 1234);
  assert.strictEqual(E.lireSaisie(''), null);
  assert.strictEqual(E.lireSaisie('abc'), null);
  assert.strictEqual(E.lireSaisie('12,5'), null);
});
test('verifier : vrai, faux, vide', () => {
  assert.strictEqual(E.verifier('12', 12), true);
  assert.strictEqual(E.verifier('13', 12), false);
  assert.strictEqual(E.verifier('', 12), null);
});

// ---- Opération posée ----
test('pose : colonnes alignées à droite', () => {
  const p = E.pose({ a: 125, b: 48, signe: '+' }).split('\n');
  assert.strictEqual(p.length, 3);
  assert.ok(p[0].endsWith('125') && p[1].endsWith('48'));
  assert.strictEqual(p[0].length, p[1].length);
});

// ---- Nombres en lettres ----
const lettres = {
  0: 'zéro', 1: 'un', 16: 'seize', 17: 'dix-sept', 21: 'vingt et un', 22: 'vingt-deux', 31: 'trente et un',
  70: 'soixante-dix', 71: 'soixante et onze', 77: 'soixante-dix-sept', 80: 'quatre-vingts', 81: 'quatre-vingt-un',
  90: 'quatre-vingt-dix', 91: 'quatre-vingt-onze', 99: 'quatre-vingt-dix-neuf',
  100: 'cent', 101: 'cent un', 180: 'cent quatre-vingts', 200: 'deux cents', 201: 'deux cent un',
  280: 'deux cent quatre-vingts', 999: 'neuf cent quatre-vingt-dix-neuf',
  1000: 'mille', 1001: 'mille un', 1080: 'mille quatre-vingts', 2000: 'deux mille', 2021: 'deux mille vingt et un',
  80000: 'quatre-vingt mille', 200000: 'deux cent mille', 999999: 'neuf cent quatre-vingt-dix-neuf mille neuf cent quatre-vingt-dix-neuf'
};
test('nombreEnLettres : cas du français (70, 80, 90, cent(s), mille)', () => {
  for (const n of Object.keys(lettres)) { assert.strictEqual(E.nombreEnLettres(+n), lettres[n], 'n = ' + n); }
});
test('nombreEnLettres : hors limites', () => {
  assert.strictEqual(E.nombreEnLettres(-1), null);
  assert.strictEqual(E.nombreEnLettres(1000000), null);
  assert.strictEqual(E.nombreEnLettres(1.5), null);
  assert.strictEqual(E.nombreEnLettres(NaN), null);
});
test('nombreEnLettres : aucun trou entre 0 et 999 999 (pas de null, pas d\'undefined)', () => {
  for (let n = 0; n <= 999999; n += 7) {
    const s = E.nombreEnLettres(n);
    assert.ok(typeof s === 'string' && s.length > 0 && !/undefined|NaN/.test(s), 'n = ' + n + ' → ' + s);
  }
});

// ---- Multiplication japonaise ----
test('japonaise : le résultat est toujours a × b', () => {
  for (let a = 10; a <= 99; a++) for (let b = 10; b <= 99; b++) {
    const j = E.japonaise(a, b);
    if (String(a).includes('0') || String(b).includes('0')) { continue; }
    assert.strictEqual(j.resultat, a * b, a + ' × ' + b);
  }
});
test('japonaise : exemple 12 × 13 → 1 | 5 | 6', () => {
  const j = E.japonaise(12, 13);
  assert.deepStrictEqual(j.zones, [1, 5, 6]);
  assert.strictEqual(j.resultat, 156);
});
test('japonaise : exemple 23 × 32 (retenue) → 6 | 13 | 6 = 736', () => {
  const j = E.japonaise(23, 32);
  assert.deepStrictEqual(j.zones, [6, 13, 6]);
  assert.strictEqual(j.resultat, 736);
});

test('japonaiseEtapes : les retenues redonnent toujours a × b (toutes les paires 11–99 sans 0)', () => {
  const noms = ['centaines', 'dizaines', 'unités'];
  let n = 0;
  for (let a = 11; a <= 99; a++) for (let b = 11; b <= 99; b++) {
    if (String(a).includes('0') || String(b).includes('0')) { continue; }
    const j = E.japonaise(a, b);
    const d = E.japonaiseEtapes(j.zones, noms);
    assert.strictEqual(d.resultat, a * b, a + ' × ' + b);
    assert.strictEqual(d.etapes.length, 3);
    n++;
  }
  assert.ok(n > 6000);
});
test('japonaiseEtapes : exemple 99 × 99 = 9801', () => {
  const d = E.japonaiseEtapes(E.japonaise(99, 99).zones, ['centaines', 'dizaines', 'unités']);
  assert.strictEqual(d.resultat, 9801);
  assert.strictEqual(d.etapes[0].nom, 'unités');
  assert.strictEqual(d.etapes[2].derniere, true);
});

// ---- Problèmes de la vie courante ----
test('problèmes : réponse cohérente avec l\'opération, 300 tirages par modèle', () => {
  for (let i = 0; i < E.nbProblemes; i++) {
    for (let k = 0; k < 300; k++) {
      const p = E.probleme(i);
      assert.ok(Number.isInteger(p.reponse) && p.reponse > 0, p.texte);
      assert.ok(/\?$/.test(p.texte), 'se termine par une question : ' + p.texte);
      assert.ok(['add', 'sub', 'mul', 'div'].includes(p.operation));
    }
  }
});
test('problèmes : le schéma est cohérent avec la réponse (parties et groupes)', () => {
  for (let i = 0; i < E.nbProblemes; i++) {
    for (let k = 0; k < 300; k++) {
      const p = E.probleme(i), s = p.schema;
      assert.ok(s && (s.type === 'parties' || s.type === 'groupes'), p.texte);
      if (s.type === 'parties') {
        const inconnus = [s.total, ...s.parties].filter(v => v === null).length;
        assert.strictEqual(inconnus, 1, 'une seule valeur inconnue : ' + p.texte);
        if (s.total === null) { assert.strictEqual(s.parties.reduce((a, b) => a + b, 0), p.reponse, p.texte); }
        else { const connu = s.parties.filter(v => v !== null).reduce((a, b) => a + b, 0); assert.strictEqual(s.total - connu, p.reponse, p.texte); }
      } else {
        const inconnus = [s.valeur, s.total].filter(v => v === null).length;
        assert.strictEqual(inconnus, 1, 'une seule valeur inconnue : ' + p.texte);
        if (s.total === null) { assert.strictEqual(s.n * s.valeur, p.reponse, p.texte); }
        else { assert.strictEqual(s.total / s.n, p.reponse, p.texte); assert.strictEqual(s.total % s.n, 0); }
      }
      // les nombres du schéma apparaissent dans l'énoncé
      const nombres = [s.total, s.valeur, s.n, ...(s.parties || [])].filter(v => v !== null && v !== undefined);
      nombres.forEach(v => { if (s.type === 'groupes' && v === s.total) { return; } assert.ok(new RegExp('(^|[^0-9])' + v + '([^0-9]|$)').test(p.texte), 'nombre ' + v + ' absent de : ' + p.texte); });
    }
  }
});
test('problème « monnaie » : le vendeur rend bien p − c', () => {
  const p = E.probleme(1, () => 0.5);
  const m = p.texte.match(/avec (\d+) euros\. Ton ticket coûte (\d+)/);
  assert.ok(m, p.texte);
  assert.strictEqual(+m[1] - +m[2], p.reponse);
});
test('problème « partage » : n amis × part = total', () => {
  const p = E.probleme(3, () => 0.3);
  const m = p.texte.match(/^(\d+) amis partagent une pizza de (\d+) euros/);
  assert.ok(m, p.texte);
  assert.strictEqual(+m[1] * p.reponse, +m[2]);
});

console.log('\n' + nb + ' groupes de tests réussis' + (process.exitCode ? ' — AVEC ÉCHECS' : '.'));
