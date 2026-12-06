# DAYMARK — Implémentation complète du système de monétisation Premium

## 1. TON RÔLE

Agis comme un ingénieur logiciel senior spécialisé dans :
- React Native et TypeScript
- Les applications mobiles iOS et Android
- RevenueCat et les achats intégrés
- StoreKit et Google Play Billing
- L'architecture logicielle mobile
- Les interfaces premium et les systèmes de design
- La gestion des abonnements et des droits d'accès

Tu dois intervenir directement dans le projet DAYMARK existant.

Ton objectif est d'intégrer un système de monétisation complet, fonctionnel, maintenable et prêt à être testé sur iOS et Android.

Tu ne dois pas créer une nouvelle application.

Tu ne dois pas reconstruire les fonctionnalités déjà développées.

Tu dois examiner le projet réel, comprendre son architecture, puis intégrer la monétisation dans cette architecture.

---

## 2. CONTEXTE DU PROJET

DAYMARK est une application mobile premium de productivité et de développement personnel.

Sa promesse :
"Become who you want to be."

Elle aide l'utilisateur à développer sa discipline, organiser ses journées, rester concentré et suivre sa progression.

L'application V1 est déjà développée. Les 12 écrans, leurs fonctionnalités et leur logique métier sont implémentés.

Les écrans existants comprennent notamment :

1. Onboarding
2. Today Dashboard
3. Create Priority
4. Focus Mode
5. Progress
6. Daily Journal
7. Rescue Mode

Les autres écrans et fonctionnalités doivent être identifiés dans le projet existant et conservés.

Le projet utilise React Native et TypeScript, avec une persistance locale SQLite déjà utilisée par l'application.

IMPORTANT :
- Le projet possède déjà une architecture.
- Les fonctionnalités existantes sont considérées comme terminées.
- Aucun système de paiement ou d'abonnement n'est actuellement implémenté.
- Ne supprime aucune fonctionnalité existante.
- Ne modifie pas les données métier sans nécessité.
- Ne remplace pas SQLite.
- Ne réécris pas les écrans existants pour le plaisir de les refactoriser.
- N'intègre aucun MCP personnel ou serveur MCP dans cette implémentation.

Avant toute modification, inspecte réellement le code.

---

## 3. DÉCISIONS COMMERCIALES VALIDÉES

Ces décisions sont définitives et doivent être respectées.

### Modèle commercial

DAYMARK utilise un modèle "Payant après essai".

L'utilisateur bénéficie d'un essai Premium de 7 jours, puis doit disposer d'un droit Premium actif pour continuer à utiliser l'application.

Il n'existe pas de version gratuite permanente.

### Offres commerciales

| Offre | Prix | Type |
|---|---:|---|
| Mensuel | 4,99 € | Abonnement mensuel |
| Annuel | 34,99 € | Abonnement annuel |
| Lifetime | 79,99 € | Achat unique permanent |

### Essais gratuits

- Mensuel : essai gratuit de 7 jours.
- Annuel : essai gratuit de 7 jours.
- Lifetime : aucun essai gratuit.

Les essais sont soumis aux règles d'éligibilité des stores.

Ne promets jamais un essai gratuit si le store ne l'accorde pas.

Si un utilisateur n'est pas éligible, affiche immédiatement le prix normal et les conditions correspondantes.

### Autres décisions

- Le paywall est obligatoire après l'onboarding.
- Le paywall est obligatoire après expiration du droit Premium.
- Aucun accès gratuit après l'expiration.
- Le Lifetime est disponible dès le premier paywall.
- Le rappel de fin d'essai se fait uniquement dans l'application.
- Aucune notification push de fin d'essai.
- Aucun effacement des données locales lors d'une expiration.
- Les achats doivent pouvoir être restaurés.

---

## 4. PHASE 1 — AUDIT OBLIGATOIRE DU PROJET

Avant d'écrire du code, réalise un audit du projet.

Inspecte notamment :

- package.json
- app.json ou app.config.* si présents
- tsconfig.json
- Structure des dossiers
- Point d'entrée de l'application
- Système de navigation
- Gestion de l'état global
- Composants UI partagés
- Design tokens
- Gestion des thèmes
- Architecture SQLite
- Services de données
- Écrans d'onboarding
- Écran Dashboard
- Écran Settings
- Gestion actuelle du démarrage de l'application
- Configuration iOS et Android
- Tests existants
- Outils de build

