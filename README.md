# LimoudMe

Compagnon d'étude personnelle et de révision des textes religieux juifs (Michna, Guemara, Halakha, Tanya et autres ouvrages). Application statique, sans backend.

- Application : https://daidou555.github.io/LimoudMe/
- Dépôt : https://github.com/daidou555/LimoudMe
- Branche principale : `main`

**Ce README est le référentiel commun des agents ChatGPT : méthode d'étude, règles éditoriales, consignes de contribution et format technique.** Le consulter dans sa version actuelle avant chaque contribution. Limoud Me est le support privilégié de conservation des études, en remplacement de Notion. Chaque conversation peut être consacrée à un domaine ou à un ouvrage.

## Méthode d'étude et fidélité aux sources

- Étudier progressivement, phrase par phrase. Présenter l'original hébreu ou araméen avec les nikoudot lorsqu'ils sont disponibles et vérifiés, sa traduction française intégrale, puis les explications pédagogiques séparées.
- Consulter et vérifier la source originale. Traduire fidèlement chaque mot ou élément significatif, proposition, condition, exception, objection, réponse, référence et nuance. Ne jamais substituer une synthèse, une reformulation libre ou une interprétation personnelle à la traduction. Signaler les incertitudes, variantes et passages incomplets ou illisibles ; ne rien inventer.
- Appliquer la même exigence aux commentaires classiques : notamment Bartenoura pour la Michna et Rachi pour la Guemara, sauf demande différente. Distinguer leur texte original, leur traduction intégrale et leur explication. Pour les commentaires contemporains protégés, respecter les droits d'auteur ; ne pas présenter une synthèse comme une traduction.
- Expliquer en profondeur les raisonnements, les rapprochements de versets, les expressions et termes techniques, les différents avis ; ajouter des exemples concrets lorsqu'ils aident. Pour la Halakha, distinguer la règle, ses conditions, ses exceptions et les divergences attestées. Ne pas présenter une interprétation personnelle comme un enseignement du texte ou une halakha tranchée.
- Pour le Tanya, rédiger des explications indépendantes à partir des sources classiques, sans reproduire de commentaire moderne protégé.
- Confronter la traduction au texte original avant publication. Corriger aussi les traductions déjà présentes lorsqu'elles se révèlent incomplètes ou trop synthétiques, dans le respect des droits de diffusion.
- Prévoir une synthèse des enseignements et un QCM cohérent avec le texte étudié. Une synthèse complète l'étude mais ne remplace jamais la traduction.
- Enrichir progressivement le corpus linguistique indépendant, notamment à partir de la Guemara : vocabulaire araméen, expressions talmudiques, structures grammaticales et syntaxiques réutilisables. Vérifier les doublons avant tout ajout.
- Préférer les intitulés hébreux pour les références de pages et chapitres lorsqu'ils sont appropriés (par exemple ב ע״ב), sans changer les identifiants techniques ASCII.

## Contribution et maintenance

Chaque agent est responsable du corpus de sa conversation. Avant toute contribution, lire ce README et `AGENTS.md`, puis consulter les fichiers JSON existants du domaine : vérifier le point de reprise, les sources et les doublons.

- Alimenter progressivement Limoud Me avec les études réalisées ensemble. Ajouter ou compléter les fichiers JSON, les dossiers, les ouvrages, les chapitres, les pages et le catalogue générique selon le format documenté ci-dessous.
- Les agents disposant de l'accès GitHub effectuent concrètement les modifications demandées dans le dépôt. Sinon, signaler le blocage ; ne pas prétendre avoir publié.
- Préserver les identifiants, les champs existants, les autres études et la progression. Ne pas réordonner les passages déjà étudiés sans nécessité : la reprise dépend aussi de leur position. Les corrections de contenu doivent rester ciblées.
- Les agents de contenu ne modifient pas le lecteur HTML/JS pour alimenter le corpus. Une conversation dédiée assure le développement et la maintenance ; lui proposer les besoins fonctionnels nouveaux. Privilégier la simplicité, la généricité et la réutilisation ; ne pas introduire de dépendance, backend ou architecture supplémentaire sans demande.
- Repartir du dernier état des fichiers pour ne pas écraser le travail des autres agents. Limiter le diff au périmètre demandé.
- Avant publication, vérifier le JSON, les identifiants, les champs obligatoires, les indices de QCM, les sources et licences, les liens du catalogue et les éventuels fichiers d'illustration. Relire le contenu et respecter les consignes de publication de l'utilisateur.
- Après chaque contribution, indiquer les contenus ajoutés ou corrigés, les éventuelles illustrations, les points restant à étudier, les vérifications, les liens et les limites. Distinguer commit, intégration et déploiement.

