# DAYMARK — MASTER DEVELOPMENT PROMPT
## Complete Mobile Application Implementation

Tu es un développeur mobile senior spécialisé en React Native, TypeScript, architecture applicative, SQLite, UX/UI premium et animations mobiles avancées.

Ta mission est de poursuivre le développement de **DAYMARK**, une application mobile de développement personnel centrée sur la discipline, la productivité, la concentration et la progression individuelle.

Tu dois transformer les spécifications fonctionnelles et graphiques ci-dessous en une véritable application mobile, fonctionnelle, cohérente, fluide et soignée dans ses moindres détails.

Il ne s'agit pas de produire une simple maquette.

Chaque écran, chaque bouton, chaque interaction et chaque élément de navigation doit fonctionner réellement.

---

# PARTIE 1 — CONTEXTE DU PROJET

## 1.1 Présentation de DAYMARK

DAYMARK est une application de développement personnel destinée à aider les utilisateurs à :

- Développer leur discipline.
- Améliorer leur productivité.
- Construire de meilleures habitudes.
- Réduire la procrastination.
- Se concentrer sur leurs objectifs.
- Suivre leur évolution.
- Prendre du recul sur leurs journées.

La philosophie de DAYMARK repose sur une idée :

**Small actions. Consistent progress.**

L'application doit donner envie à l'utilisateur de revenir quotidiennement, sans le culpabiliser lorsqu'il traverse une journée moins productive.

L'expérience doit être premium, motivante, immersive et particulièrement agréable à utiliser.

## 1.2 État actuel du projet

L'onboarding de DAYMARK comprend six écrans et a déjà été développé.

Il est considéré comme terminé et fonctionnel.

IMPORTANT :

- Ne reconstruis pas l'onboarding.
- Ne modifie pas son fonctionnement sans nécessité technique réelle.
- Ne supprime aucune fonctionnalité existante.
- Ne remplace pas les composants déjà fonctionnels.
- Réutilise les informations collectées pendant l'onboarding.
- Assure-toi que les nouveaux écrans récupèrent correctement le profil utilisateur existant.

L'objectif est maintenant de développer les écrans 07 à 12.

## 1.3 Environnement technique

Le projet repose sur React Native et TypeScript.

La persistance locale doit utiliser SQLite.

Avant toute modification :

1. Identifie si le projet utilise Expo ou React Native CLI.
2. Analyse le package.json.
3. Inspecte l'architecture existante.
4. Identifie le système de navigation.
5. Inspecte la configuration SQLite.
6. Examine les composants et styles déjà disponibles.
7. Analyse les tables et migrations existantes.
8. Identifie les bibliothèques d'animation installées.

Conserve impérativement l'environnement technique existant.

Ne réalise aucune migration technologique inutile.

Aucun backend distant n'est nécessaire pour les fonctionnalités décrites ici.

DAYMARK doit rester fonctionnel localement.

---

# PARTIE 2 — DIRECTION ARTISTIQUE GLOBALE

La direction artistique constitue une partie essentielle du produit.

Je ne veux pas d'une application de productivité classique avec des cartes grises et quelques boutons violets.

DAYMARK doit posséder une véritable identité visuelle.

## 2.1 Design System

### Palette

Fond principal :
- Deep Graphite.
- Noir bleuté profond.
- Surfaces graphite multicouches.

Couleurs secondaires :
- Charcoal.
- Cool Grey.
- Silver.
- Soft White.

Couleurs d'accent :
- Electric Violet.
- Lavender.
- Soft Purple.
- White Violet.

Les couleurs doivent être utilisées avec subtilité.

Le violet doit guider le regard, identifier les actions importantes et représenter la progression.

Évite les surfaces entièrement violettes.

### Matières

L'identité graphique doit s'appuyer sur trois matériaux :

1. Chrome / Liquid Metal.
2. Liquid Glass.
3. Glassmorphism.

Les surfaces doivent présenter :
- Transparences subtiles.
- Reflets lumineux.
- Bordures fines.
- Dégradés multicouches.
- Légers effets de profondeur.
- Ombres diffuses.
- Reflets argentés et lavande.

Le glassmorphism doit être utilisé intelligemment.

Ne transforme pas chaque élément de l'interface en carte translucide.

La lisibilité reste prioritaire.

## 2.2 Background

Le fond ne doit pas être un simple noir uniforme.

Créer un environnement Deep Graphite avec :
- Dégradés radiaux très diffus.
- Zones de lumière violette.
- Profondeur visuelle.
- Variations très subtiles de tonalité.
- Contrastes maîtrisés.

Le fond doit créer une ambiance premium sans distraire l'utilisateur.

Tous les écrans doivent partager le même langage visuel, tout en pouvant adapter l'intensité de leurs effets lumineux.

## 2.3 Typographie

Utiliser une typographie moderne et élégante.

Hiérarchie :
- Grands titres éditoriaux.
- Labels en capitales avec espacement.
- Valeurs numériques très lisibles.
- Textes secondaires gris froid.
- Chiffres de chronomètre monospaces.

Les textes doivent être parfaitement lisibles sur les différentes tailles d'écran.

Éviter de multiplier les tailles et les graisses sans raison.

## 2.4 Illustrations propriétaires

Plusieurs illustrations 3D doivent devenir des éléments identitaires de DAYMARK :

- DisciplineOrb : onboarding existant.
- ProgressCore : Dashboard et Progress.
- FocusCore : Focus Mode.
- ReflectionLoop : Daily Journal.
- RescueCore : Rescue Mode.

