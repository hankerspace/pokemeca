# PokéMéca

**[Jouer à PokéMéca](https://hankerspace.github.io/pokemeca/)** · [Déploiements](https://github.com/hankerspace/pokemeca/actions/workflows/pages.yml)

Évoli attend son goûter. Comment lui faire parvenir la pomme avec une seule planche ?

Dans PokéMéca, les enfants construisent des machines et observent ce qui se passe. Les 18 missions en français vont de la grande section au CM2. Le jeu fonctionne sur ordinateur, tablette et téléphone. Tout se passe dans le navigateur, sans compte ni serveur de jeu.

![La première mission, le goûter d’Évoli](docs/atelier.png)

## Première partie

1. Touche le bout de la planche que tu veux baisser ou fais-le glisser. Les deux boutons bleus produisent le même effet.
2. Appuie sur **Lancer**. Suis la trajectoire de la pomme. Les points indiquent les positions successives de son centre.
3. Choisis **Revoir** pour ralentir l’action ou **Modifier** pour essayer une autre pente. Pendant l’expérience, utilise la pause, la barre de lecture et les boutons − et + pour avancer image par image.
4. Ouvre **Missions** pour explorer les classes. La roue dentée mène directement à la première mission encore à résoudre de la classe choisie.

Un indice donne une piste. Après deux essais manqués, le jeu propose une aide qui règle une pièce à la fois. On peut recommencer autant de fois qu’on veut. Revoir une expérience ne compte pas comme un nouvel essai.

## Écouter les consignes et les indices

Le bouton **Écouter** lit la consigne à voix haute. Pour entendre une piste, touche **Un indice**, puis **Écouter**. Le même bouton permet de lire l’explication après l’expérience. **Arrêter** interrompt la lecture.

Dans **Réglages**, active **Lecture auto** pour entendre chaque nouvelle consigne, chaque indice affiché et le résultat de l’expérience. Le jeu utilise une voix française locale, à débit ralenti. Si aucune voix française n’est disponible, installe une voix française sur l’appareil, puis relance le navigateur. Certains navigateurs exigent une première interaction avant la lecture.

Les **Effets sonores** sont activés au départ et la lecture automatique est désactivée. Les deux réglages sont indépendants et mémorisés dans ce navigateur. Les bruitages suivent le mouvement de la machine, y compris au ralenti. Ils s’arrêtent quand tu fais une pause ou ouvres un menu.

## Les 18 expériences

| Classe | Expériences | Question à explorer |
| --- | --- | --- |
| GS | Le goûter d’Évoli, la pomme de Pikachu, le pont de Bulbizarre | Vers quel côté va rouler la pomme ? |
| CP | Un bond pour Rondoudou, le souffle de Roucool, le réveil de Ronflex | Comment dévier la balle ou la faire rebondir jusqu’à la cloche ? |
| CE1 | Le pouvoir de Magnéti, acier ou caoutchouc, le barrage de glace | Quels matériaux réagissent à l’aimant ou à la chaleur ? |
| CE2 | La bascule de Pikachu, petit mais costaud, le juste équilibre | Comment soulever une charge avec un poids plus léger ? |
| CM1 | La roue de Carapuce, la lampe de Pikachu, le courant fait un détour | Comment transmettre un mouvement et fermer un circuit ? |
| CM2 | Le moulin de Roucool, la porte du laboratoire, libère Pikachu | Comment l’eau ou le vent peuvent-ils alimenter une lampe ou un moteur ? |

Chaque première réussite donne une étoile et huit Pokémon. Avec les sept compagnons du départ, les 18 étoiles permettent de réunir les 151 illustrations. L’album conserve le dernier montage réussi de chaque mission.

## Inventer une machine

Dans **Atelier libre**, déplace le départ, l’arrivée et jusqu’à douze pièces. Tire une planche par son milieu pour la déplacer et par une extrémité pour la faire pivoter. Le bouton **Ajouter** donne accès aux pièces, au choix de l’objet et au Pokémon d’arrivée. Dans **Album → Mes Pokémon**, sélectionne un compagnon pour ajouter son pouvoir à la machine.

Essaie par exemple d’attirer une bille en acier avec Magnéti. Garde le même montage et remplace la bille par une balle en caoutchouc. Que devient sa trajectoire ?

Utilise **Garder** pour conserver une copie dans l’album. Les inventions et les étoiles restent sur cet appareil dans le stockage local du navigateur. Les effacer dans le navigateur supprime la progression.

## Modèles utilisés

- Les [missions](src/missions.ts) définissent la situation de départ, un indice et un montage de référence pour l’aide. Le [moteur](src/engine.ts) évalue chaque essai à partir de la machine construite. Plusieurs solutions sont possibles.
- Les objets roulants sont assimilés à des disques. Le moteur calcule la gravité, les collisions, les rebonds et les forces à 120 pas par seconde. Le ralenti relit les mêmes positions. Le tremplin apporte une impulsion et le ballon gonflé s’élève.
- Les leviers utilisent les masses indiquées sur les socles et les distances au pivot. Les engrenages inversent le sens de rotation à chaque contact. Pour entraîner le générateur du jeu, il faut respecter la flèche. Les deux trajets électriques doivent relier les bonnes bornes.
- Ces modèles illustrent des principes. Les masses sont fictives, les pouvoirs sont des conventions de jeu et le circuit vérifie la continuité sans simuler la tension ou l’intensité. Les leviers, engrenages et circuits se jouent dans les missions guidées. L’atelier libre est consacré aux trajectoires et aux interactions avec les matériaux.

## Développement

Utiliser Node.js 24 ou supérieur, npm et Google Chrome pour les tests d’interface.

```sh
npm ci
npm run dev
```

| Commande | Fonction |
| --- | --- |
| `npm test` | Vérifie les 18 missions, les propriétés physiques, la progression et les sauvegardes. |
| `npm run build` | Vérifie les types et produit un fichier autonome dans `dist/index.html`. |
| `npm run test:ui` | Teste ce fichier hors connexion dans Chrome avec Playwright, y compris au format tactile. |
| `npm run preview` | Sert la version construite en local. |

Pour jouer hors connexion, ouvrir directement le fichier construit. Chaque envoi sur `main` exécute [les vérifications et la publication GitHub Pages](.github/workflows/pages.yml) à partir de `dist/`. Le dépôt utilise GitHub Actions comme source Pages.

## Crédits

PokéMéca est un projet éducatif indépendant. Les [151 illustrations](src/assets/pokemon) ont été fournies pour Pokémath. Les personnages, visuels et marques Pokémon appartiennent à leurs titulaires respectifs. Les [décors de la vallée](docs/decor.md) ont été créés pour ce jeu avec ImageGen. Les pièces, les commandes et la favicon en forme d’engrenage sont dessinées en SVG.

Les [20 bruitages de l’atelier](src/assets/atelier.mp3) ont été découpés et équilibrés à partir d’effets créés avec Sound. Quatorze extraits viennent de la séance PokéMéca et six de Pokémath pour le souffle, la flamme, la glace, la bouchée, l’aimant et le courant. Les [repères audio](src/soundCues.ts) associent les extraits aux événements de l’expérience.

L’interface reprend les polices Nunito et Jersey 10 et les pictogrammes de Pokémath. Les licences des polices et des bibliothèques sont incluses dans le fichier construit.
