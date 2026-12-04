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
| Design | Thème **Saas premium UI** du MCP Component Atlas, police Geist, clair uniquement |
| Composants | PanelUI et react-native-reusables, fournis par le MCP Component Atlas ; Lucide pour les icônes |
| Animations | Reanimated 4 (entrées, anneaux, chiffres du minuteur) |
| Effets | `expo-blur` (verre), `react-native-svg` (anneaux, lumière d'ambiance) |
| Sélecteurs | `@react-native-community/datetimepicker` (natif) |
| Tests | `node:test` exécuté avec `tsx`, dépôts testés sur `node:sqlite` en mémoire (aucune dépendance de test en plus) |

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
| `npm test` | Tests de la logique (dates, minuteur, règles des priorités, statistiques) et des dépôts SQLite (migrations, limite de 3, sessions, bilans) |
| `npx expo-doctor` | Santé du projet Expo (versions, configuration) |
| `npx expo export --platform ios --platform android` | Compile les bundles, utile pour vérifier une compilation complète |
| `node scripts/add-ui.js <composant>` | Ajoute un composant react-native-reusables (outil du template MCP) |

Après une modification de `src/config/theme.json` : `npx expo start --clear`.

## Architecture du projet

```
app/                          Routes Expo Router
  _layout.tsx                 SQLiteProvider + migrations, polices, splash, gardes (onboarding / app)
  onboarding.tsx              7 étapes : accueil, prénom, objectif, obstacle, disponibilité, heure, engagement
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
  components/{dashboard,tasks,focus,progress,journal}/   Composants propres à chaque écran
  database/database.ts        write() : écriture paramétrée + notification des écrans
  database/migrations.ts      Schéma versionné
  database/repositories/      profile, tasks, sessions, reviews : tout le SQL est ici
  database/repositories.test.ts  Les dépôts sur une base SQLite en mémoire (node:sqlite)
  services/                   Logique pure et testée : taskService, focusService, progressService
  hooks/use-query.ts          Lecture SQLite relue après chaque écriture
  hooks/use-today.ts          Jour local courant (minuit, retour au premier plan)
  features/onboarding/        Étapes de l'onboarding (template MCP adapté)
  features/premium/access.ts  Droits de l'utilisateur, point d'entrée unique pour un futur PRO
  config/                     app.ts (textes de l'onboarding), theme.json, fonts.ts, texts.ts, illustrations.ts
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

## Structure de la base de données

Fichier `lockin30.db`, schéma version 1 (`src/database/migrations.ts`). `PRAGMA foreign_keys = ON` et WAL sont activés.

| Table | Colonnes | Contraintes |
|---|---|---|
| `user_profile` | id, name, main_goal, main_obstacle, daily_availability, planning_time (`HH:MM`), onboarding_completed, created_at, updated_at | une seule ligne (`id = 1`) |
| `daily_tasks` | id, title, description, category, estimated_duration (minutes), task_date, completed, completed_at, created_at, updated_at | catégorie parmi `studies`, `work`, `personal`, `sport`, `other` ; index sur `task_date` ; 3 par jour au plus (règle vérifiée dans `taskService`) |
| `focus_sessions` | id, task_id, duration_seconds, started_at, ended_at, status, paused_at, paused_ms, rescue_action, created_at | `task_id` → `daily_tasks` (`ON DELETE SET NULL`) ; statut `active`, `completed` ou `cancelled` ; une seule session `active` (index unique partiel) |
| `daily_reviews` | id, review_date, accomplishment, improvement, mood, created_at, updated_at | une par jour (`review_date UNIQUE`) ; humeur facultative parmi `great`, `good`, `average`, `difficult` |

Pour faire évoluer le schéma, ajouter une entrée à la fin de `MIGRATIONS`, sans jamais modifier une migration publiée.

## Composants et ressources MCP utilisés

Tout vient du registre **Component Atlas** (MCP `atlas`). Le flux suivi est celui que le MCP prescrit pour une cible
mobile : `create_spec` (spec `lockin-30`), puis `get_template({ id: 'mobile-base', spec })`, puis la commande de scaffold.

- **Template `mobile-base`** : squelette Expo SDK 58, Expo Router, NativeWind, composants RNR `button`, `text`, `icon`,
  étapes d'onboarding (`StepHeader`, `StepFooter`, `Question`), base des réglages, contrôles de build production dans
  `app.config.ts`, script `scripts/add-ui.js`.
- **Thème `saas-premium-ui/theme`** (bibliothèque « Saas premium UI ») : tout le design de l'app en vient. Page
  `#F5F5F7`, cartes blanches à ombre douce, encre `#0B0B0F` pour les pilules et les blocs noirs, un seul accent bleu
  électrique `#2F5BFF`, halos bleu ciel, titres d'affiche en Geist Black capitales, courbe « ios » des transitions.
  L'app est uniquement en clair ; la variante sombre du thème (`.pl-dark`) n'est pas reprise. La structure des tokens
  (`theme.json` : couleurs, rayon, espacements) vient du template `mobile-base`.
- **Police Geist** (Vercel, OFL 1.1), celle que désigne le thème : cinq graisses embarquées, de 400 à 900.
- **Composants du thème recréés en React Native + NativeWind**, sans copier le code web de la bibliothèque (il vise le
  navigateur) : pilule noire et bouton accent bleu (`Button`, variantes `default` et `accent`), contrôle segmenté
  (`SegmentedControl`), point de statut (`StatusDot`), cartes et cases rondes de la démo « habitudes » (`TaskCard`,
  `DayProgress`), cadran du minuteur sur bloc noir de la démo « entraînement » (`FocusDial`), verre clair (`Glass`),
  champs gravés (`Input`, `Textarea`).
- **Blocs PanelUI** (MIT) : `card`, `empty-state`, `countdown`, `badge`, `radio-group`, `field`, ainsi que
  leurs dépendances `label`, `separator`, `text`, `cn`, `refs` et `use-direction`. Une taille `xl` (grand minuteur) et
  une variante `inverse` (chiffres clairs sur bloc noir) ont été ajoutées au `countdown`.
- **react-native-reusables** ajoutés avec `scripts/add-ui.js` : `input`, `textarea`, `checkbox`.
- **Recréés en React Native + NativeWind**, comme le MCP le demande pour les composants PanelUI dépendant d'Uniwind
  (hors de cette stack) : anneau de progression (SVG), panneau de verre (`expo-blur`), sélecteur de date et d'heure
  (natif), pastilles de choix (bâties sur le `RadioGroup` PanelUI).

Licences et mentions : `CREDITS.md`, `THIRD_PARTY_LICENSES.txt`, `assets/fonts/OFL.txt`. Origine du projet : `ATLAS.md`.

## Fonctionnalités

**Terminées** : onboarding complet et conservé, avec possibilité de le revoir ; tableau de bord du jour ; priorités
(création, modification, validation, suppression confirmée, limite de 3 par jour) ; minuteur de focus (préréglages
15, 25 et 50 min ou durée personnalisée, pause, reprise, arrêt confirmé, session liée à une priorité ou non, écran de
réussite, où l'on peut cocher la priorité travaillée) ; statut 3 + 1 + 1 du jour sur l'accueil ; Mode secours,
accessible depuis l'accueil, chaque priorité et l'écran Focus ; Progrès sur 7 jours ; journal (création, modification, consultation) ; réglages ;
architecture d'accès prête pour un abonnement PRO.

**Reportées** : rappels et notifications (l'heure de planification est enregistrée mais ne déclenche rien), retours
haptiques, vue des priorités des autres jours, export et réinitialisation des données, historique au-delà de 7 jours
(prévu pour PRO), icône et identifiant de bundle définitifs.

## Limites connues

- **Pas encore testé sur appareil** : le développement s'est fait sous Windows, sans simulateur iOS ni émulateur Android.
  TypeScript, les tests (logique et dépôts SQLite) et la compilation complète des bundles iOS et Android passent, et les
  parcours ont été rejoués dans un navigateur avec une configuration web temporaire, retirée depuis. Restent à vérifier
  sur iPhone : les confirmations (`Alert`), le sélecteur de date natif, le flou, les animations et les zones de sécurité
  (liste ci-dessous).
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

**À vérifier sur appareil** : l'onboarding est conservé après redémarrage ; 3 priorités sont créées et la 4e est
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
