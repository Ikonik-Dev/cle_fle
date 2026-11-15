/* Outils communs : impression, lecture à voix haute, étoiles.
   Exposés dans window.Outils. */
(function () {
  'use strict';

  var Outils = {};

  /* ---------- Petit utilitaire pour créer des éléments ---------- */
  Outils.el = function (tag, attrs, enfants) {
    var n = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'texte') { n.textContent = attrs[k]; }
      else if (k === 'html') { n.innerHTML = attrs[k]; }
      else if (k === 'classe') { n.className = attrs[k]; }
      else { n.setAttribute(k, attrs[k]); }
    });
    (enfants || []).forEach(function (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };

  Outils.echapper = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- Lecture à voix haute (voix du navigateur, hors ligne si dispo) ---------- */
  var voixOk = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  Outils.voixDisponible = voixOk;

  // Rend un texte de maths plus naturel à l'oral.
  Outils.versOral = function (t) {
    return String(t)
      .replace(/\s*\+\s*/g, ' plus ')
      .replace(/\s*[−–-]\s*(?=\d)/g, ' moins ')
      .replace(/\s*×\s*/g, ' fois ')
      .replace(/\s*÷\s*/g, ' divisé par ')
      .replace(/\s*=\s*/g, ' égale ')
      .replace(/€/g, ' euros');
  };

  Outils.lire = function (texte) {
    if (!voixOk) { return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(Outils.versOral(texte));
      u.lang = 'fr-FR';
      u.rate = 0.85; // un peu plus lent, pour apprendre
      window.speechSynthesis.speak(u);
    } catch (e) { /* la voix est un bonus, jamais bloquant */ }
  };

  // Ajoute un bouton « Écouter » après chaque élément [data-lire] (le texte à lire est l'élément lui-même).
  Outils.boutonsEcoute = function (racine) {
    if (!voixOk) { return; }
    var cibles = (racine || document).querySelectorAll('[data-lire]');
    Array.prototype.forEach.call(cibles, function (c) {
      if (c.getAttribute('data-lire-pret')) { return; }
      c.setAttribute('data-lire-pret', '1');
      var b = Outils.el('button', { type: 'button', classe: 'btn btn-clair no-print', 'aria-label': 'Écouter : ' + c.textContent.trim().slice(0, 60), html: '<span aria-hidden="true">🔊</span> Écouter' });
      b.addEventListener('click', function () {
        var attr = c.getAttribute('data-lire');
        Outils.lire(attr && attr !== 'true' && attr !== '' ? attr : c.textContent);
      });
      c.insertAdjacentElement('afterend', b);
    });
  };

  /* ---------- Étoiles ---------- */
  var nbEtoiles = 0;
  Outils.etoiles = function (n, depuisEl) {
    nbEtoiles += n;
    var c = document.getElementById('compteur-etoiles');
    if (c) { c.textContent = nbEtoiles; }
    if (n > 0 && depuisEl && document.documentElement.getAttribute('data-anim') !== 'off') {
      var r = depuisEl.getBoundingClientRect();
      var s = Outils.el('span', { classe: 'etoile-vole', 'aria-hidden': 'true', texte: '⭐' });
      s.style.left = (r.left + r.width / 2 - 16) + 'px';
      s.style.top = (r.top) + 'px';
      document.body.appendChild(s);
      setTimeout(function () { s.remove(); }, 1200);
    }
  };
  Outils.totalEtoiles = function () { return nbEtoiles; };

  /* ---------- Impression ----------
     On copie ce qu'il faut imprimer dans #zone-impression (masqué à l'écran),
     puis on lance window.print(). Le CSS d'impression n'affiche que cette zone. */
  function zone() {
    var z = document.getElementById('zone-impression');
    if (!z) {
      z = Outils.el('div', { id: 'zone-impression', 'aria-hidden': 'true' });
      document.body.appendChild(z);
    }
    return z;
  }

  Outils.imprimerHtml = function (html) {
    var z = zone();
    z.innerHTML = html;
    var nettoyer = function () { z.innerHTML = ''; window.removeEventListener('afterprint', nettoyer); };
    window.addEventListener('afterprint', nettoyer);
    window.print();
  };

  // Imprime une section de la page telle qu'elle est (sans les boutons).
  Outils.imprimerSection = function (idSection, titre) {
    var src = document.getElementById(idSection);
    if (!src) { return; }
    var copie = src.cloneNode(true);
    copie.hidden = false;
    Array.prototype.forEach.call(copie.querySelectorAll('.no-print, button, script'), function (n) { n.remove(); });
    Array.prototype.forEach.call(copie.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    Outils.imprimerHtml(
      '<div class="feuille"><p class="nom-ligne">Prénom : ____________________ &nbsp; Date : ____ / ____ / ________</p>' +
      (titre ? '<h1>' + Outils.echapper(titre) + '</h1>' : '') + copie.innerHTML + '</div>');
  };

  // Branche tous les boutons [data-imprimer="id-section"] de la page.
  Outils.brancherImpression = function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-imprimer]'), function (b) {
      b.addEventListener('click', function () {
        Outils.imprimerSection(b.getAttribute('data-imprimer'), b.getAttribute('data-titre') || '');
      });
    });
  };

  /* ---------- Parcours en étapes (séances) ----------
     Attend dans la page : #parcours (liste), #etape-texte, #barre-av, [role=progressbar], #btn-prec, #btn-suiv.
     Chaque section porte data-titre-court. onChange(section, index) est appelé à chaque changement. */
  Outils.parcours = function (selecteurSections, onChange) {
    var q = function (s) { return document.querySelector(s); };
    var sections = Array.prototype.slice.call(document.querySelectorAll(selecteurSections));
    var courante = 0;

    sections.forEach(function (s, i) {
      var b = Outils.el('button', { type: 'button', classe: 'btn btn-clair', html: '<span aria-hidden="true">' + (i + 1) + '.</span> ' + Outils.echapper(s.getAttribute('data-titre-court')) });
      b.addEventListener('click', function () { aller(i, true); });
      q('#parcours').appendChild(Outils.el('li', {}, [b]));
    });

    function aller(i, focus) {
      courante = Math.max(0, Math.min(sections.length - 1, i));
      sections.forEach(function (s, k) { s.hidden = k !== courante; });
      Array.prototype.forEach.call(document.querySelectorAll('#parcours .btn'), function (b, k) {
        if (k === courante) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); }
      });
      q('#etape-texte').textContent = 'Étape ' + (courante + 1) + ' sur ' + sections.length + ' : ' + sections[courante].getAttribute('data-titre-court');
      q('#barre-av').style.width = Math.round(((courante + 1) / sections.length) * 100) + '%';
      q('[role="progressbar"]').setAttribute('aria-valuenow', String(courante + 1));
      q('[role="progressbar"]').setAttribute('aria-valuemax', String(sections.length));
      q('#btn-prec').disabled = courante === 0;
      q('#btn-suiv').disabled = courante === sections.length - 1;
      if (onChange) { onChange(sections[courante], courante); }
      if (focus) { var h = sections[courante].querySelector('h2'); if (h) { h.focus(); } window.scrollTo(0, 0); }
      try { history.replaceState(null, '', '#' + sections[courante].id); } catch (e) { /* pas grave */ }
    }
    q('#btn-prec').addEventListener('click', function () { aller(courante - 1, true); });
    q('#btn-suiv').addEventListener('click', function () { aller(courante + 1, true); });

    // Départ : l'étape demandée dans l'adresse (#s2…), sinon la première.
    var cible = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    var sec = cible ? cible.closest(selecteurSections) : null;
    aller(sec ? sections.indexOf(sec) : 0, false);

    return { aller: aller, sections: sections, courante: function () { return courante; } };
  };

  window.Outils = Outils;
})();