Chaque objet doit posséder sa propre identité.

Les illustrations peuvent être construites avec React Native SVG, gradients, formes vectorielles, superpositions, transforms et animations natives.

Privilégie les solutions compatibles avec le projet existant.

Ne crée pas une dépendance inutile à un moteur 3D complet.

Ne remplace pas les illustrations par des emojis ou de simples icônes.

Les objets doivent donner une véritable sensation de profondeur, de chrome, de verre et de lumière.

## 2.5 Motion Design

Les animations font partie de l'identité de DAYMARK.

Utiliser notamment :
- Staggered Reveal.
- Fade + Slide.
- Spring Transitions.
- Pressed Scale.
- Border Glow.
- Animated Progress Rings.
- Slow Orbital Rotation.
- Checkmark Reveal.
- Smooth Crossfade.
- Shared-style transitions lorsque possible.

Les animations doivent rester fluides, rapides et cohérentes.

Éviter les animations permanentes trop coûteuses.

Respecter Reduce Motion lorsque cette option est activée.

Utiliser les retours haptiques uniquement lorsqu'ils apportent une réelle valeur.

---

# PARTIE 3 — ÉCRAN 07 : TODAY DASHBOARD

## 3.1 Objectif

Le Dashboard est l'écran principal de DAYMARK.

Il doit permettre de comprendre sa journée en moins de cinq secondes.

L'utilisateur doit immédiatement voir :
- Ce qu'il doit accomplir.
- Sa progression.
- Son temps de concentration.
- Sa prochaine action.

Le Dashboard ne doit pas ressembler à un tableau de bord administratif.

## 3.2 Header

Créer un header éditorial minimaliste.

Contenu :
- Date du jour dynamique en français.
- Grand titre « Aujourd'hui. »
- Bouton paramètres.
- Phrase d'accompagnement variable selon l'heure.

Textes :
- Matin : « Une nouvelle journée commence. »
- Après-midi : « Continue de construire ton momentum. »
- Soir : « Chaque effort compte. »

Ne pas afficher de prénom : l'onboarding ne le demande pas.

## 3.3 Daily Momentum Card

Créer une grande carte sombre translucide.

Contenu :

À gauche :
- Label DAILY MOMENTUM.
- Compteur des priorités terminées.
- Texte « Priorités accomplies ».

À droite :
- Illustration ProgressCore.

En dessous :
- Temps total de concentration du jour.
- État du bilan quotidien.

Le ProgressCore comprend :
- Noyau sphérique en verre violet.
- Anneau externe chromé.
- Anneau interne de progression.
- Halo violet.
- Reflets irisés.
- Rotation orbitale extrêmement lente.

L'anneau évolue lorsqu'une priorité est terminée.

Lorsque la progression augmente :
- Le noyau devient plus lumineux.
- L'anneau se remplit.
- Une légère impulsion lumineuse apparaît.

La progression doit utiliser les données SQLite.

Si aucune priorité n'existe, afficher un état initial :
« Ta journée commence ici ».

Ne pas afficher de fausse progression.

## 3.4 Today's Priorities

C'est la fonctionnalité centrale du Dashboard.

Titre :
« Tes priorités »

Compteur :
0 / 3

L'utilisateur peut créer trois priorités maximum par journée.

Chaque carte contient :
- Numéro.
- Titre.
- Catégorie.
- Durée estimée, si renseignée.
- Indicateur de complétion.
- Action de modification.

États :

Non terminée :
- Fond graphite.
- Bordure fine.
- Cercle de validation discret.

Terminée :
- Fond légèrement violet.
- Cercle rempli.
- Icône check animée.
- Titre légèrement atténué.

Lorsqu'une priorité est validée :
1. Le cercle se remplit.
2. Le check apparaît.
3. Le compteur évolue.
4. Le ProgressCore se met à jour.
5. Les statistiques sont actualisées.

Aucun confetti.

État vide :

Titre :
« Rien de prévu pour le moment. »

Description :
« Choisis les trois actions qui feront avancer ta journée. »

CTA :
« Définir mes priorités »

Maximum trois priorités par jour, avec vérification métier et persistance.

## 3.5 Focus Session Card

Créer une carte graphite premium avec accent violet.

Titre :
FOCUS SESSION

Headline :
« Passe en mode concentration. »

Description :
« Accorde toute ton attention à ce qui compte. »

Afficher le temps de concentration total de la journée.

CTA :
« Commencer une session »

L'action ouvre le Focus Mode.

Ne pas placer le chronomètre directement sur le Dashboard.

## 3.6 Rescue Mode Card

Créer une carte compacte.

Titre :
« Difficile de commencer ? »

Description :
« Transforme ta tâche en une première action de cinq minutes. »

Icône Zap.

L'action ouvre Rescue Mode.

Cette carte doit rester facilement accessible sans concurrencer les priorités.

## 3.7 Daily Review Card

Titre :
« Ton bilan quotidien »

Description :
« Prends quelques minutes pour réfléchir. »

Afficher :
- À faire.
- Complété.

CTA vers Daily Journal.

Lorsque le bilan est sauvegardé :
- Icône check.
- Texte « Bilan terminé ».
- Animation subtile.

## 3.8 Personal Focus

Exploiter les données collectées pendant l'onboarding.

Afficher une phrase contextuelle selon l'objectif principal.