Détermine si le projet utilise Expo ou React Native CLI.

Détermine les versions exactes de React Native, Expo et des dépendances pertinentes.

Identifie la manière dont les données utilisateur sont actuellement persistées.

Identifie précisément le meilleur emplacement pour :
- Initialiser RevenueCat
- Exposer le statut Premium
- Contrôler l'accès à l'application
- Présenter le paywall
- Ajouter la gestion de l'abonnement

### Livrable de cette phase

Présente un résumé technique de l'architecture existante.

Indique :
1. Le framework et ses versions.
2. Le fonctionnement de la navigation.
3. Le fonctionnement de SQLite.
4. La gestion actuelle de l'état.
5. Les fichiers qui seront modifiés.
6. Les nouveaux fichiers nécessaires.
7. Les éventuelles incompatibilités.
8. La stratégie d'intégration retenue.

Ne modifie rien avant d'avoir terminé cet audit.

Si une information est inconnue, ne l'invente pas.

---

## 5. PHASE 2 — INTÉGRATION REVENUECAT

Utilise RevenueCat comme couche de gestion des achats intégrés.

Documentation officielle :
https://www.revenuecat.com/docs/

Guide React Native :
https://www.revenuecat.com/docs/getting-started/installation/reactnative

Guide Expo :
https://www.revenuecat.com/docs/getting-started/installation/expo

### Installation

Installe le SDK compatible avec les versions réellement présentes dans le projet.

Package principal :
react-native-purchases

Tu peux utiliser react-native-purchases-ui uniquement si cela apporte une réelle valeur à l'intégration.

Le paywall principal doit rester une interface DAYMARK personnalisée et respecter le design existant.

Si le projet utilise Expo, vérifie les exigences de Development Build et la configuration native.

Ne considère pas Expo Go comme un environnement permettant de valider de vrais achats.

N'effectue aucune mise à niveau majeure non nécessaire.

### Configuration

Créer une couche de configuration RevenueCat avec :

- Clé publique iOS
- Clé publique Android
- Sélection automatique de la bonne clé selon la plateforme
- Initialisation unique
- Gestion des erreurs
- Configuration adaptée aux environnements de développement et de production

Les clés doivent être injectées par configuration d'environnement.

Prévoir des variables de configuration documentées :

EXPO_PUBLIC_REVENUECAT_IOS_KEY
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY

Adapter les noms à la configuration réellement utilisée.

Ne jamais exposer de clé secrète RevenueCat.

Ne jamais écrire de vraie clé de production dans le code source.

Si les clés ne sont pas encore disponibles, créer des placeholders documentés et permettre au reste de l'application de compiler sans prétendre que les achats fonctionnent.

### Produits

Utiliser les identifiants suivants :

daymark_premium_monthly
daymark_premium_yearly
daymark_premium_lifetime

Entitlement :

premium

Offering principale :

default

Packages attendus :

- Monthly
- Annual
- Lifetime

Utiliser les identifiants et packages réellement configurés dans RevenueCat.

Ne pas supposer que les packages existent avant de les avoir récupérés.

Prévoir un mapping robuste entre les packages RevenueCat et les offres DAYMARK.

### Règles d'achat

L'achat mensuel et annuel doit utiliser les produits récupérés depuis l'offering.

L'achat Lifetime doit être un achat non consommable.

Ne développe aucun système de paiement propriétaire.

Les transactions doivent passer par les mécanismes natifs des stores.

---

## 6. PHASE 3 — SERVICE DE MONÉTISATION

Créer une couche de services indépendante des écrans.

Noms suggérés, à adapter aux conventions du projet :

- RevenueCatService
- PurchaseService
- EntitlementService
- SubscriptionProvider
- MonetizationTypes

### Responsabilités

RevenueCatService :
- Initialiser le SDK
- Récupérer CustomerInfo
- Récupérer les Offerings
- Écouter les mises à jour de CustomerInfo
- Actualiser les droits

PurchaseService :
- Acheter un package
- Restaurer les achats
- Gérer les erreurs
- Distinguer une annulation utilisateur d'une erreur réelle

EntitlementService :
- Vérifier l'entitlement premium
- Déterminer le statut de l'abonnement
- Identifier le Lifetime
- Déterminer la date d'expiration si disponible
- Déterminer si un essai est actif

SubscriptionProvider :
- Exposer l'état global
- Gérer le chargement initial
- Actualiser les droits
- Réagir aux changements d'abonnement
- Éviter les appels redondants

