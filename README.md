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

## Contrat JSON des contenus (version 1)

Le corpus est en UTF-8. Ajouter les contenus dans `etude/` et les référencer dans `bibliotheque.json` ; ne pas créer de pages HTML par ouvrage.

Exemple minimal illustratif :

```json
{
  "version": 1,
  "domain": "Michna",
  "commentary": "Bartenoura",
  "tractate": {"id": "bikourim", "name": "Bikourim", "hebrew": "ביכורים"},
  "chapter": {"id": "2", "name": "פרק ב"},
  "units": [{
    "id": "bikourim-2-4",
    "name": "Michna 4 — משנה ד",
    "passages": [{
      "id": "p1",
      "kind": "Michna",
      "title": "La désignation des fruits",
      "text": "שֶׁהַבִּכּוּרִים נִקְנִין בִּמְחֻבָּר לַקַּרְקַע",
      "translation": ["Les Bikourim peuvent être désignés alors qu’ils sont encore attachés au sol."],
      "explanation": "La désignation peut précéder la récolte.",
      "rashi": []
    }],
    "summary": ["La désignation peut précéder la récolte."],
    "quiz": [{
      "id": "q1",
      "prompt": "Peut-on désigner le fruit avant la récolte ?",
      "options": ["Oui", "Non"],
      "correct": 0,
      "feedback": "Le fruit peut encore être attaché au sol."
    }]
  }],
  "sources": [{"name": "Michna Bikourim 2:4", "url": "https://www.sefaria.org/Mishnah_Bikkurim.2.4"}]
}
```

- Racine : `version`, `tractate` (ouvrage ou traité), `chapter` (chapitre/perek/siman), `sources` (références), et soit `unit` (une unité), soit `units` (plusieurs unités). Indiquer `domain` (Michna, Guemara, Tanya, Halakha), `commentary` si pertinent ; les anciens fichiers sans domaine sont lus comme Guemara. `catalogNote`, `chapterSummary`, `commentaryTranslationLabel`, `commentaryExplanationLabel` sont facultatifs. Conserver les métadonnées existantes, notamment `license` si présente.
- Unité : `id` unique dans toute la bibliothèque, `name`, `passages` ordonnés et non vides, `summary` (liste de chaînes), `quiz` non vide. `page` est une métadonnée facultative existante ; `summaryVisualAids` est une liste facultative d'aides visuelles de synthèse (voir ci-dessous).
- Passage : `id` unique dans son unité, `kind`, `title`, `text` (original hébreu/araméen), `translation` (liste de paragraphes), `explanation` (chaîne, éventuellement vide), `rashi` (liste, éventuellement vide). Le nom technique historique `rashi` sert aussi à Bartenoura et aux autres commentaires : ne pas le renommer. Chaque commentaire possède `text`, `translation`, `explanation` (chaînes). Les passages exclusivement explicatifs peuvent avoir `text` vide et doivent être identifiés comme tels.
- QCM : `id` recommandé, `prompt`, `options` (au moins deux réponses distinctes), `correct` (index entier à partir de zéro), `feedback`.
- Révisions linguistiques : `contenu.json` contient `version: 1`, `title` et `cards`. Chaque carte : `id` stable unique, `category` parmi VOC, GRAM, SYNT, EXPR, `front`, `back`, `note`, `source` (chaînes), `rtl` (booléen). Vérifier les doublons et conserver les archives.

### Aides visuelles facultatives

Ajouter au passage un unique objet `visualAid` uniquement s'il facilite réellement la compréhension. Il apparaît sous les commentaires, sans écran supplémentaire.

Tableau comparatif (2 à 4 colonnes, cellules textuelles) :

```json
"visualAid": {
  "type": "table",
  "caption": "Les quatre rites associés aux Bikourim",
  "headers": ["Rite", "Signification"],
  "rows": [
    ["Korban", "Sacrifice de chelamim"],
    ["Chir", "Chant"],
    ["Tenoufa", "Présentation avec balancement"],
    ["Lina", "Nuit à Jérusalem jusqu’au matin"]
  ]
}
```

Schéma spatial, arbre logique, objet concret ou illustration pédagogique :

```json
"visualAid": {
  "type": "image",
  "src": "assets/visuals/bikourim/exemple.svg",
  "alt": "Description textuelle des relations utiles à la compréhension.",
  "caption": "Titre court du schéma"
}
```

