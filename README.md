# DAYMARK

Application mobile de productivité et de discipline pour les 18-30 ans, construite autour de la méthode **3 + 1 + 1** :
chaque jour, **3** priorités au plus, **1** session de focus, **1** bilan. **Rescue Mode** aide à démarrer une tâche
qu'on repousse : on écrit la plus petite première action, puis on lance cinq minutes.

Le nom affiché est DAYMARK. Les identifiants techniques restent ceux du projet d'origine (slug `lockin-30`, scheme
`lockin30`, base `lockin30.db`) : les données déjà enregistrées sont conservées.

MVP iOS d'abord, compatible Android. Interface en français (tutoiement), avec quelques surtitres en anglais voulus par
la direction artistique. Pas de backend ni de compte : toutes les données restent sur l'appareil, dans SQLite. L'accès
passe par DAYMARK Premium (essai de 7 jours accordé par les stores, puis abonnement ou Lifetime), géré par RevenueCat :
une connexion sert à l'achat et à la vérification de l'accès (voir « Monétisation »).

## Stack technique

| Domaine | Choix |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19, TypeScript strict |
| Navigation | Expo Router : pile racine avec gardes `Stack.Protected`, onglets `expo-router/js-tabs`, modales |
| Données | `expo-sqlite` : lectures synchrones, migrations versionnées (`PRAGMA user_version`), requêtes paramétrées |
| Style | Styles natifs (`StyleSheet`, `boxShadow`, `backgroundImage`) sur les tokens DAYMARK (`src/theme/daymark.ts`) ; NativeWind 4 ne sert plus qu'aux réglages, sur les couleurs DAYMARK de `src/config/theme.json` |
| Design | Système **DAYMARK** (`Style.md` pour l'onboarding, `Dashboard.md` pour les écrans 07 à 12) : graphite, chrome et violet électrique, police Geist, sombre uniquement |
| Composants | Composants DAYMARK du projet (`src/components/daymark/`) ; quelques blocs PanelUI et react-native-reusables restent dans les réglages ; Lucide pour les icônes |
| Animations | Reanimated 4 : transitions, apparitions échelonnées, illustrations 2,5D sur une horloge unique, minuteur, graphique |
| Effets | `expo-blur` (verre, feuilles), `react-native-svg` (anneaux, illustrations, lumière d'ambiance, coches) |
| Retours haptiques | `expo-haptics`, seulement là où ils sont utiles (sélection, validation, fin de session) |
| Sélecteurs | `@react-native-community/datetimepicker` (natif) |
| Achats | `react-native-purchases` (RevenueCat) : abonnements et Lifetime, paywall DAYMARK maison, sans `react-native-purchases-ui` |
| Tests | `node:test` exécuté avec `tsx`, dépôts testés sur `node:sqlite` en mémoire (aucune dépendance de test en plus) |

**Dépendances.** Les écrans 07 à 12 n'en ajoutent aucune ; `@rn-primitives/checkbox`, devenue inutile, a été retirée.
`expo-haptics` (~58.0.8) avait été ajoutée pour l'onboarding : elle est incluse dans Expo Go. Un development build
compilé avant son ajout doit être recompilé pour vibrer ; sans recompilation, l'app fonctionne, sans vibrations.

## Installation

Prérequis : Node 22.13 ou plus récent (ou 24.3+), et l'app Expo Go à jour (SDK 58) sur le téléphone.

```bash
npm ci
npx expo start --go     # puis scanner le QR code avec l'appareil photo (iOS) ou Expo Go (Android)
```

Si Expo Go ne prend pas encore en charge le SDK 58 sur ton téléphone, il faut un development build
(`expo-dev-client` est installé) : `npx eas-cli build --profile development --platform ios`, puis `npx expo start`.

Après l'onboarding, l'app s'arrête au paywall tant qu'aucun droit Premium n'est actif. Pour développer : copier
`.env.example` en `.env` et y mettre la clé **Test Store** de RevenueCat (`test_…`), qui permet des achats simulés dans
Expo Go comme dans un development build (voir « Monétisation › Tester un achat »). Sans clé, le paywall l'indique.
Pour travailler sur les autres écrans sans passer par un achat : `EXPO_PUBLIC_DEV_UNLOCK_PREMIUM=1` dans `.env`, puis
relancer `npx expo start --clear`. Cet interrupteur n'agit qu'en développement (`__DEV__`), jamais dans un build release.

## Commandes de développement

| Commande | Rôle |
|---|---|
| `npx expo start --go` | Lance le serveur de développement pour Expo Go |
| `npx expo start` | Même chose pour un development build |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`) |
| `npm test` | Tests de la logique (dates, minuteur, priorités, statistiques de Progress, journal, Rescue, phrases de Today, onboarding, monétisation) et des dépôts SQLite (migrations v1 → v2 → v3, onboarding, limite de 3, sessions et fin anticipée, bilans brouillons ou complétés, Rescue) |
| `npx expo-doctor` | Santé du projet Expo (versions, configuration) |
| `npx expo export --platform ios --platform android` | Compile les bundles, utile pour vérifier une compilation complète |
| `node scripts/add-ui.js <composant>` | Ajoute un composant react-native-reusables (outil du template MCP) |

Après une modification de `src/config/theme.json` : `npx expo start --clear`.

## Architecture du projet

```
app/                          Routes Expo Router
  _layout.tsx                 SQLiteProvider + migrations, RevenueCat, polices, splash, gardes (onboarding / paywall / app), fin des sessions échues
  onboarding.tsx              Onboarding DAYMARK, 6 étapes : accueil, objectif, obstacles, temps, rythme, engagement
  paywall.tsx                 Paywall, seul écran ouvert sans droit Premium actif
  offers.tsx                  Modale : les offres, pour un abonné (rappel de fin d'essai)
  (tabs)/_layout.tsx          Onglets Today, Progress, Focus, Journal : un seul fond DAYMARK, barre de verre flottante
  (tabs)/index.tsx            07 Today
  (tabs)/progress.tsx         10 Progress
  (tabs)/focus.tsx            09 Focus Mode (réglage, session, pause, fin)
  (tabs)/journal.tsx          11 Daily Journal
  task/[id].tsx               08 Create Priority (id = new) ou modification d'une priorité, écran poussé
  review/[date].tsx           11 Éditeur du bilan d'un jour, écran poussé
  rescue.tsx                  12 Rescue Mode, écran poussé
  settings.tsx                Modale : réglages
src/
  components/daymark/         Système DAYMARK : fond, verre, CTA, champ, contrôles, écrans, mouvement, illustrations
  components/{dashboard,tasks,focus,progress,journal}/   Composants propres à chaque écran
  components/layout/          GlassTabBar, Sheet (modale des réglages)
  components/atlas/panelui/   Blocs PanelUI restants (radio-group, field…), utilisés par les réglages
  components/ui/              RNR text et icon, DateTimeField (réglages)
  theme/daymark.ts            Tokens DAYMARK : couleurs, typographie, espacements, rayons, mouvement, surfaces
  database/database.ts        write() : écriture paramétrée + notification des écrans
  database/migrations.ts      Schéma versionné
  database/repositories/      profile, tasks, sessions, reviews, rescue : tout le SQL est ici
  database/repositories.test.ts  Les dépôts sur une base SQLite en mémoire (node:sqlite)
  services/                   Logique pure et testée : task, focus, progress, journal, rescue, dashboard, onboarding, premium ; analytics
  hooks/                      use-query, use-today, use-autosave, use-focus-timer, et un hook par écran (état, actions, erreurs)
  features/onboarding/        Un fichier par étape, en-tête, mise en page, hook useOnboarding (état et SQLite)
  features/premium/           SubscriptionProvider (SDK RevenueCat), paywall, rappel de fin d'essai, section Abonnement
  config/                     app.ts (identité de l'app), theme.json, fonts.ts
  constants/ · types/ · utils/dates.ts · lib/ (cn, theme)
```

**Gestion d'état.** Il n'y a pas de bibliothèque d'état : SQLite est la seule source de vérité. Les écrans lisent la base de
façon synchrone avec `useQuery(lecture, dépendances)`. Chaque écriture passe par `write()`, qui prévient les écrans :
ils relisent leurs données, ce qui garde toute l'app à jour sans état dupliqué.

**Minuteur fiable.** Une session enregistre son début, sa durée prévue et ses pauses (`paused_at`, `paused_ms`). Le
temps restant est toujours recalculé à partir de ces horodatages, jamais en comptant des ticks : il reste juste après
une mise en arrière-plan ou un redémarrage. Une session arrivée à échéance est enregistrée comme terminée à son heure
de fin réelle, au lancement de l'app, au retour au premier plan ou quand le minuteur atteint zéro. Focus Mode et Rescue
Mode partagent ce minuteur : un Rescue est une session de focus de cinq minutes, liée à sa ligne `rescue_sessions`, et
son temps n'est compté qu'une fois.

**Dates.** Les jours sont stockés en `AAAA-MM-JJ` au fuseau local. Les horodatages sont en millisecondes epoch. Tout
est affiché en `fr-FR`. Les calculs de jours passent par le calendrier, pas par des additions de 24 h : ils restent
justes lors des changements d'heure (testé).

## Écrans 07 à 12

Ils prolongent l'onboarding avec les mêmes composants (`src/components/daymark/`) et reprennent les textes de
`Dashboard.md`.

| Écran | Contenu |
|---|---|
| 07 Today | Date, « Aujourd'hui. », phrase selon le moment de la journée ; Daily Momentum (priorités accomplies, ProgressCore, temps de focus, bilan) ; les 3 priorités (coche animée, modification) ou leur état vide ; carte Focus (« Voir ma session » si une session tourne) ; Rescue ; bilan du jour ; Personal Focus, tiré des réponses de l'onboarding |
| 08 Create Priority | Plein écran : nom (80 caractères), catégorie et durée facultatives (5 à 60 min, ou personnalisée), description repliée (240 caractères) ; toujours pour aujourd'hui, 3 au plus ; CTA en chargement puis succès ; suppression confirmée |
| 09 Focus Mode | 15, 25, 50 min ou de 5 à 120 ; priorité associée ou session libre ; FocusCore (rotation, pause, alignement final) ; pause, reprise ; « Terminer et enregistrer » (temps réel, à partir d'une minute) ou annulation ; écran de fin ; barre d'onglets masquée pendant la session |
| 10 Progress | 7 jours, 30 jours ou tout ; ProgressCore à trois anneaux (priorités terminées, jours avec focus, jours avec bilan), sans score global ; calendrier de régularité et détail d'un jour ; graphique Focus Activity (par jour, semaine ou mois) ; bilans |
| 11 Daily Journal | Bilan du jour ; historique filtrable par mois (brouillon, humeur, « Modifié le ») ; éditeur à deux questions et humeur facultative, sauvegarde automatique et enregistrement explicite |
| 12 Rescue Mode | Identify (priorité non terminée ou tâche libre), Simplify (première action, suggestion selon la catégorie), Start (RescueCore, cinq minutes), Success (temps réel, « Continuer à avancer » en 15, 25 ou 50 min) |

**Règles communes.**

- Un seul calcul des statistiques (`progressService`, que Today utilise aussi), un seul minuteur (`focusService`).
- Toute écriture passe par `write()` : un changement fait dans un écran apparaît aussitôt dans les autres.
- Une erreur SQLite affiche un message et garde la saisie.
- Un seul fond derrière les onglets ; les illustrations s'arrêtent quand leur onglet n'est pas affiché.
- Réduire les animations : illustrations immobiles, apparitions en simple fondu, lancement du Rescue sans attente.
- Clavier : sur iOS, chaque champ a une barre (« OK » et l'action principale de l'écran) et le défilement amène le champ
  actif en vue ; sur Android, l'écran se réduit au-dessus du clavier.

**Arbitrages.**

- Progress : le jour en cours ne compte dans les fréquences que s'il est déjà acquis (jamais pénalisant, jamais plus de
  100 %). Seuls les bilans complétés comptent ; les sessions comptent pour leur durée réelle.
- Focus : une fin anticipée avant une minute ne peut qu'être annulée. Quitter l'écran ne met pas la session en pause.
- Journal : la sauvegarde automatique (environ 800 ms après la dernière frappe, à la fermeture et au passage en
  arrière-plan) n'écrit qu'un brouillon ; seul « Enregistrer mon bilan », avec les deux réponses, le rend complet. Un
  brouillon vidé disparaît. Le détail d'une réflexion est l'éditeur prérempli.
- Rescue : quitter l'écran pendant les cinq minutes les met en pause (on n'est jamais déclaré « accompli » sans y avoir
  été) ; le passage en arrière-plan, non. La priorité n'est jamais cochée et une tâche libre n'est jamais ajoutée aux
  priorités. Une session Focus en cours empêche de lancer un Rescue.
- Les cartes de priorité n'ont pas de raccourci Focus ni Rescue : on associe une priorité depuis la feuille du Focus ou
  l'étape Identify.
- Le prénom n'est plus demandé ni affiché ; la colonne reste en base.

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
requête ; la garde de `app/_layout.tsx` ouvre alors Today. Si l'écriture échoue, un message
s'affiche et l'onboarding reste ouvert. Aucun prénom n'est demandé. « Revoir l'introduction » (réglages) demande une
confirmation et ne supprime rien.

### Structure du système de design

```
src/theme/daymark.ts                Tokens : dm (couleurs), type (Display Large, Display Medium, Heading, Body,
                                    Caption, Eyebrow, Numeral), space, radius, motion, surfaces
src/components/daymark/
  background.tsx                    DaymarkBackground (une variante par écran, teinte du rythme choisi), AmbientGlow
  glass.tsx                         GlassSurface, GlassButton, GlassBottomSheet, GlassSelectionCard
  cta.tsx                           DaymarkCTA (états chargement et succès)
  field.tsx · controls.tsx          DaymarkField (barre du clavier iOS) ; Chip, Segmented, TextButton, StatusPill, StatusBadge
  screen.tsx · minutes-sheet.tsx    DaymarkScreen, ScreenHeader, TabScreen, Footer ; feuille de durée personnalisée
  check.tsx                         CheckReveal (coche qui se trace)
  motion.tsx                        haptic, Reveal (Staggered Reveal), screenEnter / screenExit, useSelection, usePressScale
  illustrations/orbit.tsx           Moteur 2,5D : horloge, OrbitSystem, anneaux, billes, GlassSphere, halo, ombre
                                    portée (OrbShadow), particules, useAlignment (pose des anneaux)
  illustrations/orbs.tsx            DisciplineOrb (accueil, puis filigrane des écrans 02 à 05), TransformationOrb (écran
                                    06, qui prend le relais en vol)
  illustrations/method.tsx          PriorityObjects, FocusPillar, ReflectionLoop (méthode 3 + 1 + 1)
  illustrations/cores.tsx           ProgressCore (Today, Progress), FocusCore (Focus Mode), RescueCore (Rescue Mode)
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
  `FocusPillar` : tore de chrome dans une coque de verre, cœur lumineux et reflet de fenêtre ; `ReflectionLoop` : deux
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

Fichier `lockin30.db`, schéma version 3 (`src/database/migrations.ts`). `PRAGMA foreign_keys = ON` et WAL sont activés.

| Table | Colonnes | Contraintes |
|---|---|---|
| `user_profile` | id, name, main_goal, main_obstacles_json, daily_availability_minutes, planning_preference, planning_time (`HH:MM`), current_onboarding_step, onboarding_started, onboarding_completed, completed_at, created_at, updated_at | une seule ligne (`id = 1`) ; durée parmi 15, 30, 60, 120 ; préférence parmi `morning`, `afternoon`, `evening`, `custom` |
| `daily_tasks` | id, title, description, category, estimated_duration (minutes), task_date, completed, completed_at, created_at, updated_at | catégorie facultative parmi `studies`, `work`, `personal`, `sport`, `other` ; durée facultative ; index sur `task_date` ; 3 par jour au plus (vérifié dans la transaction d'écriture) |
| `focus_sessions` | id, task_id, duration_seconds (prévue), actual_duration_seconds, started_at, ended_at, status, paused_at, paused_ms, rescue_action, created_at, updated_at | `task_id` → `daily_tasks` (`ON DELETE SET NULL`) ; statut `active`, `completed` ou `cancelled` ; une seule session `active` (index unique partiel) |
| `daily_reviews` | id, review_date, accomplishment, improvement, mood, status, created_at, updated_at | une par jour (`review_date UNIQUE`) ; humeur facultative parmi `great`, `good`, `average`, `difficult` ; statut `draft` ou `completed` |
| `rescue_sessions` | id, task_id, original_task_title, first_action, focus_session_id, planned_duration_seconds, actual_duration_seconds, started_at, completed_at, status, created_at, updated_at | `task_id` → `daily_tasks` (`ON DELETE SET NULL`), `focus_session_id` → `focus_sessions` (minuteur) ; statut `draft`, `running`, `paused`, `completed` ou `cancelled` ; un seul Rescue ouvert (index unique partiel) |

Les réponses de l'onboarding sont des codes stables (`studies`, `phone_overuse`…) ; leurs libellés vivent dans
`onboardingService.ts`. Les obstacles, deux au plus, sont un tableau JSON.

**Migration v2 (onboarding DAYMARK).** Ajoute les colonnes de l'onboarding, convertit les réponses de la v1 (des
libellés français) en codes, un libellé inconnu devenant `NULL`, déduit `planning_preference` de l'heure enregistrée,
marque l'onboarding comme commencé, reprend `updated_at` comme `completed_at` s'il était terminé, puis supprime
`main_obstacle` et `daily_availability`. Testée sur une base v1 remplie.

**Migration v3 (écrans 07 à 12).** Reconstruit `daily_tasks` pour rendre la catégorie et la durée facultatives (procédure
de SQLite : clés étrangères désactivées le temps de la migration, `foreign_key_check` dans la transaction). Ajoute aux
sessions `actual_duration_seconds` (la durée prévue pour les sessions déjà terminées) et `updated_at`, aux bilans
`status` (complété si les deux réponses sont écrites, brouillon sinon), puis crée `rescue_sessions`. Rien n'est
supprimé. Testée sur une base v2 remplie ; une contrainte violée annule toute la migration.

Pour faire évoluer le schéma, ajouter une entrée à la fin de `MIGRATIONS`, sans jamais modifier une migration publiée.

## Composants et ressources MCP utilisés

Le projet est parti du registre **Component Atlas** (MCP `atlas`) : spec `lockin-30`, template `mobile-base`, thème
`saas-premium-ui/theme`. Depuis DAYMARK, les écrans n'utilisent plus le MCP ni son thème : le design est construit dans
le projet. Il en reste :

- **Template `mobile-base`** : squelette Expo SDK 58, Expo Router, NativeWind, composants RNR `text` et `icon`,
  contrôles de build production dans `app.config.ts`, script `scripts/add-ui.js`.
- **Police Geist** (Vercel, OFL 1.1), celle que désignait le thème : cinq graisses embarquées, de 400 à 900.
- **Blocs PanelUI** (MIT), dans les réglages : `radio-group`, `field`, et leurs dépendances `label`, `separator`, `text`,
  `cn`, `refs` et `use-direction`.
- **Sélecteur de date et d'heure** (`DateTimeField`, natif), dans les réglages.

Licences et mentions : `CREDITS.md`, `THIRD_PARTY_LICENSES.txt`, `assets/fonts/OFL.txt`. Origine du projet : `ATLAS.md`.

## Fonctionnalités

**Terminées** : onboarding DAYMARK en 6 écrans, enregistré à chaque réponse et repris à l'étape quittée, avec
possibilité de le revoir ; écrans 07 à 12 (Today, Create Priority, Focus Mode, Progress, Daily Journal, Rescue Mode) ;
réglages ; monétisation Premium (paywall, essai, Lifetime, restauration, rappel de fin d'essai, section Abonnement),
dont la configuration des stores et de RevenueCat reste à faire (voir « Monétisation »).

**Reportées** : rappels et notifications (l'heure de planification est enregistrée mais ne déclenche rien, et la fin
d'une session n'est pas notifiée), export et réinitialisation des données, icône et identifiant de bundle définitifs.

## Limites connues

- **Monétisation, vérifiée sans appareil ni clé RevenueCat** : TypeScript, les 58 tests (dont la logique Premium :
  statuts, formules, essai, textes, erreurs, rappel, cycle de vie) et l'export des bundles iOS et Android passent. Le
  paywall, la bannière et la section Abonnement n'ont jamais été affichés, et aucun achat, même simulé, n'a été joué :
  produits, offering et clés restent à créer (« Monétisation »).
- **Pas testé sur appareil** : le développement se fait sous Windows, sans simulateur iOS ni émulateur Android. Pour
  les écrans 07 à 12, TypeScript, les 49 tests (logique et dépôts SQLite) et l'export du bundle iOS passent ; aucun
  parcours n'a été rejoué, ni sur appareil ni dans un navigateur, et le bundle Android n'a pas été recompilé. Liste des
  vérifications ci-dessous.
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
- La fin d'une session pendant que l'app est en arrière-plan n'est pas signalée (aucune notification) : elle est
  enregistrée au retour dans l'app.
- Après une fermeture forcée, une session Focus ou un Rescue arrivé à échéance est bien enregistré et compté, mais
  l'écran de fin (ou de réussite) n'apparaît pas : il ne s'affiche que si l'écran était ouvert à l'échéance ou au
  retour au premier plan.
- Un brouillon de Rescue reste ouvert jusqu'à son lancement ou son abandon (« Abandonner ce Rescue ») ; Today propose
  de le reprendre.
- Le journal affiche tous les bilans dans une seule liste défilante, sans virtualisation : à remplacer par une
  `FlatList` au-delà de quelques centaines de bilans.
- Le web n'est pas pris en charge (`expo-sqlite` y demande une configuration propre).
- Le build EAS `production` est refusé tant que le bundle id `com.example.lockin30` et l'absence de `assets/icon.png`
  n'ont pas été corrigés. C'est voulu.
- `npm audit` signale 3 vulnérabilités modérées dans l'outillage d'Expo (`minimatch` via `@expo/fingerprint`), qui
  n'est pas embarqué dans l'app. La correction proposée rétrograderait Expo vers le SDK 52.

**À vérifier sur iPhone** (Expo Go SDK 58 ou development build) :

- minuteur de Focus et de Rescue après un passage en arrière-plan, un verrouillage et une fermeture forcée (temps juste,
  session terminée à la bonne heure, comptée une seule fois) ;
- Rescue : quitter l'écran pendant les cinq minutes les met en pause ; reprise et annulation ; sur Android, le bouton
  retour revient de Simplify à Identify ;
- clavier : éditeur du bilan (défilement jusqu'au champ actif, barre « OK » et « Enregistrer mon bilan », rien de
  masqué), Create Priority, tâche libre du Rescue, feuilles de durée ;
- barre d'onglets masquée pendant une session Focus, puis réaffichée ;
- Réduire les animations : illustrations immobiles, lancement du Rescue immédiat ;
- zones de sécurité (encoche, Dynamic Island, barre d'accueil) sous les en-têtes et au-dessus de la barre d'onglets ;
- fluidité des illustrations (ProgressCore, FocusCore, RescueCore, ReflectionLoop), du graphique et des changements
  d'onglet ;
- retours haptiques et confirmations (`Alert`) ;
- onboarding : transitions, flou de la feuille, roue de l'heure en 24 h, reprise à l'étape quittée après fermeture
  forcée, « Revoir l'introduction ».

## Monétisation (RevenueCat)

Modèle « payant après essai » (`Paywall.md`, prix revus depuis) : pas de version gratuite. Après l'onboarding, puis dès
que le droit Premium n'est plus actif, le paywall est le seul écran ouvert. L'expiration ne touche jamais SQLite : tout
est conservé et revient avec l'accès.

| Formule | Produit (stores et RevenueCat) | Type | Prix | Essai |
|---|---|---|---|---|
| Mensuel | `daymark_premium_monthly` | abonnement auto-renouvelable | 5,99 € / mois | 7 jours gratuits |
| Annuel | `daymark_premium_yearly` | abonnement auto-renouvelable | 34,99 € / an | 7 jours gratuits |
| Lifetime, prix de lancement | `daymark_premium_lifetime_launch` | achat non consommable | 59,99 €, 100 premiers | aucun |
| Lifetime | `daymark_premium_lifetime` | achat non consommable | 79,99 € | aucun |

Entitlement `premium` (les quatre produits), offering `default` marquée « current », packages Monthly, Annual et Lifetime.
Les prix vivent dans les stores : l'app n'en écrit aucun, elle affiche ceux que le store renvoie.

**Fonctionnement.**

- **Source de vérité** : l'entitlement `premium` actif de RevenueCat (`customerInfo.entitlements.active`), rien d'autre.
  Aucun droit n'est enregistré en local. Utilisateur RevenueCat anonyme (l'app n'a pas de compte) : sur un nouvel
  appareil ou après réinstallation, « Restaurer les achats » rattache les achats du compte store.
- **Code** : `src/services/premiumService.ts` (statut, formules, essai, textes, erreurs, rappel ; logique pure testée) ;
  `src/features/premium/subscription.tsx` (SDK : configuration unique, droits relus au lancement, au retour au premier
  plan, après un achat ou une restauration, à l'heure d'expiration et à chaque changement signalé par le SDK) ;
  `paywall.tsx`, `trial-reminder.tsx`, `subscription-section.tsx` ; routes `app/paywall.tsx` et `app/offers.tsx` ;
  gardes dans `app/_layout.tsx`.
- **Essai** : jamais promis sans le store. iOS : `checkTrialOrIntroductoryPriceEligibility` ; éligibilité inconnue, prix
  normal affiché. Android : Google Play ne renvoie l'offre d'essai qu'aux utilisateurs qui y ont droit. Non éligible :
  « Continuer avec l'annuel / le mensuel » et le prix normal.
- **Hors ligne** : le SDK répond avec son cache. Une erreur réseau ne retire jamais un accès déjà vérifié ; un premier
  lancement sans réseau ni cache affiche « Impossible de vérifier ton accès » avec Réessayer, jamais une expiration.
- **Rappel de fin d'essai** : bannière sur Today dans les 24 dernières heures, fermable, sans notification.
- **Analytics** : `src/services/analytics.ts` (console en développement, rien en production : à brancher sur un outil le
  jour venu). Renouvellement, résiliation et expiration ne sont vus qu'app ouverte : pour un suivi complet, utiliser
  les webhooks ou intégrations de RevenueCat.

### Variables d'environnement

| Variable | Où la renseigner | Valeur |
|---|---|---|
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | `.env` en développement (modèle : `.env.example`) ; variables d'environnement EAS, environnement `production`, pour les builds | développement : clé Test Store `test_…` ; production : clé publique App Store `appl_…` |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | idem | développement : `test_…` ; production : clé publique Play Store `goog_…` |

Jamais la clé secrète `sk_` ni une vraie clé dans un fichier versionné. Sans clé, l'app compile et le paywall affiche
« Les achats ne sont pas encore configurés ». `app.config.ts` refuse un build EAS de production sans la clé de la
plateforme, avec le `bundleId` d'exemple ou avec les URL légales d'exemple (`termsUrl` et `privacyUrl` dans
`src/config/app.ts`, liées depuis le paywall).

### Configuration dans les consoles (à faire)

Préalables : identifiant de bundle définitif (`bundleId` dans `src/config/app.ts`, encore `com.example.lockin30`),
pages des conditions d'utilisation et de la politique de confidentialité en ligne.

**App Store Connect**

1. Créer l'app avec l'identifiant définitif ; signer le Paid Applications Agreement (Accords, taxes et banque).
2. Abonnements : un groupe « DAYMARK Premium » contenant `daymark_premium_monthly` (1 mois, 5,99 €) et
   `daymark_premium_yearly` (1 an, 34,99 €).
3. Sur chacun, une offre d'introduction « Essai gratuit » d'une semaine (affichée « 7 jours » par l'app).
4. Achats intégrés non consommables : `daymark_premium_lifetime_launch` (59,99 €) et `daymark_premium_lifetime` (79,99 €).
5. Nom, description et capture de revue pour chaque produit ; les soumettre avec la première version, les deux Lifetime
   compris, pour que la bascule du prix de lancement ne demande aucune nouvelle revue.
6. Générer une clé In-App Purchase (Utilisateurs et accès › Intégrations) pour RevenueCat.

**Google Play Console**

1. Créer l'app (package = identifiant de bundle), profil marchand actif ; téléverser un premier build sur la piste de
   test interne (les produits ne se créent qu'après).
2. Abonnements : `daymark_premium_monthly` (base plan mensuel auto-renouvelable, 5,99 €) et `daymark_premium_yearly`
   (base plan annuel, 34,99 €).
3. Sur chaque base plan, une offre « Essai gratuit » de 7 jours, éligibilité nouveaux clients.
4. Produits uniques : `daymark_premium_lifetime_launch` (59,99 €) et `daymark_premium_lifetime` (79,99 €).
5. Compte de service avec accès aux données financières, pour RevenueCat ; notifications en temps réel (RTDN) activées
   depuis RevenueCat.

**RevenueCat**

1. Créer le projet, une app App Store (identifiant de bundle, clé In-App Purchase) et une app Play Store (package,
   JSON du compte de service).
2. Importer les quatre produits de chaque store (Product catalog › Products).
3. Créer l'entitlement `premium` et y rattacher les quatre produits des deux stores.
4. Créer l'offering `default`, la marquer « current » ; packages `$rc_monthly` → mensuel, `$rc_annual` → annuel,
   `$rc_lifetime` → `daymark_premium_lifetime_launch`.
5. Mettre les clés publiques `appl_…` et `goog_…` dans les variables EAS ; garder la clé Test Store pour le développement.
6. Vérifier : produits à l'état prêt, offering qui renvoie trois packages (logs `[RevenueCat]` d'un development build).

### Prix de lancement Lifetime (100 premiers)

Tant que `$rc_lifetime` pointe vers `daymark_premium_lifetime_launch`, la carte affiche « PRIX DE LANCEMENT · Réservé aux
100 premiers », sans prix barré (en France, une réduction annoncée doit citer le prix le plus bas des 30 jours
précédents, que 79,99 € n'aura jamais été) ni compteur de places (l'app n'a aucun chiffre réel).

1. Suivre les ventes du produit `daymark_premium_lifetime_launch` dans RevenueCat (Customers ou Charts).
2. À la 100e : Offerings › `default` › `$rc_lifetime`, remplacer le produit par `daymark_premium_lifetime`. Les apps
   suivent sans mise à jour (offerings en cache quelques minutes) et la mention disparaît d'elle-même.
3. Limite : un achat passé entre la 100e vente et la bascule reste à 59,99 €. Les acheteurs du lancement gardent leur
   accès à vie (même entitlement).

### Tester un achat

- **Test Store** (le plus rapide) : dans RevenueCat, créer les produits du Test Store (mêmes identifiants), les rattacher
  à l'entitlement `premium` et à l'offering `default` ; clé `test_…` dans `.env`, puis Expo Go ou un development build.
  Le SDK affiche une fenêtre d'achat simulé et RevenueCat accorde l'entitlement de test ; rien n'est débité. Expo Go ne
  fait jamais de vrais achats et refuse les clés `appl_` / `goog_`. Dans Expo Go, l'éligibilité à l'essai est toujours
  « inconnue » (sur iPhone, le paywall affiche donc le prix normal) et « Gérer l'abonnement » n'est pas disponible :
  ces deux points se vérifient en development build.
- **iOS, sandbox** : development build avec la clé `appl_…`, compte testeur sandbox (App Store Connect › Utilisateurs et
  accès › Sandbox) connecté sur l'iPhone. Les abonnements sandbox se renouvellent en accéléré : fin d'essai,
  renouvellement et expiration se testent en quelques minutes. Pour retrouver l'éligibilité à l'essai, effacer
  l'historique d'achats du testeur.
- **Android** : build de la piste de test interne installé depuis le Play Store, compte ajouté aux testeurs de licence
  (Paramètres › Test de licence).

Parcours à vérifier sur appareil : onboarding puis paywall (annuel présélectionné, trois offres, prix du store) ; essai
annuel et mensuel, éligible ou non ; Lifetime ; annulation dans la feuille du store (aucun message) ; paiement refusé ;
restauration avec et sans achat ; réglages (statut, date, Gérer l'abonnement) ; essai résilié encore actif ; expiration
(paywall, données intactes) ; renouvellement ; relance de l'app pendant un achat ; mode avion ; bannière dans les
24 dernières heures de l'essai.