### Types TypeScript

Créer des types explicites.

Exemple de base à adapter :

type SubscriptionStatus =
  | 'loading'
  | 'unknown'
  | 'trial'
  | 'active'
  | 'lifetime'
  | 'expired'
  | 'billing_issue';

interface MonetizationState {
  status: SubscriptionStatus;
  isPremium: boolean;
  isTrial: boolean;
  isLifetime: boolean;
  productId: string | null;
  expirationDate: string | null;
  willRenew: boolean | null;
  isLoading: boolean;
  error: string | null;
}

Les valeurs inconnues doivent rester null.

Ne déduis pas une information qui n'est pas fournie par RevenueCat.

L'entitlement premium actif constitue la référence d'autorisation d'accès.

---

## 7. PHASE 4 — GESTION DE L'ESSAI GRATUIT

Configurer les essais gratuits dans les stores et RevenueCat.

### Mensuel

7 jours gratuits, puis 4,99 € par mois.

### Annuel

7 jours gratuits, puis 34,99 € par an.

### Lifetime

79,99 € immédiatement, sans abonnement.

IMPORTANT :

Apple et Google déterminent l'éligibilité aux offres selon leurs règles.

Ne code pas une fausse éligibilité.

Utilise les informations des produits et les mécanismes d'éligibilité disponibles.

Sur iOS, utilise les mécanismes de vérification d'éligibilité compatibles avec la version du SDK.

Sur Android, respecte les offres et règles d'éligibilité configurées dans Google Play.

Si l'utilisateur n'est pas éligible à l'essai :
- Affiche le prix normal.
- Modifie le CTA.
- Ne prétends pas qu'il bénéficiera de 7 jours gratuits.
- Laisse le store afficher les conditions réelles de paiement.

Ne crée pas de logique locale qui accorde artificiellement 7 jours gratuits sans achat ou sans validation du store.

---

## 8. PHASE 5 — PAYWALL DAYMARK

Créer un écran de paywall premium entièrement intégré au design system existant.

Il doit être visuellement cohérent avec le reste de DAYMARK.

### Direction artistique

Conserver :

- Deep Graphite
- Noir et anthracite
- Electric Violet
- Lavender
- Liquid Glass
- Chrome 3D
- Reflets irisés subtils
- Dégradés lumineux
- Surfaces semi-transparentes
- Micro-interactions élégantes

Le paywall doit être premium, minimaliste, lisible et moderne.

Ne pas utiliser un design générique de template d'abonnement.

Ne pas introduire de vert dominant.

Ne pas surcharger l'écran avec des éléments décoratifs.

Ne pas utiliser d'animations lourdes qui ralentissent l'ouverture.

### Structure de l'écran

1. Logo ou identité DAYMARK.
2. Visuel central : orb Chrome 3D avec halo violet.
3. Titre principal.
4. Sous-titre.
5. Trois cartes tarifaires.
6. CTA principal.
7. Mention des conditions de paiement.
8. Restore Purchases.
9. Terms of Use.
10. Privacy Policy.

### Textes

Titre :

"Become who you want to be."

Sous-titre :

"Unlock your full potential with DAYMARK Premium."

Offre annuelle :
- 34,99 € / year
- Badge BEST VALUE
- 7 days free, then 34,99 € per year si éligible
- Équivalent indicatif : 2,92 € / month

Offre mensuelle :
- 4,99 € / month
- 7 days free, then 4,99 € per month si éligible

Offre Lifetime :
- 79,99 €
- One-time payment
- Permanent access
- Aucun renouvellement

### Sélection des offres

L'offre annuelle est sélectionnée par défaut.

L'utilisateur peut sélectionner les trois formules.

Le Lifetime doit être visuellement distinct des abonnements.

Ne masque aucune offre.

Ne crée pas de fausse urgence ou de faux compte à rebours.

### CTA dynamique

Si Annual est sélectionné et éligible :

"Start my 7-day free trial"

Mention :
"7 days free, then 34.99 € per year. Automatically renews unless cancelled before the trial ends."

Si Monthly est sélectionné et éligible :

"Start my 7-day free trial"

Mention :
"7 days free, then 4.99 € per month. Automatically renews unless cancelled before the trial ends."

Si l'utilisateur n'est pas éligible :

"Continue with Yearly" ou "Continue with Monthly"

Afficher le prix et la périodicité sans mention de gratuité.

