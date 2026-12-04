/* Fiches « La multiplication avec des traits » : version stagiaire, corrigé, formateur.
   La page porte data-version="stagiaire" | "corrige" | "formateur" sur #fiche.
   Tous les nombres viennent de Traits.NIVEAUX : pour changer un exercice, modifier assets/js/traits.js. */
(function () {
  'use strict';
  var T = window.Traits, O = window.Outils, E = window.Exercices;
  var racine = document.getElementById('fiche');
  var version = racine.getAttribute('data-version');

  function esc(s) { return O.echapper(String(s)); }
  function op(a, b) { return a + ' × ' + b; }
  function page(classe, html) { return '<section class="fiche-page ' + classe + '">' + html + '</section>'; }
  function legende() {
    return '<ul class="legende-traits">' +
      '<li><svg class="mini" viewBox="0 0 60 8" aria-hidden="true"><line x1="3" y1="4" x2="57" y2="4" stroke="#0b4fc0" stroke-width="5" stroke-linecap="round"/></svg> <strong>trait plein</strong> = 1er nombre (↘)</li>' +
      '<li><svg class="mini" viewBox="0 0 60 8" aria-hidden="true"><line x1="3" y1="4" x2="57" y2="4" stroke="#c75f00" stroke-width="5" stroke-linecap="round" stroke-dasharray="11 9"/></svg> <strong>pointillés</strong> = 2e nombre (↗)</li>' +
      '<li><span class="gros-point" aria-hidden="true"></span> <strong>point</strong> = là où deux traits se croisent</li></ul>';
  }
  function nomLigne() { return '<p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>'; }
  function figure(a, b, etape, texte) {
    return '<figure class="fig-etape">' + T.dessin(a, b, { etape: etape }) + '<figcaption>' + texte + '</figcaption></figure>';
  }

  /* ---------- Mode d'emploi (stagiaire et formateur) ---------- */
  function modeEmploi() {
    var s = T.EXEMPLES.simple, r = T.EXEMPLES.retenue, a = s[0], b = s[1];
    var p1 = '<h2>✏️ La multiplication avec des traits · mode d\'emploi</h2>' +
      '<p class="grand">On ne calcule pas dans sa tête. On <strong>dessine</strong>, puis on <strong>compte</strong>.</p>' +
      '<div class="encadre"><p><strong>Ce qu\'il faut :</strong> une feuille · un crayon à papier · une gomme · un deuxième crayon de couleur (ou on fait des pointillés).</p>' +
      '<p><strong>Tu peux te tromper.</strong> Tu gommes et tu recommences. Les traits n\'ont pas besoin d\'être parfaits. Ils doivent seulement <strong>se croiser</strong>.</p></div>' +
      legende() +
      '<h3>Exemple 1 : ' + op(a, b) + '</h3>' +
      '<ol class="pas">' +
      '<li><strong>Je regarde les nombres.</strong> ' + a + ' = 1 dizaine et 2 unités. ' + b + ' = 3 unités.</li>' +
      '<li><strong>Je dessine ' + a + '.</strong> Traits pleins ↘. Un groupe de traits par chiffre. Je commence <em>en bas à gauche</em> : 1 trait pour le 1. Je laisse un <strong>grand espace</strong>. Puis 2 traits pour le 2.</li>' +
      '<li><strong>Je dessine ' + b + '.</strong> Pointillés ↗. Je commence <em>en haut à gauche</em> : 3 traits pour le 3. Ils croisent les traits pleins.</li>' +
      '</ol>' +
      '<div class="fig-ligne">' + figure(a, b, 1, 'Étape 2 : les traits de ' + a) + figure(a, b, 2, 'Étape 3 : les traits de ' + b) + '</div>';
    var p2 = '<h3>Exemple 1 (suite)</h3><ol class="pas" start="4">' +
      '<li><strong>Je fais un point</strong> sur chaque croisement.</li>' +
      '<li><strong>Je sépare les zones</strong> avec des lignes verticales. À gauche : les dizaines. À droite : les unités. <strong>Je compte les points</strong> de chaque zone : 3 et 6.</li>' +
      '<li><strong>J\'écris le résultat.</strong> 3 dizaines et 6 unités : <strong>' + op(a, b) + ' = ' + (a * b) + '</strong>.</li>' +
      '</ol><div class="fig-ligne">' + figure(a, b, 3, 'Étape 4 : les points') + figure(a, b, 4, 'Étapes 5 et 6 : les zones') + '</div>' +
      '<h3>Exemple 2 : ' + op(r[0], r[1]) + ' (avec une retenue)</h3>' +
      '<p>Je fais comme l\'exemple 1. Les zones contiennent <strong>6</strong> points et <strong>24</strong> points.</p>' +
      '<ol class="pas">' + T.resolution(r[0], r[1]).phrases.map(function (t, i) {
        return '<li>' + (i === 0 ? 'Je commence à <strong>droite</strong>. ' : 'Puis à gauche. ') + esc(t) + '</li>';
      }).join('') + '</ol>' +
      '<p class="encadre"><strong>Pourquoi on retient ?</strong> 10 points d\'une zone font 1 point de la zone à gauche. C\'est comme avec les blocs : 10 unités = 1 dizaine.</p>' +
      '<div class="fig-ligne">' + figure(r[0], r[1], 4, op(r[0], r[1]) + ' = ' + (r[0] * r[1])) + '</div>';
    return page('', (version === 'stagiaire' ? nomLigne() : '') + p1) + page('', p2);
  }

  function mots() {
    var l = [['un trait', 'une ligne droite'], ['un point', 'là où deux traits se croisent'], ['croiser', 'passer l\'un sur l\'autre'],
      ['une zone', 'une partie du dessin, entre deux lignes verticales'], ['compter', '1, 2, 3, 4… on dit les nombres un par un'],
      ['la retenue', 'quand il y a 10 points ou plus, je « retiens » le chiffre de gauche'], ['à gauche / à droite', 'le côté du cœur / l\'autre côté']];
    return '<table class="mots"><thead><tr><th scope="col">Le mot</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>' +
      l.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  /* ---------- Un exercice ---------- */
  function exoStagiaire(a, b) {
    var nm = T.noms(a, b);
    return '<div class="exo-fiche"><p class="exo-titre">' + op(a, b) + ' = ?</p>' +
      '<div class="zone-dessin">' + T.grille(15, 11) + '</div>' +
      '<p class="comptage"><strong>Points :</strong> ' + nm.map(function (n) { return '<span class="case-comptage"></span> ' + n; }).join(' &nbsp; ') + '</p>' +
      '<p class="ligne-reponse"><strong>Je calcule :</strong> <span class="trait-ligne"></span></p>' +
      '<p class="ligne-reponse"><strong>' + op(a, b) + ' =</strong> <span class="trait-ligne court"></span></p></div>';
  }
  function exoCorrige(a, b) {
    var r = T.resolution(a, b);
    return '<div class="exo-fiche corrige"><p class="exo-titre">' + op(a, b) + ' = ' + (a * b) + '</p>' + T.dessin(a, b, { etape: 4 }) +
      '<ol class="pas-corrige">' + r.phrases.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function niveau(n, fn, suffixe) {
    return page('niveau n' + n.id, '<h2>' + n.icone + ' ' + n.titre + (suffixe || '') + '</h2><p class="consigne">' + n.consigne + '</p>' +
      (version === 'stagiaire' ? '<p class="rappel"><strong>Je me rappelle :</strong> traits pleins ↘ pour le 1er nombre · pointillés ↗ pour le 2e · un grand espace entre deux groupes · je compte de <strong>droite à gauche</strong>.</p>' : '') +
      '<div class="exos">' + n.exercices.map(function (e) { return fn(e[0], e[1]); }).join('') + '</div>');
  }

  /* ---------- Version stagiaire ---------- */
  function stagiaire() {
    return modeEmploi() +
      page('', '<h2>🔤 Les mots de la fiche</h2>' + mots() +
        '<h3>Je me prépare</h3><ol class="pas"><li>Je choisis mon niveau : 🌱, 🌿 ou 🌳. Je peux changer quand je veux.</li><li>Je lis l\'exercice. Je dessine. Je compte.</li><li>Je vérifie avec le formateur, ou avec mon voisin.</li></ol>' +
        '<div class="encadre"><p><strong>Je suis bloqué ?</strong> Je regarde l\'exemple 1. Je demande de l\'aide. Poser une question, c\'est normal.</p></div>') +
      T.NIVEAUX.map(function (n) { return niveau(n, exoStagiaire); }).join('') +
      page('', '<h2>⭐ Mon bilan</h2><p>Je colorie ce qui est vrai.</p>' +
        '<ul class="bilan"><li>☐ Je sais dessiner les traits d\'un nombre.</li><li>☐ Je sais compter les points d\'une zone.</li><li>☐ Je sais faire une retenue.</li><li>☐ Je peux expliquer la méthode à quelqu\'un.</li></ul>' +
        '<p><strong>Ce que j\'ai aimé :</strong></p><p class="ligne-libre"></p><p class="ligne-libre"></p>' +
        '<p><strong>Ce qui est difficile :</strong></p><p class="ligne-libre"></p><p class="ligne-libre"></p>' +
        '<p><strong>Avec les traits, je trouve que c\'est :</strong> ☐ plus facile &nbsp; ☐ pareil &nbsp; ☐ plus difficile &nbsp; que la multiplication posée.</p>');
  }

  /* ---------- Version corrigé ---------- */
  function corrige() {
    var tab = '<table class="grille-res"><thead><tr><th scope="col">Exercice</th><th scope="col">Points par zone (gauche → droite)</th><th scope="col">Résultat</th></tr></thead><tbody>' +
      T.NIVEAUX.map(function (n) {
        return n.exercices.map(function (e) { var r = T.resolution(e[0], e[1]); return '<tr><td>' + n.icone + ' ' + op(e[0], e[1]) + '</td><td>' + r.zones.join(' · ') + '</td><td><strong>' + (e[0] * e[1]) + '</strong></td></tr>'; }).join('');
      }).join('') + '</tbody></table>';
    return page('', '<h2>✅ Corrigé · vue d\'ensemble</h2><p>Les points sont comptés de gauche à droite. Le calcul se fait de droite à gauche.</p>' + tab) +
      T.NIVEAUX.map(function (n) { return niveau(n, exoCorrige, ' · corrigé'); }).join('');
  }

  /* ---------- Version formateur ---------- */
  function formateur() {
    var s = T.EXEMPLES.simple, r = T.EXEMPLES.retenue, d = T.EXEMPLES.double, dbl = [32, 15];
    var zD = T.resolution(d[0], d[1]);
    var p1 = '<h2>🧑‍🏫 Comprendre la méthode (pour toi)</h2>' +
      '<div class="encadre"><p><strong>L\'idée en une phrase :</strong> chaque point = « un chiffre × un chiffre ». Les points d\'une même zone ont la même valeur (dizaines, unités…). Compter les points d\'une zone = additionner les petits produits de cette valeur.</p></div>' +
      '<ol class="pas"><li><strong>Un chiffre = un groupe de traits.</strong> 12 → 1 trait (le 1) puis 2 traits (le 2). Un grand espace entre les groupes.</li>' +
      '<li><strong>Un croisement = une multiplication de deux chiffres.</strong> Dans ' + op(s[0], s[1]) + ' : 1 trait croise 3 traits = 3 points = 1 × 3. Les 2 traits croisent les 3 traits = 6 points = 2 × 3.</li>' +
      '<li><strong>Une zone = une colonne.</strong> Le groupe « 1 » est une dizaine : ses 3 points sont des <em>dizaines</em> (à gauche). Le groupe « 2 » donne 6 points <em>unités</em> (à droite). 3 dizaines + 6 unités = 36.</li>' +
      '<li><strong>Zone du milieu (2 chiffres × 2 chiffres) :</strong> deux paires de groupes tombent dans la même zone : dizaines × unités <em>et</em> unités × dizaines. Pour ' + op(d[0], d[1]) + ' : 1 × 3 + 2 × 1 = 3 + 2 = 5 points.</li>' +
      '<li><strong>La retenue :</strong> 10 points dans une zone = 1 point de la zone de gauche (10 unités = 1 dizaine, comme avec les blocs de la séance 2).</li></ol>' +
      '<div class="encadre"><p><strong>Le lien avec ce que le groupe connaît déjà :</strong> c\'est la multiplication posée, dessinée. ' + op(r[0], r[1]) + ' : 6 points (1 × 6, dizaines) et 24 points (4 × 6, unités). Dans le rectangle de la séance 2 : 10 × 6 = 60 et 4 × 6 = 24. Mêmes nombres, autre dessin.</p></div>' +
      '<h3>Le geste (à faire devant le groupe, au tableau, ' + op(s[0], s[1]) + ')</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Je fais</th><th scope="col">Je dis (phrases courtes)</th></tr></thead><tbody>' +
      '<tr><td>J\'écris ' + op(s[0], s[1]) + '.</td><td>« Douze. Un dizaine, deux unités. Trois. Trois unités. »</td></tr>' +
      '<tr><td>1 trait plein ↘ en bas à gauche. Grand espace. 2 traits pleins plus haut, à droite.</td><td>« Pour le 1 : un trait. Pour le 2 : deux traits. Un espace entre les deux chiffres. »</td></tr>' +
      '<tr><td>3 pointillés ↗ qui coupent tout, en commençant en haut à gauche.</td><td>« Pour le 3 : trois traits. Ils croisent. »</td></tr>' +
      '<tr><td>Un point sur chaque croisement. Je les montre du doigt en comptant.</td><td>« Ici, un croisement. Je mets un point. »</td></tr>' +
      '<tr><td>2 lignes verticales entre les groupes de points. Je compte à gauche, puis à droite.</td><td>« À gauche : un, deux, trois. À droite : un, deux… six. »</td></tr>' +
      '<tr><td>J\'écris 36.</td><td>« Trois dizaines, six unités. Trente-six. »</td></tr></tbody></table>';
    var p2 = '<h3>Les 4 dessins de l\'exemple (pour t\'entraîner avant)</h3>' +
      '<div class="fig-ligne">' + figure(s[0], s[1], 1, '1. traits de ' + s[0]) + figure(s[0], s[1], 2, '2. traits de ' + s[1]) + '</div>' +
      '<div class="fig-ligne">' + figure(s[0], s[1], 3, '3. les points') + figure(s[0], s[1], 4, '4. les zones : ' + op(s[0], s[1]) + ' = ' + (s[0] * s[1])) + '</div>' +
      '<h3>2 chiffres × 2 chiffres : ' + op(d[0], d[1]) + ' = ' + (d[0] * d[1]) + '</h3>' +
      '<div class="fig-ligne">' + figure(d[0], d[1], 4, 'Zones : ' + zD.zones.join(' · ') + ' → ' + (d[0] * d[1])) + '</div>';
    var rd = T.resolution(dbl[0], dbl[1]);
    var p3 = '<h2>🧑‍🏫 Retenue, erreurs, public</h2>' +
      '<h3>Retenue : ' + op(r[0], r[1]) + ' puis ' + op(dbl[0], dbl[1]) + ' (retenue qui se répète)</h3>' +
      '<div class="fig-ligne">' + figure(r[0], r[1], 4, op(r[0], r[1]) + ' = ' + (r[0] * r[1])) + figure(dbl[0], dbl[1], 4, op(dbl[0], dbl[1]) + ' = ' + (dbl[0] * dbl[1])) + '</div>' +
      '<p><strong>' + op(dbl[0], dbl[1]) + ' :</strong> ' + rd.phrases.map(esc).join(' ') + '</p>' +
      '<h3>Erreurs fréquentes et comment réagir</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Ce que tu vois</th><th scope="col">Ce qui se passe</th><th scope="col">Ta réaction</th></tr></thead><tbody>' +
      '<tr><td>Les zones se mélangent</td><td>Pas assez d\'espace entre les groupes</td><td>« On recommence avec un plus grand espace. » Redessine à côté, ne gomme pas pour eux.</td></tr>' +
      '<tr><td>Le résultat est trop petit ou trop grand de 10, 100…</td><td>Retenue oubliée, ou zones lues dans le mauvais sens</td><td>Fais-leur relire <strong>de droite à gauche</strong>. Demande : « Combien de points à droite ? »</td></tr>' +
      '<tr><td>Un point oublié ou compté deux fois</td><td>Comptage visuel</td><td>Compter en touchant chaque point avec le crayon, ou barrer au fur et à mesure.</td></tr>' +
      '<tr><td>Dizaines à droite</td><td>Le 1er chiffre est placé du mauvais côté</td><td>« On commence toujours par la gauche : dizaines à gauche. »</td></tr>' +
      '<tr><td>Ils écrivent le nombre de points tel quel (ex. 24)</td><td>Pas de retenue</td><td>Reviens aux blocs : 24 unités = 2 dizaines et 4 unités.</td></tr></tbody></table>';
    var pub =
      '<h3>Public éloigné de l\'école : repères</h3><ul>' +
      '<li>Commence <strong>ensemble</strong> par ' + op(s[0], s[1]) + ' avant de distribuer. Ne distribue pas la feuille avant d\'avoir montré une fois.</li>' +
      '<li>Crayon à papier et gomme : on a le droit de se tromper. Dis « on regarde » plutôt que « c\'est faux ».</li>' +
      '<li>Le niveau est libre. Les 3 niveaux sont sur la même page : personne n\'est « le dernier ».</li>' +
      '<li>Pas de chronomètre. Le binôme est autorisé. Parler dans sa langue pour s\'expliquer est autorisé.</li>' +
      '<li>Ce que tu observes (qui dessine, qui compte, qui bloque) vaut plus que le nombre d\'exercices finis.</li></ul>';
    var voc = '<h2>🧑‍🏫 Public et mots FLE</h2>' + pub + '<h3>Mots FLE de la fiche</h3>' + mots();
    var plan = '<h2>🧑‍🏫 Déroulé de la matinée</h2>' +
      '<table class="deroule"><thead><tr><th scope="col">Heure</th><th scope="col">Activité</th></tr></thead><tbody>' +
      '<tr><td>9 h 00<br>(10 min)</td><td>Accueil. Rappel de la séance d\'avant. Météo des maths si le groupe aime.</td></tr>' +
      '<tr><td>9 h 10<br>(25 min)</td><td><strong>Démonstration ensemble</strong> de ' + op(s[0], s[1]) + ' au tableau (le geste ci-dessus). Chacun refait dans son cahier, <em>sans feuille d\'exercices</em>.</td></tr>' +
      '<tr><td>9 h 35<br>(30 min)</td><td>Distribue la fiche. <strong>Niveau 1 🌱</strong> pour tous. Tu passes dans les rangs. Correction du premier exercice ensemble.</td></tr>' +
      '<tr><td>10 h 05<br>(15 min)</td><td>Pause.</td></tr>' +
      '<tr><td>10 h 20<br>(15 min)</td><td><strong>Démonstration de la retenue</strong> : ' + op(r[0], r[1]) + ' au tableau, avec les blocs si possible.</td></tr>' +
      '<tr><td>10 h 35<br>(40 min)</td><td><strong>Niveaux 2 🌿 et 3 🌳</strong> au choix. Binômes autorisés.</td></tr>' +
      '<tr><td>11 h 15<br>(30 min)</td><td>Correction ensemble (feuille corrigé). Un volontaire explique un exercice. Compare avec la multiplication posée sur 1 exemple.</td></tr>' +
      '<tr><td>11 h 45<br>(15 min)</td><td>Bilan (dernière page de la fiche). Ce que le groupe préfère : traits ou posée ?</td></tr></tbody></table>' +
      '<p class="discret">Ce déroulé est une proposition. Si le groupe va plus lentement, garde les niveaux 1 et 2 et supprime le niveau 3.</p>' +
      '';
    var corrige = '<h2>🧑‍🏫 Corrigé rapide et limites</h2>' +
      '<h3>Corrigé rapide</h3><table class="grille-res"><thead><tr><th scope="col">Exercice</th><th scope="col">Zones (gauche → droite)</th><th scope="col">Résultat</th></tr></thead><tbody>' +
      T.NIVEAUX.map(function (n) {
        return n.exercices.map(function (e) { var q = T.resolution(e[0], e[1]); return '<tr><td>' + n.icone + ' ' + op(e[0], e[1]) + '</td><td>' + q.zones.join(' · ') + '</td><td><strong>' + (e[0] * e[1]) + '</strong></td></tr>'; }).join('');
      }).join('') + '</tbody></table>' +
      '<h3>Limites (honnêteté)</h3><ul>' +
      '<li><strong>Fait :</strong> la méthode donne toujours le bon résultat (testé par programme pour tous les nombres de 2 chiffres sans 0).</li>' +
      '<li><strong>Fait :</strong> avec de grands chiffres, il y a beaucoup de points (7 × 8 = 56 points) : c\'est long. La méthode sert à <em>voir</em> la structure de la multiplication, pas à remplacer les tables.</li>' +
      '<li><strong>Le chiffre 0</strong> n\'est pas traité ici (un 0 = un groupe sans trait, une zone vide). Pour 20 × 13 : fais 2 × 13 puis ajoute un 0.</li>' +
      '<li><strong>Incertain :</strong> je n\'ai pas vérifié l\'origine de la méthode (le nom « japonaise » est courant). Je n\'ai pas trouvé d\'étude qui prouve son efficacité pour des adultes FLE : c\'est une hypothèse à tester avec ton groupe, par l\'observation.</li></ul>';
    return page('', p1) + page('', p2) + page('', p3) + page('', voc) + page('', plan) + page('', corrige);
  }

  /* ---------- Exercices supplémentaires (« traits + ») : 4 exercices par page ---------- */
  function parPages(n, fn, suffixe) {
    var html = '', ex = n.exercices;
    for (var i = 0; i < ex.length; i += 4) {
      html += page('niveau n' + n.id, '<h2>' + n.icone + ' ' + n.titre + (suffixe || '') + (i ? ' (suite)' : '') + '</h2><p class="consigne">' + n.consigne + '</p>' +
        (fn === exoStagiaire ? '<p class="rappel"><strong>Je me rappelle :</strong> traits pleins ↘ pour le 1er nombre · pointillés ↗ pour le 2e · un grand espace entre deux groupes · je compte de <strong>droite à gauche</strong>.</p>' : '') +
        '<div class="exos">' + ex.slice(i, i + 4).map(function (e) { return fn(e[0], e[1]); }).join('') + '</div>');
    }
    return html;
  }
  function plus() {
    var a = T.EXEMPLES.simple;
    return page('', nomLigne() + '<h2>✏️ Les traits · exercices en plus</h2><p class="grand">24 exercices pour s\'entraîner. Je choisis mon niveau. Je peux sauter des exercices.</p>' + legende() +
        '<h3>Rappel : ' + op(a[0], a[1]) + '</h3><div class="fig-ligne">' + figure(a[0], a[1], 2, '1. Je dessine les traits') + figure(a[0], a[1], 4, '2. Je compte les points par zone : ' + (a[0] * a[1])) + '</div>' +
        '<div class="encadre"><p><strong>Retenue :</strong> si une zone a 10 points ou plus, j\'écris le chiffre des unités et je retiens le reste pour la zone de gauche. Je commence à <strong>droite</strong>.</p></div>') +
      T.NIVEAUX_PLUS.map(function (n) { return parPages(n, exoStagiaire); }).join('');
  }
  function plusCorrige() {
    var tab = '<table class="grille-res"><thead><tr><th scope="col">Exercice</th><th scope="col">Points par zone (gauche → droite)</th><th scope="col">Résultat</th></tr></thead><tbody>' +
      T.NIVEAUX_PLUS.map(function (n) {
        return n.exercices.map(function (e) { var r = T.resolution(e[0], e[1]); return '<tr><td>' + n.icone + ' ' + op(e[0], e[1]) + '</td><td>' + r.zones.join(' · ') + '</td><td><strong>' + (e[0] * e[1]) + '</strong></td></tr>'; }).join('');
      }).join('') + '</tbody></table>';
    return page('', '<h2>✅ Exercices en plus · corrigé</h2>' + tab) +
      T.NIVEAUX_PLUS.map(function (n) { return parPages(n, exoCorrige, ' · corrigé'); }).join('');
  }

  racine.innerHTML = version === 'corrige' ? corrige() : version === 'formateur' ? formateur() : version === 'plus' ? plus() : version === 'plus-corrige' ? plusCorrige() : stagiaire();

  // Impression : on copie la fiche entière (sans boutons ni ids) dans la zone d'impression.
  document.getElementById('btn-imprimer').addEventListener('click', function () {
    var copie = racine.cloneNode(true);
    Array.prototype.forEach.call(copie.querySelectorAll('.no-print, button, script'), function (n) { n.remove(); });
    Array.prototype.forEach.call(copie.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    O.imprimerHtml('<div class="feuille fiche">' + copie.innerHTML + '</div>');
  });
})();
