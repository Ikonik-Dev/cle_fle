/* Générateur d'exercices — fonctions pures, testables sous Node.
   Utilisé par les pages (window.Exercices) et par tests/exercices.test.js. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(); }
  else { racine.Exercices = fabrique(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SIGNES = { add: '+', sub: '−', mul: '×', div: '÷' };
  var MOTS = { add: 'plus', sub: 'moins', mul: 'fois', div: 'divisé par' };
  var NOMS = { add: 'Addition', sub: 'Soustraction', mul: 'Multiplication', div: 'Division' };

  function alea(min, max, rng) {
    rng = rng || Math.random;
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  /* ---------- Les 4 opérations, 3 niveaux ---------- */
  function generer(op, niveau, rng) {
    var a, b, essais = 0;
    if (op === 'add') {
      if (niveau === 1) { a = alea(4, 12, rng); b = alea(3, Math.min(12, 20 - a), rng); }
      else if (niveau === 2) {
        do { a = alea(15, 79, rng); b = alea(15, 79, rng); } while ((a % 10) + (b % 10) < 10 && ++essais < 50);
      } else {
        do { a = alea(120, 899, rng); b = alea(120, 899, rng); } while ((a % 10) + (b % 10) < 10 && ++essais < 50);
      }
      return fiche(op, niveau, a, b, a + b);
    }
    if (op === 'sub') {
      if (niveau === 1) { a = alea(10, 20, rng); b = alea(3, 9, rng); }
      else if (niveau === 2) {
        do { a = alea(40, 99, rng); b = alea(11, a - 1, rng); } while ((a % 10) >= (b % 10) && ++essais < 50);
      } else {
        do { a = alea(300, 999, rng); b = alea(101, a - 1, rng); } while ((a % 10) >= (b % 10) && ++essais < 50);
      }
      return fiche(op, niveau, a, b, a - b);
    }
    if (op === 'mul') {
      if (niveau === 1) { a = alea(2, 9, rng); b = alea(2, 9, rng); }
      else if (niveau === 2) { a = alea(12, 49, rng); b = alea(2, 9, rng); }
      else { a = alea(12, 35, rng); b = alea(11, 25, rng); }
      return fiche(op, niveau, a, b, a * b);
    }
    if (op === 'div') {
      var q;
      if (niveau === 1) { b = alea(2, 9, rng); q = alea(2, 9, rng); }
      else if (niveau === 2) { b = alea(2, 6, rng); q = alea(11, 25, rng); }
      else { b = alea(3, 9, rng); q = alea(21, 99, rng); }
      return fiche(op, niveau, b * q, b, q);
    }
    throw new Error('Opération inconnue : ' + op);
  }

  function fiche(op, niveau, a, b, reponse) {
    return {
      op: op, niveau: niveau, a: a, b: b, reponse: reponse,
      signe: SIGNES[op],
      texte: a + ' ' + SIGNES[op] + ' ' + b,
      lecture: a + ' ' + MOTS[op] + ' ' + b
    };
  }

  // Une série de n exercices sans doublon.
  function serie(op, niveau, n, rng) {
    var out = [], vus = {}, garde = 0;
    while (out.length < n && garde++ < 500) {
      var ex = generer(op, niveau, rng);
      if (!vus[ex.texte]) { vus[ex.texte] = 1; out.push(ex); }
    }
    return out;
  }

  // Accepte « 1 234 », « 1234 », espaces insécables. Renvoie null si vide ou illisible.
  function lireSaisie(texte) {
    if (texte == null) { return null; }
    var t = String(texte).replace(/[\s  ]/g, '');
    if (!/^-?\d+$/.test(t)) { return null; }
    return parseInt(t, 10);
  }

  function verifier(saisie, reponse) {
    var n = lireSaisie(saisie);
    if (n === null) { return null; }
    return n === reponse;
  }

  // Opération posée (add, sub, mul) pour aider à visualiser les colonnes.
  function pose(ex) {
    var a = String(ex.a), b = String(ex.b);
    var larg = Math.max(a.length, b.length) + 2;
    function dr(s) { return new Array(larg - s.length + 1).join(' ') + s; }
    var ligne = new Array(larg + 1).join('─');
    return dr(a) + '\n' + ex.signe + dr(b).slice(1) + '\n' + ligne;
  }

  /* ---------- Les nombres en lettres (0 à 999 999) ---------- */
  var U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  var D = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

  function moinsDeCent(n, final) {
    if (n < 17) { return U[n]; }
    if (n < 20) { return 'dix-' + U[n - 10]; }
    var d, u;
    if (n < 70) {
      d = Math.floor(n / 10); u = n % 10;
      if (u === 0) { return D[d]; }
      if (u === 1) { return D[d] + ' et un'; }
      return D[d] + '-' + U[u];
    }
    if (n < 80) {
      var r = n - 60;
      if (r === 11) { return 'soixante et onze'; }
      return 'soixante-' + (r < 17 ? U[r] : 'dix-' + U[r - 10]);
    }
    if (n === 80) { return final ? 'quatre-vingts' : 'quatre-vingt'; }
    var s = n - 80;
    return 'quatre-vingt-' + (s < 17 ? U[s] : 'dix-' + U[n - 90]);
  }

  function moinsDeMille(n, final) {
    var c = Math.floor(n / 100), r = n % 100;
    if (c === 0) { return moinsDeCent(r, final); }
    var cent = c === 1 ? 'cent' : U[c] + ' cent' + (r === 0 && final ? 's' : '');
    return r === 0 ? cent : cent + ' ' + moinsDeCent(r, final);
  }

  function nombreEnLettres(n) {
    if (typeof n !== 'number' || !isFinite(n) || n < 0 || n > 999999 || Math.floor(n) !== n) { return null; }
    if (n === 0) { return 'zéro'; }
    var milliers = Math.floor(n / 1000), reste = n % 1000, s = '';
    if (milliers > 0) { s = milliers === 1 ? 'mille' : moinsDeMille(milliers, false) + ' mille'; }
    if (reste > 0) { s += (s ? ' ' : '') + moinsDeMille(reste, true); }
    return s;
  }

  /* ---------- Multiplication japonaise : calcul des points ---------- */
  // Renvoie les chiffres de chaque nombre et le nombre de points par zone.
  function japonaise(a, b) {
    var da = String(a).split('').map(Number), db = String(b).split('').map(Number);
    var zones = new Array(da.length + db.length - 1);
    for (var z = 0; z < zones.length; z++) { zones[z] = 0; }
    for (var i = 0; i < da.length; i++) {
      for (var j = 0; j < db.length; j++) { zones[i + j] += da[i] * db[j]; }
    }
    var total = 0;
    for (var k = 0; k < zones.length; k++) { total += zones[k] * Math.pow(10, zones.length - 1 - k); }
    return { chiffresA: da, chiffresB: db, zones: zones, resultat: total };
  }

  // Explique le calcul zone par zone, de droite à gauche, avec les retenues.
  // noms : un nom par zone, de gauche à droite (ex. centaines, dizaines, unités).
  function japonaiseEtapes(zones, noms) {
    var retenue = 0, chiffres = [], etapes = [];
    for (var k = zones.length - 1; k >= 0; k--) {
      var total = zones[k] + retenue;
      var ecrit = total % 10;
      var sortante = Math.floor(total / 10);
      etapes.push({ nom: noms[k], points: zones[k], retenueEntrante: retenue, total: total, ecrit: ecrit, retenueSortante: sortante, derniere: k === 0 });
      chiffres.unshift(ecrit);
      retenue = sortante;
    }
    if (retenue > 0) { chiffres.unshift(retenue); }
    return { etapes: etapes, resultat: parseInt(chiffres.join(''), 10) };
  }

  /* ---------- Problèmes de la vie courante ---------- */
  // Chaque modèle renvoie { texte, aide, operation, reponse, unite }.
  var PROBLEMES = [
    function (rng) {
      var a = alea(2, 9, rng), b = alea(2, 9, rng);
      return { operation: 'add', unite: 'euros', reponse: a + b,
        texte: 'Tu achètes du pain à ' + a + ' euros et du lait à ' + b + ' euros. Combien tu paies en tout ?',
        aide: 'On cherche le total. On ajoute : ➕',
        schema: { type: 'parties', total: null, parties: [a, b], unite: 'euros' } };
    },
    function (rng) {
      var p = [10, 20, 50][alea(0, 2, rng)], c = alea(3, p - 2, rng);
      return { operation: 'sub', unite: 'euros', reponse: p - c,
        texte: 'Tu paies avec ' + p + ' euros. Ton ticket coûte ' + c + ' euros. Combien le vendeur te rend ?',
        aide: 'On cherche ce qui reste. On enlève : ➖',
        schema: { type: 'parties', total: p, parties: [c, null], unite: 'euros' } };
    },
    function (rng) {
      var t = alea(2, 4, rng), n = alea(5, 12, rng);
      return { operation: 'mul', unite: 'euros', reponse: t * n,
        texte: 'Un ticket de bus coûte ' + t + ' euros. Tu prends le bus ' + n + ' fois. Combien tu paies en tout ?',
        aide: 'On répète le même prix plusieurs fois. On multiplie : ✖️',
        schema: { type: 'groupes', n: n, valeur: t, total: null, unite: 'euros' } };
    },
    function (rng) {
      var n = alea(3, 6, rng), q = alea(4, 12, rng);
      return { operation: 'div', unite: 'euros', reponse: q,
        texte: n + ' amis partagent une pizza de ' + (n * q) + ' euros. Chacun paie la même somme. Combien paie chaque ami ?',
        aide: 'On partage en parts égales. On divise : ➗',
        schema: { type: 'groupes', n: n, valeur: null, total: n * q, unite: 'euros' } };
    },
    function (rng) {
      var d = alea(8, 10, rng), f = alea(14, 18, rng);
      return { operation: 'sub', unite: 'heures', reponse: f - d,
        texte: 'Le cours commence à ' + d + ' h et finit à ' + f + ' h. Combien d\'heures dure le cours ?',
        aide: 'On cherche la durée. On enlève l\'heure de début : ➖',
        schema: { type: 'parties', total: f, parties: [d, null], unite: 'heures' } };
    },
    function (rng) {
      var k = alea(12, 45, rng), j = alea(3, 6, rng);
      return { operation: 'mul', unite: 'km', reponse: k * j,
        texte: 'Tu fais ' + k + ' km par jour. Tu fais ça pendant ' + j + ' jours. Combien de km en tout ?',
        aide: 'On répète la même distance. On multiplie : ✖️',
        schema: { type: 'groupes', n: j, valeur: k, total: null, unite: 'km' } };
    }
  ];

  function probleme(i, rng) { return PROBLEMES[i % PROBLEMES.length](rng); }

  return {
    SIGNES: SIGNES, MOTS: MOTS, NOMS: NOMS,
    nbProblemes: PROBLEMES.length,
    alea: alea, generer: generer, serie: serie,
    lireSaisie: lireSaisie, verifier: verifier, pose: pose,
    nombreEnLettres: nombreEnLettres, japonaise: japonaise, japonaiseEtapes: japonaiseEtapes, probleme: probleme
  };
});