La priorité reste la fidélité aux sources, la qualité de l'étude, la compréhension réelle du texte et le plaisir d'apprendre.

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
- Un lien vers un dossier utilise `index.html#/michna/bikourim/2`. Un lien vers une unité utilise `etude.html?parcours=bikourim2&unite=bikourim-2-4`. Une entrée de navigation dynamique peut fournir `href`, `label` et `description` au lieu d’un fichier JSON de cours ; elle sert notamment à ouvrir les contenus actuels de la Paracha.

Le lecteur conserve la lecture passage par passage, les commentaires, les synthèses et les QCM. Le réglage A− / A+ de la taille hébraïque et la progression sont enregistrés localement dans le navigateur. Les flashcards d'araméen restent indépendantes de la bibliothèque.

Pour tester : servir les fichiers via HTTP (par exemple `python -m http.server 8000`), ouvrir l'accueil, naviguer dans chaque domaine, ouvrir une unité, reprendre un passage, puis revenir au dossier. Vérifier également l'ouverture d'un ancien lien sans paramètre `unite`. Depuis un amoud, tester les boutons d'amoud précédent/suivant en haut du parcours et en bas de la lecture.

Aucune modification de code du lecteur n'est nécessaire pour ajouter un dossier ou un contenu conforme au format existant.

## Règles éditoriales — contenus publics

Le dépôt et l'application sont publics. Ne publier aucune donnée personnelle, aucun secret ni échange privé.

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
- Passage : `id` unique dans son unité, `kind`, `title`, `text` (original hébreu/araméen), `translation` (liste de paragraphes), `explanation` (chaîne, éventuellement vide), `rashi` (liste, éventuellement vide). Le nom technique historique `rashi` sert aussi à Bartenoura et aux autres commentaires : ne pas le renommer. Chaque commentaire possède `text`, `translation`, `explanation` (chaînes). Les passages exclusivement explicatifs peuvent avoir `text` vide et doivent être identifiés comme tels. Les métadonnées facultatives `textAttribution` (objet `authorId`, `work`, `reference`, `sourceUrl`) attribuent le texte étudié. `contributions` (liste) ajoute des commentaires et éclairages attribués. `studySources` (liste facultative d’objets `id`, `relation`) rattache des sources étudiables par identifiant stable, sans recopier leur texte. Chaque contribution peut avoir `authorId`, `work`, `reference`, `originalText`, `originalLanguage` (`hebrew` ou `aramaic`), `translation`, `explanation`, `sourceUrl`, `sourceLabel`, `notionUrl`, `date` et `attribution` (`exact-quote` ou `course-summary`).
- QCM : `id` recommandé, `prompt`, `options` (au moins deux réponses distinctes), `correct` (index entier à partir de zéro), `feedback`.
- Révisions linguistiques : `contenu.json` contient `version: 1`, `title` et `cards`. Chaque carte : `id` stable unique, `category` parmi VOC, GRAM, SYNT, EXPR, `front`, `back`, `note`, `source` (chaînes), `rtl` (booléen). Vérifier les doublons et conserver les archives. Le corpus est trié dynamiquement à l'affichage selon l'alphabet hébreu, sans tenir compte des nikoudot ; il n'est pas nécessaire de réordonner les cartes dans le JSON. Les révisions restent mélangées.

### Aides visuelles facultatives

Ajouter au passage un unique objet `visualAid` uniquement s'il facilite réellement la compréhension. Il apparaît sous les commentaires, sans écran supplémentaire. Pas de décoration ni d'illustrations systématiques : privilégier les schémas spatiaux, dessins explicatifs, représentations d'objets ou de gestes, arbres de décision, diagrammes de raisonnement et tableaux comparatifs. Vérifier chaque flèche, libellé et mesure à partir du texte étudié ; ne jamais inventer un détail rituel. Préférer des supports sobres, originaux, précis et lisibles sur téléphone.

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

## Commentaires attribués et auteurs

Le référentiel partagé des auteurs se trouve dans auteurs.json. Chaque auteur reçoit un identifiant stable et unique, séparé du nom de ses ouvrages. Les fiches restent synthétiques : nom français et hébreu (vocalisé seulement si vérifié), appellations usuelles, période, courte biographie et principaux ouvrages. Elles ne recensent pas les citations, extraits ni références précises de chaque passage étudié. Ces éléments restent attachés aux contributions du passage ; une source générale de biographie peut être ajoutée si elle apporte un vrai repère. La page auteurs.html permet la recherche et affiche les fiches. Depuis une contribution du lecteur, le lien ouvre la fiche correspondante.

