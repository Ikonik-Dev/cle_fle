/* Fiches « Les pourcentages » : version stagiaire, corrigé, formateur.
   Tous les nombres viennent de Pourcentages.NIVEAUX (assets/js/pourcentages.js). */
(function () {
  'use strict';
  var P = window.Pourcentages, O = window.Outils;
  var racine = document.getElementById('fiche');
  var version = racine.getAttribute('data-version');

  function esc(s) { return O.echapper(String(s)); }
  function enonce(e) { return e.texte ? esc(e.texte) : e.p + ' % de ' + e.n + ' = ?'; }
  function titreCorrige(e) { var r = P.resolution(e); return e.texte ? esc(e.texte) + ' → <strong>' + esc(r.reponse) + '</strong>' : e.p + ' % de ' + e.n + ' = ' + r.texte; }
  function page(classe, html) { return '<section class="fiche-page ' + classe + '">' + html + '</section>'; }
  function nomLigne() { return '<p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>'; }
  var Z = P.EXEMPLES.zeros, M = P.EXEMPLES.manque, I = P.EXEMPLES.inverse;

  function reperes() {
    return '<table class="mots"><thead><tr><th scope="col">Je vois</th><th scope="col">Je pense</th><th scope="col">Exemple</th></tr></thead><tbody>' +
      '<tr><th scope="row">100 %</th><td>tout</td><td>100 % de 30 = 30</td></tr>' +
      '<tr><th scope="row">50 %</th><td>la moitié (÷ 2)</td><td>50 % de 30 = 15</td></tr>' +
      '<tr><th scope="row">25 %</th><td>le quart (÷ 2, puis ÷ 2)</td><td>25 % de 40 = 10</td></tr>' +
      '<tr><th scope="row">10 %</th><td>÷ 10</td><td>10 % de 30 = 3</td></tr></tbody></table>';
  }
  function methodeZeros() {
    return '<ol class="pas"><li><strong>Je multiplie</strong> les deux nombres, sans le % : ' + Z.p + ' × ' + Z.n + ' = ' + (Z.p * Z.n) + '.</li>' +
      '<li><strong>J\'enlève 2 zéros</strong> (le % a 2 zéros : % = « sur 100 ») : ' + (Z.p * Z.n) + ' → <strong>' + (Z.p * Z.n / 100) + '</strong>.</li></ol>' +
      '<p class="encadre"><strong>Le raccourci :</strong> ' + Z.p + ' % de ' + Z.n + '. Je barre un zéro de ' + Z.p + ' et un zéro de ' + Z.n + '. Il reste 2 × 3 = <strong>6</strong>.</p>';
  }

  function modeEmploi() {
    var p1 = '<h2>% Les pourcentages · mode d\'emploi</h2>' +
      '<p class="grand"><strong>%</strong> se dit « pour cent ». Ça veut dire <strong>sur 100</strong>.</p>' +
      '<div class="fig-ligne"><figure>' + P.grille100(20) + '<figcaption>20 % = 20 sur 100</figcaption></figure>' +
      '<div><p>On voit des % partout : les <strong>soldes</strong> (−20 %), la <strong>batterie</strong> du téléphone (50 %), une <strong>augmentation</strong> (+3 %).</p>' +
      '<div class="encadre"><p><strong>Tu peux te tromper.</strong> Tu gommes et tu recommences.</p></div></div></div>' +
      '<h3>Méthode 1 · Les repères</h3>' + reperes() +
      '<h3>Méthode 1 en dessin : la barre de 10 parts (' + Z.p + ' % de ' + Z.n + ')</h3>' +
      '<ol class="pas"><li>Je dessine une barre. La barre entière = 100 % = ' + Z.n + '.</li>' +
      '<li>Je coupe la barre en 10 parts. Une part = 10 % = ' + Z.n + ' ÷ 10 = ' + (Z.n / 10) + '.</li>' +
      '<li>' + Z.p + ' % = ' + (Z.p / 10) + ' parts. ' + (Z.n / 10) + ' + ' + (Z.n / 10) + ' = <strong>' + (Z.p * Z.n / 100) + '</strong>.</li></ol>' +
      '<figure>' + P.barre(Z) + '</figure>';
    var p2 = '<h3>Méthode 2 · Les zéros : ' + Z.p + ' % de ' + Z.n + '</h3>' + methodeZeros() +
      '<h3>Attention : quand il manque un zéro</h3>' +
      '<p>' + M.p + ' % de ' + M.n + ' : il n\'y a qu\'un zéro. Pas de problème :</p>' +
      '<ol class="pas"><li>Je multiplie : ' + M.p + ' × ' + M.n + ' = ' + (M.p * M.n) + '.</li><li>J\'enlève 2 zéros : <strong>' + (M.p * M.n / 100) + '</strong>.</li></ol>' +
      '<p class="encadre"><strong>La règle qui marche toujours :</strong> je multiplie, puis j\'enlève 2 zéros (= je divise par 100).</p>' +
      '<h3>Astuce · J\'inverse</h3>' +
      '<p>' + I.p + ' % de ' + I.n + ' = ' + I.n + ' % de ' + I.p + '. Et 50 % de ' + I.p + ', c\'est la moitié de ' + I.p + ' = <strong>' + (I.p * I.n / 100) + '</strong>.</p>' +
      '<h3>Je vérifie</h3><p>Si le % est plus petit que 100 %, le résultat est <strong>plus petit</strong> que le nombre de départ. 20 % de 30 = 6 : 6 est plus petit que 30. ✔</p>' +
      '<h3>Les soldes</h3><p>Un pantalon coûte 30 €. −20 %. La réduction = 20 % de 30 = 6 €. Je paie 30 − 6 = <strong>24 €</strong>.</p>';
    return page('', nomLigne() + p1) + page('', p2);
  }

  function mots() {
    var l = [['pour cent (%)', 'sur 100'], ['la moitié', 'couper en 2 parts égales'], ['le quart', 'couper en 4 parts égales'],
      ['une réduction', 'l\'argent en moins sur le prix'], ['les soldes', 'la période des réductions'], ['une augmentation', 'quand le prix monte'],
      ['multiplier', 'faire « fois » (×)'], ['enlever', 'retirer, barrer']];
    return '<table class="mots"><thead><tr><th scope="col">Le mot</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>' +
      l.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  function exoStagiaire(e) {
    return '<div class="exo-fiche pct"><p class="exo-titre' + (e.texte ? ' probleme' : '') + '">' + enonce(e) + '</p>' +
      (P.avecBarre(e) ? '<div class="barre-vide">' + P.barre(e, { vide: true }) + '</div>' : '') +
      '<p class="ligne-reponse"><strong>Je calcule :</strong> <span class="trait-ligne"></span></p>' +
      '<p class="ligne-reponse"><span class="trait-ligne long"></span></p>' +
      '<p class="ligne-reponse"><strong>Réponse :</strong> <span class="trait-ligne court"></span></p></div>';
  }
  function exoCorrige(e) {
    var r = P.resolution(e);
    return '<div class="exo-fiche pct corrige"><p class="exo-titre' + (e.texte ? ' probleme' : '') + '">' + titreCorrige(e) + '</p>' +
      (P.avecBarre(e) ? P.barre(e) : '') +
      '<ol class="pas-corrige">' + r.phrases.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>';
  }
  function niveau(n, fn, suffixe) {
    return page('niveau n' + n.id, '<h2>' + n.icone + ' ' + n.titre + (suffixe || '') + '</h2><p class="consigne">' + n.consigne + '</p>' +
      (version === 'stagiaire' ? '<p class="rappel"><strong>Je me rappelle :</strong> 50 % = moitié · 25 % = quart · 10 % = ÷ 10 · sinon : je multiplie, puis j\'enlève 2 zéros. La barre peut m\'aider.</p>' : '') +
      '<div class="exos">' + n.exercices.map(fn).join('') + '</div>');
  }
  function tableau() {
    return '<table class="grille-res"><thead><tr><th scope="col">Exercice</th><th scope="col">Calcul</th><th scope="col">Réponse</th></tr></thead><tbody>' +
      P.NIVEAUX.map(function (n) {
        return n.exercices.map(function (e) {
          var r = P.resolution(e);
          return '<tr><td>' + n.icone + ' ' + (e.texte ? esc(e.texte) : e.p + ' % de ' + e.n) + '</td><td>' + esc(r.phrases.slice(-1)[0]) + '</td><td><strong>' + esc(r.reponse) + '</strong></td></tr>';
        }).join('');
      }).join('') + '</tbody></table>';
  }

  function stagiaire() {
    return modeEmploi() +
      page('', '<h2>🔤 Les mots de la fiche</h2>' + mots() +
        '<h3>Je me prépare</h3><ol class="pas"><li>Je choisis mon niveau : 🌱, 🌿 ou 🌳. Je peux changer quand je veux.</li><li>Je choisis ma méthode : les repères, la barre ou les zéros.</li><li>Je vérifie : le résultat est plus petit que le nombre de départ.</li></ol>' +
        '<div class="encadre"><p><strong>Je suis bloqué ?</strong> Je regarde le mode d\'emploi. Je demande de l\'aide. Poser une question, c\'est normal.</p></div>') +
      P.NIVEAUX.map(function (n) { return niveau(n, exoStagiaire); }).join('') +
      page('', '<h2>⭐ Mon bilan</h2><p>Je coche ce qui est vrai.</p>' +
        '<ul class="bilan"><li>☐ Je sais ce que veut dire %.</li><li>☐ Je connais 50 %, 25 % et 10 %.</li><li>☐ Je sais utiliser la barre de 10 parts.</li><li>☐ Je sais faire la méthode des zéros.</li><li>☐ Je sais calculer un prix en soldes.</li></ul>' +
        '<p><strong>La méthode que je préfère :</strong> ☐ les repères &nbsp; ☐ la barre &nbsp; ☐ les zéros</p>' +
        '<p><strong>Où je vois des % dans ma vie :</strong></p><p class="ligne-libre"></p><p class="ligne-libre"></p>');
  }
  function corrige() {
    return page('', '<h2>✅ Corrigé · vue d\'ensemble</h2>' + tableau()) +
      P.NIVEAUX.map(function (n) { return niveau(n, exoCorrige, ' · corrigé'); }).join('');
  }

  function formateur() {
    var p1 = '<h2>🧑‍🏫 Comprendre (pour toi)</h2>' +
      '<div class="encadre"><p><strong>L\'idée :</strong> « p % de n » = p × n ÷ 100. Tout le reste découle de cette phrase.</p></div>' +
      '<ol class="pas"><li><strong>Pourquoi la méthode des zéros marche :</strong> le % veut dire ÷ 100, et 100 a deux zéros. Barrer 2 zéros = diviser par 100. 20 % de 30 = 20 × 30 ÷ 100 = 600 ÷ 100 = 6.</li>' +
      '<li><strong>Sa limite :</strong> le raccourci « je barre les zéros des deux nombres » ne marche tel quel que s\'il y a au moins 2 zéros en tout. Sinon, on applique la règle complète : je multiplie, puis j\'enlève 2 zéros du résultat (15 % de 40 → 600 → 6 ; 25 % de 8 → 200 → 2). S\'il n\'y a pas 2 zéros à la fin, il faut une virgule : 15 % de 7 = 105 ÷ 100 = 1,05 (hors fiche, à garder pour plus tard).</li>' +
      '<li><strong>La barre de 10 parts</strong> fait voir la même chose : 10 % = une part = n ÷ 10. 20 % = 2 parts. Elle marche bien quand le % est un multiple de 10.</li>' +
      '<li><strong>On peut inverser :</strong> p % de n = n % de p (car p × n = n × p). 4 % de 50 = 50 % de 4 = 2.</li>' +
      '<li><strong>Le contrôle de bon sens :</strong> avec un % plus petit que 100, le résultat est plus petit que le nombre de départ. Avec 50 %, c\'est la moitié : ça donne un ordre de grandeur.</li></ol>' +
      '<h3>Le geste (au tableau, ' + Z.p + ' % de ' + Z.n + ')</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Je fais</th><th scope="col">Je dis (phrases courtes)</th></tr></thead><tbody>' +
      '<tr><td>Je dessine une grille de 100 cases, j\'en colorie 20.</td><td>« Pour cent : sur 100. 20 % : 20 sur 100. »</td></tr>' +
      '<tr><td>Je dessine une barre, j\'écris 30 au-dessus.</td><td>« La barre, c\'est tout : 100 %. Ici, 30 euros. »</td></tr>' +
      '<tr><td>Je coupe en 10 parts, j\'écris 3 dans chaque part.</td><td>« 10 parts. Une part : 3. Une part, c\'est 10 %. »</td></tr>' +
      '<tr><td>Je colorie 2 parts.</td><td>« 20 %, c\'est 2 parts. 3 et 3 : 6. »</td></tr>' +
      '<tr><td>J\'écris 20 × 30 = 600, puis je barre deux zéros.</td><td>« Autre méthode. 20 fois 30 : 600. Le % a deux zéros. J\'enlève 2 zéros : 6. Pareil ! »</td></tr></tbody></table>';
    var p2 = '<h2>🧑‍🏫 Dessins, erreurs, public</h2>' +
      '<div class="fig-ligne"><figure>' + P.grille100(20) + '</figure><figure>' + P.barre(Z) + '<figcaption>' + Z.p + ' % de ' + Z.n + ' = 6</figcaption></figure></div>' +
      '<h3>Erreurs fréquentes et comment réagir</h3>' +
      '<table class="deroule"><thead><tr><th scope="col">Ce que tu vois</th><th scope="col">Ce qui se passe</th><th scope="col">Ta réaction</th></tr></thead><tbody>' +
      '<tr><td>20 % de 30 = 600</td><td>Les zéros ne sont pas enlevés</td><td>« Le % a 2 zéros. Où sont-ils partis ? » Contrôle : 600 est plus grand que 30.</td></tr>' +
      '<tr><td>15 % de 40 = 60</td><td>Un seul zéro enlevé (il n\'y en avait qu\'un « à barrer »)</td><td>« Toujours 2 zéros. » Fais refaire avec la règle : 600 → 6.</td></tr>' +
      '<tr><td>20 % de 30 = 10 ou 50</td><td>Addition ou soustraction</td><td>Reviens à la barre : 10 parts, on en prend 2.</td></tr>' +
      '<tr><td>25 % de 80 = 80 ÷ 25</td><td>Confusion entre 25 % et ÷ 25</td><td>« 25 %, c\'est le quart : ÷ 4. » Montre 4 parts égales.</td></tr>' +
      '<tr><td>Soldes : la réduction est donnée comme prix final</td><td>Oubli de la soustraction</td><td>« La réduction, c\'est ce qu\'on ne paie pas. Combien je paie ? »</td></tr></tbody></table>' +
      '<h3>Public éloigné de l\'école : repères</h3><ul>' +
      '<li>Pars d\'objets réels : une étiquette de soldes, une facture, la batterie du téléphone. Demande-leur où ils voient des %.</li>' +
      '<li>Montre ensemble 20 % de 30 avec les 2 méthodes avant de distribuer la feuille.</li>' +
      '<li>Laisse choisir la méthode. Certains préfèrent voir (la barre), d\'autres calculer (les zéros).</li>' +
      '<li>Pas de chronomètre. Binôme et langue maternelle autorisés. Dis « on regarde » plutôt que « c\'est faux ».</li></ul>';
    var p3 = '<h2>🧑‍🏫 Mots FLE, déroulé, corrigé</h2><h3>Mots FLE de la fiche</h3>' + mots() +
      '<h3>Déroulé proposé (3 h)</h3><table class="deroule"><thead><tr><th scope="col">Durée</th><th scope="col">Activité</th></tr></thead><tbody>' +
      '<tr><td>15 min</td><td>Accueil. « Où voyez-vous des % ? » (soldes, batterie, impôts, météo…). On note au tableau.</td></tr>' +
      '<tr><td>20 min</td><td>La grille de 100 cases, puis les repères 50 %, 25 %, 10 % avec des exemples d\'argent.</td></tr>' +
      '<tr><td>30 min</td><td>Niveau 1 🌱 pour tous. Correction du premier exercice ensemble.</td></tr>' +
      '<tr><td>15 min</td><td>Pause.</td></tr>' +
      '<tr><td>20 min</td><td>La barre de 10 parts, puis la méthode des zéros sur 20 % de 30. Puis le cas où il manque un zéro (15 % de 40).</td></tr>' +
      '<tr><td>45 min</td><td>Niveaux 2 🌿 et 3 🌳 au choix. Ceux qui ont fini : fiche « traits + ».</td></tr>' +
      '<tr><td>35 min</td><td>Correction (feuille corrigé). Bilan : quelle méthode préférez-vous ?</td></tr></tbody></table>' +
      '<p class="discret">Proposition seulement. Si le groupe va lentement, garde les niveaux 1 et 2.</p>';
    var p4 = '<h2>🧑‍🏫 Corrigé rapide et limites</h2>' + tableau() +
      '<h3>Limites (honnêteté)</h3><ul>' +
      '<li><strong>Fait :</strong> la règle « je multiplie, puis j\'enlève 2 zéros » est juste dans tous les cas (testée par programme pour p de 1 à 100 et n de 1 à 500), à condition de passer à la virgule quand il n\'y a pas 2 zéros.</li>' +
      '<li><strong>Fait :</strong> tous les exercices de la fiche donnent un nombre entier. Les résultats à virgule (15 % de 7 = 1,05) ne sont pas traités ici.</li>' +
      '<li><strong>Non traité :</strong> les augmentations (+ 3 %), les pourcentages au-delà de 100 %, et trouver un pourcentage (« 6 sur 30, combien de % ? »).</li>' +
      '<li><strong>Preuves :</strong> la barre de 10 parts vient des « modèles en barres » (méthodes inspirées de Singapour, vues en séance 2). Je n\'ai pas trouvé d\'étude sur ces méthodes pour des adultes FLE : à observer avec ton groupe.</li></ul>';
    return page('', p1) + page('', p2) + page('', p3) + page('', p4);
  }

  racine.innerHTML = version === 'corrige' ? corrige() : version === 'formateur' ? formateur() : stagiaire();

  document.getElementById('btn-imprimer').addEventListener('click', function () {
    var copie = racine.cloneNode(true);
    Array.prototype.forEach.call(copie.querySelectorAll('.no-print, button, script'), function (n) { n.remove(); });
    Array.prototype.forEach.call(copie.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    O.imprimerHtml('<div class="feuille fiche">' + copie.innerHTML + '</div>');
  });
})();