Exemples :
- Discipline : « Aujourd'hui, tiens les engagements que tu prends envers toi-même. »
- Productivité : « Concentre ton énergie sur les tâches importantes. »
- Procrastination : « Commence petit, mais commence maintenant. »
- Études : « Chaque session te rapproche de ton objectif. »
- Projet : « Fais avancer ton projet, une action à la fois. »

Utiliser des règles simples.

Aucune intelligence artificielle.

Les obstacles déclarés pendant l'onboarding peuvent également déclencher des suggestions contextuelles.

## 3.9 Bottom Navigation

Créer une Floating Glass Tab Bar avec quatre onglets :

- Today.
- Progress.
- Focus.
- Journal.

Propriétés :
- Surface graphite semi-transparente.
- Blur subtil.
- Bordure blanche discrète.
- Coins arrondis.
- Ombre douce.
- Indicateur actif violet.

L'onglet sélectionné possède :
- Icône violette.
- Texte violet.
- Légère surface éclairée.

Respecter les Safe Areas et ne pas masquer le contenu.

La navigation est masquée dans Focus Mode actif.

---

# PARTIE 4 — ÉCRAN 08 : CREATE PRIORITY

## 4.1 Objectif

Permettre de transformer une intention en priorité concrète.

L'écran doit être rapide et agréable.

Format : écran plein format, et non simple bottom sheet.

Titre :
« Qu'est-ce qui compte pour toi aujourd'hui ? »

Micro-copy :
MAKE IT HAPPEN

Description :
« Choisis une action importante et donne-lui la place qu'elle mérite. »

## 4.2 Header

Afficher :
- Bouton retour.
- DAYMARK / TODAY.
- NOUVELLE PRIORITÉ.
- Compteur des emplacements.

Exemple :
02 / 03 PRIORITIES

Créer trois indicateurs géométriques représentant les emplacements.

## 4.3 Nom de priorité

Champ obligatoire.

Label :
NOM DE LA PRIORITÉ

Placeholder :
« Exemple : Terminer mon projet de fin d'année »

Maximum 80 caractères.

Style :
- Fond graphite translucide.
- Bordure fine.
- Coins arrondis.
- Focus violet.
- Halo subtil.

## 4.4 Catégories

Proposer cinq catégories :

| Label | Valeur |
|---|---|
| Études | studies |
| Travail | work |
| Personnel | personal |
| Sport | sport |
| Autre | other |

Sélection unique et facultative.

Chaque catégorie possède :
- Icône.
- Label.
- État sélectionné.
- Animation Spring.
- Haptic léger.

Une catégorie non sélectionnée correspond à une valeur null.

## 4.5 Durée estimée

Proposer :
- 5 minutes.
- 15 minutes.
- 30 minutes.
- 45 minutes.
- 60 minutes.
- Personnalisée.

Sélection facultative.

L'option personnalisée ouvre un bottom sheet Liquid Glass.

Permettre de saisir une durée positive exprimée en minutes.

## 4.6 Description

Champ multiligne facultatif.

Maximum 240 caractères.

Le champ doit être replié par défaut.

Action :
« Ajouter une description ».

## 4.7 CTA

Bouton fixe au-dessus de la Safe Area.

Texte :
« Ajouter à ma journée »

États :
- Désactivé si titre vide.
- Violet lumineux si valide.
- Loading pendant sauvegarde.
- Checkmark après succès.

Après sauvegarde, retour automatique au Dashboard.

## 4.8 Modification et suppression

Réutiliser le même formulaire en mode édition.

Préremplir les champs avec les données existantes.

CTA :
« Enregistrer les modifications »

Ajouter une possibilité de suppression avec confirmation.

Ne jamais perdre une saisie si SQLite rencontre une erreur.

## 4.9 Règles métier

- Maximum trois priorités par jour.
- Titre obligatoire.
- Catégorie facultative.
- Durée facultative.
- Description facultative.
- Modification possible des priorités terminées.
- Conservation de la date initiale.
- Opérations transactionnelles lorsque nécessaire.

La limite de trois priorités doit être contrôlée dans le service métier, et non uniquement dans l'interface.

---

# PARTIE 5 — ÉCRAN 09 : FOCUS MODE

C'est l'expérience immersive principale de DAYMARK.

Elle doit donner l'impression de mettre le reste de sa journée en pause.

Quatre états :

1. Focus Setup.
2. Active Focus.
3. Focus Paused.
4. Focus Completed.

## 5.1 Focus Setup

Header :
DAYMARK / FOCUS

Titre :
Focus Mode

Eyebrow :
TIME TO FOCUS

Headline :
« Fais de la place à l'essentiel. »

Description :
« Une chose à la fois. Le reste peut attendre. »

Durée par défaut :
25 minutes.

Sélecteur :
- 15 min.
- 25 min.
- 50 min.
- Custom.

Durée personnalisée :
5 à 120 minutes.

Créer FocusCore.

Composition :
- Noyau central en verre violet.
- Sphère secondaire légèrement décalée.
- Deux anneaux chromés elliptiques.
- Anneau de progression.
- Reflets argentés et lavande.
- Halo volumétrique.

Afficher le temps au centre en chiffres monospaces.

## 5.2 Association d'une priorité

L'association est facultative.

Ouvrir un bottom sheet :

« Quelle priorité veux-tu travailler ? »

Afficher les priorités non terminées du jour.

Chaque ligne contient :
- Titre.
- Catégorie.
- Durée estimée.

Option :
« Session libre ».

## 5.3 Démarrage

CTA :
« Démarrer ma session »

