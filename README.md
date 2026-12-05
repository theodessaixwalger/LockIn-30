# LockIn 30

Application mobile de productivité et de discipline pour les 18-30 ans, construite autour de la méthode **3 + 1 + 1** :
chaque jour, **3** priorités au plus, **1** session de focus, **1** bilan. Le **Mode secours** aide à démarrer une tâche
qu'on repousse : on écrit la plus petite première action, puis on lance un minuteur de 5 minutes.

MVP iOS d'abord, compatible Android. Interface entièrement en français (tutoiement). Pas de backend, pas de compte,
pas de connexion nécessaire : toutes les données restent sur l'appareil, dans SQLite.

## Stack technique

| Domaine | Choix |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19, TypeScript strict |
| Navigation | Expo Router : pile racine avec gardes `Stack.Protected`, onglets `expo-router/js-tabs`, modales |
| Données | `expo-sqlite` : lectures synchrones, migrations versionnées (`PRAGMA user_version`), requêtes paramétrées |
| Style | NativeWind 4 (Tailwind 3.4), tokens dans `src/config/theme.json` ; ombres et dégradés en styles natifs `boxShadow` / `backgroundImage` (`src/lib/theme.ts`) |
| Design | Thème **Saas premium UI** du MCP Component Atlas, police Geist, sombre uniquement (variante `.pl-dark`) ; l'onboarding a son propre système, **DAYMARK** (voir plus bas) |
| Composants | PanelUI et react-native-reusables, fournis par le MCP Component Atlas ; Lucide pour les icônes |
| Animations | Reanimated 4 (entrées, anneaux, chiffres du minuteur ; dans l'onboarding : transitions d'écran, apparitions échelonnées, horloge des illustrations) |
| Effets | `expo-blur` (verre), `react-native-svg` (anneaux, lumière d'ambiance, illustrations 2,5D de l'onboarding) |
| Retours haptiques | `expo-haptics` (onboarding) |
| Sélecteurs | `@react-native-community/datetimepicker` (natif) |
| Tests | `node:test` exécuté avec `tsx`, dépôts testés sur `node:sqlite` en mémoire (aucune dépendance de test en plus) |

**Dépendance ajoutée pour l'onboarding DAYMARK** : `expo-haptics` (~58.0.8, installée avec `npx expo install`). Elle est
incluse dans Expo Go. Un development build compilé avant son ajout doit être recompilé pour vibrer ; sans recompilation,
l'onboarding fonctionne quand même, sans vibrations. Tout le reste (Reanimated, react-native-svg, expo-blur, le
sélecteur natif) était déjà installé.

## Installation

Prérequis : Node 22.13 ou plus récent (ou 24.3+), et l'app Expo Go à jour (SDK 58) sur le téléphone.

```bash
npm ci
npx expo start --go     # puis scanner le QR code avec l'appareil photo (iOS) ou Expo Go (Android)
```

Si Expo Go ne prend pas encore en charge le SDK 58 sur ton téléphone, il faut un development build
(`expo-dev-client` est installé) : `npx eas-cli build --profile development --platform ios`, puis `npx expo start`.

## Commandes de développement

