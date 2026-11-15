/* Schémas SVG pour expliquer les 4 opérations : blocs (retenue), droite à sauts,
   rectangle (multiplication / division), barres (problèmes).
   Les calculs (décompositions, sauts, échanges) sont des fonctions pures, testées sous Node.
   Les dessins sont des chaînes SVG : fond blanc, texte noir, jamais d'information portée par la seule couleur. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) { module.exports = fabrique(); }
  else { racine.Visuels = fabrique(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PASTELS = ['#cfe3ff', '#ffe3b8', '#d4f1d9', '#f3d4f5'];
  var NOIR = '#111111';
  var POLICE = 'Verdana, Tahoma, sans-serif';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function texte(x, y, contenu, taille, gras, ancre) {
    return '<text x="' + x + '" y="' + y + '" font-family="' + POLICE + '" font-size="' + taille + '"' +
      (gras ? ' font-weight="700"' : '') + ' text-anchor="' + (ancre || 'middle') + '" fill="' + NOIR + '">' + esc(contenu) + '</text>';
  }
  function enveloppe(w, h, contenu, aria) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(aria) + '"' +
      ' style="width:min(100%,' + w + 'px);height:auto;background:#ffffff;border:3px solid ' + NOIR + ';border-radius:12px">' +
      contenu + '</svg>';
  }
  // Croix grise : « enlevé / à trouver », lisible sans couleur et sans motif (donc sûr à l'impression).
  function croix(x, y, w, h) {
    return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + w) + '" y2="' + (y + h) + '" stroke="#777777" stroke-width="2"/>' +
      '<line x1="' + (x + w) + '" y1="' + y + '" x2="' + x + '" y2="' + (y + h) + '" stroke="#777777" stroke-width="2"/>';
  }
  var UNITES = { euros: '€', km: 'km', heures: 'h' };
  function avecUnite(v, unite) {
    if (v === null || v === undefined) { return '?'; }
    var u = UNITES[unite];
    return u ? v + ' ' + u : String(v);
  }

  /* ---------- Décompositions ---------- */
  // 234 → [200, 30, 4] ; les zéros disparaissent.
  function decomposer(n) {
    var s = String(n), out = [];
    for (var i = 0; i < s.length; i++) {
      var c = +s[i];
      if (c > 0) { out.push(c * Math.pow(10, s.length - 1 - i)); }
    }
    return out;
  }

  /* ---------- Droite à sauts (« rendre la monnaie ») ---------- */
  // De « de » vers « vers » : jusqu'à la dizaine, puis les dizaines, puis le reste.
  function sautsMontee(de, vers) {
    if (!(vers > de)) { throw new Error('« vers » doit être plus grand que « de »'); }
    var pts = [de], cur = de, i;
    var dizSup = Math.ceil(cur / 10) * 10;
    if (cur % 10 !== 0 && dizSup <= vers) { pts.push(dizSup); cur = dizSup; }
    var dizInf = Math.floor(vers / 10) * 10;
    if (dizInf > cur) { pts.push(dizInf); cur = dizInf; }
    if (vers > cur) { pts.push(vers); }
    var sauts = [];
    for (i = 1; i < pts.length; i++) { sauts.push({ de: pts[i - 1], vers: pts[i], valeur: pts[i] - pts[i - 1] }); }
    return { points: pts, sauts: sauts };
  }

  // visibles : nombre de sauts dessinés (pour les indices). Le point d'arrivée devient « ? » tant que tout n'est pas montré.
  function droiteSauts(de, vers, opts) {
    opts = opts || {};
    var r = sautsMontee(de, vers), n = r.sauts.length;
    var visibles = opts.visibles === undefined || opts.visibles === null ? n : Math.max(0, Math.min(n, opts.visibles));
    var W = 640, H = 190, PAD = 50, Y = 130, pas = (W - 2 * PAD) / n;
    var p = [];
    function X(i) { return PAD + i * pas; }
    p.push('<line x1="' + (PAD - 30) + '" y1="' + Y + '" x2="' + (W - PAD + 30) + '" y2="' + Y + '" stroke="' + NOIR + '" stroke-width="3"/>');
    for (var k = 0; k < n; k++) {
      if (k < visibles) {
        var x1 = X(k), x2 = X(k + 1), mid = (x1 + x2) / 2;
        p.push('<path d="M' + x1 + ' ' + (Y - 8) + ' Q' + mid + ' ' + (Y - 90) + ' ' + x2 + ' ' + (Y - 8) + '" fill="none" stroke="' + NOIR + '" stroke-width="3"/>');
        p.push('<polygon points="' + x2 + ',' + (Y - 6) + ' ' + (x2 - 9) + ',' + (Y - 20) + ' ' + (x2 + 5) + ',' + (Y - 21) + '" fill="' + NOIR + '"/>');
        p.push('<rect x="' + (mid - 28) + '" y="' + (Y - 76) + '" width="56" height="30" rx="8" fill="' + PASTELS[1] + '" stroke="' + NOIR + '" stroke-width="2"/>');
        p.push(texte(mid, Y - 55, '+' + r.sauts[k].valeur, 20, true));
      }
    }
    for (var i = 0; i <= n; i++) {
      var atteint = i <= visibles;
      var dernierCache = i === n && visibles < n;
      if (!atteint && !dernierCache) { continue; }
      p.push('<circle cx="' + X(i) + '" cy="' + Y + '" r="8" fill="' + (dernierCache ? '#ffffff' : PASTELS[0]) + '" stroke="' + NOIR + '" stroke-width="3"/>');
      p.push(texte(X(i), Y + 38, dernierCache ? '?' : String(r.points[i]), 24, true));
    }
    var aria = 'Droite à sauts de ' + de + (visibles >= n ? ' à ' + vers : ' vers un nombre à trouver') + ' : ' +
      r.sauts.slice(0, visibles).map(function (s) { return '+' + s.valeur; }).join(', ') + '.';
    return { svg: enveloppe(W, H, p.join(''), aria), sauts: r.sauts, points: r.points };
  }

  /* ---------- Rectangle (multiplication, division) ---------- */
  function produitsPartiels(a, b) {
    var A = decomposer(a), B = decomposer(b), cel = [], total = 0;
    A.forEach(function (x) { B.forEach(function (y) { cel.push({ a: x, b: y, p: x * y }); total += x * y; }); });
    return { lignes: A, colonnes: B, cellules: cel, total: total };
  }

  // Division par partage : on retire d'abord des centaines, puis des dizaines, puis des unités de « fois d ».
  function decouperDivision(total, d) {
    if (!(d >= 1) || !(total >= 0)) { throw new Error('division impossible'); }
    var rest = total, parts = [], places = [100, 10, 1];
    places.forEach(function (pl) {
      var k = Math.floor(rest / (d * pl));
      if (k > 0) { parts.push(k * pl); rest -= k * pl * d; }
    });
    return { parts: parts, reste: rest, quotient: parts.reduce(function (s, x) { return s + x; }, 0) };
  }

  // Dessin générique : lignes (côté gauche) × colonnes (côté haut).
  function rectangleParties(lignes, colonnes, aria) {
    var MINW = 92, MINH = 64, DISPO_W = 400, DISPO_H = 190, GAUCHE = 70, HAUT = 46, PAD = 16;
    var sa = lignes.reduce(function (s, x) { return s + x; }, 0), sb = colonnes.reduce(function (s, x) { return s + x; }, 0);
    // Si tout vaut 0 (ex. 3 ÷ 5, quotient 0), on évite la division par zéro : cases de taille minimale.
    var ws = colonnes.map(function (v) { return Math.max(MINW, sb ? v / sb * DISPO_W : 0); });
    var hs = lignes.map(function (v) { return Math.max(MINH, sa ? v / sa * DISPO_H : 0); });
    var W = GAUCHE + ws.reduce(function (s, x) { return s + x; }, 0) + PAD, H = HAUT + hs.reduce(function (s, x) { return s + x; }, 0) + PAD;
    var p = [], y = HAUT, i, j, x;
    for (i = 0; i < lignes.length; i++) {
      x = GAUCHE;
      p.push(texte(GAUCHE - 10, y + hs[i] / 2 + 8, lignes[i], 22, true, 'end'));
      for (j = 0; j < colonnes.length; j++) {
        p.push('<rect x="' + x + '" y="' + y + '" width="' + ws[j] + '" height="' + hs[i] + '" fill="' + PASTELS[(i * colonnes.length + j) % 4] + '" stroke="' + NOIR + '" stroke-width="3"/>');
        p.push(texte(x + ws[j] / 2, y + hs[i] / 2 - 4, lignes[i] + ' × ' + colonnes[j], 17, false));
        p.push(texte(x + ws[j] / 2, y + hs[i] / 2 + 20, '= ' + (lignes[i] * colonnes[j]), 20, true));
        if (i === 0) { p.push(texte(x + ws[j] / 2, HAUT - 14, colonnes[j], 22, true)); }
        x += ws[j];
      }
      y += hs[i];
    }
    return enveloppe(W, H, p.join(''), aria);
  }

  function rectangle(a, b) {
    var r = produitsPartiels(a, b);
    r.svg = rectangleParties(r.lignes, r.colonnes, 'Rectangle de ' + a + ' sur ' + b + ', découpé en ' + r.cellules.length + ' morceaux : ' +
      r.cellules.map(function (c) { return c.a + ' fois ' + c.b + ' égale ' + c.p; }).join(' ; ') + '.');
    return r;
  }

  function rectangleDivision(total, d) {
    var r = decouperDivision(total, d);
    r.svg = rectangleParties([d], r.parts.length ? r.parts : [0], 'Rectangle de hauteur ' + d + ' pour partager ' + total + ' : ' +
      r.parts.map(function (q) { return d + ' fois ' + q + ' égale ' + (d * q); }).join(' ; ') + (r.reste ? ', il reste ' + r.reste : '') + '.');
    return r;
  }

  /* ---------- Barres (problèmes) ----------
     schema = { type:'parties', total:n|null, parties:[n|null,…], unite }
            | { type:'groupes', n, valeur:n|null, total:n|null, unite }
     null = la valeur qu'on cherche (dessinée hachurée avec « ? »). */
  function boite(x, y, w, h, valeur, unite, inconnu, couleur) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (inconnu ? '#eeeeee' : couleur) + '" stroke="' + NOIR + '" stroke-width="3"' + (inconnu ? ' stroke-dasharray="9 6"' : '') + '/>' +
      (inconnu ? '<rect x="' + (x + w / 2 - 26) + '" y="' + (y + h / 2 - 17) + '" width="52" height="34" rx="8" fill="#ffffff" stroke="' + NOIR + '" stroke-width="2"/>' : '') +
      texte(x + w / 2, y + h / 2 + 8, avecUnite(inconnu ? null : valeur, unite), 22, true);
  }

  function barres(schema) {
    var W = 640, H = 190, X0 = 30, L = W - 2 * X0, p = [], aria, i;
    if (schema.type === 'parties') {
      var n = schema.parties.length;
      p.push(boite(X0, 24, L, 56, schema.total, schema.unite, schema.total === null, PASTELS[0]));
      p.push(texte(W / 2, 104, 'Le total', 18, false));
      var connus = schema.parties.map(function (v) { return v === null ? 0 : v; }), somme = connus.reduce(function (s, x) { return s + x; }, 0);
      var larg = schema.parties.map(function (v) { return Math.max(110, (v === null ? Math.max(somme / n, 1) : v) / Math.max(somme, 1) * L); });
      var tot = larg.reduce(function (s, x) { return s + x; }, 0), k = L / tot, x = X0;
      for (i = 0; i < n; i++) {
        var w = larg[i] * k;
        p.push(boite(x, 118, w, 56, schema.parties[i], schema.unite, schema.parties[i] === null, PASTELS[1 + (i % 3)]));
        x += w;
      }
      aria = 'Schéma en barres : une grande barre ' + (schema.total === null ? 'dont on cherche le total' : 'de ' + schema.total) +
        ', coupée en ' + n + ' parties : ' + schema.parties.map(function (v) { return v === null ? 'une partie à trouver' : String(v); }).join(' et ') + '.';
    } else {
      var nb = schema.n, tropLong = nb > 6, cases = tropLong ? 6 : nb;
      p.push(boite(X0, 24, L, 56, schema.total, schema.unite, schema.total === null, PASTELS[0]));
      p.push(texte(W / 2, 104, 'Le total', 18, false));
      var wc = L / cases;
      for (i = 0; i < cases; i++) {
        var ellipse = tropLong && i === 4;
        if (ellipse) {
          p.push('<rect x="' + (X0 + i * wc) + '" y="118" width="' + wc + '" height="56" fill="#ffffff" stroke="' + NOIR + '" stroke-width="3" stroke-dasharray="6 5"/>');
          p.push(texte(X0 + i * wc + wc / 2, 154, '…', 26, true));
        } else {
          p.push(boite(X0 + i * wc, 118, wc, 56, schema.valeur, schema.unite, schema.valeur === null, PASTELS[1]));
        }
      }
      p.push(texte(W / 2, 188, nb + ' parts égales', 17, false));
      H = 200;
      aria = 'Schéma en barres : ' + nb + ' parts égales' + (schema.valeur === null ? ' dont on cherche la valeur' : ' de ' + schema.valeur) +
        ', pour un total ' + (schema.total === null ? 'à trouver' : 'de ' + schema.total) + '.';
    }
    return enveloppe(W, H, p.join(''), aria);
  }

  /* ---------- Blocs : centaines (carrés), dizaines (barres), unités (cubes) ---------- */
  // Échange 10 unités → 1 dizaine, puis 10 dizaines → 1 centaine. Garde la valeur, rend chaque chiffre < 10.
  function regrouper(c, d, u) {
    var echanges = [], k;
    k = Math.floor(u / 10);
    if (k > 0) { echanges.push({ de: 'unités', vers: 'dizaines', fois: k }); d += k; u -= 10 * k; }
    k = Math.floor(d / 10);
    if (k > 0) { echanges.push({ de: 'dizaines', vers: 'centaines', fois: k }); c += k; d -= 10 * k; }
    return { c: c, d: d, u: u, echanges: echanges };
  }

  // Soustraction a − b (2 chiffres) : on casse une dizaine seulement s'il manque des unités.
  function etapesSoustraction(a, b) {
    if (!(a > b) || a > 99 || b < 1) { throw new Error('a doit être plus grand que b, a ≤ 99'); }
    var da = Math.floor(a / 10), ua = a % 10, db = Math.floor(b / 10), ub = b % 10;
    var casse = ua < ub;
    var d = casse ? da - 1 : da, u = casse ? ua + 10 : ua;
    return { depart: { d: da, u: ua }, casse: casse, apresCasse: { d: d, u: u }, retire: { d: db, u: ub },
      reste: { d: d - db, u: u - ub }, resultat: (d - db) * 10 + (u - ub) };
  }

  function blocs(c, d, u, opts) {
    opts = opts || {};
    var ret = opts.retirees || {};
    var rc = ret.c || 0, rd = ret.d || 0, ru = ret.u || 0;
    var ZC = 0, ZD = 190, ZU = 410, W = 640;
    var S = 52, G = 10, perC = 3, perD = 9, perU = 8, TD = 56, pD = 22, pU = 24, TOP = 40;
    var rowsC = Math.ceil(c / perC), rowsD = Math.ceil(d / perD), rowsU = Math.ceil(u / perU);
    var H = TOP + Math.max(rowsC * (S + G), rowsD * (TD + G + 8), rowsU * (pU + 6), 60) + 20;
    var p = [], i, bx, by;
    function etiquette(x, nombreZone, nom) { p.push(texte(x, 26, nombreZone + ' ' + nom + (nombreZone > 1 && nom !== 'unités' ? 's' : ''), 18, true, 'start')); }
    // centaines
    etiquette(ZC + 16, c, 'centaine');
    for (i = 0; i < c; i++) {
      bx = ZC + 16 + (i % perC) * (S + G); by = TOP + Math.floor(i / perC) * (S + G);
      p.push('<rect x="' + bx + '" y="' + by + '" width="' + S + '" height="' + S + '" fill="' + (i < rc ? '#ffffff' : PASTELS[0]) + '" stroke="' + NOIR + '" stroke-width="3"' + (i < rc ? ' stroke-dasharray="6 4"' : '') + '/>');
      if (i >= rc) { p.push(texte(bx + S / 2, by + S / 2 + 7, '100', 18, true)); } else { p.push(croix(bx, by, S, S)); }
    }
    // dizaines
    etiquette(ZD + 6, d, 'dizaine');
    for (i = 0; i < d; i++) {
      bx = ZD + 6 + (i % perD) * pD; by = TOP + Math.floor(i / perD) * (TD + G + 8);
      p.push('<rect x="' + bx + '" y="' + by + '" width="14" height="' + TD + '" fill="' + (i < rd ? '#ffffff' : PASTELS[1]) + '" stroke="' + NOIR + '" stroke-width="2.5"' + (i < rd ? ' stroke-dasharray="5 3"' : '') + '/>');
      if (i < rd) { p.push(croix(bx, by, 14, TD)); }
      if (i >= rd) { for (var s = 1; s < 10; s++) { p.push('<line x1="' + bx + '" y1="' + (by + s * TD / 10) + '" x2="' + (bx + 14) + '" y2="' + (by + s * TD / 10) + '" stroke="' + NOIR + '" stroke-width="1"/>'); } }
    }
    // unités
    etiquette(ZU + 6, u, 'unité');
    for (i = 0; i < u; i++) {
      bx = ZU + 6 + (i % perU) * pU; by = TOP + Math.floor(i / perU) * (pU + 6);
      p.push('<rect x="' + bx + '" y="' + by + '" width="18" height="18" fill="' + (i < ru ? '#ffffff' : PASTELS[2]) + '" stroke="' + NOIR + '" stroke-width="2.5"' + (i < ru ? ' stroke-dasharray="4 3"' : '') + '/>');
      if (i < ru) { p.push(croix(bx, by, 18, 18)); }
    }
    var aria = 'Blocs : ' + c + ' centaine' + (c > 1 ? 's' : '') + ', ' + d + ' dizaine' + (d > 1 ? 's' : '') + ', ' + u + ' unité' + (u > 1 ? 's' : '') +
      (rc + rd + ru ? ' (dont ' + (rc + rd + ru) + ' retirés, dessinés en pointillés)' : '') + '.';
    return enveloppe(W, H, p.join(''), aria);
  }

  return {
    decomposer: decomposer, sautsMontee: sautsMontee, droiteSauts: droiteSauts,
    produitsPartiels: produitsPartiels, decouperDivision: decouperDivision,
    rectangle: rectangle, rectangleDivision: rectangleDivision,
    barres: barres, regrouper: regrouper, etapesSoustraction: etapesSoustraction, blocs: blocs
  };
});