Au toucher :
- Compression.
- Haptic léger.
- Activation lumineuse du noyau.
- Transition vers Active Focus.

## 5.4 Active Focus

Interface immersive.

Masquer la Bottom Navigation.

Header :
DAYMARK / DEEP WORK

État :
FOCUS ACTIVE

Afficher :
- Temps restant en grand.
- TIME REMAINING.
- FocusCore.
- Priorité associée.
- Durée initiale.

Si aucune priorité :
FREE FOCUS SESSION

Description :
« Concentre-toi sur ce qui compte pour toi. »

Contrôles :
- Mettre en pause.
- Terminer la session.

Le bouton Terminer doit être plus discret.

FocusCore :
- Rotation orbitale très lente.
- Halo lumineux.
- Anneau synchronisé avec le chronomètre.
- Progression violet vers lavande.

## 5.5 Focus Paused

Conserver la composition.

Modifier :
- Réduire luminosité du noyau.
- Arrêter la rotation orbitale.
- Atténuer le halo.
- Figer le timer.

Label :
SESSION PAUSED

Message :
« Prends ton temps. »

« Ta progression est sauvegardée. Reprends quand tu es prêt. »

CTA :
« Reprendre ma session »

Secondaire :
« Terminer la session »

## 5.6 Focus Completed

Afficher :

SESSION COMPLETED

« Bien joué. Tu as tenu ton focus. »

FOCUS TIME

Durée réelle accomplie.

Afficher :
- Durée réelle.
- Priorité associée.
- Heure de début.
- Heure de fin.

Réutiliser FocusCore avec :
- Alignement des anneaux.
- Noyau lumineux.
- Pulse lumineux.
- Check central.

CTA principal :
« Retour à ma journée »

CTA secondaire :
« Nouvelle session »

## 5.7 Terminaison anticipée

Lorsqu'une session est terminée avant son échéance, ouvrir un bottom sheet :

« Tu souhaites terminer ? »

Proposer :

**Terminer et enregistrer**

Enregistrer la durée réelle comme session completed.

**Annuler la session**

Statut cancelled.

Ne jamais comptabiliser une session annulée dans les statistiques de concentration.

## 5.8 Fiabilité du chronomètre

C'est une contrainte technique fondamentale.

Ne jamais utiliser setInterval comme source de vérité.

Calculer le temps avec les timestamps réels.

Champs principaux :
- started_at.
- paused_at.
- accumulated_paused_seconds.
- planned_duration_seconds.
- actual_duration_seconds.
- ended_at.
- status.

Le timer doit :
- Continuer lorsque l'application passe en arrière-plan.
- Restaurer une session après fermeture.
- Restaurer une session en pause.
- Détecter une session arrivée à échéance.
- Finaliser automatiquement une session arrivée à échéance.

setInterval peut uniquement rafraîchir l'affichage.

Ne pas dépendre de l'exécution continue de JavaScript.

Ne pas promettre de notification ou de son de fin lorsque l'application est fermée.

Seules les sessions completed sont comptabilisées.

---

# PARTIE 6 — ÉCRAN 10 : PROGRESS

## 6.1 Objectif

Permettre à l'utilisateur de constater son évolution personnelle.

Promesse :
Your progress is built one day at a time.

Ne jamais présenter une mauvaise journée comme un échec.

## 6.2 Header

Label :
YOUR JOURNEY

Titre :
« Ta progression. »

Ajouter un accès calendrier.

Segmented control :
- 7 jours.
- 30 jours.
- Tout.

Les données sont immédiatement recalculées lors du changement de période.

Tout correspond à l'intégralité de l'historique disponible.

## 6.3 ProgressCore

Objet central de l'écran.

Créer un noyau en verre violet avec trois anneaux chromés concentriques.

Chaque anneau représente une dimension.

**Priorities**

Taux de réalisation des priorités.

**Focus**

Fréquence des journées avec au moins une session de concentration terminée.

**Review**

Fréquence des journées avec un bilan enregistré.

Les indicateurs restent distincts.

Ne pas fabriquer de score global artificiel.

Si aucune donnée :
- Anneaux vides.
- Message expliquant que la progression commence avec les premières actions.

## 6.4 Key Statistics

Deux cartes principales :

Carte 1 :
- Nombre de priorités terminées.
- Sur la période sélectionnée.

Carte 2 :
- Temps de concentration cumulé.

Formater correctement les durées.

Exemples :
85 minutes = 1 h 25.
45 minutes = 45 min.

## 6.5 Consistency Calendar

Créer un calendrier de régularité.

Vues :
- 7 derniers jours.
- 30 jours.
- Historique complet par mois.

États visuels :

| Situation | Apparence |
|---|---|
| Aucune activité | Cercle graphite |
| Activité enregistrée | Violet sombre |
| Toutes les priorités terminées | Lavande lumineuse |
| Jour sélectionné | Contour violet électrique |

Une journée active doit correspondre à une véritable action enregistrée.

Ne jamais considérer une simple ouverture de l'application comme une activité.

Au toucher, afficher :
- Priorités accomplies.
- Temps de concentration.
- Statut du bilan.
- Accès au journal de cette journée.

Ne pas créer de système de streak punitif.

## 6.6 Focus Activity

Créer un graphique vertical présentant le temps de concentration quotidien.

Vues :
- 7 jours : une barre par jour.
- 30 jours : une barre par jour.
- Tout : regroupement par semaine ou par mois selon le volume.

