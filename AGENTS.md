# Consignes pour les agents — Limoud Me

Application statique destinée à l’étude personnelle, phrase par phrase. Le dépôt et le site sont publics ; ne jamais y enregistrer de données personnelles, photos d’éditions, secrets ni échanges privés.

## Avant toute contribution

- Lire le README et les fichiers JSON existants du domaine ; vérifier la page, le chapitre, les unités et les sources réelles.
- Respecter le catalogue générique `bibliotheque.json` et le format version 1. Réutiliser les identifiants existants, conserver les autres études et les champs inconnus. Ne pas réordonner les passages déjà étudiés sans nécessité : la reprise dépend aussi de leur position.
- Les agents de contenu ne modifient pas le lecteur HTML/JS pour ajouter des textes. Ajouter ou compléter les données et inscrire les nouveaux parcours dans le catalogue. Limiter les modifications à l'étude demandée.

## Méthode d'étude

- Texte original fidèle, vocalisé lorsque disponible et vérifié. Traduction française fidèle, phrase par phrase, sans omission silencieuse. Signaler les passages incomplets, illisibles ou restant à étudier ; ne pas les inventer.
- Michna : Bartenoura ; Guemara : Rachi, sauf autre commentaire demandé. Distinguer texte classique, traduction, commentaire classique et explications pédagogiques personnelles. Pour la Halakha, distinguer la règle, conditions, exceptions et divergences attestées. Pour le Tanya, ne pas reproduire de commentaire moderne protégé ; rédiger des explications indépendantes à partir des sources classiques.
- Expliquer le raisonnement, les rapprochements de versets, le vocabulaire difficile et les différents avis ; ajouter un exemple si utile. Ne pas présenter une piste personnelle comme une affirmation du texte ou une halakha tranchée.
- Donner une synthèse et un QCM cohérents. Pour la Guemara, enrichir si utile le corpus araméen indépendant avec expressions, vocabulaire, grammaire et syntaxe ; vérifier les doublons. Conserver les références et respecter les licences des versions utilisées, même pour des textes anciens.
- Préférer les intitulés hébreux pour les références de pages et chapitres lorsqu'ils sont appropriés (par exemple ב ע״ב), sans changer les identifiants techniques ASCII.

- Utiliser le Markdown avec mesure dans les traductions, explications, synthèses et QCM selon le README : gras pour les notions essentielles, listes, sous-titres ou tableaux courts pour clarifier les raisonnements. Conserver les textes originaux en texte brut ; ne jamais remplacer une traduction intégrale par une synthèse. Ne pas utiliser de HTML ni d'images Markdown.

## Aides visuelles

Pas d'images de décoration, ni de visuels systématiques. Si une situation concrète, un raisonnement, une comparaison ou une configuration spatiale gagne à être visualisée, utiliser le champ facultatif `visualAid` décrit dans le README. Préférer un tableau court pour comparer des cas et un schéma original simple pour une disposition ou un geste. Vérifier le sens de chaque flèche, libellé et mesure à partir du texte étudié. Ne jamais inventer un détail rituel. Prévoir un texte alternatif et une légende ; aucun lien d'image externe ni photo d'édition.

Pour la synthèse d'une unité, utiliser si pertinent `summaryVisualAids`, tableau facultatif d'objets au même format que `visualAid` (images SVG ou autres formats locaux autorisés, tableaux comparatifs, légendes individuelles et textes alternatifs). Les placer dans l'ordre pédagogique souhaité et réutiliser les fichiers existants lorsque possible. Conserver `summary` comme liste de chaînes et ne pas ajouter d'aides systématiquement. Ne pas modifier le lecteur pour alimenter ce champ ; voir le README.

## Contrôle et livraison

Vérifier le JSON, les identifiants, les champs obligatoires, les indices de QCM, les sources/licences, les liens du catalogue et les éventuels fichiers d'illustration. Relire le contenu et limiter le diff. Pour les modifications concurrentes, repartir du dernier fichier et ne jamais écraser le travail d'un autre agent. Ne pas ajouter de dépendance, backend ou architecture supplémentaire sans demande. Respecter les consignes de publication de l'utilisateur ; ne pas confondre commit et déploiement. Communiquer les liens, ce qui a changé et ce qui n'a pas pu être vérifié.