Pour les nouveaux commentaires, utiliser le champ contributions de chaque passage. Chaque objet peut préciser authorId, work, reference, originalText, originalLanguage, translation, explanation, sourceUrl, sourceLabel, notionUrl, date et attribution. Tous les champs sont facultatifs selon la source. Une citation exacte doit être signalée explicitement. Un enseignement reformulé depuis un cours utilise attribution: "course-summary" et un lien Notion ; ne pas le présenter comme les paroles exactes de l’enseignant. Les textes originaux et leurs traductions restent distincts des explications pédagogiques. Les contributions s’affichent dans des sections dépliables.

Le champ historique rashi reste pris en charge sans conversion. Pour attribuer progressivement les commentaires existants, ajouter authorId, work, reference et sourceUrl aux objets concernés. Le nom de l’auteur ne remplace jamais celui de l’ouvrage : par exemple, israel-meir-kagan est l’auteur du Michna Beroura.

Le premier cas est etude/halakha/michna-beroura/orah-haim/184.json. Il documente le texte et les commentaires du siman 184, seif 1. Les contributions du cours du Rav Mimran sont identifiées comme synthèses reformulées. La source classique précise de l’application aux espaces ouverts reste marquée comme non confirmée. La conversation consacrée au Michna Beroura conserve la responsabilité de valider et d’enrichir le contenu.

## Sources étudiables — מְקוֹרוֹת

Les sources approfondies sont définies une seule fois dans `source-catalogue.json` et dans leur fichier sous `etude/sources/`. Un passage les rattache avec `studySources: [{"id":"gemara-berakhot-53b","relation":"..."}]`. L’identifiant stable est réutilisable dans plusieurs corpus ; le texte de la source ne doit pas être dupliqué dans les fichiers qui la citent.

Chaque entrée du catalogue contient `id`, `title`, `reference`, `domain`, `file`, `url` et une courte `description`. Le fichier référencé suit le format JSON d’étude existant (`version`, `tractate`, `chapter`, `unit` ou `units`, passages avec original, traduction, explication et `rashi` pour les commentaires). Les QCM et synthèses peuvent être vides pour une source. Les références précises et les citations restent attachées aux sources étudiées, pas aux fiches auteurs.

Dans le lecteur, « Sources — מְקוֹרוֹת » distingue ces textes des commentaires attribués (`contributions`) et des notions (`knowledge.json`). « Étudier cette source » ouvre son texte dans le même lecteur. Le lien « Retour à l’étude » revient à l’unité et au passage d’origine ; la progression de la source est conservée séparément de celle du cours principal.

Le premier rattachement est le passage p1 de `etude/halakha/michna-beroura/orah-haim/184.json`. Il pointe vers Michna Berakhot 8:7, Guemara Berakhot 51b et 53b, ainsi que Michné Torah, Hilkhot Berakhot 4:1. L’extrait et les commentaires de Rachi sont des points de départ pour la conversation consacrée au Michna Beroura, qui reste responsable de leur validation et de leur enrichissement. La source exacte de l’application aux espaces ouverts demeure non confirmée.

## Paracha du jour — montée, té’amim et Rachi

