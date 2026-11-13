# Maths FLE

Supports de maths pour un groupe de stagiaires FLE (ESRP). Site statique : HTML, CSS, JavaScript, sans dépendance, sans serveur, sans compte. Aucune donnée n'est envoyée nulle part.

## Contenu

```
index.html                 accueil (liste des séances)
seances/seance-01.html     séance 1 (élèves), 6 étapes jouables
formateur/seance-01.html   fiche formateur : déroulé, observation, grille imprimable
modele-seance.html         modèle pour créer la séance suivante
assets/css/style.css       styles : 4 thèmes, tailles de texte, impression
assets/js/reglages.js      panneau « Affichage » (taille, contraste, espacement, animations)
assets/js/outils.js        impression, voix, étoiles
assets/js/exercices.js     générateur d'exercices (testable sous Node)
assets/js/seance-01.js     comportement de la séance 1
tests/exercices.test.js    tests du générateur
```

## Lancer en local

```bash
python3 -m http.server 8000     # puis ouvrir http://localhost:8000
node tests/exercices.test.js    # tests du générateur (aucune installation)
```

Le site fonctionne aussi en double-cliquant sur `index.html`.

## Publier sur GitHub Pages

1. Pousser le dossier sur un dépôt GitHub (branche `main`).
2. Dépôt → Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
3. Le site est disponible à `https://<compte>.github.io/<dépôt>/`.

Le fichier `.nojekyll` évite que GitHub retraite les fichiers. Tous les chemins sont relatifs : le site marche dans un sous-dossier de dépôt.

## Ajouter une séance

1. Copier `modele-seance.html` vers `seances/seance-02.html`.
2. Ajouter une carte dans `index.html` (remplacer la carte « Séance 2 : Bientôt »).
3. Pour un nouvel exercice généré : ajouter une fonction dans `assets/js/exercices.js` **et un test** dans `tests/exercices.test.js`.
4. Pour l'impression : un bouton `data-imprimer="id-de-la-section"` suffit (voir le modèle). Pour une feuille d'exercices vierge, voir `seance-01.js` (`defi-imp-feuille`).

## Accessibilité (ce qui est fait, et ce qui ne l'est pas)

Pensé selon les principaux critères du RGAA et du FALC :

- langue déclarée, titres hiérarchisés, lien d'évitement, navigation au clavier, focus très visible ;
- champs étiquetés, retours vocalisables par lecteur d'écran (`aria-live`), pas d'information portée par la seule couleur ;
- boutons d'au moins 48 px, texte réglable (4 tailles), 4 thèmes dont contraste fort, texte espacé, animations désactivables (et respect de `prefers-reduced-motion`) ;
- phrases courtes, une idée par bloc, pictogrammes accompagnés de texte, bouton « Écouter » (voix du navigateur) ;
- aucune limite de temps (le mémory n'utilise pas de minuteur).

**Pas un audit.** Le site n'a pas été audité RGAA (ni par un outil complet, ni par une personne utilisant un lecteur d'écran). Les contrôles automatiques simples sont faits (ids uniques, contrôles nommés, champs étiquetés). Les contrastes des thèmes sont choisis pour être élevés mais n'ont pas été mesurés un par un. La qualité de la voix dépend du navigateur et du système.

## Limites connues

- Les résultats du défi vivent en mémoire de la page : ils disparaissent si on recharge. C'est voulu (ordinateurs partagés) ; l'impression sert à les garder.
- Les nombres en lettres s'arrêtent à 999 999 et suivent l'orthographe traditionnelle (« vingt et un »).
- Les livrets « Prépa niv. V » (AFPA-CNEFAD, 2009) ont servi de repère de niveau. Leur contenu est protégé : il n'est pas reproduit ici.
