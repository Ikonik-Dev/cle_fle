/* Pourcentages : exercices, phrases simples et dessins SVG pour les fiches imprimables.
   Deux méthodes : les repères (50 %, 25 %, 10 %) avec la barre de 10 parts, et « les zéros »
   (je multiplie, puis j'enlève 2 zéros = je divise par 100).
   Dessins : fond blanc, aucun id, rien porté par la seule couleur (parts prises = fond + ✓ + accolade). */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(); }
  else { racine.Pourcentages = fabrique(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var NIVEAUX = [
    { id: 1, icone: '🌱', titre: 'Niveau 1 · Les repères',
      consigne: '50 % = la moitié. 25 % = le quart. 10 % = je divise par 10.',
      exercices: [{ p: 50, n: 40 }, { p: 10, n: 70 }, { p: 25, n: 80 }, { p: 50, n: 18 }, { p: 10, n: 250 }, { p: 25, n: 20 }] },
    { id: 2, icone: '🌿', titre: 'Niveau 2 · Les zéros',
      consigne: 'Je multiplie. Puis j\'enlève 2 zéros.',
      exercices: [{ p: 20, n: 30 }, { p: 30, n: 40 }, { p: 20, n: 50 }, { p: 40, n: 20 }, { p: 30, n: 60 }, { p: 70, n: 50 }] },
    { id: 3, icone: '🌳', titre: 'Niveau 3 · Il manque un zéro, la vie de tous les jours',
      consigne: 'Je multiplie. J\'enlève 2 zéros, même s\'ils ne se voient pas au début.',
      exercices: [{ p: 15, n: 40 }, { p: 5, n: 60 }, { p: 4, n: 50 }, { p: 20, n: 15 },
        { p: 20, n: 40, unite: '€', reduction: true, texte: 'Un pantalon coûte 40 €. Il y a 20 % de réduction. Combien je paie ?' },
        { p: 10, n: 30, unite: 'stagiaires', texte: 'Il y a 30 stagiaires. 10 % sont absents. Combien de stagiaires sont absents ?' }] }
  ];
  var EXEMPLES = { barre: { p: 20, n: 30 }, zeros: { p: 20, n: 30 }, manque: { p: 15, n: 40 }, inverse: { p: 4, n: 50 } };

  // Écriture française d'un nombre décimal (virgule), sans erreur d'arrondi : on travaille en centièmes.
  function fr(centiemes) {
    var neg = centiemes < 0, c = Math.abs(centiemes), e = Math.floor(c / 100), d = c % 100;
    var s = String(e) + (d ? ',' + (d < 10 ? '0' + d : String(d)).replace(/0$/, '') : '');
    return (neg ? '−' : '') + s;
  }
  function valeur(p, n) { return p * n / 100; }
  function texteValeur(p, n) { return fr(p * n); } // p × n centièmes = p % de n

  function resolution(ex) {
    var p = ex.p, n = ex.n, prod = p * n, r = texteValeur(p, n), ph = [];
    if (p === 50) { ph.push('50 % = la moitié.', n + ' ÷ 2 = ' + r + '.'); }
    else if (p === 10) { ph.push('10 % = je divise par 10.', n + ' ÷ 10 = ' + r + '.'); }
    else if (p === 25) { ph.push('25 % = le quart = la moitié de la moitié.', n + ' ÷ 2 = ' + fr(n * 50) + '. Puis ' + fr(n * 50) + ' ÷ 2 = ' + r + '.'); }
    else {
      ph.push('Je multiplie : ' + p + ' × ' + n + ' = ' + prod + '.');
      ph.push(prod % 100 === 0 ? 'J\'enlève 2 zéros : ' + r + '.' : 'Je divise par 100 : ' + prod + ' ÷ 100 = ' + r + '.');
      if (p < 50 && (n === 50 || n === 25 || n === 10)) { ph.push('Astuce : ' + p + ' % de ' + n + ' = ' + n + ' % de ' + p + '. C\'est plus facile : ' + (n === 50 ? 'la moitié' : n === 25 ? 'le quart' : 'le dixième') + ' de ' + p + ' = ' + r + '.'); }
    }
    var final = null;
    if (ex.reduction) { final = n - valeur(p, n); ph.push('La réduction est de ' + r + ' ' + ex.unite + '. Je paie ' + n + ' − ' + r + ' = ' + fr(n * 100 - prod) + ' ' + ex.unite + '.'); }
    return { valeur: valeur(p, n), texte: r, phrases: ph.map(function (t) { return t.trim(); }), final: final,
      reponse: ex.reduction ? fr(n * 100 - prod) + ' ' + ex.unite : r + (ex.unite ? ' ' + ex.unite : '') };
  }
  function avecBarre(ex) { return ex.n % 10 === 0 && (ex.p % 10 === 0); }

  /* Barre de 10 parts : 100 % = n, chaque part = 10 % = n ÷ 10. remplie : montre les parts prises. */
  function barre(ex, options) {
    var o = options || {}, rempli = o.rempli !== false, vide = !!o.vide;
    var N = 10, L = 52, H = 46, X0 = 4, Y0 = 34, part = ex.n / 10, k = ex.p / 10, out = [];
    var W = N * L;
    out.push('<text x="' + (X0 + W / 2) + '" y="16" text-anchor="middle" font-size="17" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + (vide ? '100 % = ________' : '100 % = ' + ex.n + (ex.unite === '€' ? ' €' : '')) + '</text>');
    out.push('<path d="M' + X0 + ' 28 L' + X0 + ' 22 L' + (X0 + W) + ' 22 L' + (X0 + W) + ' 28" fill="none" stroke="#111111" stroke-width="2"/>');
    for (var i = 0; i < N; i++) {
      var pris = rempli && !vide && i < k, x = X0 + i * L;
      out.push('<rect x="' + x + '" y="' + Y0 + '" width="' + L + '" height="' + H + '" fill="' + (pris ? '#cfe0ff' : '#ffffff') + '" stroke="#111111" stroke-width="' + (pris ? 3 : 2) + '"/>');
      if (!vide) {
        out.push('<text x="' + (x + L / 2) + '" y="' + (Y0 + (pris ? 22 : 29)) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + fr(part * 100) + '</text>');
        if (pris) { out.push('<text x="' + (x + L / 2) + '" y="' + (Y0 + 40) + '" text-anchor="middle" font-size="14" fill="#0b4fc0" font-family="Arial, sans-serif">✓</text>'); }
      }
    }
    var H2 = Y0 + H + 8;
    if (rempli && !vide && k > 0) {
      var xe = X0 + k * L;
      out.push('<path d="M' + X0 + ' ' + H2 + ' L' + X0 + ' ' + (H2 + 6) + ' L' + xe + ' ' + (H2 + 6) + ' L' + xe + ' ' + H2 + '" fill="none" stroke="#0b4fc0" stroke-width="3"/>');
      out.push('<text x="' + (X0 + Math.max(k * L / 2, 60)) + '" y="' + (H2 + 28) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + ex.p + ' % = ' + texteValeur(ex.p, ex.n) + '</text>');
    }
    out.push('<text x="' + (X0 + W) + '" y="' + (H2 + 28) + '" text-anchor="end" font-size="14" fill="#333333" font-family="Arial, sans-serif">1 part = 10 %</text>');
    var decrit = vide ? 'Barre vide de 10 parts à compléter.' : 'Barre de 10 parts. 100 % = ' + ex.n + '. Une part = 10 % = ' + fr(part * 100) + '.' + (rempli ? ' ' + k + ' parts prises : ' + ex.p + ' % = ' + texteValeur(ex.p, ex.n) + '.' : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="barre-pct" viewBox="0 0 ' + (W + 8) + ' ' + (H2 + 36) + '" role="img" aria-label="' + decrit + '" style="width:min(100%,' + (W + 8) + 'px)">' + out.join('') + '</svg>';
  }

  /* Grille de 100 cases : p cases coloriées. */
  function grille100(p) {
    var C = 20, out = [];
    for (var i = 0; i < 100; i++) {
      var x = (i % 10) * C + 2, y = Math.floor(i / 10) * C + 2, pris = i < p;
      out.push('<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" fill="' + (pris ? '#0b4fc0' : '#ffffff') + '" stroke="#111111" stroke-width="1"/>');
    }
    out.push('<text x="102" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#111111" font-family="Arial, sans-serif">' + p + ' cases sur 100 = ' + p + ' %</text>');
    return '<svg xmlns="http://www.w3.org/2000/svg" class="grille-pct" viewBox="0 0 204 234" role="img" aria-label="Grille de 100 cases, ' + p + ' cases coloriées : ' + p + ' %." style="width:min(100%,220px)">' + out.join('') + '</svg>';
  }

  return { NIVEAUX: NIVEAUX, EXEMPLES: EXEMPLES, fr: fr, resolution: resolution, avecBarre: avecBarre, barre: barre, grille100: grille100 };
});
