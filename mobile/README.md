# Stackzy · Écho

Prototype jouable en français pour iPhone, Android et navigateur. Le nom de travail reste à vérifier avant toute publication. La version historique du dépôt reste dans le dossier www, séparée de cette application.

## Jouer dans GitHub Codespaces

Ouvrir la branche contenant ce dossier. Dans le terminal à la racine du dépôt, exécuter les commandes suivantes.

```bash
cd mobile
nvm install 24
npm ci
npm run web
```

Ouvrir le port annoncé par Expo dans l’onglet Ports, normalement 8081. Garder le port privé. Arrêter le serveur avec Ctrl+C. Depuis une archive, ouvrir directement le dossier contenant ce README avant de lancer les commandes à partir de nvm.

## Trouver le bon coup

Chaque boule effacée rapporte 10 points multipliés par le rang de la vague. Un croisement compte chaque boule une seule fois. La grille se stabilise avant de vérifier la défaite.

Après trois placements qui rapportent des points, toucher Écho. Les deux boules s’inversent et les points possibles apparaissent au-dessus de chaque colonne. Toucher Inverser pour comparer les deux options autant de fois que souhaité. La prévision s’arrête au prochain placement. Un point indique zéro gain immédiat. Une croix indique une colonne pleine.

La partie et le record sont stockés sur l’appareil. Les réglages permettent de couper les sons et les animations ou d’ajouter des symboles aux couleurs.

## Vérifier le code

```bash
npm test
npx tsc --noEmit
npm run lint
npx expo export --platform all
```

- App.tsx gère les écrans et le déroulement du tour.
- src/game.ts et game.test.mjs contiennent les règles et leurs tests.
- src/Board.tsx dessine les boules et anime la gravité.
- src/save.ts enregistre la partie après chaque action.
- scripts/effects.py régénère les effets sonores dans src/clips.ts depuis le dossier mobile.
- src/shop.native.ts gère les fonctions commerciales facultatives. La version web les désactive.

## Construire une application installable

Les modules natifs nécessitent une compilation dédiée. Expo Go ne suffit pas. Voir [la documentation Expo](https://docs.expo.dev/build/setup/).

1. Confirmer le nom commercial et remplacer les deux identifiants provisoires com.stackzy.play dans app.json avant la première inscription sur les stores.
2. Depuis mobile, exécuter les commandes suivantes avec un compte Expo autorisé. Si EAS fournit un identifiant de projet, le conserver dans expo.extra.eas.projectId dans app.json. Le fichier app.config.js reprend la configuration.
3. Vérifier les coûts éventuels avant de lancer les compilations.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

Le profil preview demande un APK avec annonces de test. Pour tester iOS, enregistrer l’appareil et les certificats Apple, puis utiliser le même profil avec --platform ios. Tester sur matériel réel avant toute distribution.

## Aurore, thème facultatif

Le jeu de base fonctionne sans achat. Une publicité volontaire donne 24 h de thème Aurore. L’achat unique le débloque définitivement. Aucun avantage de score. Aucune clé secrète dans Git.

- AdMob. En preview, utiliser les identifiants de démonstration. Tester le consentement, le refus, la fermeture anticipée et la récompense. Configurer les messages de confidentialité dans AdMob. Pour activer les annonces de production, fournir ADMOB_ANDROID et ADMOB_IOS (applications), EXPO_PUBLIC_REWARD_ANDROID et EXPO_PUBLIC_REWARD_IOS (blocs récompensés), puis EXPO_PUBLIC_ADS=live dans EAS. Sans activation, aucune vidéo n’est proposée.
- Achats. Créer un achat non consommable sur chaque store. Dans RevenueCat, associer les deux produits au droit aurora et au forfait lifetime de l’offre actuelle. Fournir uniquement les clés SDK publiques EXPO_PUBLIC_RC_ANDROID et EXPO_PUBLIC_RC_IOS. Vérifier le prix localisé, l’annulation, la restauration après réinstallation et la révocation dans les environnements de test.

## Avant publication

- Tester les encoches, le son, le mode avion, les interruptions, la reprise, une grille pleine et la fluidité sur deux téléphones réels.
- Valider les licences, la disponibilité du nom, les déclarations relatives aux SDK, les choix de consentement et la politique de confidentialité hébergée. Renseigner les formulaires des stores, le support, l’âge cible et les captures réelles.
- Après validation des comptes et des identifiants, lancer npx eas-cli@latest build --platform all --profile production. Contrôler les versions signées dans TestFlight et le canal de test interne Google Play. Une compilation ne publie pas le jeu.
- La première remise Android doit être faite dans Play Console. Configurer ensuite les accès de soumission pour Expo Submit. Ne soumettre les versions finales qu’après validation explicite.