| Commande | Rôle |
|---|---|
| `npx expo start --go` | Lance le serveur de développement pour Expo Go |
| `npx expo start` | Même chose pour un development build |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`) |
| `npm test` | Tests de la logique (dates, minuteur, règles des priorités, statistiques, réponses et reprise de l'onboarding) et des dépôts SQLite (migrations v1 → v2, enregistrement et reprise de l'onboarding, limite de 3, sessions, bilans) |
| `npx expo-doctor` | Santé du projet Expo (versions, configuration) |
| `npx expo export --platform ios --platform android` | Compile les bundles, utile pour vérifier une compilation complète |
| `node scripts/add-ui.js <composant>` | Ajoute un composant react-native-reusables (outil du template MCP) |

Après une modification de `src/config/theme.json` : `npx expo start --clear`.

## Architecture du projet

```
app/                          Routes Expo Router
  _layout.tsx                 SQLiteProvider + migrations, polices, splash, gardes (onboarding / app)
  onboarding.tsx              Onboarding DAYMARK, 6 étapes : accueil, objectif, obstacles, temps, rythme, engagement
  (tabs)/_layout.tsx          Onglets avec barre flottante en verre
  (tabs)/index.tsx            Aujourd'hui (tableau de bord)
  (tabs)/progress.tsx         Progrès (7 derniers jours)
  (tabs)/focus.tsx            Focus (réglage, session en cours, réussite)
  (tabs)/journal.tsx          Journal
  task/[id].tsx               Modale : créer (id = new) ou modifier une priorité
  rescue.tsx                  Modale : Mode secours
  review/[date].tsx           Modale : bilan d'un jour (création ou modification)
  settings.tsx                Modale : réglages
