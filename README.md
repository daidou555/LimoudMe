# LimoudMe

Compagnon d'étude et de révision des textes talmudiques. Site statique, sans backend.

## Bibliothèque d'étude

`bibliotheque.json` est le catalogue de navigation partagé par l'accueil et le lecteur. Chaque dossier possède un `id` stable (minuscules, chiffres, tirets), un `label`, éventuellement `hebrew` et `description`, et peut contenir des `children` (sous-dossiers) et/ou des `courses` (fichiers d'étude existants).

Exemple d'un dossier de perek :

```json
{
  "id": "1",
  "label": "Perek 1",
  "courses": [
    {"id": "berakhot", "file": "etude/berakhot/1/2a.json"}
  ]
}
```

- Ajouter un domaine, un traité ou un chapitre : ajouter un dossier dans le catalogue, avec autant de niveaux que nécessaire.
- Ajouter un amoud dans un perek : ajouter son fichier JSON et une entrée `courses` avec un identifiant unique dans tout le catalogue.
- Ajouter une michna ou une page dans un fichier de chapitre : compléter sa liste `units`. L'accueil déduit automatiquement les pages de cette liste (ou de `unit` pour un fichier à unité unique).
- Garder les identifiants de parcours, d'unités et de passages stables pour conserver les liens et la progression. Les anciennes URL `etude.html?parcours=...` restent compatibles.
- Un lien vers un dossier utilise `index.html#/michna/bikourim/2`. Un lien vers une unité utilise `etude.html?parcours=bikourim2&unite=bikourim-2-4`.

Le lecteur conserve la lecture passage par passage, les commentaires, les synthèses et les QCM. Le réglage A− / A+ de la taille hébraïque et la progression sont enregistrés localement dans le navigateur. Les flashcards d'araméen restent indépendantes de la bibliothèque.

Pour tester : servir les fichiers via HTTP (par exemple `python -m http.server 8000`), ouvrir l'accueil, naviguer dans chaque domaine, ouvrir une unité, reprendre un passage, puis revenir au dossier. Vérifier également l'ouverture d'un ancien lien sans paramètre `unite`.

Aucune modification de code du lecteur n'est nécessaire pour ajouter un dossier ou un contenu conforme au format existant.

## Règles éditoriales — contenus publics

- Publier uniquement les textes classiques dont la version utilisée autorise la diffusion, avec les références nécessaires.
- Rédiger les traductions françaises et les explications pédagogiques propres à Limoud Me à partir des textes classiques. Les distinguer du texte original et des commentaires historiques cités.
- Ne pas reproduire, traduire intégralement ou adapter de manière suivie les commentaires d’éditions contemporaines sans autorisation. Ne pas supprimer une attribution requise par une licence.
- Ne pas publier les photographies d’éditions ni les échanges personnels d’étude.