Si Lifetime est sélectionné :

"Get Lifetime Access"

Mention :
"One-time payment of 79.99 €. No subscription."

IMPORTANT :
Les textes définitifs doivent utiliser les prix localisés fournis par les stores et les conditions réellement applicables.

Ne jamais hardcoder un prix affiché à la place du prix réel du store.

### Interactions

- Sélection d'une carte.
- Animation subtile de sélection.
- Mise à jour du CTA.
- Mise à jour des conditions affichées.
- Désactivation du CTA pendant un achat.
- État de chargement.
- Retour d'erreur compréhensible.
- Achat réel via RevenueCat.

Ne simule jamais une transaction réussie.

---

## 9. PHASE 6 — CONTRÔLE D'ACCÈS GLOBAL

C'est une partie critique.

Le paywall doit être obligatoire après l'onboarding et après expiration du Premium.

Le contrôle doit être centralisé dans le système de navigation ou dans un mécanisme global existant.

Ne duplique pas la vérification dans chaque écran.

### Règles

Utilisateur sans droit Premium :
- Paywall obligatoire.

Essai actif :
- Accès complet.

Abonnement actif :
- Accès complet.

Lifetime actif :
- Accès complet permanent.

Abonnement annulé mais encore actif :
- Accès jusqu'à l'expiration.

Essai annulé mais encore actif :
- Accès jusqu'à la fin de l'essai.

Essai expiré :
- Paywall obligatoire.

Abonnement expiré :
- Paywall obligatoire.

Lifetime restauré :
- Accès complet.

### Navigation

Le contrôle doit fonctionner :
- Au lancement.
- Après l'onboarding.
- Au retour de l'application en premier plan.
- Après un achat.
- Après une restauration.
- Après une mise à jour CustomerInfo.
- Après une expiration détectée.

Éviter les flashs du dashboard avant le paywall.

Pendant le chargement initial des droits, afficher un écran de chargement cohérent avec le design DAYMARK.

Préserver l'accès aux écrans techniques nécessaires :
- Paywall
- Paramètres d'abonnement
- Restauration
- Conditions d'utilisation
- Politique de confidentialité

### Connexion réseau

Si le réseau est indisponible :
- Ne transforme pas automatiquement une erreur réseau en expiration.
- Utilise les informations RevenueCat disponibles et leur état de fraîcheur.
- Conserve prudemment le dernier état vérifié pendant une indisponibilité temporaire.
- Propose une nouvelle tentative de synchronisation.
- Ne crée pas de droit Premium local permanent.

---

## 10. PHASE 7 — RAPPEL IN-APP DE FIN D'ESSAI

Aucune notification push ne doit être développée pour cette fonctionnalité.

Créer un rappel intégré à l'application.

### Déclenchement

Lorsque l'utilisateur est en essai et qu'il reste moins de 24 heures avant son expiration :

Afficher une bannière discrète sur le Dashboard.

Le rappel doit également pouvoir être affiché à la prochaine ouverture de l'application si la fenêtre de rappel est toujours pertinente.

Ne pas afficher de rappel après expiration.

### Design

Style Liquid Glass :
- Fond graphite translucide.
- Fine bordure violette.
- Petite icône temporelle.
- Texte court.
- Bouton secondaire pour consulter les offres.

### Texte

"Your trial ends tomorrow."

"Keep building your momentum with DAYMARK Premium."

Afficher les conditions et le prix réellement applicables à l'utilisateur.

La bannière doit :
- Pouvoir être fermée.
- Ne pas apparaître à chaque changement d'écran.
- Être affichée de façon contrôlée.
- Respecter le statut réel de l'abonnement.

Ne crée pas de notification locale ou distante.

---

## 11. PHASE 8 — PARAMÈTRES ET GESTION DE L'ABONNEMENT

Intégrer une section Subscription dans l'écran Settings existant.

Ne recrée pas l'écran Settings.

Ajouter une section cohérente avec ses composants actuels.

### Informations affichées

- Statut Premium.
- Type de formule.
- Date d'expiration ou de renouvellement si disponible.
- Mention Lifetime si applicable.

### Actions

Restore Purchases :
- Appeler RevenueCat restorePurchases.
- Actualiser CustomerInfo.
- Mettre à jour l'accès.
- Afficher le résultat.

Manage Subscription :
- Ouvrir la gestion native de l'abonnement ou le Customer Center si ce dernier est intégré et correctement configuré.
- Ne pas créer un faux écran de gestion.