src/
  components/atlas/panelui/   Blocs PanelUI copiés par le MCP (card, countdown, radio-group…)
  components/ui/              RNR (button, text, icon, input, textarea, checkbox) + ring, glass, choice-chips, date-time-field
  components/layout/          Screen, Sheet (modales), GlassTabBar, AmbientBackground
  components/daymark/         Système DAYMARK de l'onboarding : fond, verre, CTA, mouvement, illustrations
  components/{dashboard,tasks,focus,progress,journal}/   Composants propres à chaque écran
  theme/daymark.ts            Tokens DAYMARK : couleurs, typographie, espacements, rayons, mouvement, surfaces
  database/database.ts        write() : écriture paramétrée + notification des écrans
  database/migrations.ts      Schéma versionné
  database/repositories/      profile, tasks, sessions, reviews : tout le SQL est ici
  database/repositories.test.ts  Les dépôts sur une base SQLite en mémoire (node:sqlite)
  services/                   Logique pure et testée : taskService, focusService, progressService, onboardingService
  hooks/use-query.ts          Lecture SQLite relue après chaque écriture
  hooks/use-today.ts          Jour local courant (minuit, retour au premier plan)
  features/onboarding/        Un fichier par étape, en-tête, mise en page, hook useOnboarding (état et SQLite)
  features/premium/access.ts  Droits de l'utilisateur, point d'entrée unique pour un futur PRO
  config/                     app.ts (identité de l'app), theme.json, fonts.ts
  constants/ · types/ · utils/dates.ts · lib/ (cn, theme)
```

**Gestion d'état.** Il n'y a pas de bibliothèque d'état : SQLite est la seule source de vérité. Les écrans lisent la base de
façon synchrone avec `useQuery(lecture, dépendances)`. Chaque écriture passe par `write()`, qui prévient les écrans :
ils relisent leurs données, ce qui garde toute l'app à jour sans état dupliqué.

**Minuteur fiable.** Une session enregistre son début, sa durée et ses pauses (`paused_at`, `paused_ms`). Le temps
restant est toujours recalculé à partir de ces horodatages, jamais en comptant des ticks : il reste juste après une mise
en arrière-plan ou un redémarrage. Une session arrivée à échéance est enregistrée comme terminée à son heure de fin
réelle, au lancement de l'app, au retour au premier plan ou quand le minuteur atteint zéro.

**Dates.** Les jours sont stockés en `AAAA-MM-JJ` au fuseau local. Les horodatages sont en millisecondes epoch. Tout
est affiché en `fr-FR`. Les calculs de jours passent par le calendrier, pas par des additions de 24 h : ils restent
justes lors des changements d'heure (testé).

## Onboarding DAYMARK

L'onboarding suit `Style.md` : six écrans, direction graphite, chrome et violet électrique, illustrations abstraites en
2,5D. Tout est construit dans le projet, sans MCP, sans bibliothèque de composants externe et sans image : le fond, le
verre et les illustrations sont dessinés en SVG et animés avec Reanimated.

| Écran | Contenu |
|---|---|
| 01 Accueil | Identité DAYMARK, `DisciplineOrb`, « Commencer mon parcours » |
| 02 Objectif | Un choix parmi cinq, CTA inactif tant que rien n'est choisi |
| 03 Obstacles | Deux au plus, compteur « N / 2 », message si l'on en coche un troisième |
| 04 Temps quotidien | Sélecteur horizontal 15 min, 30 min, 1 h, 2 h et plus ; aucune valeur par défaut |
| 05 Rythme | Matin 07:00, après-midi 13:00, soir 20:00, ou heure précise dans une feuille de verre (roue native 24 h sur iOS) |
| 06 Ton engagement | Récapitulatif des vraies réponses, méthode 3 + 1 + 1, `TransformationOrb`, « Construire ma discipline » |

**Enregistrement et reprise.** Chaque réponse et chaque changement d'étape sont écrits tout de suite dans SQLite
(`saveOnboardingProgress`, requête paramétrée). Au lancement, `useOnboarding` relit le profil, valide chaque valeur
(`parseAnswers` : codes inconnus ignorés, format `HH:MM` vérifié) et rouvre l'étape enregistrée, ou la première
question restée sans réponse avant elle (`resumeStep`). Le bouton retour de l'en-tête (et le retour Android) revient à
l'étape précédente sans rien perdre. Le dernier CTA enregistre `onboarding_completed` et `completed_at` en une seule
requête ; la garde de `app/_layout.tsx` ouvre alors le tableau de bord existant. Si l'écriture échoue, un message
s'affiche et l'onboarding reste ouvert. Aucun prénom n'est demandé. « Revoir l'introduction » (réglages) demande une
confirmation et ne supprime rien.

### Structure du système de design

```
src/theme/daymark.ts                Tokens : dm (couleurs), type (Display Large, Display Medium, Heading, Body,
                                    Caption, Eyebrow, Numeral), space, radius, motion, surfaces
src/components/daymark/
  background.tsx                    DaymarkBackground (une variante par écran, teinte du rythme choisi), AmbientGlow
  glass.tsx                         GlassSurface, GlassButton, GlassBottomSheet, GlassSelectionCard
  cta.tsx                           DaymarkCTA
  motion.tsx                        haptic, Reveal (Staggered Reveal), screenEnter / screenExit, useSelection, usePressScale
  illustrations/orbit.tsx           Moteur 2,5D : horloge, OrbitSystem, anneaux, billes, GlassSphere, halo, ombre
                                    portée (OrbShadow), particules, useAlignment (pose des anneaux)
  illustrations/orbs.tsx            DisciplineOrb (accueil, puis filigrane des écrans 02 à 05), TransformationOrb (écran
                                    06, qui prend le relais en vol)
  illustrations/method.tsx          PriorityObjects, FocusCore, ReflectionLoop (méthode 3 + 1 + 1)
src/features/onboarding/            header (logo, « 0X / 06 », progression, retour), layout (StepLayout, Footer),
                                    un fichier par écran, commitment-picker, use-onboarding
src/services/onboardingService.ts   Choix et libellés, validation, reprise, récapitulatif (testé)
```

Palette : noirs graphite `#08090D` à `#252833`, violet électrique `#9785FF`, lavande `#B9ABFF`, bleu-violet `#777CFF`,
aucun vert. Typographie : Geist, déjà embarquée.

Le fond (`DaymarkBackground`) superpose un dégradé vertical graphite (`#090A0F`, `#13151E`, `#0D0F16` : jamais un noir
uni), quatre lumières radiales très diffuses (violet, bleu-violet, lavande, blanc) et une couche de profondeur
(vignettage, reflet diagonal, ombre légère en bas, deux orbites à peine visibles). Sur chaque écran, les lumières sont
réparties du haut jusqu'au bas : aucune zone ne retombe au noir, même sous les cartes. Le fond reste en place d'un
écran à l'autre : seules ses lumières glissent vers la disposition du nouvel écran. L'ombre sous le CTA n'apparaît que
si le contenu défile sous lui. Le verre est une surface graphite translucide à bord lumineux ; le flou réel
(`expo-blur`) est réservé à la feuille, sur iOS.

### Illustrations

Le relief vient du dessin et des transformations, pas d'un moteur 3D :

- **Anneaux.** Chaque anneau est un cercle SVG : chrome (dégradé diagonal à bandes claires et sombres, arêtes
  sombres, filet spéculaire, reflets violets), verre (dégradé translucide, bords éclairés) ou plan de verre (disque).
  Il tourne dans son propre plan, puis ce plan est aplati (`scaleY`) et incliné (`rotate`) : la rotation reste en
  perspective.
- **Profondeur.** Chaque anneau est découpé en deux moitiés complémentaires : la moitié lointaine (haute dans le plan
  incliné) derrière la sphère, la moitié proche devant elle. Chaque moitié n'est dessinée qu'une fois : superposer la
  moitié avant à l'anneau entier doublait l'opacité du verre et faisait paraître l'anneau coupé aux jonctions.
- **Billes.** Une petite bille de chrome parcourt certains anneaux à son propre rythme. Sa position suit la perspective
  de l'anneau mais elle reste ronde, grossit un peu en avançant et passe derrière puis devant la sphère avec lui.
- **Sphère de verre.** Centre transparent qui laisse voir le cœur violet (il respire), bande sombre de réfraction près
  du bord, liseré blanc (effet Fresnel), reflet net d'une fenêtre à deux panneaux courbé sur la surface, point
  spéculaire, caustique interne, frange prismatique côté ombre (rose, bleu azur, violet).
- **Ombre portée** (`OrbShadow`). Aucun halo au sol : l'ombre de la sphère (plus claire au centre, où la lumière
  traverse le verre) et celle de chaque anneau, projetées par une lumière venue d'en haut à gauche, du côté des
  reflets ; le verre laisse passer une partie de la lumière, son ombre est plus claire que celle du chrome. L'ombre
  d'un anneau est l'image de son cercle par cette projection : une ellipse, dont la rotation et les axes viennent de
  la décomposition (SVD) d'une matrice 2 × 2 calculée depuis la pose réelle de l'anneau. Elle suit donc l'entrée et
  l'alignement des anneaux. L'ombre reste au sol quand l'orbe flotte, plus nette quand elle descend.
