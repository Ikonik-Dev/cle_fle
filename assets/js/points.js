/* Division « points et cases » : exercices, phrases simples et dessins SVG pour les fiches imprimables.
   Méthode : un nombre = des points dans des cases (centaines, dizaines, unités).
   On fait des paquets de la taille du diviseur dans chaque case, de gauche à droite.
   Un point qui reste se « casse » en 10 points dans la case de droite (comme une dizaine cassée en 10 unités).
   Dessins : fond blanc, aucun id, rien porté par la seule couleur
   (point de départ = rond plein, nouveau point = rond vide, point cassé = croix, paquet = cadre). */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(); }
  else { racine.Points = fabrique(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Les exercices (à modifier ici : tout le reste suit) ---------- */
  var NIVEAUX = [
    { id: 1, icone: '🌱', titre: 'Niveau 1 · Je démarre',
      consigne: '2 chiffres ÷ 1 chiffre. Chaque case se partage sans reste.',
      exercices: [[84, 4], [69, 3], [48, 2], [55, 5]] },
    { id: 2, icone: '🌿', titre: 'Niveau 2 · Je m\'entraîne',
      consigne: 'Il faut casser un point des dizaines en 10 points.',
      exercices: [[72, 3], [52, 4], [75, 5], [92, 4]] },
    { id: 3, icone: '🌳', titre: 'Niveau 3 · Je progresse',
      consigne: 'Il reste des points à la fin (le reste), ou il y a 3 chiffres.',
      exercices: [[74, 3], [87, 4], [365, 3], [402, 3]] }
  ];
  // Exemples du mode d'emploi (ils ne sont pas dans les niveaux).
  var EXEMPLES = { simple: [63, 3], casse: [54, 3], reste: [47, 2] };

  var NOMS = { 1: ['unités'], 2: ['dizaines', 'unités'], 3: ['centaines', 'dizaines', 'unités'] };

  function pl(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  /* ---------- Calcul case par case, de gauche à droite ---------- */
  function resolution(a, d) {
    if (!(d >= 2 && d <= 9) || !(a >= 1 && a <= 999) || a % 1 || d % 1) { throw new Error('a entre 1 et 999, d entre 2 et 9'); }
    var chiffres = String(a).split('').map(Number), noms = NOMS[chiffres.length];
    var recus = 0, cases = [];
    chiffres.forEach(function (c, i) {
      var total = c + recus, paquets = Math.floor(total / d), reste = total % d, derniere = i === chiffres.length - 1;
      cases.push({ nom: noms[i], chiffre: c, recus: recus, total: total, paquets: paquets, reste: reste, casse: !derniere && reste > 0, derniere: derniere });
      recus = derniere ? 0 : reste * 10;
    });
    var quotient = Math.floor(a / d), resteFinal = a % d;
    var phrases = cases.map(function (k) {
      var t = k.nom + ' : ' + pl(k.chiffre, 'point');
      if (k.recus) { t += ' + ' + k.recus + ' nouveaux points = ' + k.total + ' points'; }
      t += '. ' + (k.paquets ? pl(k.paquets, 'paquet') + ' de ' + d + '.' : 'Pas de paquet de ' + d + ' : j\'écris 0.');
      if (k.casse) { t += ' Il reste ' + pl(k.reste, 'point') + ' : je ' + (k.reste > 1 ? 'les' : 'le') + ' casse. 1 point = 10 points à droite.'; }
      else if (k.derniere && k.reste) { t += ' Il reste ' + pl(k.reste, 'point') + ' : c\'est le reste.'; }
      return t;
    });
    return { cases: cases, quotient: quotient, reste: resteFinal, phrases: phrases,
      avecCasse: cases.some(function (k) { return k.casse; }) };
  }

  /* ---------- Dessin ----------
     etape 1 : le nombre en points · 2 : + points cassés (croix) et nouveaux points (ronds vides)
     etape 3 : + paquets entourés, nombre de paquets sous chaque case, reste */
  function dessin(a, d, options) {
    var o = options || {}, etape = o.etape || 3, r = resolution(a, d);
    var S = 26, R = 8, PAD = 16, HAUT = 34, GAP = 46;
    var largeurCase = Math.max(d * S + 2 * PAD - (S - 2 * R), 110);
    var lignesMax = 1;
    r.cases.forEach(function (k) {
      var n = etape >= 2 ? k.total : k.chiffre;
      lignesMax = Math.max(lignesMax, Math.ceil(n / d));
    });
    var hautCase = lignesMax * S + 2 * PAD - (S - 2 * R);
    var parts = [], W = r.cases.length * largeurCase + (r.cases.length - 1) * GAP;
    function f(n) { return Math.round(n * 10) / 10; }
    r.cases.forEach(function (k, i) {
      var x0 = i * (largeurCase + GAP), y0 = HAUT;
      parts.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + largeurCase + '" height="' + hautCase + '" rx="10" fill="#ffffff" stroke="#111111" stroke-width="3"/>');
      parts.push('<text x="' + f(x0 + largeurCase / 2) + '" y="24" text-anchor="middle" font-size="19" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + k.nom + '</text>');
      var n = etape >= 2 ? k.total : k.chiffre;
      var xg = x0 + (largeurCase - (d * S - (S - 2 * R))) / 2 + R;
      for (var p = 0; p < n; p++) {
        var cx = xg + (p % d) * S, cy = y0 + PAD + R + Math.floor(p / d) * S;
        var nouveau = p >= k.chiffre;
        parts.push(nouveau ? '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + (R - 1) + '" fill="#ffffff" stroke="#111111" stroke-width="3"/>'
          : '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + R + '" fill="#111111"/>');
        if (etape >= 2 && k.casse && p >= k.paquets * d) {
          parts.push('<path d="M' + f(cx - 10) + ' ' + f(cy - 10) + 'L' + f(cx + 10) + ' ' + f(cy + 10) + 'M' + f(cx + 10) + ' ' + f(cy - 10) + 'L' + f(cx - 10) + ' ' + f(cy + 10) + '" stroke="#c75f00" stroke-width="4" stroke-linecap="round"/>');
        }
      }
      if (etape >= 3) {
        for (var g = 0; g < k.paquets; g++) {
          var gy = y0 + PAD + g * S - 3;
          parts.push('<rect x="' + f(xg - R - 5) + '" y="' + f(gy) + '" width="' + f((d - 1) * S + 2 * R + 10) + '" height="' + (2 * R + 6) + '" rx="12" fill="none" stroke="#0b4fc0" stroke-width="3" stroke-dasharray="7 4"/>');
        }
        parts.push('<text x="' + f(x0 + largeurCase / 2) + '" y="' + (y0 + hautCase + 36) + '" text-anchor="middle" font-size="32" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + k.paquets + '</text>');
        parts.push('<text x="' + f(x0 + largeurCase / 2) + '" y="' + (y0 + hautCase + 56) + '" text-anchor="middle" font-size="15" fill="#333333" font-family="Arial, sans-serif">' + (k.paquets > 1 ? 'paquets' : 'paquet') + '</text>');
      }
      if (etape >= 2 && k.casse) {
        var ax = x0 + largeurCase + 6, ay = y0 + hautCase / 2;
        parts.push('<path d="M' + ax + ' ' + ay + 'L' + (ax + GAP - 14) + ' ' + ay + 'M' + (ax + GAP - 22) + ' ' + (ay - 7) + 'L' + (ax + GAP - 13) + ' ' + ay + 'L' + (ax + GAP - 22) + ' ' + (ay + 7) + '" stroke="#c75f00" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
        parts.push('<text x="' + (ax + (GAP - 14) / 2) + '" y="' + (ay - 11) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#8a4b00" font-family="Arial, sans-serif">×10</text>');
      }
    });
    var H = HAUT + hautCase + (etape >= 3 ? 64 : 10);
    if (etape >= 3 && r.reste) {
      parts.push('<text x="' + (W - 4) + '" y="' + (H + 18) + '" text-anchor="end" font-size="18" font-weight="700" fill="#111111" font-family="Arial, sans-serif">reste : ' + r.reste + '</text>');
      H += 26;
    }
    var decrit = a + ' divisé par ' + d + ' avec des points et des cases. ' +
      (etape >= 3 ? 'Paquets par case, de gauche à droite : ' + r.cases.map(function (k) { return k.paquets; }).join(', ') + '. Résultat ' + r.quotient + (r.reste ? ', reste ' + r.reste : '') + '.' : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="points" viewBox="-6 0 ' + (W + 12) + ' ' + (H + 6) +
      '" role="img" aria-label="' + decrit + '" style="width:min(100%,' + Math.round((W + 12) * 1.05) + 'px)">' + parts.join('') + '</svg>';
  }

  /* Cases vides pour dessiner à la main. */
  function casesVides(nbChiffres) {
    var noms = NOMS[nbChiffres], L = 150, G = 18, H = 190, W = noms.length * L + (noms.length - 1) * G, p = [];
    noms.forEach(function (nm, i) {
      var x = i * (L + G);
      p.push('<rect x="' + x + '" y="30" width="' + L + '" height="' + H + '" rx="10" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>');
      p.push('<text x="' + (x + L / 2) + '" y="22" text-anchor="middle" font-size="18" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + nm + '</text>');
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" class="cases-vides" viewBox="-3 0 ' + (W + 6) + ' ' + (H + 34) +
      '" aria-hidden="true" focusable="false">' + p.join('') + '</svg>';
  }

  return { NIVEAUX: NIVEAUX, EXEMPLES: EXEMPLES, NOMS: NOMS, resolution: resolution, dessin: dessin, casesVides: casesVides };
});