Lifetime :
- Afficher Lifetime Access.
- Ne pas afficher de résiliation.
- Ne pas présenter de renouvellement.

---

## 12. PHASE 9 — PERSISTANCE SQLITE ET DONNÉES

L'application utilise déjà SQLite.

Ne remplace pas cette architecture.

Ne supprime aucune table ou donnée métier existante.

Les données suivantes doivent rester intactes :
- Priorités
- Historique
- Journal
- Sessions Focus
- Progression
- Préférences
- Réponses d'onboarding
- Toute autre donnée déjà utilisée par l'application

La perte d'accès Premium ne doit jamais entraîner la suppression de données.

RevenueCat est la source de vérité pour le statut Premium.

SQLite peut éventuellement stocker des informations non sensibles utiles à l'interface, mais un booléen local ne doit jamais servir de preuve de paiement.

Ne stocke pas de données de carte bancaire ou de données de paiement sensibles.

---

## 13. PHASE 10 — ANALYTICS

Intègre les événements à l'outil analytique déjà présent dans le projet, s'il existe.

Ne rajoute pas une nouvelle dépendance analytique sans nécessité.

Événements à suivre :

- onboarding_completed
- paywall_viewed
- paywall_plan_selected
- purchase_started
- trial_started
- purchase_completed
- purchase_cancelled
- purchase_failed
- purchase_restored
- subscription_renewed
- subscription_cancelled
- subscription_expired
- lifetime_purchased
- trial_reminder_viewed
- trial_reminder_dismissed

Ne transmets aucune information de paiement sensible.

Évite les événements en double.

Si aucun outil analytique n'existe, crée une interface d'événements simple et documentée, sans ajouter artificiellement une plateforme externe.

---

## 14. PHASE 11 — GESTION DES ERREURS

Prévoir au minimum les cas suivants :

1. RevenueCat indisponible.
2. Offerings indisponibles.
3. Aucun produit retourné.
4. Produit non configuré.
5. Annulation de transaction par l'utilisateur.
6. Paiement refusé.
7. Erreur réseau.
8. Achat déjà effectué.
9. Restauration sans achat.
10. Restauration réussie.
11. Entitlement expiré.
12. Utilisateur non éligible à l'essai.
13. Mauvaise configuration de clé.
14. Utilisation sur un environnement de test.
15. Application relancée pendant une transaction.

Les messages doivent être compréhensibles.

Ne présente jamais une erreur technique brute à l'utilisateur.

Les erreurs doivent être journalisées sans informations sensibles.

---

## 15. PHASE 12 — TESTS ET VALIDATION

Créer ou compléter les tests adaptés à l'architecture existante.

### Tests fonctionnels obligatoires

- Onboarding terminé puis paywall.
- Sélection du mensuel.
- Sélection de l'annuel.
- Sélection du Lifetime.
- Essai de 7 jours.
- Utilisateur non éligible à l'essai.
- Achat réussi.
- Achat annulé.
- Achat échoué.
- Restauration.
- Essai annulé avant la fin.
- Essai arrivé à expiration.
- Abonnement annulé mais encore actif.
- Abonnement expiré.
- Abonnement renouvelé.
- Lifetime restauré.
- Redémarrage de l'application.
- Perte temporaire de connexion.
- Données SQLite conservées après expiration.
- Rappel in-app affiché dans la bonne fenêtre.

### Critères d'acceptation

L'intégration sera considérée comme terminée uniquement si :

1. L'application démarre sans erreur.
2. Les écrans existants fonctionnent toujours.
3. Le paywall s'affiche après l'onboarding.
4. Les trois offres sont visibles.
5. Les produits sont récupérés depuis RevenueCat.
6. Les prix affichés sont ceux des stores.
7. Le mensuel et l'annuel proposent l'essai lorsque l'utilisateur est éligible.
8. Le Lifetime fonctionne comme achat unique.
9. L'entitlement premium contrôle réellement l'accès.
10. La restauration fonctionne.
11. L'expiration bloque l'accès.
12. Les données SQLite sont préservées.
13. Le rappel in-app fonctionne.
14. Les erreurs sont gérées.
15. Les builds iOS et Android sont compatibles avec l'intégration.

Ne marque pas un critère comme validé sans l'avoir réellement testé.

---

## 16. PHASE 13 — DOCUMENTATION DE CONFIGURATION

