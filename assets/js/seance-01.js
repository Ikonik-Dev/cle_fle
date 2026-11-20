/* Séance 1 — comportement de la page.
   Dépend de window.Exercices (exercices.js) et window.Outils (outils.js). */
(function () {
  'use strict';

  var E = window.Exercices, O = window.Outils, V = window.Visuels;
  var el = O.el;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function hasard(n) { return Math.floor(Math.random() * n); }
  function melanger(t) {
    var a = t.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = hasard(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function animActive() { return document.documentElement.getAttribute('data-anim') !== 'off'; }
  function retour(n, texte, type) { n.textContent = texte; n.className = 'retour' + (type ? ' ' + type : ''); }

  /* =========================================================
     Parcours en 6 étapes (logique commune : Outils.parcours)
     ========================================================= */
  var parcours = O.parcours('main > section.etape', function (section) {
    if (section.id === 's5') { $('#bilan-etoiles').textContent = O.totalEtoiles(); }
  });
  var sections = parcours.sections;

  /* =========================================================
     Étape 1 — Brise-glace
     ========================================================= */
  var QUESTIONS_DE = [
    ['Comment tu t\'appelles ?', 'Je m\'appelle …'],
    ['Quelles langues tu parles ?', 'Je parle …'],
    ['De quel pays tu viens ?', 'Je viens de …'],
    ['Quel est ton plat préféré ?', 'Mon plat préféré, c\'est …'],
    ['Qu\'est-ce que tu aimes faire le week-end ?', 'Le week-end, j\'aime …'],
    ['Quel est ton nombre porte-bonheur ? Pourquoi ?', 'Mon nombre porte-bonheur est … parce que …']
  ];
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  QUESTIONS_DE.forEach(function (q, i) {
    $('#liste-questions-de').appendChild(el('li', { texte: q[0] }));
  });

  function dessinerDe(n) {
    var de = $('#de');
    de.innerHTML = '';
    for (var i = 0; i < 9; i++) {
      var p = el('i');
      if (n && PIPS[n].indexOf(i) > -1) { p.className = 'on'; }
      de.appendChild(p);
    }
    de.setAttribute('aria-label', n ? 'Dé : ' + n : 'Dé : pas encore lancé');
  }
  dessinerDe(0);

  function afficherQuestionDe(n) {
    var q = QUESTIONS_DE[n - 1];
    var zone = $('#question-de');
    zone.innerHTML = '';
    zone.appendChild(el('strong', { texte: 'Question ' + n + ' : ' }));
    zone.appendChild(document.createTextNode(q[0] + ' '));
    zone.appendChild(el('br'));
    zone.appendChild(el('span', { classe: 'discret', texte: 'Je réponds : « ' + q[1] + ' »' }));
    if (O.voixDisponible) {
      var b = el('button', { type: 'button', classe: 'btn btn-clair no-print', html: '<span aria-hidden="true">🔊</span> Écouter', 'aria-label': 'Écouter la question' });
      b.addEventListener('click', function () { O.lire(q[0]); });
      zone.appendChild(el('br'));
      zone.appendChild(b);
    }
  }

  var deEnCours = false;
  $('#btn-de').addEventListener('click', function () {
    if (deEnCours) { return; }
    var final = hasard(6) + 1;
    var de = $('#de');
    if (!animActive()) { dessinerDe(final); afficherQuestionDe(final); return; }
    deEnCours = true;
    var ticks = 0;
    de.classList.add('de-roule');
    var t = setInterval(function () {
      ticks++;
      if (ticks < 6) { dessinerDe(hasard(6) + 1); return; }
      clearInterval(t);
      de.classList.remove('de-roule');
      dessinerDe(final);
      afficherQuestionDe(final);
      deEnCours = false;
    }, 110);
  });

  function ecrireNombre() {
    var sortie = $('#nombre-lettres');
    var n = E.lireSaisie($('#nombre-saisi').value);
    sortie.innerHTML = '';
    if (n === null || n < 0 || n > 999999) {
      sortie.textContent = 'Écris un nombre entier entre 0 et 999 999. Exemple : 24';
      return;
    }
    var txt = E.nombreEnLettres(n);
    sortie.appendChild(document.createTextNode(n.toLocaleString('fr-FR') + ' → ' + txt + ' '));
    if (O.voixDisponible) {
      var b = el('button', { type: 'button', classe: 'btn btn-clair no-print', html: '<span aria-hidden="true">🔊</span> Écouter', 'aria-label': 'Écouter le nombre' });
      b.addEventListener('click', function () { O.lire(txt); });
      sortie.appendChild(b);
    }
  }
  $('#btn-lettres').addEventListener('click', ecrireNombre);
  $('#nombre-saisi').addEventListener('keydown', function (e) { if (e.key === 'Enter') { ecrireNombre(); } });

  /* =========================================================
     Étape 2 — Les mots des maths
     ========================================================= */
  O.boutonsEcoute($('#mots'));

  // Schéma avec légende (SVG de Visuels, sans id : la copie pour l'impression reste intacte).
  function figure(svg, legende) {
    var d = el('div', { classe: 'schema' });
    if (legende) { d.appendChild(el('p', { texte: legende })); }
    d.insertAdjacentHTML('beforeend', svg);
    return d;
  }

  // La retenue (8 + 7) et l'emprunt (32 − 7) en blocs : mêmes dessins que la séance 2.
  (function () {
    var zone = $('#retenue-sortie');
    zone.appendChild(el('h4', { texte: 'La retenue : 8 + 7' }));
    zone.appendChild(figure(V.blocs(0, 0, 15), 'On met tout ensemble : 15 unités. C\'est trop pour une seule colonne.'));
    var r = V.regrouper(0, 0, 15);
    zone.appendChild(figure(V.blocs(r.c, r.d, r.u), 'On échange 10 unités contre 1 dizaine : 1 dizaine et 5 unités. 8 + 7 = 15.'));
    var e = V.etapesSoustraction(32, 7);
    zone.appendChild(el('h4', { texte: 'L\'emprunt : 32 − 7' }));
    zone.appendChild(figure(V.blocs(0, e.depart.d, e.depart.u), 'Voici 32. On veut enlever 7 unités, mais il n\'y en a que 2.'));
    zone.appendChild(figure(V.blocs(0, e.apresCasse.d, e.apresCasse.u), 'On casse 1 dizaine : elle devient 10 unités. Maintenant : 2 dizaines et 12 unités.'));
    zone.appendChild(figure(V.blocs(0, e.apresCasse.d, e.apresCasse.u, { retirees: { d: e.retire.d, u: e.retire.u } }), 'On enlève 7 unités (les blocs en pointillés).'));
    zone.appendChild(figure(V.blocs(0, e.reste.d, e.reste.u), 'Il reste 2 dizaines et 5 unités : 32 − 7 = 25.'));
  })();

  var quiz = { rang: 0, total: 6, premiers: 0, echecs: 0, ex: null };

  function quizSuivant() {
    quiz.echecs = 0;
    var op = ['add', 'sub', 'mul', 'div'][hasard(4)];
    var a, b;
    if (op === 'div') { b = 2 + hasard(5); a = b * (2 + hasard(5)); }
    else if (op === 'sub') { a = 6 + hasard(7); b = 2 + hasard(a - 3); }
    else { a = 2 + hasard(9); b = 2 + hasard(9); }
    quiz.ex = { op: op, a: a, b: b };
    $('#quiz-op').textContent = a + ' ' + E.SIGNES[op] + ' ' + b;
    function lecture(o) { return E.nombreEnLettres(a) + ' ' + E.MOTS[o] + ' ' + E.nombreEnLettres(b); }
    var autres = melanger(['add', 'sub', 'mul', 'div'].filter(function (o) { return o !== op; })).slice(0, 2);
    var choix = melanger([op].concat(autres));
    var zone = $('#quiz-choix');
    zone.innerHTML = '';
    choix.forEach(function (o) {
      var bt = el('button', { type: 'button', classe: 'btn btn-clair', texte: lecture(o) });
      bt.addEventListener('click', function () { quizReponse(o === op, bt, lecture(op)); });
      zone.appendChild(bt);
    });
    retour($('#quiz-retour'), '');
    $('#quiz-suite').hidden = true;
    $('#quiz-score').textContent = 'Question ' + (quiz.rang + 1) + ' sur ' + quiz.total;
  }

  function quizReponse(bon, bouton, bonneLecture) {
    var r = $('#quiz-retour');
    if (bon) {
      if (quiz.echecs === 0) { quiz.premiers++; O.etoiles(1, bouton); }
      retour(r, '✅ Oui ! ' + $('#quiz-op').textContent + ', on dit : « ' + bonneLecture + ' ».', 'bon');
      $$('#quiz-choix .btn').forEach(function (b) { b.disabled = true; });
      quiz.rang++;
      var suite = $('#quiz-suite');
      if (quiz.rang >= quiz.total) {
        retour(r, '🎉 Bravo ! ' + quiz.premiers + ' bonnes réponses du premier coup sur ' + quiz.total + '. ✅ ' + $('#quiz-op').textContent + ', on dit : « ' + bonneLecture + ' ».', 'bon');
        suite.textContent = 'Rejouer';
        suite.hidden = false;
        quiz.rang = 0; quiz.premiers = 0; quiz.fini = true;
      } else {
        suite.textContent = 'Question suivante →';
        suite.hidden = false;
      }
      suite.focus();
    } else {
      quiz.echecs++;
      bouton.disabled = true;
      retour(r, '🙂 Pas tout à fait. Essaie un autre choix.', 'essai');
    }
  }
  $('#quiz-suite').addEventListener('click', function () { quizSuivant(); $('#quiz-choix .btn').focus(); });
  quizSuivant();

  /* =========================================================
     Étape 3 — Le défi des 4 opérations
     ========================================================= */
  var defi = { op: 'add', niv: 1, n: 5, serie: [], i: 0, essais: 0, premiers: 0, verrou: false };
  var resultats = {}; // resultats[op][niv] = bonnes réponses du premier coup (sur defi.n)

  function basculerGroupe(groupeSel, attr, valeur) {
    $$(groupeSel + ' .btn').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === String(valeur) ? 'true' : 'false'); });
  }
  $$('#defi-ops .btn').forEach(function (b) {
    b.addEventListener('click', function () { defi.op = b.getAttribute('data-op'); basculerGroupe('#defi-ops', 'data-op', defi.op); });
  });
  $$('#defi-niveaux .btn').forEach(function (b) {
    b.addEventListener('click', function () { defi.niv = +b.getAttribute('data-niv'); basculerGroupe('#defi-niveaux', 'data-niv', defi.niv); });
  });

  var NOMS_NIV = { 1: 'Facile', 2: 'Moyen', 3: 'Costaud' };

  function demarrerDefi() {
    defi.serie = E.serie(defi.op, defi.niv, defi.n);
    defi.i = 0; defi.premiers = 0;
    $('#defi-choix').hidden = true;
    $('#defi-fin').hidden = true;
    $('#defi-jeu').hidden = false;
    afficherQuestion();
  }

  function afficherQuestion() {
    var ex = defi.serie[defi.i];
    defi.essais = 0; defi.verrou = false;
    $('#defi-titre-q').textContent = E.NOMS[defi.op] + ' · ' + NOMS_NIV[defi.niv] + ' · question ' + (defi.i + 1) + ' sur ' + defi.n;
    $('#defi-op').textContent = ex.texte + ' = ?';
    $('#defi-label').textContent = 'Ta réponse pour ' + ex.lecture;
    var rep = $('#defi-rep');
    rep.value = ''; rep.disabled = false;
    $('#defi-valider').disabled = false; $('#defi-passer').disabled = false;
    var poseBtn = $('#defi-poser');
    var pose = $('#defi-pose');
    pose.hidden = true; poseBtn.setAttribute('aria-pressed', 'false'); poseBtn.textContent = 'Voir l\'opération posée';
    $('#defi-schema-zone').innerHTML = '';
    $('#defi-schema').setAttribute('aria-pressed', 'false'); $('#defi-schema').textContent = 'Voir un schéma';
    poseBtn.hidden = defi.op === 'div';
    if (defi.op !== 'div') { pose.textContent = E.pose(ex); }
    retour($('#defi-retour'), '');
    $('#defi-suite').hidden = true;
    rep.focus();
  }

  function verrouiller(texte, type) {
    defi.verrou = true;
    $('#defi-rep').disabled = true;
    $('#defi-valider').disabled = true; $('#defi-passer').disabled = true;
    retour($('#defi-retour'), texte, type);
    var suite = $('#defi-suite');
    suite.textContent = defi.i >= defi.n - 1 ? 'Voir mon bilan →' : 'Question suivante →';
    suite.hidden = false;
    suite.focus();
  }

  function validerDefi() {
    if (defi.verrou) { return; }
    var ex = defi.serie[defi.i];
    var rep = $('#defi-rep');
    var ok = E.verifier(rep.value, ex.reponse);
    if (ok === null) { retour($('#defi-retour'), 'Écris un nombre dans la case. Exemple : 12', 'essai'); rep.focus(); return; }
    if (ok) {
      if (defi.essais === 0) { defi.premiers++; O.etoiles(1, $('#defi-valider')); }
      verrouiller('✅ Bravo ! ' + ex.texte + ' = ' + ex.reponse, 'bon');
    } else {
      defi.essais++;
      if (defi.essais === 1) {
        retour($('#defi-retour'), '🙂 Pas tout à fait. Essaie encore une fois. Tu peux aussi cliquer sur « Voir l\'opération posée ».', 'essai');
        rep.focus(); rep.select();
      } else {
        verrouiller('🙂 La bonne réponse est ' + ex.reponse + '. ' + ex.texte + ' = ' + ex.reponse + '. On continue !', 'essai');
      }
    }
  }

  function finDefi() {
    resultats[defi.op] = resultats[defi.op] || {};
    resultats[defi.op][defi.niv] = defi.premiers;
    $('#defi-jeu').hidden = true;
    $('#defi-fin').hidden = false;
    var msg = defi.premiers + ' bonne' + (defi.premiers > 1 ? 's' : '') + ' réponse' + (defi.premiers > 1 ? 's' : '') + ' du premier coup sur ' + defi.n + '. ';
    if (defi.premiers >= 4) { msg += 'Bravo ! 🎉'; O.etoiles(2, $('#defi-refaire')); }
    else if (defi.premiers >= 2) { msg += 'C\'est bien, continue ! 💪'; }
    else { msg += 'Pas de souci : on va s\'entraîner ensemble. 🌱'; }
    $('#defi-bilan').textContent = msg;
    $('#defi-niv-suivant').hidden = defi.niv >= 3;
    majTableau();
    $('#defi-refaire').focus();
  }

  $('#defi-go').addEventListener('click', demarrerDefi);
  $('#defi-valider').addEventListener('click', validerDefi);
  $('#defi-rep').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); validerDefi(); } });
  $('#defi-passer').addEventListener('click', function () {
    if (defi.verrou) { return; }
    var ex = defi.serie[defi.i];
    verrouiller('Pas de souci. La réponse est ' + ex.reponse + '. ' + ex.texte + ' = ' + ex.reponse + '.', 'essai');
  });
  $('#defi-suite').addEventListener('click', function () {
    if (defi.i >= defi.n - 1) { finDefi(); } else { defi.i++; afficherQuestion(); }
  });
  $('#defi-poser').addEventListener('click', function () {
    var pose = $('#defi-pose'), b = $('#defi-poser');
    pose.hidden = !pose.hidden;
    b.setAttribute('aria-pressed', pose.hidden ? 'false' : 'true');
    b.textContent = pose.hidden ? 'Voir l\'opération posée' : 'Cacher l\'opération posée';
  });
  $('#defi-ecouter').addEventListener('click', function () { O.lire(defi.serie[defi.i].lecture); });

  // Schéma d'aide : il montre la méthode sans donner la réponse
  // (droite : premier saut seulement ; rectangle : morceaux sans le total ; barres : le « ? » reste à trouver).
  function schemaDefi(ex) {
    var de, vers, n;
    if (ex.op === 'add' || ex.op === 'sub') {
      de = ex.op === 'add' ? ex.a : ex.b; vers = ex.op === 'add' ? ex.a + ex.b : ex.a;
      n = V.sautsMontee(de, vers).sauts.length;
      return { svg: V.droiteSauts(de, vers, { visibles: Math.min(1, n - 1) }).svg,
        texte: ex.op === 'add' ? 'Sur la droite, je pars de ' + ex.a + ' et je fais des sauts. Le premier va jusqu\'à la dizaine.'
          : 'Sur la droite, je compte en montant de ' + ex.b + ' jusqu\'à ' + ex.a + ', comme pour rendre la monnaie.' };
    }
    if (ex.op === 'mul') {
      if (V.decomposer(ex.a).length * V.decomposer(ex.b).length === 1) {
        return { svg: V.barres({ type: 'groupes', n: ex.b, valeur: ex.a, total: null, unite: '' }), texte: ex.b + ' groupes de ' + ex.a + '. On cherche le total.' };
      }
      return { svg: V.rectangle(ex.a, ex.b).svg, texte: 'Je coupe le rectangle en morceaux faciles. Il reste à additionner les morceaux.' };
    }
    return { svg: V.barres({ type: 'groupes', n: ex.b, valeur: null, total: ex.a, unite: '' }), texte: ex.a + ' partagé en ' + ex.b + ' parts égales. On cherche une part.' };
  }
  $('#defi-schema').addEventListener('click', function () {
    var b = $('#defi-schema'), zone = $('#defi-schema-zone'), ouvert = b.getAttribute('aria-pressed') === 'true';
    zone.innerHTML = '';
    if (ouvert) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Voir un schéma'; return; }
    var s = schemaDefi(defi.serie[defi.i]);
    zone.appendChild(el('p', { texte: s.texte }));
    zone.insertAdjacentHTML('beforeend', s.svg);
    b.setAttribute('aria-pressed', 'true'); b.textContent = 'Cacher le schéma';
  });
  $('#defi-refaire').addEventListener('click', function () { $('#defi-fin').hidden = true; $('#defi-choix').hidden = false; $('#defi-go').focus(); });
  $('#defi-niv-suivant').addEventListener('click', function () {
    defi.niv = Math.min(3, defi.niv + 1);
    basculerGroupe('#defi-niveaux', 'data-niv', defi.niv);
    demarrerDefi();
  });
  // Bouton d'arrêt (ajouté ici pour garder le HTML simple)
  (function () {
    var arret = el('button', { type: 'button', classe: 'btn btn-clair', id: 'defi-stop', texte: 'Arrêter le défi' });
    $('#defi-jeu .rangee').appendChild(arret);
    arret.addEventListener('click', function () { $('#defi-jeu').hidden = true; $('#defi-choix').hidden = false; $('#defi-go').focus(); });
  })();

  function tableauHtml() {
    var lignes = ['add', 'sub', 'mul', 'div'].map(function (op) {
      var cases = [1, 2, 3].map(function (niv) {
        var v = resultats[op] && resultats[op][niv];
        return '<td>' + (v === undefined ? '—' : v + ' / ' + defi.n) + '</td>';
      }).join('');
      return '<tr><th scope="row">' + E.NOMS[op] + '</th>' + cases + '</tr>';
    }).join('');
    return '<table class="resume"><thead><tr><th scope="col">Opération</th><th scope="col">Facile</th><th scope="col">Moyen</th><th scope="col">Costaud</th></tr></thead><tbody>' + lignes + '</tbody></table>';
  }
  function majTableau() {
    var corps = $('#defi-table tbody');
    corps.innerHTML = '';
    ['add', 'sub', 'mul', 'div'].forEach(function (op) {
      var tr = el('tr');
      tr.appendChild(el('th', { scope: 'row', texte: E.NOMS[op] }));
      [1, 2, 3].forEach(function (niv) {
        var v = resultats[op] && resultats[op][niv];
        tr.appendChild(el('td', { texte: v === undefined ? '—' : v + ' / ' + defi.n }));
      });
      corps.appendChild(tr);
    });
    $('#defi-table').hidden = false;
    $('#defi-resultats-vide').hidden = true;
  }

  var ENTETE_PAPIER = '<p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>';

  $('#defi-imp-feuille').addEventListener('click', function () {
    var serie = E.serie(defi.op, defi.niv, 8);
    var items = serie.map(function (ex, i) {
      return '<li><span class="op">' + (i + 1) + '. ' + O.echapper(ex.texte) + ' = ?</span><span class="rep">Réponse : ______________</span></li>';
    }).join('');
    O.imprimerHtml('<div class="feuille">' + ENTETE_PAPIER + '<h1>' + E.NOMS[defi.op] + ' · ' + NOMS_NIV[defi.niv] + '</h1>' +
      '<p>Calcule. Dans la case, montre comment tu fais (comme chez toi).</p><ol class="ops">' + items + '</ol></div>');
  });
  $('#defi-imp-resultats').addEventListener('click', function () {
    O.imprimerHtml('<div class="feuille">' + ENTETE_PAPIER + '<h1>Mes résultats du défi</h1>' +
      '<p>Bonnes réponses du premier coup, sur ' + defi.n + ' questions.</p>' + tableauHtml() +
      '<p>Mes étoiles : ' + O.totalEtoiles() + '</p></div>');
  });

  /* =========================================================
     Étape 4 — Astuces
     ========================================================= */
  // --- Table de 9 avec les doigts
  (function () {
    var mains = $('#mains'), sortie = $('#doigts-resultat');
    var boutons = [];
    [[1, 5], [6, 10]].forEach(function (plage) {
      var groupe = el('div', { classe: 'main-doigts' });
      for (var k = plage[0]; k <= plage[1]; k++) {
        (function (k) {
          var b = el('button', { type: 'button', classe: 'doigt', 'aria-pressed': 'false', 'aria-label': 'Doigt numéro ' + k, texte: String(k) });
          b.addEventListener('click', function () {
            var etait = b.getAttribute('aria-pressed') === 'true';
            boutons.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            if (etait) { sortie.textContent = ''; return; }
            b.setAttribute('aria-pressed', 'true');
            var g = k - 1, d = 10 - k;
            sortie.textContent = '9 × ' + k + ' = ' + (9 * k) + ' · à gauche : ' + g + ' doigt' + (g > 1 ? 's' : '') + ' (dizaines) · à droite : ' + d + ' doigt' + (d > 1 ? 's' : '') + ' (unités)';
          });
          boutons.push(b);
          groupe.appendChild(b);
        })(k);
      }
      mains.appendChild(groupe);
    });
  })();

  // --- Multiplication avec des traits
  function svgJaponaise(a, b) {
    var j = E.japonaise(a, b);
    var L = 34, G = 2, COS = 0.866, SIN = 0.5, PAD = 1;
    function positions(chiffres) {
      var pos = [], u = 0;
      chiffres.forEach(function (c, g) {
        for (var k = 0; k < c; k++) { pos.push({ u: u, g: g }); u += 1; }
        u += G - 1;
      });
      return pos;
    }
    var pA = positions(j.chiffresA), pB = positions(j.chiffresB);
    var uMax = pA[pA.length - 1].u, vMax = pB[pB.length - 1].u;
    function P(u, v) { return { x: COS * (u + v) * L, y: SIN * (v - u) * L }; }
    var COULEUR_ZONE = ['#0a7a35', '#7b2cbf', '#c4001a'];
    var pts = [], parts = [];
    function ligne(p1, p2, couleur) {
      pts.push(p1, p2);
      parts.push('<line x1="' + p1.x.toFixed(1) + '" y1="' + p1.y.toFixed(1) + '" x2="' + p2.x.toFixed(1) + '" y2="' + p2.y.toFixed(1) + '" stroke="' + couleur + '" stroke-width="5" stroke-linecap="round"/>');
    }
    pA.forEach(function (p) { ligne(P(p.u, -PAD), P(p.u, vMax + PAD), '#0b4fc0'); });
    pB.forEach(function (p) { ligne(P(-PAD, p.u), P(uMax + PAD, p.u), '#c75f00'); });
    pA.forEach(function (pa) {
      pB.forEach(function (pb) {
        var c = P(pa.u, pb.u);
        parts.push('<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="8" fill="' + COULEUR_ZONE[pa.g + pb.g] + '" stroke="#000" stroke-width="2"/>');
      });
    });
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs) - 20, y0 = Math.min.apply(null, ys) - 20;
    var w = Math.max.apply(null, xs) + 20 - x0, h = Math.max.apply(null, ys) + 20 - y0;
    return { j: j, couleurs: COULEUR_ZONE,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + x0.toFixed(0) + ' ' + y0.toFixed(0) + ' ' + w.toFixed(0) + ' ' + h.toFixed(0) +
        '" role="img" aria-label="Dessin de ' + a + ' fois ' + b + ' avec des traits. Le texte en dessous donne le détail du calcul." style="width:min(100%,' + Math.round(w * 1.3) + 'px)">' + parts.join('') + '</svg>' };
  }

  function dessinerJaponaise() {
    var err = $('#j-erreur'), sortie = $('#j-sortie');
    var a = E.lireSaisie($('#j-a').value), b = E.lireSaisie($('#j-b').value);
    function valide(n) { return n !== null && n >= 10 && n <= 99 && String(n).indexOf('0') === -1; }
    if (!valide(a) || !valide(b)) {
      retour(err, 'Choisis deux nombres de 2 chiffres, sans le chiffre 0. Exemple : 12 et 13.', 'essai');
      sortie.innerHTML = '';
      return;
    }
    retour(err, '');
    var d = svgJaponaise(a, b);
    var noms = ['centaines', 'dizaines', 'unités'];
    var etapes = E.japonaiseEtapes(d.j.zones, noms);
    var html = '<h4>' + a + ' × ' + b + '</h4>' + d.svg;
    html += '<ul class="legende"><li><span class="pastille" style="background:#0b4fc0"></span>traits bleus : ' + a + '</li>' +
      '<li><span class="pastille" style="background:#c75f00"></span>traits orange : ' + b + '</li></ul>';
    html += '<h4>Je compte les points, zone par zone</h4><ul class="legende">';
    d.j.zones.forEach(function (n, k) {
      var pos = ['à gauche', 'au milieu', 'à droite'][k];
      html += '<li><span class="pastille" style="background:' + d.couleurs[k] + '"></span><strong>' + pos + ' (' + noms[k] + ')</strong> : ' + n + ' point' + (n > 1 ? 's' : '') + '</li>';
    });
    html += '</ul><h4>Je calcule, de droite à gauche</h4><ol>';
    etapes.etapes.forEach(function (s) {
      var t = s.nom + ' : ' + s.points + ' point' + (s.points > 1 ? 's' : '');
      if (s.retenueEntrante > 0) { t += ' + ' + s.retenueEntrante + ' de retenue = ' + s.total; }
      t += ' → j\'écris ' + s.ecrit;
      if (s.retenueSortante > 0) { t += s.derniere ? ', et j\'écris aussi ' + s.retenueSortante + ' devant' : ', je retiens ' + s.retenueSortante; }
      html += '<li>' + O.echapper(t) + '</li>';
    });
    html += '</ol><p class="grand"><strong>' + a + ' × ' + b + ' = ' + etapes.resultat + '</strong></p>';
    sortie.innerHTML = html;
    O.etoiles(1, $('#j-dessiner'));
  }
  $('#j-dessiner').addEventListener('click', dessinerJaponaise);
  ['#j-a', '#j-b'].forEach(function (s) { $(s).addEventListener('keydown', function (e) { if (e.key === 'Enter') { dessinerJaponaise(); } }); });
  $('#j-hasard').addEventListener('click', function () {
    $('#j-a').value = String(1 + hasard(4)) + String(1 + hasard(5));
    $('#j-b').value = String(1 + hasard(4)) + String(1 + hasard(5));
    dessinerJaponaise();
  });
  dessinerJaponaise();

  // --- La droite et le rectangle (exemples fixes ; les outils interactifs sont dans la séance 2)
  (function () {
    var d = $('#dessins-droite'), r = $('#dessins-rect');
    var add = V.droiteSauts(47, 75), sub = V.droiteSauts(47, 83);
    d.appendChild(el('h4', { texte: '47 + 28' }));
    d.appendChild(figure(add.svg, 'Je pars de 47. Sauts : +3, +20, +5. Total des sauts : 28. J\'arrive à 75.'));
    d.appendChild(el('h4', { texte: '83 − 47 (je rends la monnaie)' }));
    d.appendChild(figure(sub.svg, 'Je compte de 47 jusqu\'à 83. Sauts : +3, +30, +3 = 36. Donc 83 − 47 = 36.'));
    var rect = V.rectangle(14, 6);
    r.appendChild(el('h4', { texte: '14 × 6' }));
    r.appendChild(figure(rect.svg, 'On coupe 14 en 10 + 4. 10 × 6 = 60. 4 × 6 = 24. Puis 60 + 24 = 84.'));
  })();

  // --- Mémory
  var POOL = [['3 × 4', 12], ['5 × 6', 30], ['2 × 9', 18], ['7 + 8', 15], ['9 − 4', 5], ['6 × 6', 36], ['12 ÷ 3', 4], ['4 × 5', 20],
    ['8 + 9', 17], ['20 − 7', 13], ['3 × 7', 21], ['16 ÷ 2', 8], ['9 × 3', 27], ['5 + 6', 11], ['10 × 4', 40], ['18 ÷ 3', 6]];
  var mem = { cartes: [], ouvertes: [], coups: 0, trouvees: 0, paires: 6 };

  function nouveauMemory() {
    var choix = melanger(POOL).slice(0, mem.paires), cartes = [];
    choix.forEach(function (p, i) {
      cartes.push({ paire: i, label: p[0], trouvee: false });
      cartes.push({ paire: i, label: String(p[1]), trouvee: false });
    });
    mem.cartes = melanger(cartes); mem.ouvertes = []; mem.coups = 0; mem.trouvees = 0;
    retour($('#memory-retour'), '');
    dessinerMemory();
  }
  function dessinerMemory() {
    var grille = $('#memory-grille');
    grille.innerHTML = '';
    mem.cartes.forEach(function (c, i) {
      var visible = c.trouvee || mem.ouvertes.indexOf(i) > -1;
      var b = el('button', { type: 'button', classe: 'btn btn-clair' + (c.trouvee ? ' trouve' : visible ? ' visible' : ''),
        'aria-label': 'Carte ' + (i + 1) + (visible ? ' : ' + c.label : ' : face cachée'), texte: visible ? c.label : '?' });
      if (c.trouvee) { b.setAttribute('aria-disabled', 'true'); }
      b.addEventListener('click', function () { retournerCarte(i); });
      grille.appendChild(b);
    });
    $('#memory-coups').textContent = 'Coups : ' + mem.coups;
  }
  function retournerCarte(i) {
    var c = mem.cartes[i];
    if (c.trouvee || mem.ouvertes.indexOf(i) > -1) { return; }
    // Deux cartes différentes sont encore ouvertes : on les referme (pas de minuteur, chacun prend son temps).
    if (mem.ouvertes.length === 2) { mem.ouvertes = []; }
    mem.ouvertes.push(i);
    var r = $('#memory-retour');
    if (mem.ouvertes.length === 2) {
      mem.coups++;
      var a = mem.cartes[mem.ouvertes[0]], b = mem.cartes[mem.ouvertes[1]];
      if (a.paire === b.paire) {
        a.trouvee = b.trouvee = true; mem.trouvees++; mem.ouvertes = [];
        retour(r, '✅ Paire trouvée : ' + (isNaN(+a.label) ? a.label + ' = ' + b.label : b.label + ' = ' + a.label), 'bon');
        if (mem.trouvees === mem.paires) {
          retour(r, '🎉 Bravo ! Toutes les paires sont trouvées en ' + mem.coups + ' coups.', 'bon');
          O.etoiles(3, $('#memory-nouveau'));
        }
      } else {
        retour(r, '🙂 Ce n\'est pas une paire. Clique sur une autre carte pour continuer.', 'essai');
      }
    } else { retour(r, ''); }
    dessinerMemory();
    // On remet le focus sur la carte cliquée (la grille a été redessinée).
    var cible = $$('#memory-grille .btn')[i];
    if (cible) { cible.focus(); }
  }
  $('#memory-nouveau').addEventListener('click', nouveauMemory);
  nouveauMemory();

  /* =========================================================
     Étape 5 — Problèmes de la vie courante
     ========================================================= */
  var problemes = [];

  function nouveauxProblemes() {
    problemes = [];
    for (var i = 0; i < E.nbProblemes; i++) { var p = E.probleme(i); p.essais = 0; p.fait = false; problemes.push(p); }
    var zone = $('#problemes');
    zone.innerHTML = '';
    problemes.forEach(function (p, i) {
      var carte = el('article', { classe: 'carte' });
      carte.appendChild(el('h3', { texte: 'Histoire ' + (i + 1) }));
      var texte = el('p', { texte: p.texte, classe: 'grand' });
      carte.appendChild(texte);
      if (O.voixDisponible) {
        var ec = el('button', { type: 'button', classe: 'btn btn-clair', html: '<span aria-hidden="true">🔊</span> Écouter', 'aria-label': 'Écouter l\'histoire ' + (i + 1) });
        ec.addEventListener('click', function () { O.lire(p.texte); });
        carte.appendChild(ec);
      }
      var idIn = 'pb-rep-' + i;
      var rang = el('div', { classe: 'rangee', style: 'margin-top:.8rem' });
      rang.appendChild(el('label', { 'for': idIn, texte: 'Ma réponse (' + p.unite + ') :' }));
      var input = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', classe: 'reponse', id: idIn });
      rang.appendChild(input);
      var valider = el('button', { type: 'button', classe: 'btn', texte: 'Valider' });
      var aide = el('button', { type: 'button', classe: 'btn btn-clair', html: '<span aria-hidden="true">💡</span> Aide' });
      rang.appendChild(valider); rang.appendChild(aide);
      carte.appendChild(rang);
      var zoneAide = el('p', { classe: 'astuce', hidden: '' });
      zoneAide.hidden = true;
      carte.appendChild(zoneAide);
      var fb = el('p', { classe: 'retour', role: 'status', 'aria-live': 'polite' });
      carte.appendChild(fb);

      function verifier() {
        if (p.fait) { return; }
        var ok = E.verifier(input.value, p.reponse);
        if (ok === null) { retour(fb, 'Écris un nombre dans la case.', 'essai'); input.focus(); return; }
        if (ok) {
          p.fait = true;
          if (p.essais === 0) { O.etoiles(1, valider); }
          retour(fb, '✅ Oui ! ' + p.reponse + ' ' + p.unite + '.', 'bon');
          input.disabled = true; valider.disabled = true;
        } else {
          p.essais++;
          if (p.essais >= 3) {
            p.fait = true; input.disabled = true; valider.disabled = true;
            retour(fb, '🙂 La réponse est ' + p.reponse + ' ' + p.unite + '. On continue !', 'essai');
          } else { retour(fb, '🙂 Pas tout à fait. Relis l\'histoire ou clique sur « Aide ».', 'essai'); input.focus(); input.select(); }
        }
      }
      valider.addEventListener('click', verifier);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { verifier(); } });
      aide.addEventListener('click', function () { zoneAide.textContent = p.aide; zoneAide.hidden = false; });
      zone.appendChild(carte);
    });
  }
  $('#pb-nouveaux').addEventListener('click', function () { nouveauxProblemes(); $('#pb-rep-0').focus(); });
  $('#pb-imprimer').addEventListener('click', function () {
    var items = problemes.map(function (p, i) {
      return '<div class="pb"><p><strong>Histoire ' + (i + 1) + '.</strong> ' + O.echapper(p.texte) + '</p>' +
        '<span class="rep">Mon opération : ( + ) ( − ) ( × ) ( ÷ ) &nbsp;&nbsp; Mon calcul : ______________ &nbsp;&nbsp; Réponse : ________ ' + O.echapper(p.unite) + '</span></div>';
    }).join('');
    O.imprimerHtml('<div class="feuille">' + ENTETE_PAPIER + '<h1>Les maths dans la vie de tous les jours</h1>' + items + '</div>');
  });
  nouveauxProblemes();

  /* =========================================================
     Étape 6 — Bilan
     ========================================================= */
  function choixRadio(nom) { var r = $('input[name="' + nom + '"]:checked'); return r ? r.value : 'pas de réponse'; }
  $('#bilan-imprimer').addEventListener('click', function () {
    var aime = $$('input[name="b-aime"]:checked').map(function (c) { return c.value; });
    var mot = $('#b-mot').value.trim();
    var html = '<div class="feuille">' + ENTETE_PAPIER + '<h1>Mon bilan · Séance 1</h1>' +
      '<p>Mes étoiles : <strong>' + O.totalEtoiles() + '</strong></p>' +
      '<ul><li>Les mots des maths : <strong>' + O.echapper(choixRadio('b-mots')) + '</strong></li>' +
      '<li>Les 4 opérations : <strong>' + O.echapper(choixRadio('b-ops')) + '</strong></li>' +
      '<li>Les problèmes de la vie : <strong>' + O.echapper(choixRadio('b-pb')) + '</strong></li>' +
      '<li>Ce que j\'ai préféré : <strong>' + O.echapper(aime.length ? aime.join(', ') : 'pas de réponse') + '</strong></li>' +
      '<li>Un mot que je n\'ai pas compris : <strong>' + O.echapper(mot || '—') + '</strong></li></ul>' +
      '<h2>Mes résultats du défi</h2>' + tableauHtml() + '</div>';
    O.imprimerHtml(html);
  });

  /* =========================================================
     Démarrage
     ========================================================= */
  O.brancherImpression();
})();