Le chemin du second exemple est illustratif : créer réellement le fichier avant de le référencer. Images locales uniquement sous `assets/visuals/`, en SVG, PNG, WebP ou JPEG, noms minuscules ASCII, chiffres, tirets ou underscores. Privilégier les SVG simples, lisibles sur téléphone, sans script, lien externe, police distante ni contenu actif. Aucun HTML ou Mermaid brut dans le corpus. Visuels originaux ou légalement réutilisables avec attribution si nécessaire. Texte alternatif informatif. Ne pas représenter comme certaine une hypothèse historique, spatiale ou halakhique. Le schéma complète l'explication, ne la remplace pas.


### Aides visuelles dans la synthèse d'une unité

En complément de `passages[].visualAid` (un objet facultatif par passage), une unité peut définir `summaryVisualAids` : un tableau facultatif de zéro, une ou plusieurs aides visuelles, au même niveau que `summary` et `quiz`. Chaque objet utilise exactement le format `visualAid` décrit ci-dessus (`type: "image"` ou `type: "table"`), avec sa propre légende `caption` et, pour une image, son chemin local `src` et son texte alternatif `alt`.

Exemple d'extrait d'une unité :

```json
{
  "summary": [
    "Les fruits peuvent être désignés avant leur récolte.",
    "L'apport des Bikourim comporte plusieurs rites."
  ],
  "summaryVisualAids": [
    {
      "type": "image",
      "src": "assets/visuals/bikourim/designation.svg",
      "alt": "Fruit marqué sur l'arbre avant la récolte.",
      "caption": "Désignation des Bikourim sur l'arbre"
    },
    {
      "type": "image",
      "src": "assets/visuals/bikourim/rites.svg",
      "alt": "Sacrifice, chant, tenoufa et nuit à Jérusalem.",
      "caption": "Les quatre rites associés à l'apport"
    }
  ]
}
```

Les chemins sont illustratifs : utiliser des fichiers réellement présents, et réutiliser les illustrations existantes lorsqu'elles conviennent. Le lecteur affiche les aides dans l'ordre du tableau, sous le texte de la synthèse et avant les boutons de révision, avec leurs légendes respectives. Un tableau comparatif peut également figurer parmi les images. Sans champ, avec un tableau vide ou sans aide valide, aucun bloc ne s'affiche. Les objets invalides sont ignorés individuellement. Les règles de sécurité, de lisibilité, de droits d'auteur et de pertinence pédagogique restent identiques à celles des aides de passage.

Le champ `summary` reste une liste de chaînes Markdown : ne pas le remplacer par des objets. Ce mécanisme concerne les synthèses d'unités (`unit` ou `units[]`), pas la synthèse globale facultative `chapterSummary`. Aucune migration, modification des identifiants ni mise à jour de la progression n'est nécessaire.

### Mise en forme Markdown

Le lecteur d'étude interprète le Markdown dans les champs existants : `translation` (chaque chaîne du tableau), `explanation`, `rashi[].translation`, `rashi[].explanation`, `summary`, `chapterSummary` et `quiz[].feedback`. Les questions et réponses du QCM acceptent la mise en forme en ligne (gras, italique, etc.).

Exemple de passage (extrait de JSON valide) :

```json
{
  "translation": ["Le fruit peut être désigné avant la récolte."],
  "explanation": "### Deux étapes\n\n1. **Désignation** : le fruit est encore attaché.\n2. **Récolte** : il est cueilli par la suite."
}
```

Utiliser le gras (`**mot**`), l'italique (`*mot*`), les titres (`### Titre`), les listes à puces ou numérotées, les citations (`> texte`) et les tableaux Markdown. Dans les chaînes JSON, encoder les retours à la ligne par `\n`, et séparer les blocs par `\n\n`. Préférer des tableaux courts et lisibles sur téléphone.

Le texte hébreu/araméen original (`text`, `rashi[].text`), les identifiants, les titres de navigation, les fiches linguistiques et les légendes de `visualAid` et `summaryVisualAids` restent du texte brut. La mise en forme ne doit modifier ni le sens ni l'intégralité des traductions. Les images et schémas passent toujours par `visualAid` (passage) ou `summaryVisualAids` (synthèse d’unité) ; les références cliquables par `sources`. Pas de HTML brut, de liens ni d'images Markdown.

Le moteur [markdown-it](https://github.com/markdown-it/markdown-it) (MIT), version 14.3.4 épinglée, est chargé depuis jsDelivr, sans processus de compilation ni serveur. Le HTML brut, les images, les liens et la typographie automatique sont désactivés. Si la bibliothèque est indisponible, le texte brut reste lisible et l'étude continue normalement.

## Travail des agents

Lire [AGENTS.md](AGENTS.md) avant toute contribution au corpus. Ne pas inventer de champs non pris en charge sans accord de développement.