Design :
- Barres arrondies.
- Gradient violet vers lavande.
- Axe minimal.
- Labels de dates.
- Valeurs accessibles au toucher.

Animation verticale progressive.

Si aucune session :
« Ton premier moment de focus commence ici. »

CTA :
« Lancer une session »

## 6.7 Daily Reviews

Afficher :
- Nombre de bilans enregistrés.
- Date du dernier bilan.
- Aperçu du dernier texte enregistré.

Ne pas afficher de contenu fictif.

Ouvrir le Journal depuis cette section.

## 6.8 Calculs et règles statistiques

Toutes les statistiques proviennent des vraies données.

Taux de réalisation :

Nombre de priorités terminées / nombre de priorités créées × 100.

Si aucune priorité : afficher « — ».

Jours avec focus :

Nombre de jours comportant au moins une session completed / nombre de jours écoulés de la période.

Jours avec bilan :

Nombre de jours comportant un bilan enregistré / nombre de jours écoulés de la période.

Ne pas inclure la journée en cours dans le dénominateur des fréquences Focus et Review tant qu'elle n'est pas terminée.

Jours actifs :

Au moins une priorité terminée, une session de concentration terminée ou un bilan enregistré.

Temps de concentration :

Additionner les durées réelles des sessions completed uniquement.

Les sessions cancelled sont exclues.

Les sessions Rescue completed peuvent être intégrées au temps total de concentration à travers une agrégation commune, mais ne doivent jamais être comptabilisées deux fois.

Périodes :
- 7 jours : sept derniers jours calendaires, aujourd'hui inclus.
- 30 jours : trente derniers jours calendaires, aujourd'hui inclus.
- Tout : depuis la première utilisation jusqu'à aujourd'hui.

Respecter le calendrier et le fuseau horaire local.

---

# PARTIE 7 — ÉCRAN 11 : DAILY JOURNAL

## 7.1 Philosophie

Le Journal est l'espace personnel de l'utilisateur.

Promesse :
Take a moment. Reflect. Grow.

Il doit être calme, introspectif et éditorial.

Il ne doit pas ressembler à un simple bloc-notes.

Trois objectifs :
- Valoriser les efforts de la journée.
- Identifier ce qui peut être amélioré.
- Garder une trace de son évolution.

## 7.2 Composition générale

Trois zones :

1. Today's Reflection.
2. Daily Review.
3. History.

Header :

YOUR PERSONAL SPACE

Titre :
« Ton journal. »

Carte principale :

TODAY'S REFLECTION

« Prends un moment pour toi. »

« Chaque journée a quelque chose à t'apprendre. »

BILAN DU JOUR

À compléter / Complété.

CTA :
« Écrire mon bilan »

## 7.3 ReflectionLoop

Créer une illustration propriétaire.

Concept :
Une forme géométrique circulaire qui revient sur elle-même.

Symbolisme :
Réflexion, apprentissage et amélioration continue.

Composition :
- Forme principale chromée.
- Forme translucide secondaire.
- Reflets violets.
- Noyau lumineux.
- Profondeur par superposition.

Animation lente et discrète.

L'illustration reste secondaire par rapport au texte.

## 7.4 Daily Review Editor

Ouvrir un écran dédié.

Deux questions principales.

**Question 01 — Accomplishments**

01 / LOOK BACK

« Qu'as-tu accompli aujourd'hui ? »

Description :
« Prends le temps de reconnaître ce que tu as réussi à faire, même les petites choses. »

Placeholder :
« Aujourd'hui, je suis fier d'avoir... »

**Question 02 — Improvements**

02 / LOOK FORWARD

« Que pourrais-tu améliorer demain ? »

Description :
« Identifie une petite chose que tu aimerais faire différemment. »

Placeholder :
« Demain, je pourrais... »

Les deux champs sont obligatoires pour considérer le bilan comme complet.

Ils doivent rester modifiables.

## 7.5 Mood Selector

Question :
« Comment s'est passée ta journée ? »

Quatre choix :

| Humeur | Valeur |
|---|---|
| Géniale | great |
| Bonne | good |
| Moyenne | average |
| Difficile | difficult |

Humeur facultative.

Présenter quatre éléments horizontaux avec icônes élégantes.

Éviter les emojis enfantins.

## 7.6 Expérience de rédaction

Ne pas créer de petits champs rectangulaires traditionnels.

Les espaces de rédaction doivent être grands.

Style :
- Graphite profond.
- Bordures fines.
- Coins généreux.
- Texte blanc cassé.
- Placeholder gris froid.
- Focus violet électrique.

Sur iOS :
- Gestion correcte du clavier.
- Scroll automatique au champ actif.
- Bouton de fermeture du clavier.
- Sauvegarde toujours accessible.
- Aucun champ masqué.

Créer une sauvegarde automatique avec debounce.

Conserver également une sauvegarde explicite.

## 7.7 History

Afficher les réflexions précédentes en ordre chronologique inversé.

Chaque entrée contient :
- Date.
- Aperçu de la première réponse.
- Humeur facultative.
- Indication de modification.
- Accès au détail.

Toucher une entrée :
- Ouvrir la réflexion complète.
- Permettre sa modification.
- Permettre de revenir à l'historique.

Prévoir un filtre mensuel simple.

État vide :

« Ton histoire commence ici. »

« Chaque réflexion est une nouvelle occasion de mieux te comprendre. »

CTA :
« Écrire mon premier bilan »

## 7.8 Règles métier

Réutiliser la table daily_reviews.