Créer une documentation claire pour les étapes qui nécessitent une intervention dans les consoles externes.

Elle doit expliquer :

### RevenueCat

- Création du projet.
- Ajout des applications iOS et Android.
- Configuration des clés publiques.
- Création des trois produits.
- Création de l'entitlement premium.
- Association des produits à l'entitlement.
- Création de l'offering default.
- Association des packages.
- Configuration des essais gratuits.
- Vérification des produits.

### App Store Connect

- Création de l'abonnement mensuel.
- Création de l'abonnement annuel.
- Création du groupe d'abonnements.
- Configuration des essais gratuits de 7 jours.
- Création de l'achat non consommable Lifetime.
- Configuration des prix.
- Vérification des conditions et métadonnées.

### Google Play Console

- Création des produits d'abonnement.
- Configuration des base plans.
- Configuration des offres et essais gratuits.
- Création du produit Lifetime en achat unique.
- Configuration des prix.
- Vérification des produits.

### Variables d'environnement

Documenter toutes les variables requises et les fichiers dans lesquels elles doivent être renseignées.

Ne jamais écrire de vraies clés dans la documentation versionnée.

---

## 17. CONTRAINTES DE DÉVELOPPEMENT

Ces règles sont impératives.

1. Inspecter le projet avant toute modification.
2. Respecter l'architecture existante.
3. Respecter le design system existant.
4. Utiliser TypeScript proprement.
5. Éviter les types any.
6. Éviter les duplications.
7. Centraliser la logique de paiement.
8. Ne pas mélanger logique métier et présentation.
9. Ne pas casser les écrans existants.
10. Ne pas supprimer de données.
11. Ne pas créer de système de compte si l'application n'en possède pas.
12. Ne pas créer de notification push.
13. Ne pas simuler de transaction.
14. Ne pas inventer de prix.
15. Ne pas inventer l'éligibilité à un essai.
16. Ne pas ajouter de fausse validation Premium locale.
17. Ne pas ignorer les erreurs.
18. Ne pas laisser de boutons sans fonctionnalité.
19. Ne pas introduire de dépendances inutiles.
20. Ne pas mettre à jour massivement les dépendances sans justification.

Chaque modification doit être cohérente avec le code déjà présent.

---

## 18. MÉTHODE DE TRAVAIL

Travaille en plusieurs étapes.

### Étape A — Audit

Inspecte le projet et présente ton analyse.

### Étape B — Plan technique

Présente les modifications prévues, les dépendances nécessaires et les éventuels risques.

### Étape C — Implémentation

Une fois l'audit réalisé, implémente la solution dans le projet.

Ne t'arrête pas à une simple proposition ou à des extraits de code.

### Étape D — Tests

Exécute les tests, le lint et les vérifications TypeScript disponibles.

Vérifie les builds possibles.

Corrige les erreurs introduites par tes modifications.

### Étape E — Rapport final

À la fin, fournis :

1. Les fonctionnalités implémentées.
2. Les fichiers créés.
3. Les fichiers modifiés.
4. Les dépendances installées.
5. Les tests exécutés et leurs résultats.
6. Les éventuels problèmes non résolus.
7. Les configurations RevenueCat restant à faire.
8. Les configurations App Store Connect restantes.
9. Les configurations Google Play restantes.
10. Les instructions pour effectuer un achat de test.

Distingue clairement :
- Ce qui est réellement développé.
- Ce qui a été testé.
- Ce qui nécessite encore une configuration externe.

Ne prétends jamais qu'un achat réel fonctionne si les produits, clés ou environnements de test ne sont pas encore configurés.

---

## OBJECTIF FINAL

À la fin de ce travail, DAYMARK doit disposer d'un système de monétisation réellement intégré à son application existante.

L'utilisateur doit pouvoir :

- Terminer son onboarding.
- Découvrir le paywall Premium.
- Choisir une formule mensuelle, annuelle ou Lifetime.
- Bénéficier de 7 jours gratuits sur les abonnements lorsqu'il est éligible.
- Acheter son abonnement via le store.
- Accéder à toutes les fonctionnalités Premium.
- Consulter son statut d'abonnement.
- Restaurer ses achats.
- Être rappelé discrètement dans l'application avant la fin de son essai.
- Perdre l'accès Premium à l'expiration de ses droits.
- Conserver toutes ses données locales.

Le résultat doit être une intégration de niveau production, robuste, élégante, maintenable et cohérente avec l'identité premium de DAYMARK.