/* Séance 2 — comportement de la page.
   Dépend de Exercices, Visuels, Astuces et Outils. Ton volontairement doux : jamais de « faux »,
   les indices et la solution sont toujours disponibles, rien n'est noté. */
(function () {
  'use strict';

  var E = window.Exercices, V = window.Visuels, A = window.Astuces, O = window.Outils;
  var el = O.el;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function hasard(n) { return Math.floor(Math.random() * n); }
  function choisir(t) { return t[hasard(t.length)]; }
  function retour(n, texte, type) { n.textContent = texte; n.className = 'retour' + (type ? ' ' + type : ''); }
  function pl(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function radio(nom) { var r = $('input[name="' + nom + '"]:checked'); return r ? r.value : null; }
  function schema(svg, legende) {
    var d = el('div', { classe: 'schema' });
    if (legende) { d.appendChild(el('p', { texte: legende })); }
    d.insertAdjacentHTML('beforeend', svg);
    return d;
  }
  var ENTETE_PAPIER = '<p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>';
  var meteo = { debut: null, fin: null };

  /* =========================================================
     Parcours
     ========================================================= */
  O.parcours('main > section.etape');

  /* =========================================================
     Étape 1 — Démarrage : météo
     ========================================================= */
  $$('input[name="meteo-debut"]').forEach(function (r) {
    r.addEventListener('change', function () {
      meteo.debut = r.value;
      retour($('#meteo-debut-retour'), 'Merci. « ' + r.value + ' » : c\'est une réponse comme une autre. On avance ensemble.', 'bon');
    });
  });
  $$('input[name="meteo-fin"]').forEach(function (r) { r.addEventListener('change', function () { meteo.fin = r.value; }); });

  /* =========================================================
     Exercice guidé : énoncé, indices progressifs, solution. Jamais de note.
     fabrique() → { enonce, reponse, indices:[{texte, svg}], solution:{texte, svg} }
     ========================================================= */
  var compteurExo = 0;
  function exoGuide(zone, titre, fabrique) {
    function nouveau() {
      var ex = fabrique(), nIndice = 0, essais = 0, id = 'exo-champ-' + (++compteurExo);
      zone.innerHTML = '';
      zone.appendChild(el('h3', { texte: titre }));
      zone.appendChild(el('p', { classe: 'operation', texte: ex.enonce + ' = ?' }));

      var rang = el('div', { classe: 'rangee' });
      rang.appendChild(el('label', { 'for': id, classe: 'sr-only', texte: 'Ta réponse pour ' + ex.enonce }));
      var champ = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', classe: 'reponse', id: id });
      var bVal = el('button', { type: 'button', classe: 'btn', texte: 'Valider' });
      rang.appendChild(champ); rang.appendChild(bVal);
      zone.appendChild(rang);

      var rang2 = el('div', { classe: 'rangee', style: 'margin-top:.8rem' });
      var bInd = el('button', { type: 'button', classe: 'btn btn-clair', html: '<span aria-hidden="true">💡</span> Un indice' });
      var bSol = el('button', { type: 'button', classe: 'btn btn-clair', texte: 'Voir comment faire' });
      var bNew = el('button', { type: 'button', classe: 'btn btn-clair', texte: 'Un autre calcul' });
      rang2.appendChild(bInd); rang2.appendChild(bSol); rang2.appendChild(bNew);
      zone.appendChild(rang2);

      var zInd = el('div', { classe: 'zone-indice', 'aria-live': 'polite' });
      var fb = el('p', { classe: 'retour', role: 'status', 'aria-live': 'polite' });
      zone.appendChild(zInd); zone.appendChild(fb);

      function montrer(bloc, titreBloc) {
        zInd.innerHTML = '';
        var a = el('div', { classe: 'astuce' });
        if (titreBloc) { a.appendChild(el('strong', { texte: titreBloc + ' ' })); }
        a.appendChild(document.createTextNode(bloc.texte));
        zInd.appendChild(a);
        if (bloc.svg) { zInd.appendChild(schema(bloc.svg)); }
      }

      function valider() {
        var ok = E.verifier(champ.value, ex.reponse);
        if (ok === null) { retour(fb, 'Écris un nombre dans la case. Exemple : 12', 'essai'); champ.focus(); return; }
        if (ok) { retour(fb, '✅ Oui, ' + ex.enonce + ' = ' + ex.reponse + '. Tu peux faire « Un autre calcul ».', 'bon'); return; }
        essais++;
        if (essais === 1) { retour(fb, 'Pas encore. Essaie encore, ou demande un indice.', 'essai'); }
        else if (essais === 2) { retour(fb, 'Pas encore. Un indice peut t\'aider : clique sur « Un indice ».', 'essai'); }
        else { retour(fb, 'Ce n\'est pas grave. Clique sur « Voir comment faire » : on regarde ensemble.', 'essai'); }
        champ.focus(); champ.select();
      }
      bVal.addEventListener('click', valider);
      champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { valider(); } });
      bInd.addEventListener('click', function () {
        if (nIndice < ex.indices.length) {
          montrer(ex.indices[nIndice], 'Indice ' + (nIndice + 1) + ' sur ' + ex.indices.length + ' :');
          nIndice++;
          if (nIndice >= ex.indices.length) { bInd.disabled = true; }
        }
      });
      bSol.addEventListener('click', function () { montrer(ex.solution, 'Voici comment faire :'); bInd.disabled = true; champ.focus(); });
      bNew.addEventListener('click', function () { nouveau(); $('input.reponse', zone).focus(); });
    }
    nouveau();
  }

  /* =========================================================
     Étape 2 — Blocs
     ========================================================= */
  (function () {
    $('#blocs-legende').appendChild(schema(V.blocs(1, 2, 3), 'Exemple : 1 carré, 2 barres et 3 cubes = 123'));

    var etat = { etapes: [], i: 0 };

    function etapesAddition(a, b) {
      var da = Math.floor(a / 10), ua = a % 10, db = Math.floor(b / 10), ub = b % 10;
      var ens = { d: da + db, u: ua + ub };
      var r = V.regrouper(0, ens.d, ens.u), s = a + b;
      var etapes = [
        { texte: 'Voici ' + a + ' et ' + b + '.', svgs: [{ legende: String(a), svg: V.blocs(0, da, ua) }, { legende: String(b), svg: V.blocs(0, db, ub) }] },
        { texte: 'On met tout ensemble : ' + pl(ens.d, 'dizaine') + ' et ' + pl(ens.u, 'unité') + '.', svgs: [{ legende: 'Tout ensemble', svg: V.blocs(0, ens.d, ens.u) }] }
      ];
      if (r.echanges.length) {
        var phrases = r.echanges.map(function (x) {
          return x.de === 'unités'
            ? 'Il y a ' + ens.u + ' unités : c\'est trop pour une seule colonne. On échange 10 unités contre 1 dizaine.'
            : 'Il y a plus de 10 dizaines. On échange 10 dizaines contre 1 centaine.';
        });
        etapes.push({ texte: phrases.join(' ') + ' C\'est ça, la retenue.', svgs: [{ legende: 'Après l\'échange', svg: V.blocs(r.c, r.d, r.u) }] });
      } else {
        etapes.push({ texte: 'Aucune colonne n\'a 10 ou plus : pas d\'échange cette fois. Pas de retenue.', svgs: [{ legende: 'Résultat', svg: V.blocs(r.c, r.d, r.u) }] });
      }
      etapes.push({ texte: 'Résultat : ' + a + ' + ' + b + ' = ' + s + '.', svgs: [{ legende: String(s), svg: V.blocs(r.c, r.d, r.u) }] });
      return etapes;
    }

    function etapesSoustractionBlocs(a, b) {
      var e = V.etapesSoustraction(a, b);
      var etapes = [{ texte: 'Voici ' + a + '. On veut enlever ' + b + '.', svgs: [{ legende: String(a), svg: V.blocs(0, e.depart.d, e.depart.u) }] }];
      if (e.casse) {
        etapes.push({ texte: 'Il y a ' + pl(e.depart.u, 'unité') + ', et on veut en enlever ' + e.retire.u + '. Il n\'y en a pas assez. On casse 1 dizaine : elle devient 10 unités. (On dit aussi « emprunter ».)',
          svgs: [{ legende: 'Après avoir cassé 1 dizaine', svg: V.blocs(0, e.apresCasse.d, e.apresCasse.u) }] });
      } else {
        etapes.push({ texte: 'Il y a assez d\'unités : pas besoin de casser une dizaine.', svgs: [{ legende: String(a), svg: V.blocs(0, e.depart.d, e.depart.u) }] });
      }
      etapes.push({ texte: 'On enlève ' + b + ' : ' + pl(e.retire.d, 'dizaine') + ' et ' + pl(e.retire.u, 'unité') + '. Les blocs en pointillés sont enlevés.',
        svgs: [{ legende: 'On enlève', svg: V.blocs(0, e.apresCasse.d, e.apresCasse.u, { retirees: { d: e.retire.d, u: e.retire.u } }) }] });
      etapes.push({ texte: 'Il reste ' + pl(e.reste.d, 'dizaine') + ' et ' + pl(e.reste.u, 'unité') + '. Résultat : ' + a + ' − ' + b + ' = ' + e.resultat + '.',
        svgs: [{ legende: String(e.resultat), svg: V.blocs(0, e.reste.d, e.reste.u) }] });
      return etapes;
    }

    function afficher() {
      var zone = $('#blocs-sortie'), e = etat.etapes[etat.i];
      zone.innerHTML = '';
      if (!e) { $('#blocs-etat').textContent = ''; return; }
      zone.appendChild(el('p', { classe: 'grand', texte: e.texte }));
      e.svgs.forEach(function (s) { zone.appendChild(schema(s.svg, s.legende)); });
      $('#blocs-etat').textContent = 'Étape ' + (etat.i + 1) + ' sur ' + etat.etapes.length;
      $('#blocs-prec').disabled = etat.i === 0;
      $('#blocs-suiv').disabled = etat.i === etat.etapes.length - 1;
    }

    function lancer() {
      var op = radio('blocs-op'), a = E.lireSaisie($('#blocs-a').value), b = E.lireSaisie($('#blocs-b').value), err = $('#blocs-erreur');
      var ok = a !== null && b !== null && a >= 1 && b >= 1 && a <= 99 && b <= 99 && (op === 'add' || a > b);
      if (!ok) {
        retour(err, op === 'sub' ? 'Choisis deux nombres de 1 à 99. Le premier doit être plus grand que le deuxième. Exemple : 83 et 47.' : 'Choisis deux nombres de 1 à 99. Exemple : 47 et 28.', 'essai');
        etat.etapes = []; afficher(); return;
      }
      retour(err, '');
      etat.etapes = op === 'add' ? etapesAddition(a, b) : etapesSoustractionBlocs(a, b);
      etat.i = 0;
      afficher();
    }
    $('#blocs-go').addEventListener('click', lancer);
    ['#blocs-a', '#blocs-b'].forEach(function (s) { $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { lancer(); } }); });
    $$('input[name="blocs-op"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var sub = radio('blocs-op') === 'sub';
        $('#blocs-signe').textContent = sub ? '−' : '+';
        $('#blocs-a').value = sub ? '83' : '47'; $('#blocs-b').value = sub ? '47' : '28';
        lancer();
      });
    });
    $('#blocs-prec').addEventListener('click', function () { etat.i = Math.max(0, etat.i - 1); afficher(); });
    $('#blocs-suiv').addEventListener('click', function () { etat.i = Math.min(etat.etapes.length - 1, etat.i + 1); afficher(); });
    lancer();
  })();

  /* =========================================================
     Étape 3 — Droite à sauts
     ========================================================= */
  (function () {
    function lancer() {
      var op = radio('droite-op'), a = E.lireSaisie($('#droite-a').value), b = E.lireSaisie($('#droite-b').value), err = $('#droite-erreur');
      var ok = a !== null && b !== null && a >= 1 && b >= 1 && a <= 999 && b <= 999 && (op === 'add' ? a + b <= 999 : a > b);
      if (!ok) {
        retour(err, op === 'sub' ? 'Choisis deux nombres. Le premier doit être plus grand que le deuxième. Exemple : 83 et 47.' : 'Choisis deux nombres dont la somme ne dépasse pas 999. Exemple : 47 et 28.', 'essai');
        $('#droite-sortie').innerHTML = ''; return;
      }
      retour(err, '');
      var de = op === 'add' ? a : b, vers = op === 'add' ? a + b : a;
      var d = V.droiteSauts(de, vers), total = vers - de;
      var zone = $('#droite-sortie');
      zone.innerHTML = '';
      zone.appendChild(el('h4', { texte: op === 'add' ? a + ' + ' + b : a + ' − ' + b }));
      zone.appendChild(el('p', { texte: op === 'add' ? 'Je pars de ' + a + '. J\'ajoute ' + b + ' en 3 sauts au plus : d\'abord jusqu\'à la dizaine, puis les dizaines, puis le reste.'
        : 'Je compte en montant, de ' + b + ' jusqu\'à ' + a + '. Les sauts me donnent la réponse.' }));
      zone.appendChild(schema(d.svg));
      var ul = el('ul', { classe: 'liste-calculs' });
      d.sauts.forEach(function (s) { ul.appendChild(el('li', { texte: s.de + ' → ' + s.vers + ' : saut de +' + s.valeur })); });
      zone.appendChild(ul);
      var somme = d.sauts.map(function (s) { return s.valeur; }).join(' + ') + ' = ' + total;
      zone.appendChild(el('p', { classe: 'grand', html: '<strong>' + O.echapper(somme) + '</strong>' }));
      zone.appendChild(el('p', { classe: 'grand', html: '<strong>' + O.echapper(op === 'add' ? a + ' + ' + b + ' = ' + (a + b) : a + ' − ' + b + ' = ' + (a - b)) + '</strong>' }));
    }
    $('#droite-go').addEventListener('click', lancer);
    ['#droite-a', '#droite-b'].forEach(function (s) { $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { lancer(); } }); });
    $$('input[name="droite-op"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var sub = radio('droite-op') === 'sub';
        $('#droite-signe').textContent = sub ? '−' : '+';
        $('#droite-a').value = sub ? '83' : '47'; $('#droite-b').value = sub ? '47' : '28';
        lancer();
      });
    });
    lancer();

    // Exercice guidé : indices = on découvre la droite saut après saut.
    exoGuide($('#exo-droite'), 'À toi : calcule avec la droite', function () {
      var estAdd = hasard(2) === 0, ex = E.generer(estAdd ? 'add' : 'sub', 2);
      var de = estAdd ? ex.a : ex.b, vers = estAdd ? ex.a + ex.b : ex.a;
      var n = V.sautsMontee(de, vers).sauts.length, indices = [];
      for (var v = 0; v < n; v++) {
        indices.push({
          texte: v === 0 ? (estAdd ? 'Pose ' + ex.a + ' sur la droite. Fais un premier saut jusqu\'à la dizaine.' : 'Pose ' + ex.b + ' sur la droite. Compte en montant vers ' + ex.a + ' : d\'abord jusqu\'à la dizaine.')
            : 'Continue : maintenant les dizaines, puis le reste.',
          svg: V.droiteSauts(de, vers, { visibles: v }).svg
        });
      }
      var total = V.sautsMontee(de, vers).sauts.map(function (s) { return s.valeur; });
      return {
        enonce: ex.texte, reponse: ex.reponse, indices: indices,
        solution: { texte: estAdd ? 'Les sauts font ' + ex.b + ' : ' + total.join(' + ') + '. On arrive à ' + ex.reponse + '.' : 'Les sauts : ' + total.join(' + ') + ' = ' + ex.reponse + '. Donc ' + ex.texte + ' = ' + ex.reponse + '.', svg: V.droiteSauts(de, vers).svg }
      };
    });
  })();

  /* =========================================================
     Étape 4 — Rectangle : multiplication et division
     ========================================================= */
  (function () {
    function lancerMul() {
      var a = E.lireSaisie($('#rect-a').value), b = E.lireSaisie($('#rect-b').value), err = $('#rect-erreur');
      if (a === null || b === null || a < 2 || a > 999 || b < 2 || b > 99) {
        retour(err, 'Choisis un premier nombre de 2 à 999 et un deuxième de 2 à 99. Exemple : 23 et 14.', 'essai');
        $('#rect-sortie').innerHTML = ''; return;
      }
      retour(err, '');
      var r = V.rectangle(a, b), zone = $('#rect-sortie');
      zone.innerHTML = '';
      zone.appendChild(el('h4', { texte: a + ' × ' + b }));
      zone.appendChild(el('p', { texte: 'On coupe ' + a + ' en ' + r.lignes.join(' + ') + (r.colonnes.length > 1 || r.colonnes[0] !== b ? ', et ' + b + ' en ' + r.colonnes.join(' + ') : '') + '. Chaque morceau est facile à calculer.' }));
      zone.appendChild(schema(r.svg));
      zone.appendChild(el('p', { classe: 'discret', texte: 'Le dessin n\'est pas à l\'échelle : les petits morceaux sont agrandis pour être lisibles.' }));
      zone.appendChild(el('p', { classe: 'grand', html: '<strong>' + O.echapper(r.cellules.map(function (c) { return c.p; }).join(' + ') + ' = ' + r.total) + '</strong>' }));
      zone.appendChild(el('p', { classe: 'grand', html: '<strong>' + O.echapper(a + ' × ' + b + ' = ' + r.total) + '</strong>' }));
    }
    $('#rect-go').addEventListener('click', lancerMul);
    ['#rect-a', '#rect-b'].forEach(function (s) { $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { lancerMul(); } }); });
    lancerMul();

    function lancerDiv() {
      var t = E.lireSaisie($('#div-a').value), d = E.lireSaisie($('#div-b').value), err = $('#div-erreur');
      if (t === null || d === null || t < 1 || t > 999 || d < 2 || d > 9) {
        retour(err, 'Choisis un nombre de 1 à 999, à partager entre 2 et 9. Exemple : 84 et 4.', 'essai');
        $('#div-sortie').innerHTML = ''; return;
      }
      retour(err, '');
      var r = V.rectangleDivision(t, d), zone = $('#div-sortie');
      zone.innerHTML = '';
      zone.appendChild(el('h4', { texte: t + ' ÷ ' + d }));
      zone.appendChild(el('p', { texte: 'Le côté de gauche vaut ' + d + '. On cherche combien de fois ' + d + ' entre dans ' + t + ' : d\'abord par dizaines, puis par unités.' }));
      zone.appendChild(schema(r.svg));
      var lignes = r.parts.map(function (q) { return d + ' × ' + q + ' = ' + (d * q); });
      var ul = el('ul', { classe: 'liste-calculs' });
      lignes.forEach(function (l) { ul.appendChild(el('li', { texte: l })); });
      if (!lignes.length) { ul.appendChild(el('li', { texte: t + ' est plus petit que ' + d + ' : on ne peut pas faire de part entière.' })); }
      zone.appendChild(ul);
      zone.appendChild(el('p', { classe: 'grand', html: '<strong>' + O.echapper(t + ' ÷ ' + d + ' = ' + r.quotient + (r.reste ? ', il reste ' + r.reste : '')) + '</strong>' }));
    }
    $('#div-go').addEventListener('click', lancerDiv);
    ['#div-a', '#div-b'].forEach(function (s) { $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { lancerDiv(); } }); });
    lancerDiv();

    exoGuide($('#exo-mul'), 'À toi : multiplie avec le rectangle', function () {
      var ex = E.generer('mul', choisir([2, 3])), r = V.produitsPartiels(ex.a, ex.b), dec = V.decomposer;
      var rect = V.rectangle(ex.a, ex.b);
      return {
        enonce: ex.texte, reponse: ex.reponse,
        indices: [
          { texte: 'Coupe ' + ex.a + ' en ' + dec(ex.a).join(' + ') + (dec(ex.b).length > 1 ? ', et ' + ex.b + ' en ' + dec(ex.b).join(' + ') : '') + '.' },
          { texte: 'Calcule chaque morceau : ' + r.cellules.map(function (c) { return c.a + ' × ' + c.b; }).join(' ; ') + '.' },
          { texte: 'Voici le rectangle avec chaque morceau. Il reste à les additionner.', svg: rect.svg }
        ],
        solution: { texte: r.cellules.map(function (c) { return c.p; }).join(' + ') + ' = ' + r.total + '. Donc ' + ex.texte + ' = ' + r.total + '.', svg: rect.svg }
      };
    });

    exoGuide($('#exo-div'), 'À toi : partage avec le rectangle', function () {
      var ex = E.generer('div', choisir([1, 2])), r = V.decouperDivision(ex.a, ex.b), rect = V.rectangleDivision(ex.a, ex.b);
      var second = r.parts[0] >= 10
        ? ex.b + ' × ' + r.parts[0] + ' = ' + (ex.b * r.parts[0]) + '. Il reste ' + (ex.a - ex.b * r.parts[0]) + ' à partager.'
        : 'Cherche dans la table de ' + ex.b + ' : quel nombre multiplié par ' + ex.b + ' donne ' + ex.a + ' ?';
      return {
        enonce: ex.texte, reponse: ex.reponse,
        indices: [
          { texte: 'Cherche combien de fois ' + ex.b + ' entre dans ' + ex.a + '. Commence par les dizaines : ' + ex.b + ' × 10 = ' + (ex.b * 10) + '.' },
          { texte: second },
          { texte: 'Voici le partage dessiné. Additionne les côtés du haut.', svg: rect.svg }
        ],
        solution: { texte: r.parts.map(function (q) { return ex.b + ' × ' + q + ' = ' + (ex.b * q); }).join(' ; ') + '. Donc ' + ex.texte + ' = ' + ex.reponse + '.', svg: rect.svg }
      };
    });
  })();

  /* =========================================================
     Étape 5 — Problèmes en schémas
     ========================================================= */
  var problemes = [];
  var NOMS_OP = { add: '+ plus', sub: '− moins', mul: '× fois', div: '÷ divisé par' };

  function construireProblemes() {
    var zone = $('#problemes');
    zone.innerHTML = '';
    problemes = [];
    for (var i = 0; i < E.nbProblemes; i++) { var p = E.probleme(i); p.essais = 0; problemes.push(p); }
    problemes.forEach(function (p, i) {
      var carte = el('article', { classe: 'carte' });
      carte.appendChild(el('h3', { texte: 'Histoire ' + (i + 1) }));
      carte.appendChild(el('p', { classe: 'grand', texte: p.texte }));
      if (O.voixDisponible) {
        var ec = el('button', { type: 'button', classe: 'btn btn-clair', html: '<span aria-hidden="true">🔊</span> Écouter', 'aria-label': 'Écouter l\'histoire ' + (i + 1) });
        ec.addEventListener('click', function () { O.lire(p.texte); });
        carte.appendChild(ec);
      }
      var fs = el('fieldset');
      fs.appendChild(el('legend', { texte: 'Quelle opération ?' }));
      var choix = el('div', { classe: 'choix-operation' });
      ['add', 'sub', 'mul', 'div'].forEach(function (op) {
        var lab = el('label'), inp = el('input', { type: 'radio', name: 'pb-op-' + i, value: op });
        lab.appendChild(inp); lab.appendChild(document.createTextNode(' ' + NOMS_OP[op]));
        choix.appendChild(lab);
      });
      fs.appendChild(choix); carte.appendChild(fs);

      var idIn = 'pb-rep-' + i;
      var rang = el('div', { classe: 'rangee' });
      rang.appendChild(el('label', { 'for': idIn, texte: 'Ma réponse (' + p.unite + ') :' }));
      var input = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', classe: 'reponse', id: idIn });
      var valider = el('button', { type: 'button', classe: 'btn', texte: 'Valider' });
      rang.appendChild(input); rang.appendChild(valider);
      carte.appendChild(rang);

      var actions = el('div', { classe: 'pb-actions' });
      var bSch = el('button', { type: 'button', classe: 'btn btn-clair', 'aria-pressed': 'false', texte: 'Voir le schéma' });
      var bRep = el('button', { type: 'button', classe: 'btn btn-clair', texte: 'Voir la réponse' });
      actions.appendChild(bSch); actions.appendChild(bRep);
      carte.appendChild(actions);

      var zSch = el('div', { 'aria-live': 'polite' });
      var fb = el('p', { classe: 'retour', role: 'status', 'aria-live': 'polite' });
      carte.appendChild(zSch); carte.appendChild(fb);

      function montrerSchema(oui) {
        zSch.innerHTML = '';
        if (oui) { zSch.appendChild(schema(V.barres(p.schema), 'Le schéma de l\'histoire ' + (i + 1))); }
        bSch.setAttribute('aria-pressed', oui ? 'true' : 'false');
        bSch.textContent = oui ? 'Cacher le schéma' : 'Voir le schéma';
      }
      bSch.addEventListener('click', function () { montrerSchema(bSch.getAttribute('aria-pressed') !== 'true'); });
      bRep.addEventListener('click', function () { montrerSchema(true); retour(fb, 'La réponse est ' + p.reponse + ' ' + p.unite + '. L\'opération : ' + NOMS_OP[p.operation] + '. On regarde le schéma ensemble.', 'essai'); });

      function verifier() {
        var ok = E.verifier(input.value, p.reponse), op = radio('pb-op-' + i);
        if (ok === null) { retour(fb, 'Écris un nombre dans la case.', 'essai'); input.focus(); return; }
        if (ok) { montrerSchema(true); retour(fb, '✅ Oui ! ' + p.reponse + ' ' + p.unite + '. L\'opération : ' + NOMS_OP[p.operation] + '.', 'bon'); return; }
        p.essais++;
        montrerSchema(true);
        if (op && op !== p.operation) { retour(fb, 'Pas encore. Regarde le schéma : qu\'est-ce qu\'on cherche ? ' + p.aide, 'essai'); }
        else if (op) { retour(fb, 'Bonne opération. Vérifie le calcul : tu peux utiliser la droite ou le rectangle.', 'essai'); }
        else { retour(fb, 'Pas encore. Regarde le schéma, puis choisis l\'opération.', 'essai'); }
        input.focus(); input.select();
      }
      valider.addEventListener('click', verifier);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { verifier(); } });
      zone.appendChild(carte);
    });
  }
  $('#pb-nouveaux').addEventListener('click', function () { construireProblemes(); $('#pb-rep-0').focus(); });
  $('#pb-imprimer').addEventListener('click', function () {
    var items = problemes.map(function (p, i) {
      return '<div class="pb"><p><strong>Histoire ' + (i + 1) + '.</strong> ' + O.echapper(p.texte) + '</p>' +
        '<div class="cadre-dessin">Mon schéma :</div>' +
        '<span class="rep">Mon opération : ( + ) ( − ) ( × ) ( ÷ ) &nbsp;&nbsp; Mon calcul : ______________ &nbsp;&nbsp; Réponse : ________ ' + O.echapper(p.unite) + '</span></div>';
    }).join('');
    O.imprimerHtml('<div class="feuille">' + ENTETE_PAPIER + '<h1>Les problèmes : je dessine d\'abord</h1>' + items + '</div>');
  });
  construireProblemes();

  /* =========================================================
     Étape 6 — Astuces (chaque calcul affiché est vérifié par test)
     ========================================================= */
  var exemplesAstuces = {};
  (function () {
    var zone = $('#astuces');
    A.liste.forEach(function (tip) {
      var carte = el('article', { classe: 'carte' });
      carte.appendChild(el('h3', { texte: tip.titre }));
      carte.appendChild(el('p', { html: '<strong>Quand ?</strong> ' + O.echapper(tip.quand) }));
      carte.appendChild(el('p', { classe: 'astuce', texte: tip.regle }));
      var ex = el('div', { 'aria-live': 'polite' });
      carte.appendChild(ex);
      function remplir() {
        var e = tip.exemple();
        exemplesAstuces[tip.id] = e;
        ex.innerHTML = '';
        ex.appendChild(el('p', { classe: 'tip-ex', texte: 'Exemple : ' + e.depart }));
        var ul = el('ul', { classe: 'liste-calculs' });
        e.etapes.forEach(function (l) { ul.appendChild(el('li', { texte: l })); });
        ex.appendChild(ul);
      }
      remplir();
      var b = el('button', { type: 'button', classe: 'btn btn-clair', texte: 'Un autre exemple', 'aria-label': 'Un autre exemple pour : ' + tip.titre });
      b.addEventListener('click', remplir);
      carte.appendChild(b);
      zone.appendChild(carte);
    });
  })();
  $('#astuces-imprimer').addEventListener('click', function () {
    var cartes = A.liste.map(function (tip) {
      var e = exemplesAstuces[tip.id] || tip.exemple();
      return '<div class="carte"><h3>' + O.echapper(tip.titre) + '</h3><p><strong>Quand ?</strong> ' + O.echapper(tip.quand) + '</p><p>' + O.echapper(tip.regle) + '</p>' +
        '<p><strong>Exemple : ' + O.echapper(e.depart) + '</strong></p><ul class="liste-calculs">' + e.etapes.map(function (l) { return '<li>' + O.echapper(l) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    O.imprimerHtml('<div class="feuille"><h1>Ma boîte à astuces</h1><div class="cartes">' + cartes + '</div></div>');
  });

  /* =========================================================
     Étape 7 — Bilan
     ========================================================= */
  $('#bilan-imprimer').addEventListener('click', function () {
    var aide = $$('input[name="b-aide"]:checked').map(function (c) { return c.value; });
    var fin = radio('meteo-fin') || meteo.fin, suite = radio('b-suite'), revoir = $('#b-revoir').value.trim();
    O.imprimerHtml('<div class="feuille">' + ENTETE_PAPIER + '<h1>Mon bilan · Séance 2</h1><ul>' +
      '<li>Au début : <strong>' + O.echapper(meteo.debut || 'pas de réponse') + '</strong></li>' +
      '<li>À la fin : <strong>' + O.echapper(fin || 'pas de réponse') + '</strong></li>' +
      '<li>Ce qui m\'a aidé : <strong>' + O.echapper(aide.length ? aide.join(', ') : 'pas de réponse') + '</strong></li>' +
      '<li>La prochaine fois, je voudrais : <strong>' + O.echapper(suite || 'pas de réponse') + '</strong></li>' +
      '<li>Une chose que je voudrais revoir : <strong>' + O.echapper(revoir || '—') + '</strong></li></ul></div>');
  });

  O.brancherImpression();
})();