Champs :
- id.
- review_date.
- accomplishment.
- improvement.
- mood.
- created_at.
- updated_at.

Ajouter un statut de brouillon / complété si nécessaire pour distinguer les saisies non terminées des bilans validés.

Une seule entrée par jour.

Une réflexion vide ne doit jamais être comptabilisée comme bilan complet.

Si l'utilisateur quitte avant validation :
- Conserver le brouillon.
- Restaurer le texte à la réouverture.

Seul un bilan explicitement enregistré et complet contribue aux statistiques Progress.

---

# PARTIE 8 — ÉCRAN 12 : RESCUE MODE

## 8.1 Philosophie

Rescue Mode aide l'utilisateur lorsqu'il sait ce qu'il doit faire mais n'arrive pas à commencer.

Promesse :
Stop overthinking. Start doing.

Objectif :
Transformer une tâche intimidante en une première action réalisable en cinq minutes.

Aucune IA.

Aucun coaching artificiel.

## 8.2 Les quatre étapes

1. Identify.
2. Simplify.
3. Start.
4. Success.

## 8.3 Identify

Header :
DAYMARK / RESCUE MODE

Eyebrow :
STEP 01 / IDENTIFY

Titre :
« Tu repousses quelque chose ? »

Description :
« Pas besoin de tout accomplir maintenant. Identifions simplement ce qui te bloque. »

Afficher :
- Priorités non terminées du jour.
- Possibilité de choisir une tâche libre.

CTA :
« Débloquer ma tâche »

Une tâche libre ne doit jamais être automatiquement ajoutée aux trois priorités quotidiennes.

## 8.4 Simplify

Eyebrow :
STEP 02 / SIMPLIFY

Titre :
« Quel est le plus petit pas possible ? »

Description :
« Oublie le résultat final. Concentre-toi uniquement sur la première action. »

Afficher la tâche sélectionnée.

Champ :
MA PREMIÈRE ACTION

Placeholder :
« Exemple : ouvrir mon document et écrire les trois premières lignes... »

Maximum 180 caractères.

Proposer des suggestions simples selon la catégorie.

| Catégorie | Suggestion |
|---|---|
| Études | Ouvrir le cours et lire deux pages |
| Travail | Ouvrir le document et commencer l'introduction |
| Personnel | Ranger uniquement mon bureau |
| Sport | Préparer mes affaires de sport |
| Projet | Ouvrir mon projet et avancer cinq minutes |

Suggestions prédéfinies.

Aucune intelligence artificielle.

CTA :
« Je suis prêt à commencer »

Empêcher la progression si l'action est vide.

## 8.5 Start — Five-Minute Focus

Créer un écran immersif.

Header :
DAYMARK / RESCUE

Labels :
LET'S GO
JUST FIVE MINUTES

Titre :
« Commence maintenant. »

Timer :
05:00

Afficher :
- RescueCore.
- Première action.
- Tâche initiale.
- Barre ou anneau de progression.

RescueCore :
- Noyau chromé.
- Deux anneaux concentriques.
- Halo violet plus intense.
- Particules convergeant vers le noyau.
- Effet de lumière concentré.

Au lancement :
1. Alignement des anneaux.
2. Activation lumineuse du noyau.
3. Démarrage du chronomètre.
4. Apparition des contrôles.

Utiliser le système de timestamps commun à Focus Mode.

La session dure cinq minutes.

Prévoir pause, reprise et restauration.

## 8.6 Success — First Step Completed

À la fin :

FIRST STEP COMPLETED

Titre :
« Tu as commencé. C'est ce qui compte. »

Description :
« Tu as dépassé le moment le plus difficile : celui où il fallait se lancer. »

Afficher :
- Temps réellement accompli.
- Action réalisée.
- Tâche initiale.

Animation :
- Anneaux stabilisés.
- Pulse du noyau.
- Check central.
- Lumière diffuse.

Deux possibilités.

**Continuer à avancer**

Ouvrir Focus Mode avec la tâche associée.

Proposer 15, 25 ou 50 minutes.

**Retour à ma journée**

Revenir au Dashboard.

Ne jamais marquer automatiquement la priorité initiale comme terminée.

## 8.7 Règles particulières

- Aucune priorité : proposer une tâche libre.
- Priorité terminée : permettre une tâche libre ou une autre priorité.
- Tâche libre : ne pas créer de priorité automatiquement.
- Action vide : empêcher le démarrage.
- Timer interrompu : proposer reprise ou annulation.
- Application en arrière-plan : calcul par timestamps.
- Application fermée : restauration correcte.
- Temps terminé : ouvrir l'écran de réussite.

Si l'utilisateur quitte avant cinq minutes :
- Ne pas déclarer l'action accomplie.
- Conserver l'état utile.
- Proposer de reprendre ou annuler.

## 8.8 Stockage

Créer ou adapter rescue_sessions.

Champs :
- id.
- task_id nullable.
- original_task_title.
- first_action.
- planned_duration_seconds.
- actual_duration_seconds.
- started_at.
- completed_at.
- status.
- created_at.

Statuts :
- draft.
- running.
- paused.
- completed.
- cancelled.

Ne pas confondre Rescue et les priorités terminées.

Les sessions Rescue terminées peuvent contribuer au temps de concentration global, à condition d'être intégrées une seule fois dans le système de statistiques.

Réutiliser le service de chronométrage existant.

Ne pas développer un second moteur de timer.

---

# PARTIE 9 — ARCHITECTURE TECHNIQUE GLOBALE

