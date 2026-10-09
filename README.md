# RentreBien

Application mobile React Native avec Expo, TypeScript, Expo Router et EAS.

L'écran d'accueil affiche une carte Google Maps centrée par défaut sur La
Rochelle, demande la géolocalisation et dessine le périmètre couvert par les
tracés du réseau Yélo.

## Stack de base

- Expo SDK 57
- React Native 0.86
- TypeScript strict
- Expo Router avec routes dans `src/app`
- `react-native-maps` pour l'affichage et la personnalisation de la carte
- `expo-location` pour l'autorisation et la position de l'utilisateur
- `expo-dev-client` pour les development builds
- EAS Build configure pour Android en development, preview et production

## Structure source

Le code est organisé par fonctionnalités afin de garder les responsabilités
isolées :

- `src/app/_layout.tsx` : layout racine Expo Router.
- `src/app/index.tsx` : route légère qui délègue son rendu à la feature carte.
- `src/app/sobriety.tsx` : route de la déclaration de fin de soirée.
- `src/app/addresses.tsx` : route de saisie du départ et de l'arrivée.
- `src/features/map` : écran, composants et constantes de la carte Yélo, dont
  le bouton d'accès à la déclaration de fin de soirée.
- `src/features/sobriety` : déclaration de l'état de fin de soirée et moyens de
  transport recommandés. Le moyen est choisi avec une sélection exclusive :
  marche par défaut, vélo Yélo ou bus.
- `src/features/addresses` : saisie du départ et de l'arrivée, tout au
  même endroit : écran, champs, hooks (`useAddressSuggestions` :
  autocomplétion ; `useDepartureArrival` : position actuelle, appui long sur la
  carte, inversion) et géocodage via la Géoplateforme IGN, restreint aux 28
  communes de l'agglomération.
- `src/features/itinerary` : appel à `/api/itineraire` avec le profil choisi,
  normalisation de la réponse, résumé du trajet, tracé cartographique et
  stations de prise et de restitution pour un vélo Yélo. Une fois confirmé,
  le trajet peut être suivi en navigation : position GPS actualisée, caméra
  orientée, progression, distance et durée restantes.
- `src/features/location` : hook, service natif et types de géolocalisation.
- `src/features/yelo` : appel à l'API RentreBien_API, hook et marqueurs carte
  des stations Yélo à proximité (jaune/gris/rouge selon disponibilité).
- `src/features/bus` : appel à l'API RentreBien_API, hook et marqueurs carte
  des arrêts de bus à proximité (bleu si un départ est imminent, <5 min).
- `src/components` : composants reutilisables.
- `src/screens` : ecrans complexes si tu veux les separer des routes.
- `src/hooks` : hooks React reutilisables, dont `usePolledFetch` qui rafraîchit
  les données Yélo et bus toutes les 60 secondes.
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

Créer ensuite un fichier `.env.local` (ignoré par Git) à partir de
`.env.example`, puis y mettre la clé du Maps SDK for Android :

```dotenv
GOOGLE_MAPS_ANDROID_API_KEY=VOTRE_CLE_GOOGLE_MAPS
```

La configuration de la clé étant native, il faut reconstruire la development
build après son ajout ou sa modification. Expo Go ne permet pas de tester cette
configuration native personnalisée.

Ajouter aussi l'URL de l'API RentreBien_API (voir le dépôt `RentreBien_API`) :

```dotenv
EXPO_PUBLIC_API_BASE_URL=http://localhost:8082/api
```

Cette variable est lue au runtime (prefixe `EXPO_PUBLIC_`), un simple reload
suffit après modification, pas besoin de rebuild natif. Sur un appareil Android
physique branché en USB, `localhost` désigne le téléphone lui-même : il faut
rediriger son port vers celui du PC où tourne l'API (`docker compose up` dans
`RentreBien_API`, exposée sur le port `8082`) :

```bash
adb reverse tcp:8082 tcp:8082
```

Lancer dans Expo Go :

```bash
npm run start:go
```

Compiler et lancer la development build sur un appareil Android physique :

```bash
npx expo run:android --device
```

La commande npm equivalente est :

```bash
npm run android
```

Pour choisir explicitement l'appareil Android physique branché :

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

Enregistrer la clé Google Maps dans l'environnement EAS de production :

```bash
npx eas env:set \
  --name GOOGLE_MAPS_ANDROID_API_KEY \
  --value "VOTRE_CLE_GOOGLE_MAPS" \
  --environment production \
  --visibility sensitive
```

Pour une development build ou une preview, répéter la commande avec
`--environment development` ou `--environment preview`. Après la création du
keystore Android EAS, ajouter dans Google Cloud une restriction d'application
Android associant `com.rentrebien.app` à son empreinte SHA-1, puis limiter la
clé au `Maps SDK for Android`. Une clé de développement séparée est recommandée
si le certificat de développement n'a pas la même empreinte.

Generer une build Android de developpement installable en APK :

```bash
npm run build:android:dev
```

Generer une preview Android installable en APK :

```bash
npm run build:android:preview
```

Générer l'APK de production installable et partageable par lien :

```bash
npm run build:android:production
```

Générer, si nécessaire plus tard, un AAB pour Google Play :

```bash
npm run build:android:store
```

Soumettre la production Android a Google Play :

```bash
npm run submit:android
```

## A verifier avant publication

- Remplacer les icones et splash screens dans `assets/images`.
- Changer `android.package` dans `app.json` si tu veux un identifiant unique different de `com.rentrebien.app`.
- Configurer les credentials Android dans EAS lors de la premiere build.
- Définir `GOOGLE_MAPS_ANDROID_API_KEY` dans les environnements EAS utilisés.
- Restreindre la clé Google à `com.rentrebien.app`, au SHA-1 du certificat EAS
  et au seul `Maps SDK for Android`.

## Donnees du perimetre Yelo

Le contour dans `src/features/map/constants/map.constants.ts` est une enveloppe visuelle calculée à
partir des tracés du GTFS officiel du réseau Yélo, diffusé par
Nouvelle-Aquitaine Mobilités sous licence ODbL :

https://transport.data.gouv.fr/datasets/arrets-horaires-et-parcours-theoriques-des-reseaux-naq-lro-nva-m-1
