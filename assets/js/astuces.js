/* Boîte à astuces : chaque astuce génère un exemple dont TOUTES les lignes de calcul sont vérifiées par test
   (tests/astuces.test.js recalcule chaque « A op B = C » affiché). Pas de séparateur de milliers ici,
   pour que le texte affiché reste vérifiable tel quel. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(); }
  else { racine.Astuces = fabrique(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function alea(min, max, rng) { rng = rng || Math.random; return Math.floor(rng() * (max - min + 1)) + min; }

  var LISTE = [
    {
      id: 'proche-rond', titre: 'Un nombre qui finit par 8 ou 9',
      quand: 'Pour ajouter 9, 19, 29, 28, 38…',
      regle: 'J\'ajoute le nombre rond juste au-dessus. Puis j\'enlève ce que j\'ai en trop.',
      exemple: function (rng) {
        var a = alea(21, 79, rng), fin = alea(0, 1, rng) ? 9 : 8, b = alea(1, 6, rng) * 10 + fin, r = 10 - fin;
        return { depart: a + ' + ' + b, exact: a + b, resultat: a + b,
          etapes: [a + ' + ' + (b + r) + ' = ' + (a + b + r) + ' (j\'ajoute ' + (b + r) + ', c\'est ' + r + ' de trop)', (a + b + r) + ' − ' + r + ' = ' + (a + b)] };
      }
    },
    {
      id: 'completer', titre: 'Compléter à la dizaine',
      quand: 'Quand l\'addition « dépasse » la dizaine.',
      regle: 'Je complète d\'abord jusqu\'à la dizaine. Puis j\'ajoute ce qui reste.',
      exemple: function (rng) {
        var a, b, u;
        do { a = alea(21, 89, rng); b = alea(4, 9, rng); u = 10 - (a % 10); } while (a % 10 === 0 || b <= u);
        var dix = a + u;
        return { depart: a + ' + ' + b, exact: a + b, resultat: a + b,
          etapes: [a + ' + ' + u + ' = ' + dix + ' (j\'arrive à la dizaine)', dix + ' + ' + (b - u) + ' = ' + (a + b) + ' (j\'ajoute le reste : ' + b + ' − ' + u + ' = ' + (b - u) + ')'] };
      }
    },
    {
      id: 'fois4', titre: 'Fois 4 : le double du double',
      quand: 'Pour multiplier par 4.',
      regle: 'Je double. Puis je double encore.',
      exemple: function (rng) {
        var n = alea(12, 49, rng);
        return { depart: n + ' × 4', exact: n * 4, resultat: n * 4,
          etapes: [n + ' × 2 = ' + (n * 2) + ' (le double)', (n * 2) + ' × 2 = ' + (n * 4) + ' (encore le double)'] };
      }
    },
    {
      id: 'fois5', titre: 'Fois 5 : fois 10, puis la moitié',
      quand: 'Pour multiplier par 5.',
      regle: 'Je multiplie par 10. Puis je prends la moitié.',
      exemple: function (rng) {
        var n = alea(12, 98, rng);
        return { depart: n + ' × 5', exact: n * 5, resultat: n * 5,
          etapes: [n + ' × 10 = ' + (n * 10), (n * 10) + ' ÷ 2 = ' + (n * 5) + ' (la moitié)'] };
      }
    },
    {
      id: 'fois9', titre: 'Fois 9 : fois 10, moins le nombre',
      quand: 'Pour multiplier par 9.',
      regle: 'Je multiplie par 10. Puis j\'enlève le nombre une fois.',
      exemple: function (rng) {
        var n = alea(12, 89, rng);
        return { depart: n + ' × 9', exact: n * 9, resultat: n * 9,
          etapes: [n + ' × 10 = ' + (n * 10), (n * 10) + ' − ' + n + ' = ' + (n * 9)] };
      }
    },
    {
      id: 'fois11', titre: 'Fois 11 : fois 10, plus le nombre',
      quand: 'Pour multiplier par 11.',
      regle: 'Je multiplie par 10. Puis j\'ajoute le nombre une fois.',
      exemple: function (rng) {
        var n = alea(12, 89, rng);
        return { depart: n + ' × 11', exact: n * 11, resultat: n * 11,
          etapes: [n + ' × 10 = ' + (n * 10), (n * 10) + ' + ' + n + ' = ' + (n * 11)] };
      }
    },
    {
      id: 'divise5', titre: 'Diviser par 5 : le double, puis ÷ 10',
      quand: 'Pour diviser par 5.',
      regle: 'Je double le nombre. Puis je divise par 10.',
      exemple: function (rng) {
        var q = alea(12, 98, rng), n = q * 5;
        return { depart: n + ' ÷ 5', exact: q, resultat: q,
          etapes: [n + ' × 2 = ' + (n * 2) + ' (le double)', (n * 2) + ' ÷ 10 = ' + q] };
      }
    },
    {
      id: 'remise', titre: 'Une réduction en pourcentage',
      quand: 'Soldes, remises : −10 %, −20 %, −50 %.',
      regle: '10 % : je divise par 10. 20 % : je prends 10 % et je double. 50 % : je prends la moitié. Puis j\'enlève au prix.',
      exemple: function (rng) {
        var n = alea(3, 19, rng) * 10, pct = [10, 20, 50][alea(0, 2, rng)], red, etapes = [];
        if (pct === 10) { red = n / 10; etapes.push(n + ' ÷ 10 = ' + red + ' (c\'est 10 %)'); }
        else if (pct === 20) { etapes.push(n + ' ÷ 10 = ' + (n / 10) + ' (c\'est 10 %)'); red = n / 5; etapes.push((n / 10) + ' × 2 = ' + red + ' (c\'est 20 %)'); }
        else { red = n / 2; etapes.push(n + ' ÷ 2 = ' + red + ' (c\'est 50 %)'); }
        etapes.push(n + ' − ' + red + ' = ' + (n - red) + ' (le prix après −' + pct + ' %)');
        return { depart: n + ' € avec −' + pct + ' %', exact: n - n * pct / 100, resultat: n - red, etapes: etapes };
      }
    },
    {
      id: 'arrondir', titre: 'Avant de calculer : arrondir',
      quand: 'Pour vérifier un résultat, ou avoir une idée.',
      regle: 'J\'arrondis chaque nombre à la dizaine la plus proche. Je calcule avec les nombres ronds. Mon vrai résultat doit être proche.',
      estimation: true,
      exemple: function (rng) {
        var a = alea(41, 99, rng), b = alea(41, 99, rng);
        var ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10;
        return { depart: a + ' × ' + b, exact: a * b, resultat: ra * rb,
          etapes: [a + ' est proche de ' + ra + ', et ' + b + ' est proche de ' + rb, ra + ' × ' + rb + ' = ' + (ra * rb) + ' (une idée du résultat)',
            a + ' × ' + b + ' = ' + (a * b) + ' (le vrai résultat est proche : bon signe)'] };
      }
    }
  ];

  function parId(id) {
    for (var i = 0; i < LISTE.length; i++) { if (LISTE[i].id === id) { return LISTE[i]; } }
    return null;
  }

  return { liste: LISTE, parId: parId };
});