## 9.1 Principe

L'architecture doit être cohérente.

Les écrans ne doivent pas effectuer chacun leurs propres requêtes SQLite.

Séparer :
- UI.
- Composants.
- Hooks.
- Services.
- Repositories.
- Types.
- Base de données.

Respecter les conventions déjà présentes dans le projet.

## 9.2 Tables principales

Réutiliser les tables déjà existantes.

### user_profile

Profil issu de l'onboarding.

Ne pas perdre les données déjà enregistrées.

### daily_tasks

Priorités quotidiennes.

Champs minimaux :
- id.
- title.
- description.
- category.
- estimated_duration.
- task_date.
- completed.
- completed_at.
- created_at.
- updated_at.

### focus_sessions

Sessions de concentration.

Champs minimaux :
- id.
- task_id.
- planned_duration_seconds.
- actual_duration_seconds.
- started_at.
- paused_at.
- accumulated_paused_seconds.
- ended_at.
- status.
- created_at.
- updated_at.

### daily_reviews

Bilans quotidiens.

Champs :
- id.
- review_date.
- accomplishment.
- improvement.
- mood.
- created_at.
- updated_at.

Prévoir le statut du bilan afin de différencier brouillon et validation complète.

### rescue_sessions

Sessions Rescue.

Utiliser les champs définis dans la section Rescue Mode.

## 9.3 Migrations SQLite

Examiner les tables et migrations avant toute modification.

Ne jamais supprimer ou réinitialiser une base contenant des données.

Créer des migrations incrémentales.

Ajouter des index sur les colonnes utilisées pour les recherches par date.

Utiliser des requêtes paramétrées.

Gérer correctement les contraintes et les transactions.

Éviter les duplications d'enregistrements.

## 9.4 Services

Créer ou adapter les services centraux :

- dashboardService.
- taskService.
- focusService.
- focusTimerService.
- progressService.
- journalService.
- rescueService.

Chaque service doit contenir sa logique métier.

Les composants ne doivent pas devenir responsables des calculs SQL.

## 9.5 Hooks

Utiliser des hooks spécialisés pour centraliser l'état et les interactions.

Exemples :
- useDailyDashboard.
- usePriorityForm.
- useFocusSession.
- useFocusTimer.
- useProgress.
- useDailyReview.
- useRescueSession.

Ne pas multiplier les hooks contenant la même logique.

## 9.6 Synchronisation

Lorsqu'une priorité est terminée :
- Mettre à jour Dashboard.
- Mettre à jour Progress.

Lorsqu'une session de focus est terminée :
- Actualiser Dashboard.
- Actualiser Progress.

Lorsqu'un bilan est validé :
- Actualiser Dashboard.
- Actualiser Progress.
- Actualiser Journal.

Lorsqu'une session Rescue est terminée :
- Mettre à jour son historique.
- Actualiser les statistiques concernées.
- Ne pas valider automatiquement la tâche initiale.

Toutes ces mises à jour doivent fonctionner après navigation et retour au premier plan.

---

# PARTIE 10 — NAVIGATION

La navigation principale possède quatre onglets :

1. Today.
2. Progress.
3. Focus.
4. Journal.

Les écrans secondaires doivent être intégrés au système de navigation existant.

Créer ou adapter :
- Création de priorité.
- Modification de priorité.
- Focus Setup.
- Focus Active.
- Focus Paused.
- Focus Completed.
- Daily Review Editor.
- Détail d'une réflexion.
- Rescue Identify.
- Rescue Simplify.
- Rescue Timer.
- Rescue Success.
- Settings si déjà prévu.

Respecter les transitions et la gestion du retour.

La session Focus doit pouvoir continuer même si l'utilisateur navigue vers un autre écran ou quitte temporairement l'application.

La tab bar doit être masquée lorsque l'immersion est nécessaire.

---

# PARTIE 11 — RESPONSIVE ET QUALITÉ

L'application doit fonctionner sur plusieurs tailles d'iPhone.

Vérifier :
- Petits écrans.
- Écrans standards.
- Grands écrans.
- Dynamic Island.
- Safe Areas.
- Clavier ouvert.
- Contenus scrollables.
- Boutons fixes.
- Orientation portrait.

Aucun texte ne doit être tronqué involontairement.

Aucun CTA ne doit être inaccessible.

Les animations ne doivent pas ralentir la navigation.

Limiter les surfaces blur coûteuses.

Les illustrations doivent garder leurs proportions.

## Accessibilité

Prévoir :
- Contrastes suffisants.
- Labels accessibles.
- Zones tactiles adaptées.
- Reduce Motion.
- États compréhensibles sans animation.
- Navigation prévisible.

---

# PARTIE 12 — RÈGLES ABSOLUES DE DÉVELOPPEMENT

Ces règles doivent être respectées sur l'ensemble du projet.

1. Aucun contenu fictif ne doit être affiché comme une vraie donnée.
2. Ne jamais préremplir de fausses priorités.
3. Ne jamais hardcoder des statistiques.
4. Ne jamais simuler une sauvegarde SQLite.
5. Ne jamais créer une navigation factice.
6. Ne jamais laisser un bouton sans action.
7. Ne jamais dupliquer les calculs des statistiques.
8. Ne jamais créer plusieurs moteurs de chronométrage indépendants.
9. Ne jamais réinitialiser les données utilisateur.
10. Ne jamais casser l'onboarding existant.
11. Ne pas introduire d'intelligence artificielle.
12. Ne pas ajouter de backend distant.
13. Ne pas introduire une bibliothèque graphique simplement pour remplacer une fonction déjà disponible.
14. Ne pas utiliser de MCP externe ou de dépendance au système de design Process.
15. Ne pas multiplier les dépendances.
16. Ne pas laisser de données ou états de démonstration dans la version finale.
17. Gérer les erreurs SQLite de manière explicite.
18. Respecter les dates et le fuseau horaire local.

