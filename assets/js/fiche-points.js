/* Fiches « La division avec des points et des cases » : version stagiaire, corrigé, formateur.
   La page porte data-version="stagiaire" | "corrige" | "formateur" sur #fiche.
   Tous les nombres viennent de Points.NIVEAUX : pour changer un exercice, modifier assets/js/points.js. */
(function () {
  'use strict';
  var P = window.Points, O = window.Outils;
  var racine = document.getElementById('fiche');
  var version = racine.getAttribute('data-version');

  function esc(s) { return O.echapper(String(s)); }
  function op(a, d) { return a + ' ÷ ' + d; }
  function res(a, d) { var r = P.resolution(a, d); return r.quotient + (r.reste ? ' reste ' + r.reste : ''); }
  function page(classe, html) { return '<section class="fiche-page ' + classe + '">' + html + '</section>'; }
  function figure(a, d, etape, texte) {
    return '<figure class="fig-etape">' + P.dessin(a, d, { etape: etape }) + '<figcaption>' + texte + '</figcaption></figure>';
  }
  function nomLigne() { return '<p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>'; }
  function legende() {
    return '<ul class="legende-traits">' +
      '<li><span class="gros-point" aria-hidden="true"></span> <strong>point plein</strong> = un point du nombre</li>' +
      '<li><span class="gros-point vide" aria-hidden="true"></span> <strong>point vide</strong> = un nouveau point (après une casse)</li>' +
      '<li><strong aria-hidden="true">✕</strong> <strong>croix</strong> = un point cassé (il part à droite)</li>' +
      '<li><span class="cadre-paquet" aria-hidden="true"></span> <strong>cadre</strong> = un paquet</li></ul>';
  }

  /* ---------- Mode d'emploi (stagiaire) ---------- */
  function modeEmploi() {
    var s = P.EXEMPLES.simple, c = P.EXEMPLES.casse, rc = P.resolution(c[0], c[1]);
    var p1 = '<h2>➗ La division avec des points · mode d\'emploi</h2>' +
      '<p class="grand">Diviser, c\'est <strong>faire des paquets égaux</strong>. On dessine des points, on fait des paquets, on compte les paquets.</p>' +
      '<div class="encadre"><p><strong>Ce qu\'il faut :</strong> un crayon à papier, une gomme.</p>' +
      '<p><strong>Tu peux te tromper.</strong> Tu gommes et tu recommences. Les points n\'ont pas besoin d\'être beaux. Il faut seulement bien les compter.</p></div>' +
      legende() +
      '<h3>Exemple 1 : ' + op(s[0], s[1]) + '</h3><ol class="pas">' +
      '<li><strong>Je regarde le nombre.</strong> ' + s[0] + ' = 6 dizaines et 3 unités.</li>' +
      '<li><strong>Je dessine les cases.</strong> À gauche : la case des dizaines. À droite : la case des unités.</li>' +
      '<li><strong>Je dessine les points.</strong> 6 points dans les dizaines. 3 points dans les unités.</li>' +
      '<li><strong>Je fais des paquets de ' + s[1] + '.</strong> J\'entoure ' + s[1] + ' points, puis encore ' + s[1] + ' points… Je commence à <strong>gauche</strong>.</li>' +
      '<li><strong>Je compte les paquets</strong> dans chaque case : 2 et 1.</li>' +
      '<li><strong>J\'écris le résultat.</strong> ' + op(s[0], s[1]) + ' = <strong>21</strong>.</li></ol>' +
      '<div class="fig-ligne">' + figure(s[0], s[1], 1, 'Étapes 2 et 3 : les points') + figure(s[0], s[1], 3, 'Étapes 4 à 6 : les paquets → 21') + '</div>' +
      '<p class="encadre"><strong>Je vérifie avec une multiplication :</strong> 21 × 3 = 63. ✔ (Tu peux utiliser les traits !)</p>';
    var p2 = '<h3>Exemple 2 : ' + op(c[0], c[1]) + ' (un point à casser)</h3>' +
      '<p>Je dessine 5 points dans les dizaines et 4 points dans les unités.</p>' +
      '<ol class="pas">' + rc.phrases.map(function (t, i) {
        return '<li>' + (i === 0 ? 'Je commence à <strong>gauche</strong>. ' : 'Puis à droite. ') + esc(t) + '</li>';
      }).join('') + '<li>J\'écris le résultat : <strong>' + op(c[0], c[1]) + ' = ' + rc.quotient + '</strong>.</li></ol>' +
      '<div class="fig-ligne">' + figure(c[0], c[1], 1, '1. ' + c[0] + ' en points') + figure(c[0], c[1], 2, '2. Je casse 2 points : 20 nouveaux points') + '</div>' +
      '<div class="fig-ligne">' + figure(c[0], c[1], 3, '3. Les paquets : ' + op(c[0], c[1]) + ' = ' + rc.quotient) + '</div>' +
      '<p class="encadre"><strong>Pourquoi 1 point = 10 points ?</strong> Un point des dizaines vaut 10. C\'est comme avec les blocs : on casse 1 dizaine en 10 unités.</p>' +
      '<p class="encadre"><strong>Le reste :</strong> à la fin, s\'il reste des points qui ne font pas un paquet, c\'est le <strong>reste</strong>. Exemple : 47 ÷ 2 = 23, reste 1.</p>';
    return page('', nomLigne() + p1) + page('', p2);
  }

  function mots() {
    var l = [['diviser / partager', 'faire des paquets égaux'], ['un paquet', 'un groupe de points, tous de la même taille'],
      ['une case', 'un rectangle : dizaines ou unités (ou centaines)'], ['entourer', 'faire un cadre ou un rond autour'],
      ['casser', 'changer 1 point en 10 points dans la case de droite'], ['le reste', 'les points qui ne font pas un paquet complet'],
      ['le résultat', 'le nombre de paquets, case par case']];
    return '<table class="mots"><thead><tr><th scope="col">Le mot</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>' +
      l.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  /* ---------- Un exercice ---------- */
  function exoStagiaire(a, d) {
    var noms = P.NOMS[String(a).length];
    return '<div class="exo-fiche"><p class="exo-titre">' + op(a, d) + ' = ?</p>' +
      '<p class="petit">Je fais des paquets de <strong>' + d + '</strong>.</p>' +
      '<div class="zone-cases">' + P.casesVides(String(a).length) + '</div>' +
      '<p class="comptage"><strong>Paquets :</strong> ' + noms.map(function (n) { return '<span class="case-comptage"></span> ' + n; }).join(' &nbsp; ') + '</p>' +
      '<p class="ligne-reponse"><strong>' + op(a, d) + ' =</strong> <span class="trait-ligne court"></span> reste <span class="case-comptage"></span></p>' +
      '<p class="ligne-reponse"><strong>Je vérifie :</strong> ____ × ' + d + ' + ____ = ' + a + '</p></div>';
  }
  function exoCorrige(a, d) {
    var r = P.resolution(a, d);
    return '<div class="exo-fiche corrige"><p class="exo-titre">' + op(a, d) + ' = ' + res(a, d) + '</p>' + P.dessin(a, d, { etape: 3 }) +
      '<ol class="pas-corrige">' + r.phrases.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '<li>Je vérifie : ' + r.quotient + ' × ' + d + (r.reste ? ' + ' + r.reste : '') + ' = ' + a + '.</li></ol></div>';
  }
  function niveau(n, fn, suffixe) {
    return page('niveau n' + n.id, '<h2>' + n.icone + ' ' + n.titre + (suffixe || '') + '</h2><p class="consigne">' + n.consigne + '</p>' +
      (version === 'stagiaire' ? '<p class="rappel"><strong>Je me rappelle :</strong> je dessine les points · je fais des paquets en commençant à <strong>gauche</strong> · un point qui reste = 10 points dans la case de droite.</p>' : '') +
      '<div class="exos">' + n.exercices.map(function (e) { return fn(e[0], e[1]); }).join('') + '</div>');
  }
  function tableau() {
    return '<table class="grille-res"><thead><tr><th scope="col">Exercice</th><th scope="col">Paquets par case (gauche → droite)</th><th scope="col">Résultat</th></tr></thead><tbody>' +
      P.NIVEAUX.map(function (n) {
        return n.exercices.map(function (e) { var r = P.resolution(e[0], e[1]); return '<tr><td>' + n.icone + ' ' + op(e[0], e[1]) + '</td><td>' + r.cases.map(function (k) { return k.paquets; }).join(' · ') + '</td><td><strong>' + res(e[0], e[1]) + '</strong></td></tr>'; }).join('');
      }).join('') + '</tbody></table>';
  }

  /* ---------- Versions ---------- */
  function stagiaire() {
    return modeEmploi() +
      page('', '<h2>🔤 Les mots de la fiche</h2>' + mots() +
        '<h3>Je me prépare</h3><ol class="pas"><li>Je choisis mon niveau : 🌱, 🌿 ou 🌳. Je peux changer quand je veux.</li><li>Je lis l\'exercice. Je dessine. Je compte les paquets.</li><li>Je vérifie avec une multiplication.</li></ol>' +
        '<div class="encadre"><p><strong>Je suis bloqué ?</strong> Je regarde l\'exemple 1. Je demande de l\'aide. Poser une question, c\'est normal.</p></div>') +
      P.NIVEAUX.map(function (n) { return niveau(n, exoStagiaire); }).join('') +
      page('', '<h2>⭐ Mon bilan</h2><p>Je coche ce qui est vrai.</p>' +
        '<ul class="bilan"><li>☐ Je sais dessiner un nombre avec des points.</li><li>☐ Je sais faire des paquets.</li><li>☐ Je sais casser un point en 10 points.</li><li>☐ Je sais trouver le reste.</li><li>☐ Je sais vérifier avec une multiplication.</li></ul>' +
        '<p><strong>Ce que j\'ai aimé :</strong></p><p class="ligne-libre"></p><p class="ligne-libre"></p>' +
        '<p><strong>Ce qui est difficile :</strong></p><p class="ligne-libre"></p><p class="ligne-libre"></p>');
  }

  function corrige() {
    return page('', '<h2>✅ Corrigé · vue d\'ensemble</h2><p>Le résultat se lit case par case, de gauche à droite.</p>' + tableau()) +
      P.NIVEAUX.map(function (n) { return niveau(n, exoCorrige, ' · corrigé'); }).join('');
  }

  function formateur() {
    var s = P.EXEMPLES.simple, c = P.EXEMPLES.casse, rr = P.EXEMPLES.reste, t = [402, 3];
    var p1 = '<h2>🧑‍🏫 Comprendre la méthode (pour toi)</h2>' +
      '<div class="encadre"><p><strong>L\'idée en une phrase :</strong> on écrit le nombre en points dans des cases (centaines, dizaines, unités) et on cherche combien de paquets du diviseur on peut faire <em>dans chaque case</em>. Le nombre de paquets de chaque case donne le chiffre du résultat à la même place.</p></div>' +
      '<ol class="pas"><li><strong>Un point = la valeur de sa case.</strong> Dans ' + s[0] + ' : 6 points de 10 et 3 points de 1.</li>' +
      '<li><strong>Un paquet dans la case des dizaines = 1 dizaine du résultat.</strong> 6 points ÷ 3 = 2 paquets → 2 dizaines. 3 ÷ 3 = 1 paquet → 1 unité. Résultat 21.</li>' +
      '<li><strong>Casser :</strong> un point qui ne trouve pas de paquet vaut 10 points de la case de droite. C\'est l\'échange inverse de la retenue (séance 2 : on casse une dizaine en 10 unités).</li>' +
      '<li><strong>Le reste :</strong> les points de la dernière case (unités) qui ne font pas un paquet.</li>' +
      '<li><strong>Vérifier :</strong> résultat × diviseur + reste = le nombre de départ. C\'est l\'occasion de réutiliser les traits.</li></ol>' +
      '<div class="encadre"><p><strong>Le lien avec la division posée :</strong> c\'est la même suite d\'actions (je partage le premier chiffre, j\'abaisse le reste…). « Abaisser » = casser les points restants et les ajouter à la case de droite. Ici on <em>voit</em> pourquoi.</p></div>' +
      '<h3>Le geste (au tableau, ' + op(s[0], s[1]) + ')</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Je fais</th><th scope="col">Je dis (phrases courtes)</th></tr></thead><tbody>' +
      '<tr><td>J\'écris ' + op(s[0], s[1]) + '. Je dessine 2 cases : dizaines, unités.</td><td>« Soixante-trois. 6 dizaines, 3 unités. »</td></tr>' +
      '<tr><td>6 points à gauche, 3 points à droite.</td><td>« 6 points ici. 3 points ici. »</td></tr>' +
      '<tr><td>J\'entoure 3 points, puis 3 points, à gauche.</td><td>« Des paquets de 3. Un paquet. Deux paquets. »</td></tr>' +
      '<tr><td>J\'entoure les 3 points de droite.</td><td>« Ici : un paquet. »</td></tr>' +
      '<tr><td>J\'écris 2 sous les dizaines, 1 sous les unités, puis 21.</td><td>« 2 et 1. Vingt-et-un. »</td></tr>' +
      '<tr><td>J\'écris 21 × 3 = 63.</td><td>« Je vérifie. 21 fois 3 : 63. C\'est juste. »</td></tr></tbody></table>';
    var rc = P.resolution(c[0], c[1]);
    var p2 = '<h3>Les dessins pour t\'entraîner avant</h3>' +
      '<div class="fig-ligne">' + figure(s[0], s[1], 1, '1. ' + s[0] + ' en points') + figure(s[0], s[1], 3, '2. paquets de ' + s[1] + ' → 21') + '</div>' +
      '<h3>Avec une casse : ' + op(c[0], c[1]) + ' = ' + rc.quotient + '</h3>' +
      '<div class="fig-ligne">' + figure(c[0], c[1], 1, '1. départ') + figure(c[0], c[1], 2, '2. casse : 2 × 10 = 20 points') + '</div>' +
      '<div class="fig-ligne">' + figure(c[0], c[1], 3, '3. paquets : 1 et 8 → 18') + '</div>' +
      '<p>' + rc.phrases.map(esc).join(' ') + '</p>';
    var rt = P.resolution(t[0], t[1]);
    var p3 = '<h2>🧑‍🏫 Reste, 3 chiffres, erreurs</h2>' +
      '<div class="fig-ligne">' + figure(rr[0], rr[1], 3, op(rr[0], rr[1]) + ' = ' + res(rr[0], rr[1])) + figure(t[0], t[1], 3, op(t[0], t[1]) + ' = ' + rt.quotient) + '</div>' +
      '<p><strong>' + op(t[0], t[1]) + ' :</strong> ' + rt.phrases.map(esc).join(' ') + '</p>' +
      '<h3>Erreurs fréquentes et comment réagir</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Ce que tu vois</th><th scope="col">Ce qui se passe</th><th scope="col">Ta réaction</th></tr></thead><tbody>' +
      '<tr><td>Ils mettent 54 points</td><td>Ils dessinent la quantité, pas les chiffres</td><td>« Un point par dizaine : 5 points ici. » Montre la case.</td></tr>' +
      '<tr><td>Le point qui reste est oublié</td><td>Pas de casse</td><td>« Ce point, il va où ? » Montre la flèche ×10.</td></tr>' +
      '<tr><td>1 point cassé devient 1 point (pas 10)</td><td>Valeur de position pas encore claire</td><td>Reviens aux blocs : 1 dizaine = 10 unités. Fais casser une barre en 10 cubes.</td></tr>' +
      '<tr><td>Ils commencent par la droite</td><td>Habitude de l\'addition et de la multiplication</td><td>« Pour diviser, on commence à gauche. » (C\'est l\'inverse des traits.)</td></tr>' +
      '<tr><td>Ils écrivent le total des paquets (1 + 8 = 9)</td><td>Ils additionnent les cases</td><td>« On lit case par case : 1 dizaine, 8 unités. »</td></tr>' +
      '<tr><td>Le reste est plus grand que le diviseur</td><td>Un paquet oublié</td><td>« Peux-tu faire encore un paquet ? »</td></tr></tbody></table>';
    var p4 = '<h2>🧑‍🏫 Public, mots FLE, déroulé</h2>' +
      '<h3>Public éloigné de l\'école : repères</h3><ul>' +
      '<li>Montre ' + op(s[0], s[1]) + ' <strong>ensemble</strong> avant de distribuer la feuille.</li>' +
      '<li>Si possible, fais d\'abord le geste avec de vrais objets (jetons, pièces, bouchons) posés dans des cases tracées sur une feuille A3.</li>' +
      '<li>Crayon à papier et gomme. Dis « on regarde » plutôt que « c\'est faux ».</li>' +
      '<li>Le niveau est libre. Pas de chronomètre. Le binôme et la langue maternelle sont autorisés.</li></ul>' +
      '<h3>Mots FLE de la fiche</h3>' + mots() +
      '<h3>Déroulé proposé (3 h)</h3><table class="deroule"><thead><tr><th scope="col">Durée</th><th scope="col">Activité</th></tr></thead><tbody>' +
      '<tr><td>15 min</td><td>Accueil. « Partager » au quotidien : une addition au restaurant, des bonbons, des heures de travail.</td></tr>' +
      '<tr><td>25 min</td><td>Démonstration de ' + op(s[0], s[1]) + ' avec des jetons, puis au tableau. Chacun refait sur son cahier.</td></tr>' +
      '<tr><td>30 min</td><td>Niveau 1 🌱 pour tous. Correction du premier exercice ensemble.</td></tr>' +
      '<tr><td>15 min</td><td>Pause.</td></tr>' +
      '<tr><td>20 min</td><td>Démonstration de la casse : ' + op(c[0], c[1]) + ', avec les blocs si possible.</td></tr>' +
      '<tr><td>45 min</td><td>Niveaux 2 🌿 et 3 🌳 au choix. Binômes autorisés.</td></tr>' +
      '<tr><td>30 min</td><td>Correction (feuille corrigé), vérification par la multiplication, bilan.</td></tr></tbody></table>' +
      '<p class="discret">Proposition seulement. Si le groupe va lentement, garde les niveaux 1 et 2.</p>';
    var p5 = '<h2>🧑‍🏫 Corrigé rapide et limites</h2>' + tableau() +
      '<h3>Limites (honnêteté)</h3><ul>' +
      '<li><strong>Fait :</strong> la méthode donne toujours le bon résultat (testé par programme pour tous les nombres de 1 à 999 et les diviseurs 2 à 9).</li>' +
      '<li><strong>Fait :</strong> elle est simple avec un diviseur à 1 chiffre. Avec un diviseur à 2 chiffres (÷ 12), les paquets sont répartis sur deux cases : beaucoup plus difficile. Pas traité ici.</li>' +
      '<li><strong>Fait :</strong> après une casse, il peut y avoir beaucoup de points (jusqu\'à 25 dans cette fiche). C\'est long mais faisable.</li>' +
      '<li><strong>Origine :</strong> la méthode est diffusée sous le nom « Exploding Dots » par le mathématicien James Tanton (en français : « points et cases »).</li>' +
      '<li><strong>Preuves :</strong> un essai contrôlé en Espagne (5 176 élèves de 12–13 ans, 17 semaines) n\'a pas montré d\'effet significatif sur la pensée logique ni sur l\'attitude face aux maths. La plupart des élèves ont aimé, et les enseignants ont vu participer des élèves d\'habitude en retrait. Aucune étude trouvée sur des adultes FLE : c\'est une hypothèse à tester avec ton groupe, par l\'observation.</li></ul>';
    return page('', p1) + page('', p2) + page('', p3) + page('', p4) + page('', p5);
  }

  racine.innerHTML = version === 'corrige' ? corrige() : version === 'formateur' ? formateur() : stagiaire();

  document.getElementById('btn-imprimer').addEventListener('click', function () {
    var copie = racine.cloneNode(true);
    Array.prototype.forEach.call(copie.querySelectorAll('.no-print, button, script'), function (n) { n.remove(); });
    Array.prototype.forEach.call(copie.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    O.imprimerHtml('<div class="feuille fiche">' + copie.innerHTML + '</div>');
  });
})();
