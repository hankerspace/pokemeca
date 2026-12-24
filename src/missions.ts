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
}
export type Kind = keyof typeof parts
export type Part = Point & {
  kind: Kind
  width: number
  angle: number
  fixed?: boolean
  move?: boolean
  helper?: number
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
]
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
