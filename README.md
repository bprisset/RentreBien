# RentreBien

Application mobile React Native avec Expo, TypeScript, Expo Router et EAS.

## Stack de base

- Expo SDK 57
- React Native 0.86
- TypeScript strict
- Expo Router avec routes dans `src/app`
- `expo-dev-client` pour les development builds
- EAS Build configure pour Android en development, preview et production

## Structure source

Le code Expo par defaut a ete retire. La base garde seulement :

- `src/app/_layout.tsx` : layout racine Expo Router.
- `src/app/index.tsx` : premier ecran minimal.
- `src/components` : composants reutilisables.
- `src/features` : modules par fonctionnalite.
- `src/screens` : ecrans complexes si tu veux les separer des routes.
- `src/hooks` : hooks React reutilisables.
- `src/services` : appels API et integrations externes.
- `src/store` : etat global.
- `src/lib` : utilitaires techniques.
- `src/constants` : constantes partagees.
- `src/types` : types TypeScript partages.

## Developpement local

Installer les dependances :

```bash
npm install
```

Lancer dans Expo Go :

```bash
npm run start:go
```

Compiler et lancer la development build Android locale :

```bash
# emulateur
npx expo run:android

# ou en physique
npx expo run:android --device
```

La commande npm equivalente est :

```bash
npm run android
```

Pour choisir un appareil Android branche ou un emulateur :

```bash
npm run android:device
```

## EAS Android

Se connecter a Expo :

```bash
npm run eas:login
```

Verifier le compte connecte :

```bash
npm run eas:whoami
```

Lier/configurer le projet EAS pour Android :

```bash
npm run eas:configure
```

Cette commande peut ajouter `extra.eas.projectId` dans `app.json` apres connexion.

Generer une build Android de developpement installable en APK :

```bash
npm run build:android:dev
```

Generer une preview Android installable en APK :

```bash
npm run build:android:preview
```

Generer une production Android en AAB pour Google Play :

```bash
npm run build:android:production
```

Soumettre la production Android a Google Play :

```bash
npm run submit:android
```

## A verifier avant publication

- Remplacer les icones et splash screens dans `assets/images`.
- Changer `android.package` dans `app.json` si tu veux un identifiant unique different de `com.rentrebien.app`.
- Configurer les credentials Android dans EAS lors de la premiere build.
