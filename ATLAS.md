# Mobile Base

Projet démarré depuis le template mobile-base/template du registre Component Atlas (spec `lockin-30`).

- Type : App mobile · stack : Expo, Expo Router, TypeScript strict, NativeWind, react-native-reusables
- Licence : LicenseRef-Personnel (fichier LICENSE) — Conserver la notice MIT de react-native-reusables : Copyright (c) 2025 Founded Labs (THIRD_PARTY_LICENSES.txt du projet).
- Adaptations LockIn 30 : RevenueCat, paywall, achats simulés et AsyncStorage retirés (cahier des charges : aucun paiement dans le MVP) ; données dans SQLite. Détails : README.md.
- Design : thème `saas-premium-ui/theme` (bibliothèque Saas premium UI, variante sombre `.pl-dark`) et police Geist, composants recréés en React Native + NativeWind. Détails : README.md et CREDITS.md.

## Démarrer

```bash
npm ci
npx expo start --go
```