- **Ambiance.** Halo violet derrière l'objet, quelques particules.
- **Horloge unique.** Une seule valeur partagée (période de 120 s, fréquences entières) fait tourner les anneaux à des
  vitesses différentes, circuler les billes, respirer le cœur, flotter l'objet et scintiller les particules : la boucle
  n'a pas de saut. L'orbe du parcours et l'orbe finale partagent la même : elles se fondent l'une dans l'autre sans
  décalage.
- **Entrée.** Fondu, échelle de 0,9 à 1, et les anneaux pivotent depuis des inclinaisons dispersées jusqu'à leur
  place.
- **Une seule orbe, de l'écran 01 à l'écran 06.** L'orbe d'accueil n'appartient pas à l'écran 01 : `app/onboarding.tsx`
  la dessine sous les écrans (`JourneyOrb`), à la place que l'accueil lui réserve. Au toucher du CTA, elle s'illumine,
  puis quitte le sol (son ombre s'efface) et vole en 750 ms jusqu'à sa place de filigrane : en haut à droite, en partie
  hors cadre, un peu plus grande et très estompée (opacité 0,2), derrière le contenu des écrans 02 à 05. Au retour vers
  l'accueil, elle revient. À chaque étape, ses anneaux s'alignent d'un quart de plus (0, ¼, ½, ¾) vers le plan de
  l'orbe finale (champ `to` de `RingSpec`). En passant de l'écran 05 à l'écran 06, elle redescend en 750 ms à la place
  que l'écran 06 lui réserve et devient en chemin la `TransformationOrb`. Celle-ci, montée invisible dès l'écran 05 sur
  la même horloge, part de la pose du filigrane (champ `from` : anneaux alignés aux trois quarts, billes aux mêmes
  points) et prend le relais pendant la première moitié de la descente, quand l'orbe est encore pâle. Une fois posée,
  son ombre réapparaît, puis ses anneaux finissent de s'aligner et le plan de verre, seul élément ajouté, s'ouvre.
  Elle suit le défilement de l'écran 06 et disparaît sous l'en-tête comme le contenu ; au retour vers l'écran 05, elle
  remonte.
- **Méthode 3 + 1 + 1.** `PriorityObjects` : trois plaques isométriques (transformation SVG `scale(1 0.56) rotate(45)`)
  en métal poli, tranche métallique et reflet net en travers de la face, qui tombent l'une après l'autre ;
  `FocusCore` : tore de chrome dans une coque de verre, cœur lumineux et reflet de fenêtre ; `ReflectionLoop` : deux
  anneaux croisés, chrome et verre, autour d'une bille de chrome.

### Animations

- **Tokens `motion`** : micro 150 ms, petite transition 220 ms, apparition 380 ms, illustration 750 ms ; courbes
  contrôlées ; ressorts sans rebond.
- **Transitions d'écran** : fondu, décalage horizontal de 28 points dans le sens de la navigation (avant ou retour),
  échelle de 0,98 à 1, arrivée en ressort. Le fond continue, ses lumières glissent en 900 ms ; l'orbe vole en 750 ms
  de l'accueil au filigrane et du filigrane à l'orbe finale, et s'aligne en 1,4 s à chaque étape.
- **Staggered Reveal** (`Reveal`) : surtitre, titre, description puis cartes, 70 ms d'écart.
- **Sélection** : bord, surface, halo et coche animés (`useSelection`), compression au toucher (`usePressScale`).
  Vibrations légères : sélection, toucher, réussite, refus du troisième obstacle.
- **Sélecteur de durée** : taille et opacité selon la distance au centre, arrêt aimanté, une vibration par cran.
- **Écran 06** : titre à 100 ms ; l'orbe descend du filigrane et se pose vers 750 ms, puis ses anneaux finissent de
  s'aligner jusqu'à 2,15 s ; phrase à 700 ms, méthode à 900 ms, récapitulatif à 1,3 s ; le CTA devient actif à 1,7 s.
- **Réduire les animations** (réglage du système) : horloge des illustrations, dérive des lumières et flottement
  arrêtés, orbes posées directement dans leur alignement, orbe qui change de place dans un fondu au lieu de voler,
  apparitions en simple fondu, transitions sans déplacement, CTA de fin actif tout de suite.

## Structure de la base de données

Fichier `lockin30.db`, schéma version 2 (`src/database/migrations.ts`). `PRAGMA foreign_keys = ON` et WAL sont activés.

| Table | Colonnes | Contraintes |
|---|---|---|
| `user_profile` | id, name, main_goal, main_obstacles_json, daily_availability_minutes, planning_preference, planning_time (`HH:MM`), current_onboarding_step, onboarding_started, onboarding_completed, completed_at, created_at, updated_at | une seule ligne (`id = 1`) ; durée parmi 15, 30, 60, 120 ; préférence parmi `morning`, `afternoon`, `evening`, `custom` |
| `daily_tasks` | id, title, description, category, estimated_duration (minutes), task_date, completed, completed_at, created_at, updated_at | catégorie parmi `studies`, `work`, `personal`, `sport`, `other` ; index sur `task_date` ; 3 par jour au plus (règle vérifiée dans `taskService`) |
| `focus_sessions` | id, task_id, duration_seconds, started_at, ended_at, status, paused_at, paused_ms, rescue_action, created_at | `task_id` → `daily_tasks` (`ON DELETE SET NULL`) ; statut `active`, `completed` ou `cancelled` ; une seule session `active` (index unique partiel) |
| `daily_reviews` | id, review_date, accomplishment, improvement, mood, created_at, updated_at | une par jour (`review_date UNIQUE`) ; humeur facultative parmi `great`, `good`, `average`, `difficult` |

Les réponses de l'onboarding sont des codes stables (`studies`, `phone_overuse`…) ; leurs libellés vivent dans
`onboardingService.ts`. Les obstacles, deux au plus, sont un tableau JSON. `main_goal` et `planning_time` gardent
leur nom : le tableau de bord et les réglages les lisent déjà.

**Migration v2 (onboarding DAYMARK).** Ajoute les colonnes de l'onboarding, convertit les réponses de la v1 (des
libellés français) en codes, un libellé inconnu devenant `NULL`, déduit `planning_preference` de l'heure enregistrée,
marque l'onboarding comme commencé, reprend `updated_at` comme `completed_at` s'il était terminé, puis supprime
`main_obstacle` et `daily_availability`. Testée sur une base v1 remplie.

