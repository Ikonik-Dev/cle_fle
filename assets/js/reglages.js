/* Réglages d'affichage (taille, thème, espacement, animations).
   Chargé dans le <head> : les réglages sont appliqués avant l'affichage
   de la page, pour éviter un « clignotement ».
   Les valeurs sont gardées dans le navigateur de l'élève (localStorage),
   sans aucun nom ni donnée personnelle. */
(function () {
  'use strict';

  var CLE = 'maths-fle-reglages';
  var defauts = { taille: '2', theme: 'clair', espace: '0', anim: 'on' };
  var racine = document.documentElement;

  function lire() {
    var r = {};
    try { r = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { r = {}; }
    var out = {};
    for (var k in defauts) { out[k] = r[k] != null ? String(r[k]) : defauts[k]; }
    // Si le système demande un contraste renforcé et que rien n'est choisi : on le respecte.
    if (r.theme == null && window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches) {
      out.theme = 'contraste';
    }
    if (r.anim == null && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      out.anim = 'off';
    }
    return out;
  }

  function ecrire(r) {
    try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) { /* pas grave */ }
  }

  function appliquer(r) {
    racine.setAttribute('data-taille', r.taille);
    racine.setAttribute('data-theme', r.theme);
    racine.setAttribute('data-espace', r.espace);
    racine.setAttribute('data-anim', r.anim);
  }

  var etat = lire();
  appliquer(etat);

  function construire() {
    var mount = document.getElementById('reglages-bouton');
    if (!mount) { return; }

    var bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'btn btn-clair';
    bouton.innerHTML = '<span aria-hidden="true">⚙️</span> Affichage';
    bouton.setAttribute('aria-haspopup', 'dialog');
    mount.appendChild(bouton);

    var dlg = document.createElement('dialog');
    dlg.className = 'reglages';
    dlg.setAttribute('aria-labelledby', 'reglages-titre');
    dlg.innerHTML =
      '<h2 id="reglages-titre">Mon affichage</h2>' +
      '<div class="reglage"><span class="reglage-titre" id="r-taille">Taille du texte</span>' +
      '<div class="rangee" role="group" aria-labelledby="r-taille">' +
      '<button type="button" class="btn btn-clair" data-act="moins" aria-label="Texte plus petit">A−</button>' +
      '<button type="button" class="btn btn-clair" data-act="plus" aria-label="Texte plus grand">A+</button>' +
      '<span id="r-taille-val" aria-live="polite"></span></div></div>' +
      '<div class="reglage"><span class="reglage-titre" id="r-theme">Couleurs</span>' +
      '<div class="rangee" role="group" aria-labelledby="r-theme">' +
      '<button type="button" class="btn btn-clair" data-theme="clair" aria-pressed="false">Clair</button>' +
      '<button type="button" class="btn btn-clair" data-theme="doux" aria-pressed="false">Crème</button>' +
      '<button type="button" class="btn btn-clair" data-theme="sombre" aria-pressed="false">Sombre</button>' +
      '<button type="button" class="btn btn-clair" data-theme="contraste" aria-pressed="false">Contraste fort</button>' +
      '</div></div>' +
      '<div class="reglage"><span class="reglage-titre" id="r-autres">Autres choix</span>' +
      '<div class="rangee" role="group" aria-labelledby="r-autres">' +
      '<button type="button" class="btn btn-clair" data-bascule="espace" aria-pressed="false">Texte espacé</button>' +
      '<button type="button" class="btn btn-clair" data-bascule="anim" aria-pressed="false">Animations</button>' +
      '</div></div>' +
      '<div class="rangee">' +
      '<button type="button" class="btn" data-act="fermer">Fermer</button>' +
      '<button type="button" class="btn btn-clair" data-act="reinit">Tout remettre comme avant</button>' +
      '</div>';
    document.body.appendChild(dlg);

    var libelles = { '1': 'petit', '2': 'normal', '3': 'grand', '4': 'très grand' };

    function maj() {
      appliquer(etat);
      ecrire(etat);
      dlg.querySelector('#r-taille-val').textContent = 'Taille : ' + libelles[etat.taille];
      var th = dlg.querySelectorAll('[data-theme]');
      for (var i = 0; i < th.length; i++) {
        th[i].setAttribute('aria-pressed', th[i].getAttribute('data-theme') === etat.theme ? 'true' : 'false');
      }
      dlg.querySelector('[data-bascule="espace"]').setAttribute('aria-pressed', etat.espace === '1' ? 'true' : 'false');
      dlg.querySelector('[data-bascule="anim"]').setAttribute('aria-pressed', etat.anim === 'on' ? 'true' : 'false');
    }

    bouton.addEventListener('click', function () {
      maj();
      if (typeof dlg.showModal === 'function') { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    });

    dlg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { return; }
      var act = b.getAttribute('data-act');
      if (act === 'plus') { etat.taille = String(Math.min(4, +etat.taille + 1)); }
      else if (act === 'moins') { etat.taille = String(Math.max(1, +etat.taille - 1)); }
      else if (act === 'reinit') { etat = JSON.parse(JSON.stringify(defauts)); }
      else if (act === 'fermer') { if (dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); } return; }
      else if (b.hasAttribute('data-theme')) { etat.theme = b.getAttribute('data-theme'); }
      else if (b.getAttribute('data-bascule') === 'espace') { etat.espace = etat.espace === '1' ? '0' : '1'; }
      else if (b.getAttribute('data-bascule') === 'anim') { etat.anim = etat.anim === 'on' ? 'off' : 'on'; }
      maj();
    });
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', construire); }
  else { construire(); }
})();