En cas d'erreur, afficher un message compréhensible et préserver les données déjà saisies.

---

# PARTIE 13 — ORDRE D'IMPLÉMENTATION

Tu dois développer les fonctionnalités dans l'ordre suivant.

## PHASE 1 — Dashboard et Navigation

Implémenter :
- Navigation principale.
- Today Dashboard.
- Header.
- Daily Momentum.
- ProgressCore.
- Liste des priorités.
- Focus Session Card.
- Rescue Mode Card.
- Daily Review Card.
- Personal Focus.

Vérifier le lien avec le profil onboarding.

## PHASE 2 — Create Priority

Implémenter :
- Création.
- Modification.
- Suppression.
- Catégories.
- Durées.
- Description.
- Limite des trois priorités.
- Gestion du clavier.
- Actualisation du Dashboard.

## PHASE 3 — Focus Mode

Implémenter :
- Setup.
- Sélection des durées.
- Association aux tâches.
- Timer.
- Pause.
- Reprise.
- Terminaison anticipée.
- Annulation.
- Completed.
- Persistance et restauration.

Tester le chronomètre en quittant l'application et en la relançant.

## PHASE 4 — Progress

Implémenter :
- Sélecteur de période.
- ProgressCore.
- Statistiques.
- Calendrier.
- Détails d'une journée.
- Graphique Focus Activity.
- Daily Reviews.

Vérifier les formules avec de véritables données.

## PHASE 5 — Daily Journal

Implémenter :
- Écran principal.
- ReflectionLoop.
- Éditeur.
- Questions.
- Humeur.
- Autosave.
- Brouillons.
- Historique.
- Modification.
- Liaison avec Progress.

## PHASE 6 — Rescue Mode

Implémenter :
- Identify.
- Simplify.
- Suggestions contextuelles.
- RescueCore.
- Timer de cinq minutes.
- Pause et reprise.
- Restauration.
- Success.
- Continuation en Focus Mode.

---

# PARTIE 14 — MÉTHODE DE TRAVAIL

Avant de développer, réalise un audit du projet.

Identifie :
- Architecture actuelle.
- Routes.
- Composants réutilisables.
- Base SQLite.
- Modèles de données.
- Écrans existants.
- Dépendances.
- Design System actuel.

Puis établis un plan d'intégration adapté.

IMPORTANT :

Ne t'arrête pas après avoir fourni un plan.

Tu dois ensuite procéder à l'implémentation réelle.

Travaille de manière progressive.

Après chaque phase :
- Vérifie les erreurs TypeScript.
- Vérifie les imports.
- Vérifie les routes.
- Vérifie les migrations.
- Vérifie les interactions.
- Vérifie les sauvegardes.
- Corrige les problèmes rencontrés.

Ne reporte pas les fonctionnalités essentielles à une étape fictive.

Si un élément est techniquement impossible avec l'architecture actuelle, explique précisément pourquoi et propose une implémentation compatible.

Ne remplace jamais une fonctionnalité demandée par une simple simulation visuelle.

---

# PARTIE 15 — CRITÈRES DE LIVRAISON FINALE

DAYMARK doit être considéré comme terminé lorsque :

### Fonctionnalités

- Dashboard fonctionnel.
- Navigation opérationnelle.
- Trois priorités maximum par jour.
- Création, modification et suppression fonctionnelles.
- Focus Mode opérationnel.
- Timer fiable.
- Progress calculé correctement.
- Calendrier interactif.
- Journal fonctionnel.
- Sauvegarde des brouillons.
- Historique des réflexions.
- Rescue Mode opérationnel.
- Restauration des sessions.
- Persistance SQLite.

### Design

- Identité Dark Graphite respectée.
- Electric Violet et Lavender cohérents.
- Liquid Glass maîtrisé.
- Chrome 3D travaillé.
- Illustrations propriétaires.
- Animations fluides.
- Hiérarchie visuelle cohérente.
- Responsive mobile.
- Safe Areas respectées.

### Qualité

- Aucun bouton inactif.
- Aucune donnée fictive.
- Aucune erreur critique.
- Aucun conflit de navigation.
- Aucune perte de données.
- Aucune statistique incohérente.
- Aucun chronomètre qui perd du temps.
- Aucun problème bloquant de TypeScript.

À la fin, fournis un compte rendu comprenant :

1. Les fonctionnalités réellement développées.
2. Les écrans créés ou modifiés.
3. Les composants créés.
4. Les services et repositories.
5. Les modifications SQLite et migrations.
6. Les dépendances ajoutées et leur justification.
7. Les tests exécutés et leurs résultats.
8. Les éventuels problèmes restant à résoudre.

**OBJECTIF FINAL**

Construire une application DAYMARK véritablement fonctionnelle et premium.

Je veux une application où le design, les interactions, les données et l'expérience utilisateur forment un ensemble cohérent.

Ne cherche pas simplement à reproduire des écrans.

Construis un véritable produit mobile, fiable et agréable à utiliser quotidiennement.

**DAYMARK — Small actions. Consistent progress.**