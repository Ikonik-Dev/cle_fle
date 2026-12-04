/* Multiplication avec des traits : exercices, explications et dessins SVG pour les fiches imprimables.
   Réutilise Exercices.japonaise / japonaiseEtapes (mêmes calculs que la séance 1).
   Dessins : fond blanc, aucun id, aucune information portée par la seule couleur
   (1er nombre = trait plein, 2e nombre = pointillés, zones = traits verticaux + chiffres). */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(require('./exercices.js')); }
  else { racine.Traits = fabrique(racine.Exercices); }
})(typeof self !== 'undefined' ? self : this, function (E) {
  'use strict';

  /* ---------- Les exercices (à modifier ici : tout le reste suit) ---------- */
  var NIVEAUX = [
    { id: 1, icone: '🌱', titre: 'Niveau 1 · Je démarre',
      consigne: 'Un nombre à 2 chiffres × un nombre à 1 chiffre. Pas de retenue.',
      exercices: [[12, 3], [21, 4], [11, 5], [32, 2]] },
    { id: 2, icone: '🌿', titre: 'Niveau 2 · Je m\'entraîne',
      consigne: 'Deux nombres à 2 chiffres. Pas de retenue.',
      exercices: [[12, 13], [21, 12], [13, 21], [31, 22]] },
    { id: 3, icone: '🌳', titre: 'Niveau 3 · Je progresse',
      consigne: 'Il y a une retenue : une zone a 10 points ou plus.',
      exercices: [[14, 6], [23, 14], [15, 12], [32, 15]] }
  ];
  // Exercices supplémentaires (fiche « traits + ») : mêmes règles par niveau, aucun doublon avec NIVEAUX.
  var NIVEAUX_PLUS = [
    { id: 1, icone: '🌱', titre: 'Niveau 1 · Je démarre',
      consigne: 'Un nombre à 2 chiffres × un nombre à 1 chiffre. Pas de retenue.',
      exercices: [[13, 3], [22, 4], [31, 3], [41, 2], [23, 3], [12, 4], [33, 2], [24, 2]] },
    { id: 2, icone: '🌿', titre: 'Niveau 2 · Je m\'entraîne',
      consigne: 'Deux nombres à 2 chiffres. Pas de retenue.',
      exercices: [[11, 12], [21, 13], [12, 12], [22, 11], [11, 23], [32, 12], [13, 13], [23, 12]] },
    { id: 3, icone: '🌳', titre: 'Niveau 3 · Je progresse',
      consigne: 'Il y a une retenue : une zone a 10 points ou plus.',
      exercices: [[16, 4], [25, 3], [17, 3], [26, 4], [24, 13], [21, 15], [34, 12], [15, 15]] }
  ];
  // Exemples du mode d'emploi (ils ne sont pas dans les niveaux).
  var EXEMPLES = { simple: [12, 3], retenue: [14, 6], double: [12, 13] };

  var NOMS_ZONES = {
    2: ['dizaines', 'unités'],
    3: ['centaines', 'dizaines', 'unités'],
    4: ['milliers', 'centaines', 'dizaines', 'unités']
  };
  var POSITIONS = {
    2: ['à gauche', 'à droite'],
    3: ['à gauche', 'au milieu', 'à droite'],
    4: ['tout à gauche', 'au milieu à gauche', 'au milieu à droite', 'tout à droite']
  };

  function noms(a, b) { return NOMS_ZONES[E.japonaise(a, b).zones.length]; }
  function positions(a, b) { return POSITIONS[E.japonaise(a, b).zones.length]; }

  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  /* ---------- Calcul + phrases simples (FALC), de droite à gauche ---------- */
  function resolution(a, b) {
    var j = E.japonaise(a, b), nm = NOMS_ZONES[j.zones.length];
    var e = E.japonaiseEtapes(j.zones, nm);
    var phrases = e.etapes.map(function (s) {
      var t = s.nom + ' : ' + pluriel(s.points, 'point');
      if (s.retenueEntrante > 0) { t += ' + ' + s.retenueEntrante + ' de retenue = ' + s.total; }
      t += '. J\'écris ' + s.ecrit + '.';
      if (s.retenueSortante > 0) { t += s.derniere ? ' J\'écris aussi ' + s.retenueSortante + ' devant.' : ' Je retiens ' + s.retenueSortante + '.'; }
      return t;
    });
    return { zones: j.zones, noms: nm, etapes: e.etapes, phrases: phrases, resultat: e.resultat, avecRetenue: e.etapes.some(function (s) { return s.retenueSortante > 0; }) };
  }

  /* ---------- Dessin ----------
     etape 1 : traits du 1er nombre · 2 : + traits du 2e nombre · 3 : + points · 4 : + zones et nombres de points
     Géométrie : comme la séance 1 (1er nombre = traits « \ », 2e nombre = traits « / »,
     dizaines à gauche, unités à droite). L'écart entre deux groupes est assez grand pour que les zones ne se mélangent pas. */
  function dessin(a, b, options) {
    var o = options || {}, etape = o.etape || 4;
    var j = E.japonaise(a, b), nm = NOMS_ZONES[j.zones.length];
    var L = 34, COS = 0.866, SIN = 0.5, PAD = 1;
    var M = Math.max.apply(null, j.chiffresA.concat(j.chiffresB));
    var SG = 2 * M; // distance entre deux groupes
    function lignes(chiffres) {
      var pos = [];
      chiffres.forEach(function (c, g) { for (var k = 0; k < c; k++) { pos.push({ u: g * SG + k, g: g }); } });
      return pos;
    }
    var pA = lignes(j.chiffresA), pB = lignes(j.chiffresB);
    var uMax = (j.chiffresA.length - 1) * SG + Math.max(j.chiffresA[j.chiffresA.length - 1] - 1, 0);
    var vMax = (j.chiffresB.length - 1) * SG + Math.max(j.chiffresB[j.chiffresB.length - 1] - 1, 0);
    function P(u, v) { return { x: COS * (u + v) * L, y: SIN * (v - u) * L }; }
    function f(n) { return n.toFixed(1); }
    var parts = [], xs = [], ys = [];
    function pt(p) { xs.push(p.x); ys.push(p.y); }

    var corps = [];
    // traits du 1er nombre (pleins)
    if (etape >= 1) {
      pA.forEach(function (p) {
        var p1 = P(p.u, -PAD), p2 = P(p.u, vMax + PAD); pt(p1); pt(p2);
        corps.push('<line x1="' + f(p1.x) + '" y1="' + f(p1.y) + '" x2="' + f(p2.x) + '" y2="' + f(p2.y) + '" stroke="#0b4fc0" stroke-width="5" stroke-linecap="round"/>');
      });
    }
    // traits du 2e nombre (pointillés)
    if (etape >= 2) {
      pB.forEach(function (p) {
        var p1 = P(-PAD, p.u), p2 = P(uMax + PAD, p.u); pt(p1); pt(p2);
        corps.push('<line x1="' + f(p1.x) + '" y1="' + f(p1.y) + '" x2="' + f(p2.x) + '" y2="' + f(p2.y) + '" stroke="#c75f00" stroke-width="5" stroke-linecap="round" stroke-dasharray="11 9"/>');
      });
    }
    // étiquettes des chiffres (au bout de chaque groupe de traits)
    var etiq = [];
    j.chiffresA.forEach(function (c, g) {
      if (c === 0) { return; }
      var mid = g * SG + (c - 1) / 2, p = P(mid, -PAD - 1.6); pt(p);
      etiq.push('<text x="' + f(p.x) + '" y="' + f(p.y + 7) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#0b4fc0" font-family="Arial, sans-serif">' + c + '</text>');
    });
    if (etape >= 2) {
      j.chiffresB.forEach(function (c, g) {
        if (c === 0) { return; }
        var mid = g * SG + (c - 1) / 2, p = P(-PAD - 1.6, mid); pt(p);
        etiq.push('<text x="' + f(p.x) + '" y="' + f(p.y + 7) + '" text-anchor="middle" font-size="22" font-weight="700" fill="#8a4b00" font-family="Arial, sans-serif">' + c + '</text>');
      });
    }
    // points de croisement
    var points = [], zoneX = [];
    for (var z = 0; z < j.zones.length; z++) { zoneX.push({ min: Infinity, max: -Infinity }); }
    pA.forEach(function (pa) {
      pB.forEach(function (pb) {
        var c = P(pa.u, pb.u), k = pa.g + pb.g;
        zoneX[k].min = Math.min(zoneX[k].min, c.x); zoneX[k].max = Math.max(zoneX[k].max, c.x);
        if (etape >= 3) {
          pt(c);
          points.push('<circle cx="' + f(c.x) + '" cy="' + f(c.y) + '" r="8" fill="#111111" stroke="#ffffff" stroke-width="2"/>');
        }
      });
    });
    parts = parts.concat(corps, points, etiq);

    // zones : séparateurs verticaux + nombre de points + nom
    if (etape >= 4) {
      var xmin = Math.min.apply(null, xs), ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys);
      var yBas = ymax + 34;
      for (var k = 0; k < zoneX.length - 1; k++) {
        var sx = (zoneX[k].max + zoneX[k + 1].min) / 2;
        parts.push('<line x1="' + f(sx) + '" y1="' + f(ymin - 6) + '" x2="' + f(sx) + '" y2="' + f(yBas + 4) + '" stroke="#555555" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>');
      }
      for (var m = 0; m < zoneX.length; m++) {
        var cx = (zoneX[m].min + zoneX[m].max) / 2;
        xs.push(cx - 40, cx + 40);
        parts.push('<text x="' + f(cx) + '" y="' + f(yBas + 28) + '" text-anchor="middle" font-size="34" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + j.zones[m] + '</text>');
        parts.push('<text x="' + f(cx) + '" y="' + f(yBas + 52) + '" text-anchor="middle" font-size="17" fill="#333333" font-family="Arial, sans-serif">' + nm[m] + '</text>');
      }
      ys.push(yBas + 62);
    }
    var x0 = Math.min.apply(null, xs) - 24, y0 = Math.min.apply(null, ys) - 24;
    var w = Math.max.apply(null, xs) + 24 - x0, h = Math.max.apply(null, ys) + 24 - y0;
    var decrit = 'Dessin de ' + a + ' fois ' + b + ' avec des traits. Les traits pleins montrent ' + a + ', les pointillés montrent ' + b + '.' +
      (etape >= 4 ? ' Points par zone, de gauche à droite : ' + j.zones.join(', ') + '.' : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="traits" viewBox="' + f(x0) + ' ' + f(y0) + ' ' + f(w) + ' ' + f(h) +
      '" role="img" aria-label="' + decrit + '" style="width:min(100%,' + Math.round(w * 1.1) + 'px)">' + parts.join('') + '</svg>';
  }

  /* Grille de points pour dessiner à la main (aide à tracer des traits droits). */
  function grille(colonnes, lignes, pas) {
    var s = pas || 24, p = [];
    for (var r = 0; r <= lignes; r++) {
      for (var c = 0; c <= colonnes; c++) { p.push('<circle cx="' + (c * s + 6) + '" cy="' + (r * s + 6) + '" r="1.6" fill="#8a8a8a"/>'); }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" class="grille-points" viewBox="0 0 ' + (colonnes * s + 12) + ' ' + (lignes * s + 12) +
      '" aria-hidden="true" focusable="false" preserveAspectRatio="none">' + p.join('') + '</svg>';
  }

  return {
    NIVEAUX: NIVEAUX, NIVEAUX_PLUS: NIVEAUX_PLUS, EXEMPLES: EXEMPLES, NOMS_ZONES: NOMS_ZONES, POSITIONS: POSITIONS,
    noms: noms, positions: positions, resolution: resolution, dessin: dessin, grille: grille
  };
});