Pour faire évoluer le schéma, ajouter une entrée à la fin de `MIGRATIONS`, sans jamais modifier une migration publiée.

## Composants et ressources MCP utilisés

Tout vient du registre **Component Atlas** (MCP `atlas`). Le flux suivi est celui que le MCP prescrit pour une cible
mobile : `create_spec` (spec `lockin-30`), puis `get_template({ id: 'mobile-base', spec })`, puis la commande de scaffold.

- **Template `mobile-base`** : squelette Expo SDK 58, Expo Router, NativeWind, composants RNR `button`, `text`, `icon`,
  étapes d'onboarding (`StepHeader`, `StepFooter`, `Question`, remplacées depuis par l'onboarding DAYMARK, construit
  sans MCP), base des réglages, contrôles de build production dans `app.config.ts`, script `scripts/add-ui.js`.
- **Thème `saas-premium-ui/theme`** (bibliothèque « Saas premium UI ») : tout le design de l'app en vient, dans sa
  variante sombre (`.pl-dark`), la seule de l'app : page noire, cartes `#141417`, blocs en relief (`raised`,
  `dark-item`), pilules blanches, un seul accent bleu électrique (éclairci en `#5F84FF` pour le contraste du texte),
  halo bleu, titres d'affiche en Geist Black capitales, courbe « ios » des transitions. Les bordures translucides du
  thème sont aplaties en couleurs opaques (les tokens NativeWind n'acceptent que des hex). La structure des tokens
  (`theme.json` : couleurs, rayon, espacements) vient du template `mobile-base`.
- **Police Geist** (Vercel, OFL 1.1), celle que désigne le thème : cinq graisses embarquées, de 400 à 900.
- **Composants du thème recréés en React Native + NativeWind**, sans copier le code web de la bibliothèque (il vise le
  navigateur) : pilule blanche et bouton accent bleu (`Button`, variantes `default` et `accent`), contrôle segmenté
  (`SegmentedControl`), point de statut (`StatusDot`), cartes et cases rondes de la démo « habitudes » (`TaskCard`,
  `DayProgress`), cadran du minuteur sur bloc en relief de la démo « entraînement » (`FocusDial`), verre sombre (`Glass`),
  champs gravés (`Input`, `Textarea`).
- **Blocs PanelUI** (MIT) : `card`, `empty-state`, `countdown`, `badge`, `radio-group`, `field`, ainsi que
  leurs dépendances `label`, `separator`, `text`, `cn`, `refs` et `use-direction`. Une taille `xl` (grand minuteur) et
  une variante `inverse` (chiffres clairs sur bloc en relief) ont été ajoutées au `countdown`.
- **react-native-reusables** ajoutés avec `scripts/add-ui.js` : `input`, `textarea`, `checkbox`.
- **Recréés en React Native + NativeWind**, comme le MCP le demande pour les composants PanelUI dépendant d'Uniwind
  (hors de cette stack) : anneau de progression (SVG), panneau de verre (`expo-blur`), sélecteur de date et d'heure
  (natif), pastilles de choix (bâties sur le `RadioGroup` PanelUI).

Licences et mentions : `CREDITS.md`, `THIRD_PARTY_LICENSES.txt`, `assets/fonts/OFL.txt`. Origine du projet : `ATLAS.md`.

## Fonctionnalités

**Terminées** : onboarding DAYMARK en 6 écrans, enregistré à chaque réponse et repris à l'étape quittée, avec
possibilité de le revoir ; tableau de bord du jour ; priorités
(création, modification, validation, suppression confirmée, limite de 3 par jour) ; minuteur de focus (préréglages
15, 25 et 50 min ou durée personnalisée, pause, reprise, arrêt confirmé, session liée à une priorité ou non, écran de
réussite, où l'on peut cocher la priorité travaillée) ; statut 3 + 1 + 1 du jour sur l'accueil ; Mode secours,
accessible depuis l'accueil, chaque priorité et l'écran Focus ; Progrès sur 7 jours ; journal (création, modification, consultation) ; réglages ;
architecture d'accès prête pour un abonnement PRO.

**Reportées** : rappels et notifications (l'heure de planification est enregistrée mais ne déclenche rien), retours
haptiques hors de l'onboarding, vue des priorités des autres jours, export et réinitialisation des données, historique au-delà de 7 jours
(prévu pour PRO), icône et identifiant de bundle définitifs.

## Limites connues

- **Pas encore testé sur appareil** : le développement s'est fait sous Windows, sans simulateur iOS ni émulateur Android.
  TypeScript, les tests (logique et dépôts SQLite) et la compilation complète des bundles iOS et Android passent, et les
  parcours ont été rejoués dans un navigateur avec une configuration web temporaire, retirée depuis. Restent à vérifier
  sur iPhone : les confirmations (`Alert`), le sélecteur de date natif, le flou, les animations et les zones de sécurité
  (liste ci-dessous).
- **Onboarding DAYMARK, vérifié sans iPhone** : TypeScript, les 30 tests et l'export du bundle iOS passent. Le parcours
  complet a été rejoué dans Chrome sans interface (écran de 390 × 844 points, configuration web temporaire retirée
  depuis) : CTA inactifs puis actifs, limite de deux obstacles, reprise après rechargement, retour arrière, annulation
  de la feuille, récapitulatif, fin puis relance sur le tableau de bord. Le web ne montre pas les transitions d'écran
  (Reanimated n'y joue que ses animations prédéfinies : le changement d'écran y est sec), le flou de la feuille, les
  vibrations ni la roue native de l'heure. Les illustrations, les fonds, l'ombre portée, les vols de l'orbe et son
  alignement ont été contrôlés image par image dans ce même navigateur, pas sur iPhone : accueil ↔ filigrane (aller,
  retour, retour vers l'accueil après une reprise en cours de parcours) et filigrane ↔ orbe finale (posée au pixel près
  sur sa place, suivi du défilement, passage sous l'en-tête, retour, deuxième visite, reprise à l'écran 06), aussi avec
  Réduire les animations émulé. L'orbe reste animée derrière les écrans 02 à 05 ; sur les écrans 05 et 06, les deux
  orbes sont montées à la fois, l'une invisible, pour le relais. Sur iPhone, l'agrandissement du filigrane (environ
  × 1,1) étire une image déjà dessinée, et l'orbe de l'écran 06, hors de la zone qui défile, suit le défilement image
  par image : fluidité et netteté à vérifier sur appareil. Le bundle Android n'a pas été recompilé depuis.
- Heure précise : la roue iOS avance de 5 en 5 minutes (réglage du `DateTimeField` existant). Sur Android, un bouton
  ouvre le dialogue système en 24 h ; ce bouton garde le style du reste de l'app (icône bleue).
- La feuille de l'heure se ferme en touchant le voile, avec « Annuler » ou avec le retour Android, pas en la glissant
  vers le bas.
- L'onboarding porte le nom DAYMARK (logo, phrases en anglais voulues par `Style.md`) alors que l'app s'appelle
  toujours LockIn 30 (nom, tableau de bord, réglages) : choix à trancher.
- L'étape du prénom a disparu (`Style.md` n'en demande pas) : le tableau de bord affiche « BONJOUR. » sans prénom tant
  qu'il n'est pas saisi dans les réglages.
- Une priorité prévue pour un autre jour n'apparaît sur l'accueil que ce jour-là.
- La fin d'une session pendant que l'app est en arrière-plan n'est pas signalée (aucune notification) : elle est
  enregistrée au retour dans l'app.
- Android : la gestion du clavier dans les modales n'a pas été vérifiée sur un appareil.
- Le journal affiche tous les bilans dans une seule liste défilante, sans virtualisation : à remplacer par une
  `FlatList` au-delà de quelques centaines de bilans.
- Le web n'est pas pris en charge (`expo-sqlite` y demande une configuration propre).
- Le build EAS `production` est refusé tant que le bundle id `com.example.lockin30` et l'absence de `assets/icon.png`
  n'ont pas été corrigés. C'est voulu.
- `npm audit` signale 3 vulnérabilités modérées dans l'outillage d'Expo (`minimatch` via `@expo/fingerprint`), qui
  n'est pas embarqué dans l'app. La correction proposée rétrograderait Expo vers le SDK 52.

**À vérifier sur appareil** : dans l'onboarding, les transitions, le flou de la feuille, la roue de l'heure en 24 h,
les vibrations, le réglage Réduire les animations, les zones de sécurité (encoche, Dynamic Island, barre d'accueil), la
fluidité des illustrations (vols de l'orbe, filigrane et défilement de l'écran 06 compris) et la reprise à l'étape quittée après fermeture forcée ; l'onboarding terminé est conservé
après redémarrage ; 3 priorités sont créées et la 4e est
refusée ; on peut modifier, cocher et supprimer une priorité ; le minuteur démarre, se met en pause, reprend, s'arrête
et va au bout ; une session garde le bon temps après passage en arrière-plan et après fermeture de l'app ; le Mode
secours fonctionne ; les chiffres de Progrès correspondent aux données ; le journal est conservé ; « Revoir
l'introduction » fonctionne.

## Intégration future de RevenueCat

Le MVP n'a ni paiement, ni statut d'abonnement, ni achat simulé. Les droits passent par un seul point :
`useAccess()` dans `src/features/premium/access.ts`, qui renvoie `{ plan: 'free', historyDays: 7 }`. L'écran Progrès
en lit déjà `historyDays`.

Pour lancer LockIn 30 PRO (hypothèses : 4,99 €/mois, 29,99 €/an) :

1. Créer les deux abonnements dans App Store Connect et la Play Console. Dans RevenueCat, créer l'entitlement `pro` et
   une offering qui contient les deux.
2. `npx expo install react-native-purchases react-native-purchases-ui`. Les achats exigent un development build : ils
   ne fonctionnent pas dans Expo Go.
3. Mettre les clés **publiques** du SDK (`appl_…`, `goog_…`) dans `.env.local` (`EXPO_PUBLIC_REVENUECAT_IOS_KEY`,
   `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`), et dans les variables EAS pour les builds. Jamais de clé secrète `sk_`.
4. Configurer `Purchases` au démarrage (`app/_layout.tsx`). Dans `useAccess()`, renvoyer le plan `pro` et l'historique
   étendu quand `customerInfo.entitlements.active.pro` existe. Les écrans n'ont pas à changer.
5. Ajouter un paywall seulement devant les fonctionnalités PRO (historique étendu, statistiques avancées…), jamais
   devant le cœur gratuit : 3 priorités, focus, Mode secours, journal, progrès de la semaine. Il doit proposer
   « Restaurer les achats » et des liens vers les CGU et la politique de confidentialité.
6. Le template `mobile-base` du MCP contient un provider RevenueCat et un paywall prêts à l'emploi
   (`src/features/premium/provider.tsx`, `app/paywall.tsx`), retirés de ce MVP. On peut les reprendre comme point de
   départ.
