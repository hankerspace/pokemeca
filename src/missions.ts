import { device } from './chain.ts'
export const grades = ['GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2']
export const subjects = [
  'Les pentes',
  'Les rebonds et le vent',
  'Les matériaux',
  'Les leviers',
  'Les transmissions',
  'Les chaînes d’énergie',
]

export type Point = { x: number; y: number }
export const items = {
  apple: 'Pomme',
  ball: 'Balle',
  steel: 'Bille en acier',
  volt: 'Voltorbe',
  fish: 'Magicarpe',
  balloon: 'Ballon',
}
export type Item = keyof typeof items
export const parts = {
  ramp: 'Planche',
  spring: 'Tremplin',
  wind: 'Souffle',
  magnet: 'Aimant',
  jet: 'Jet d’eau',
  flame: 'Flamme',
  ice: 'Bloc de glace',
  lever: 'Levier',
  gear: 'Engrenage',
  circuit: 'Circuit',
  gate: 'Barrière',
  dropper: 'Pince',
  lamp: 'Lampe',
  pulley: 'Poulie',
  rope: 'Corde',
  counterweight: 'Contrepoids',
}
export type Kind = keyof typeof parts
export type Part = Point & {
  kind: Kind
  width: number
  angle: number
  fixed?: boolean
  move?: boolean
  helper?: number
  input?: number
  setting?: number
}
export type Track = {
  type: 'track'
  start: Point
  goal: Point
  item: Item
  pieces: Part[]
  friend: number
  bell?: boolean
  lab?: boolean
}
export type Lever = {
  type: 'lever'
  left: number
  right: number
  pivot: number
  massL: number
  massR: number
  lift: 'left' | 'right' | 'balance'
  friends: [number, number]
}
export type Wire = { kind: 'straight' | 'corner' | 'switch'; turn: number }
export type Power = {
  type: 'power'
  source: number
  friend: number
  gears: number[]
  direction: number
  wires: Wire[]
  rows: number
  door?: boolean
}
export type Machine = Track | Lever | Power
export type Mission = {
  title: string
  goal: string
  hint: string
  lesson: string
  model: Machine
  solution: number[]
}
export const pt = (x: number, y: number) => ({ x, y })
export const part = (kind: Kind, x: number, y: number, width: number, angle = 0, fixed = false): Part => ({
  kind,
  x,
  y,
  width,
  angle,
  fixed,
})
const apple = (x: number, friend: number, goal: number, pieces: Part[]): Track => ({
  type: 'track',
  start: pt(x, 81),
  item: 'apple',
  goal: pt(goal, 298),
  friend,
  pieces,
})
const straight = (turn: number): Wire => ({ kind: 'straight', turn })
const corner = (turn: number): Wire => ({ kind: 'corner', turn })
const contact = (turn: number): Wire => ({ kind: 'switch', turn })
const rail = () => [straight(1), contact(0), straight(0), straight(0), straight(1), straight(0)]
const detour = () => [
  straight(0),
  corner(0),
  corner(1),
  corner(1),
  corner(2),
  corner(0),
  straight(0),
  contact(0),
  straight(1),
]
const railSolution = [0, 1, 0, 0, 0, 0]
const detourSolution = [0, 1, 0, 1, 3, 2, 0, 1, 0]
export const missions: Mission[] = [
  {
    title: 'Le goûter d’Évoli',
    goal: 'Incline la planche pour faire rouler la pomme jusqu’à Évoli.',
    hint: 'Évoli attend à droite. Baisse le bout droit de la planche.',
    lesson: 'Sur une pente, la pomme roule vers le côté le plus bas.',
    model: apple(260, 133, 779, [part('ramp', 425, 223, 450)]),
    solution: [12],
  },
  {
    title: 'La pomme de Pikachu',
    goal: 'Fais rouler la pomme de l’autre côté, vers Pikachu.',
    hint: 'Cette fois, Pikachu est à gauche. Le bout gauche doit descendre.',
    lesson: 'Quand tu changes le sens de la pente, la pomme change de direction.',
    model: apple(700, 25, 173, [part('ramp', 525, 220, 455, 12)]),
    solution: [-12],
  },
  {
    title: 'Le pont de Bulbizarre',
    goal: 'Relie les deux pentes pour donner sa pomme à Bulbizarre.',
    hint: 'Touche chaque planche et fais descendre les deux vers la droite.',
    lesson: 'Pour passer d’une planche à l’autre, la pomme doit arriver au-dessus de la suivante.',
    model: apple(198, 1, 787, [part('ramp', 295, 165, 280), part('ramp', 553, 251, 260, -12)]),
    solution: [12, 12],
  },
  {
    title: 'Un bond pour Rondoudou',
    goal: 'Oriente le tremplin pour envoyer la balle vers Rondoudou.',
    hint: 'Pour rebondir vers la droite, la balle doit toucher une surface penchée vers la droite.',
    lesson: 'Le sens du rebond dépend de l’inclinaison du tremplin.',
    model: { ...apple(294, 39, 694, [part('spring', 294, 302, 182)]), item: 'ball' },
    solution: [24],
  },
  {
    title: 'Le souffle de Roucool',
    goal: 'Pousse la balle jusqu’à Carapuce avec le vent de Roucool.',
    hint: 'Dirige le vent vers la droite pour pousser la balle le long de la planche.',
    lesson: 'Le vent peut faire avancer une balle, même sur une surface plate.',
    model: {
      ...apple(328, 7, 765, [part('wind', 202, 219, 120, -90), part('ramp', 457, 249, 440, 0, true)]),
      item: 'ball',
    },
    solution: [0],
  },
  {
    title: 'Le réveil de Ronflex',
    goal: 'Utilise son ronflement pour faire rebondir la balle sur la cloche.',
    hint: 'La balle part vers la droite. Penche le tremplin pour qu’elle continue vers la cloche.',
    lesson: 'Le souffle lance la balle. Le tremplin la renvoie vers le haut et la cloche vibre.',
    model: {
      type: 'track',
      start: pt(238, 179),
      goal: pt(751, 171),
      item: 'ball',
      friend: 143,
      bell: true,
      pieces: [part('spring', 429, 293, 179, -12)],
    },
    solution: [12],
  },
  {
    title: 'Le pouvoir de Magnéti',
    goal: 'Attire la bille en acier vers Psykokwak avec Magnéti.',
    hint: 'Déplace Magnéti du côté de Psykokwak, au-dessus du bout droit de la planche.',
    lesson: 'L’aimant attire la bille en acier, même à distance.',
    model: {
      ...apple(375, 54, 759, [
        { ...part('magnet', 209, 149, 100), move: true },
        part('ramp', 472, 244, 463, 0, true),
      ]),
      item: 'steel',
    },
    solution: [673, 150],
  },
  {
    title: 'Acier ou caoutchouc ?',
    goal: 'Choisis entre le vent et l’aimant pour envoyer la balle à Miaouss.',
    hint: 'La balle en caoutchouc ignore l’aimant. Fais souffler Roucool vers la gauche.',
    lesson: 'Un aimant attire le fer de la bille en acier. Il n’attire pas le caoutchouc.',
    model: {
      ...apple(610, 52, 189, [
        part('wind', 744, 219, 120, 0),
        { ...part('magnet', 368, 135, 90), move: true },
        part('ramp', 483, 249, 440, 0, true),
      ]),
      item: 'ball',
    },
    solution: [180, 368, 135],
  },
  {
    title: 'Le barrage de glace',
    goal: 'Libère le chemin de Voltorbe en faisant fondre la glace.',
    hint: 'Oriente la flamme de Salamèche vers la glace puis penche la planche vers la droite.',
    lesson: 'La glace chauffée fond. Une fois liquide, elle ne bloque plus Voltorbe.',
    model: {
      ...apple(270, 37, 758, [
        part('flame', 407, 100, 98, 180),
        part('ramp', 446, 226, 483),
        part('ice', 497, 188, 61, 0, true),
      ]),
      item: 'volt',
    },
    solution: [45, 12],
  },
  {
    title: 'La bascule de Pikachu',
    goal: 'Déplace Pikachu pour soulever Évoli et toucher la cloche.',
    hint: 'Éloigne Pikachu du pivot. Avec deux masses égales, le côté le plus long descend.',
    lesson: 'À masse égale, le poids placé le plus loin du pivot fait basculer la planche de son côté.',
    model: {
      type: 'lever',
      left: 3,
      right: 7,
      pivot: 5,
      massL: 2,
      massR: 2,
      lift: 'left',
      friends: [133, 25],
    },
    solution: [3, 8, 5],
  },
  {
    title: 'Petit mais costaud',
    goal: 'Aide Roucool à soulever Ronflex en déplaçant le pivot.',
    hint: 'Place le pivot près de Ronflex pour donner un bras de levier plus long à Roucool.',
    lesson: 'Une masse légère très loin du pivot peut soulever une masse lourde placée tout près.',
    model: {
      type: 'lever',
      left: 1,
      right: 9,
      pivot: 5,
      massL: 1,
      massR: 4,
      lift: 'right',
      friends: [16, 143],
    },
    solution: [1, 9, 8],
  },
  {
    title: 'Le juste équilibre',
    goal: 'Place les deux poids pour garder la planche en équilibre.',
    hint: 'Essaie 2 kg à trois crans à gauche et 3 kg à deux crans à droite du pivot.',
    lesson: 'La bascule reste droite quand masse × distance est égal des deux côtés.',
    model: {
      type: 'lever',
      left: 1,
      right: 8,
      pivot: 5,
      massL: 2,
      massR: 3,
      lift: 'balance',
      friends: [7, 4],
    },
    solution: [2, 7, 5],
  },
  {
    title: 'La roue de Carapuce',
    goal: 'Change les engrenages pour faire tourner la dernière roue dans le sens de la flèche.',
    hint: 'Touche un grand engrenage pour le remplacer par deux petits. Chaque contact inverse le sens.',
    lesson: 'Deux roues dentées en contact tournent en sens opposés. Les petites tournent plus vite.',
    model: { type: 'power', source: 7, friend: 54, gears: [1, 1], direction: 1, wires: [], rows: 0 },
    solution: [2, 1],
  },
  {
    title: 'La lampe de Pikachu',
    goal: 'Tourne les fils et ferme l’interrupteur pour éclairer la lampe.',
    hint: 'Les deux fils doivent être continus. Touche aussi le levier rouge pour fermer le circuit.',
    lesson: 'Pour allumer la lampe, il faut une boucle conductrice qui relie les deux bornes de la pile.',
    model: { type: 'power', source: 25, friend: 35, gears: [], direction: 1, wires: rail(), rows: 2 },
    solution: railSolution,
  },
  {
    title: 'Le courant fait un détour',
    goal: 'Relie les bornes du haut par un détour, puis complète le retour.',
    hint: 'En haut, descends au milieu puis remonte à droite. En bas, aligne les fils et ferme le contact.',
    lesson:
      'Le courant peut suivre des virages. Une seule coupure, même sur le retour, suffit à éteindre la lampe.',
    model: { type: 'power', source: 25, friend: 63, gears: [], direction: 1, wires: detour(), rows: 3 },
    solution: detourSolution,
  },
  {
    title: 'Le moulin de Roucool',
    goal: 'Transmets le souffle de Roucool au générateur et allume la lampe.',
    hint: 'Suis les flèches des roues, puis complète les deux lignes de fils, interrupteur compris.',
    lesson:
      'L’air entraîne la roue. Le générateur transforme le mouvement en énergie électrique et la lampe éclaire.',
    model: { type: 'power', source: 16, friend: 12, gears: [2], direction: 1, wires: rail(), rows: 2 },
    solution: [1, ...railSolution],
  },
  {
    title: 'La porte du laboratoire',
    goal: 'Utilise la force de l’eau pour alimenter le moteur de la porte.',
    hint: 'La roue de sortie doit tourner vers la droite en haut. Le moteur a besoin des deux fils et du contact fermé.',
    lesson: 'L’eau met la roue en mouvement. Le générateur alimente le moteur qui soulève la grille.',
    model: {
      type: 'power',
      source: 7,
      friend: 151,
      gears: [1, 1],
      direction: 1,
      wires: rail(),
      rows: 2,
      door: true,
    },
    solution: [2, 1, ...railSolution],
  },
  {
    title: 'Libère Pikachu !',
    goal: 'Relie la roue à eau, le générateur et le moteur pour ouvrir la cage.',
    hint: 'Choisis deux grandes roues au centre. Relie les bornes du haut en passant par le milieu et ferme le retour.',
    lesson:
      'Tu as construit une chaîne complète. L’eau entraîne les engrenages, le générateur fournit du courant et le moteur lève la porte.',
    model: {
      type: 'power',
      source: 7,
      friend: 25,
      gears: [2, 1],
      direction: -1,
      wires: detour(),
      rows: 3,
      door: true,
    },
    solution: [1, 1, ...detourSolution],
  },
  {
    title: 'Le pivot de la bascule',
    goal: 'Déplace le pivot pour faire rouler la pomme vers la droite.',
    hint: 'Place le pivot à gauche de la pomme. Son poids fera descendre le côté droit.',
    lesson:
      'Juste au-dessus du pivot, la pomme ne fait pas tourner la planche. À droite du pivot, elle la fait basculer vers la droite.',
    model: apple(340, 54, 600, [device('lever', 340, 198)]),
    solution: [-1],
  },
  {
    title: 'La pince de Miaouss',
    goal: 'Fais tourner la dernière roue dans le sens de la flèche pour ouvrir la pince.',
    hint: 'Le côté gauche du levier descend. Choisis deux roues pour inverser le sens.',
    lesson:
      'Deux roues qui se touchent tournent en sens opposés. La deuxième tire sur la pince et libère la balle.',
    model: {
      ...apple(150, 52, 838, [
        device('gear', 381, 122, 1, 1),
        device('lever', 215, 210, undefined, 0, true),
        device('dropper', 581, 95, 0, 0, true),
        part('ramp', 645, 216, 250, 12, true),
      ]),
      item: 'ball',
    },
    solution: [0],
  },
  {
    title: 'La barrière électrique',
    goal: 'Rétablis le courant pour lever la barrière avant le passage de la bille.',
    hint: 'Ferme l’interrupteur et tourne le fil du bas à l’horizontale.',
    lesson:
      'Le levier entraîne le générateur. Le courant passe quand la boucle est complète, et le moteur lève la barrière.',
    model: {
      ...apple(246, 26, 818, [
        device('circuit', 399, 94, 1, 2),
        device('lever', 190, 160, undefined, 0, true),
        device('gate', 553, 205, 0, 0, true),
        part('ramp', 485, 260, 440, 12, true),
        device('lamp', 600, 78, 0, 0, true),
      ]),
      item: 'steel',
    },
    solution: [1],
  },
  {
    title: 'Un souffle au bon moment',
    goal: 'Libère la balle et dirige le souffle de Roucool pour la pousser sur la planche plate.',
    hint: 'Inverse le mouvement avec deux roues. Ferme le contact et dirige le souffle vers la droite.',
    lesson:
      'Le circuit déclenche deux actions à la fois. La pince lâche la balle et Roucool lui donne de la vitesse.',
    model: {
      ...apple(135, 39, 827, [
        device('gear', 249, 106, 2, 1),
        device('circuit', 427, 106, 0, 0),
        device('lever', 205, 269, undefined, 0, true),
        device('dropper', 602, 106, 1, 0, true),
        part('ramp', 604, 259, 272, 0, true),
        { ...part('wind', 395, 213, 80, 90), input: 1 },
      ]),
      item: 'ball',
    },
    solution: [0, 1, 0],
  },
  {
    title: 'Les deux bascules',
    goal: 'Ouvre la pince avec le premier levier. La deuxième bille doit lever la barrière et rejoindre la cible.',
    hint: 'Décale les deux pivots vers la gauche. Chaque bille doit tomber à droite de son pivot.',
    lesson:
      'La première bille libère la seconde. C’est la chute de cette nouvelle bille qui fait basculer le deuxième levier.',
    model: {
      ...apple(196, 81, 816, [
        device('lever', 196, 223),
        device('lever', 528, 205, undefined, 1),
        device('dropper', 528, 96, 0, 0, true),
        device('gate', 664, 227, 1, 0, true),
      ]),
      item: 'steel',
    },
    solution: [-1, -1],
  },
  {
    title: 'La grande réaction en chaîne',
    goal: 'Libère la balle, ouvre la barrière avec le courant et guide la balle jusqu’à la cible.',
    hint: 'Place le pivot à droite et choisis deux roues. Aligne le fil du bas, puis baisse la planche à droite.',
    lesson:
      'Le mouvement se partage. Une roue ouvre la pince et entraîne aussi le générateur qui alimente la barrière.',
    model: {
      ...apple(145, 151, 851, [
        device('lever', 145, 213),
        device('gear', 300, 96, 0, 1),
        device('circuit', 414, 196, 1, 3),
        part('ramp', 639, 248, 237),
        device('dropper', 604, 89, 1, 0, true),
        device('gate', 722, 201, 2, 0, true),
        device('lamp', 298, 279, 2, 0, true),
      ]),
      item: 'ball',
    },
    solution: [1, 0, 1, 12],
  },
  {
    title: 'La caisse sur la piste',
    goal: 'Soulève la caisse de 4 kg pour laisser passer la bille. Change la masse du contrepoids.',
    hint: 'Avec un seul brin, 4 kg de chaque côté se compensent. Essaie un contrepoids de 5 kg.',
    lesson: 'Le contrepoids plus lourd descend. La corde tire la caisse vers le haut et libère la piste.',
    model: {
      ...apple(392, 133, 800, [
        device('counterweight', 500, 76, undefined, 4),
        device('rope', 500, 76, 0, 2, true),
        device('pulley', 500, 76, 1, 1, true),
        part('ramp', 537, 337, 404, 12, true),
      ]),
      start: pt(392, 140),
      item: 'steel',
    },
    solution: [5],
  },
  {
    title: 'Au bout de la corde',
    goal: 'La caisse doit atteindre le repère vert pour ouvrir la pince. Règle la longueur de la corde.',
    hint: 'Le contrepoids touche le sol trop tôt. Raccourcis la corde pour le faire partir de plus haut.',
    lesson: 'Le contrepoids a besoin de place pour descendre. Plus il descend, plus la caisse monte.',
    model: {
      ...apple(135, 7, 839, [
        device('rope', 472, 82, 1, 3),
        device('counterweight', 472, 82, 3, 6, true),
        device('pulley', 472, 82, 0, 1, true),
        device('lever', 135, 199, undefined, -1, true),
        device('dropper', 623, 98, 2, 0, true),
        part('ramp', 661, 245, 200, 12, true),
      ]),
      item: 'ball',
    },
    solution: [2],
  },
  {
    title: 'Un brin ou deux ?',
    goal: 'Avec seulement 3 kg, soulève la caisse de 4 kg pour ouvrir la barrière.',
    hint: 'Choisis deux brins. Regarde la petite poulie qui monte avec la caisse.',
    lesson:
      'Quand deux brins soutiennent la poulie mobile, ils se partagent la charge. Le contrepoids de 3 kg suffit.',
    model: apple(421, 54, 816, [
      device('pulley', 321, 77, 1, 1),
      device('rope', 321, 77, 2, 1, true),
      device('counterweight', 321, 77, undefined, 3, true),
      device('gate', 604, 213, 0, 0, true),
      part('ramp', 549, 264, 370, 12, true),
    ]),
    solution: [2],
  },
  {
    title: 'Le souffle suspendu',
    goal: 'Fais monter la poulie mobile jusqu’au repère, puis rétablis le courant pour que Roucool souffle.',
    hint: 'Deux brins demandent deux fois plus de corde à tirer. Choisis la corde courte et ferme le contact.',
    lesson:
      'La caisse monte deux fois moins loin que le contrepoids ne descend. En haut, elle déclenche le générateur.',
    model: {
      ...apple(580, 39, 835, [
        device('rope', 274, 82, 2, 2),
        device('circuit', 448, 90, 3, 0),
        device('counterweight', 274, 82, undefined, 3, true),
        device('pulley', 274, 82, 0, 2, true),
        { ...part('wind', 410, 205, 80, 0, true), input: 1 },
        part('ramp', 606, 244, 298, 0, true),
      ]),
      item: 'ball',
    },
    solution: [1, 1],
  },
  {
    title: 'Les roues et le treuil',
    goal: 'Débloque le contrepoids avec les roues, soulève la caisse et guide la deuxième balle.',
    hint: 'Choisis deux roues pour inverser le mouvement. Avec deux brins, il faut plus de 2 kg. Baisse la planche à droite.',
    lesson:
      'Les roues libèrent le contrepoids. Deux brins divisent la force nécessaire par deux. À 2 kg, les forces se compensent encore.',
    model: {
      ...apple(122, 52, 856, [
        device('gear', 235, 104, 4, 1),
        device('counterweight', 519, 76, 0, 2),
        part('ramp', 686, 241, 192),
        device('rope', 519, 76, 1, 1, true),
        device('lever', 178, 265, undefined, 0, true),
        device('dropper', 664, 93, 6, 0, true),
        device('pulley', 519, 76, 3, 2, true),
      ]),
      item: 'ball',
    },
    solution: [0, 3, 12],
  },
  {
    title: 'La relève des deux caisses',
    goal: 'Fais monter les deux caisses à la suite. La deuxième ouvre la pince au-dessus de la cible.',
    hint: 'Mets 5 kg à gauche. À droite, les 3 kg ont besoin de deux brins et d’une corde courte.',
    lesson:
      'Le premier contrepoids tire un seul brin. Le deuxième est plus léger, mais il descend deux fois plus loin pour monter sa caisse aussi haut.',
    model: {
      ...apple(128, 25, 842, [
        device('counterweight', 422, 102, 6, 4),
        device('pulley', 735, 77, 2, 1),
        device('rope', 735, 77, 5, 2),
        device('rope', 422, 102, 0, 2, true),
        device('pulley', 422, 102, 3, 1, true),
        device('counterweight', 735, 77, 4, 3, true),
        device('lever', 128, 170, undefined, -1, true),
        device('dropper', 852, 92, 1, 0, true),
      ]),
      item: 'steel',
    },
    solution: [5, 2, 1],
  },
]
export const firstChain = 18,
  firstHoist = 24
export const gradeFor = (i: number) =>
  i < firstChain ? Math.floor(i / 3) : 3 + Math.floor((i - (i >= firstHoist ? firstHoist : firstChain)) / 2)
export const indicesForGrade = (grade: number) =>
  missions.map((_, i) => i).filter((i) => gradeFor(i) === grade)
export function workshop(): Track {
  return {
    ...apple(242, 25, 785, [
      { ...part('ramp', 327, 197, 245, 12), move: true },
      { ...part('spring', 550, 288, 165), move: true },
    ]),
    item: 'ball',
    lab: true,
  }
}