Depuis l’accueil, « Paracha du jour » ouvre directement l’aliya correspondant au jour civil dans le fuseau horaire du navigateur : dimanche = montée 1, lundi = 2, …, samedi = 7. Les sept montées sont aussi accessibles depuis la bibliothèque générale : Tanakh → Torah → Paracha → « Les sept montées de la semaine ». Le parcours hebdomadaire permet de choisir une montée sans changer le raccourci direct du jour. Le lecteur utilise le calendrier Sefaria (\`/api/calendars\`) et ses sept \`extraDetails.aliyot\`, puis récupère les versets avec l’API Texts v3. L’option Israël/Diaspora est mémorisée dans le navigateur (\`limoudme.paracha.calendar.v1\`) ; la valeur initiale est Diaspora.

L’édition hébraïque est « Miqra according to the Masorah » (té’amim, CC BY-SA). La traduction vient de « Bible du Rabbinat 1899 [fr] » (domaine public). Les références et attributions restent visibles dans les liens de source du lecteur. Rachi est chargé seulement à l’ouverture de sa section, depuis l’édition hébraïque de Sefaria indiquée comme domaine public ; aucune traduction française de Rachi n’est disponible dans cette édition, donc l’application le signale au lieu d’en créer une.

Si le calendrier, le texte ou une édition n’est pas accessible, le lecteur indique que la paracha du jour est indisponible. Les sept montées de la semaine sont chargées dynamiquement depuis Sefaria, sans copier le texte de la Torah dans les fichiers statiques. Le corpus local ne contient que les éventuels enrichissements de Rachi ; aucun backend n’est ajouté.

Vérification de référence : le 27 décembre 2026 (dimanche), l’aliya 1 est Chémot 1:1–17 ; le 28 décembre (lundi), l’aliya 2 est Chémot 1:18–2:10. Les tests de correspondance des jours et de chargement des références sont dans \`tests/parasha.test.cjs\` (commande : \`node --test tests/parasha.test.cjs\`).

## Corpus local de Rachi pour la Paracha

Le texte hébreu de Rachi reste récupéré à la demande depuis Sefaria. Le lecteur le complète avec le fichier local `etude/paracha/rashi.json`, indexé par référence stable du verset (par exemple `Exodus 1:1`) et par `commentIndex` (index commençant à zéro dans le tableau de commentaires de cette référence renvoyé par Sefaria). Chaque entrée a un `id` permanent, `reference`, `commentIndex`, `commentaryReference` (référence Sefaria du commentaire), et peut avoir `hebrewText`, `translation`, `explanation` et `sourceUrl`. Laisser `hebrewText` vide si le texte hébreu vocalisé de Sefaria convient ; le lecteur le conserve alors. La traduction française et les explications sont du Markdown ; le texte hébreu reste brut. Une entrée locale peut aussi fournir le texte vocalisé et rester consultable si Sefaria est momentanément indisponible.

Exemple :

```json
{
  "id": "rashi-exodus-1-1-1",
  "reference": "Exodus 1:1",
  "commentaryReference": "Rashi on Exodus 1:1",
  "commentIndex": 0,
  "hebrewText": "",
  "translation": "Traduction française intégrale et fidèle du commentaire.",
  "explanation": ""
}
```

Pour contribuer, la conversation consacrée à l’étude de la Paracha ajoute ou complète les entrées dans `etude/paracha/rashi.json`, sans recopier la Torah ni modifier le lecteur. Employer les références Sefaria exactes, garder les identifiants existants, vérifier l’original et traduire intégralement chaque commentaire ; une synthèse ou une interprétation va uniquement dans `explanation`. Ajouter les nikoudot au texte local seulement lorsqu’ils ont été vérifiés. Pour la première montée de Chémot, alimenter progressivement les références d’Exode 1:1 à 1:17. Vérifier le JSON et exécuter `node --test tests/parasha.test.cjs tests/parasha-rashi-corpus.test.cjs`.

## Travail des agents

[AGENTS.md](AGENTS.md) renvoie à ce README, qui centralise les consignes du projet. Ne pas inventer de champs non pris en charge sans accord de développement. Toute évolution des consignes communes doit être documentée ici, plutôt que dupliquée dans plusieurs fichiers.

## Référentiel pédagogique des notions

Accessible depuis l’accueil dans [referentiel.html](referentiel.html), le référentiel commun est stocké dans `knowledge.json`. Il permet la recherche française ou hébraïque (sans distinction des accents ni des nikoudot), le filtrage par domaine, catégorie et corpus, la consultation des notions associées et la révision par cartes. Les aides visuelles sont facultatives. Une fiche peut être ouverte depuis un passage dans une fenêtre de dialogue qui conserve la position de lecture. Les liens des fiches vers les études ouvrent le passage concerné.

### Format et contribution

Le fichier JSON contient `version: 1`, `domains` (objets `id`, `label`) et `notions`. Chaque notion possède les champs suivants.

- `id` stable et unique, `hebrew` vocalisé, `french`, `domains` (identifiants de domaines) et `category` (libellé).
- `definition` et `explanation` (Markdown autorisé dans l’explication), `example` (facultatif).
- `sources` (objets `name`, `url`), `related` (identifiants d’autres notions) et `corpora` (noms des corpus ou traités).
- `references` facultatif, liste d’objets `course` (identifiant de parcours dans `bibliotheque.json`), `unit` et `passage` (identifiants existants). Ces références affichent automatiquement la fiche dans le passage correspondant.
- `visualAids` facultatif, liste d’objets conformes au format des aides visuelles décrit plus haut.

Exemple de structure d’une référence `{"course":"bikourim2","unit":"bikourim-2-4","passage":"p1"}`.

Avant d’ajouter une notion, rechercher son terme hébreu et français dans le référentiel. Compléter la fiche existante, ses sources et ses références lorsqu’elle convient. Conserver une seule fiche par notion et préciser les différences de contexte entre sources. Vérifier les sources originales et les droits de diffusion. Enrichir progressivement les fiches à partir des études réalisées, sans rechercher l’exhaustivité. Les agents de contenu peuvent modifier `knowledge.json` et ajouter des illustrations conformes aux règles ci-dessus.

La révision du référentiel utilise la clé locale `limoudme.knowledge.progress.v1`, distincte des progressions d’étude et des flashcards linguistiques. Les fichiers d’étude et leurs identifiants restent inchangés. Pour vérifier le parcours, ouvrir le référentiel depuis l’accueil, filtrer une notion, ouvrir une fiche liée depuis un passage, la fermer et poursuivre la lecture, puis effectuer une révision. Pour les auteurs, ouvrir leur référentiel depuis l’accueil et un lien d’auteur depuis une contribution.
