import { hoist, isCable, isLifting, liftingParts, placeRig, rig } from './hoist.ts'
import type { Kind, Part, Track } from './missions.ts'

export const mechanisms = ['lever', 'gear', 'circuit', 'gate', 'dropper', 'lamp', ...liftingParts] as const
export type Mechanism = (typeof mechanisms)[number]
export function isMechanism(k: Kind): k is Mechanism {
  return mechanisms.some((m) => m === k)
}

export const machineTools: Record<Mechanism, { width: number; setting: number; tip: string }> = {
  pulley: {
    width: 80,
    setting: 1,
    tip: 'Avec deux brins, il faut moins de force mais deux fois plus de corde à tirer. Vise le repère vert.',
  },
  rope: {
    width: 94,
    setting: 2,
    tip: 'Une corde plus courte fait partir le contrepoids de plus haut. Il peut descendre plus loin.',
  },
  counterweight: {
    width: 68,
    setting: 3,
    tip: 'Le contrepoids descend et soulève la caisse. Relie-le à un levier pour retarder le départ.',
  },
  lever: {
    width: 206,
    setting: 0,
    tip: 'Fais tomber un objet à côté du pivot. Le côté qui descend donne le sens de rotation.',
  },
  gear: {
    width: 135,
    setting: 0,
    tip: 'Deux roues inversent le sens de rotation. Trois roues le conservent.',
  },
  circuit: {
    width: 148,
    setting: 1,
    tip: 'Ferme le contact et aligne le fil du bas. La roue doit suivre la flèche.',
  },
  gate: {
    width: 32,
    setting: 0,
    tip: 'La barrière se lève avec du courant ou une rotation dans le sens de la flèche.',
  },
  dropper: {
    width: 92,
    setting: 0,
    tip: 'La pince lâche un autre objet avec du courant ou une rotation dans le sens de la flèche.',
  },
  lamp: { width: 68, setting: 0, tip: 'Relie la lampe au circuit. Elle brille dès que le courant passe.' },
}
export function device(
  kind: Mechanism,
  x: number,
  y: number,
  input?: number,
  setting = machineTools[kind].setting,
  fixed = false,
): Part {
  return {
    kind,
    x,
    y,
    width: machineTools[kind].width,
    angle: 0,
    fixed,
    setting,
    ...(input === undefined ? {} : { input }),
  }
}
export const powerTool = (k: Kind) => k === 'wind' || k === 'jet' || k === 'magnet' || k === 'flame'
export const transmits = (k: Kind) => k === 'lever' || k === 'gear' || k === 'circuit' || isLifting(k)
export const accepts = (k: Kind) => (isMechanism(k) && k !== 'lever') || powerTool(k)
export const pivot = (p: Part) => (p.setting ?? 0) * p.width * 0.26
export const closed = (p: Part) => !!((p.setting ?? 0) & 1)
export const aligned = (p: Part) => !((p.setting ?? 0) & 2)
export const direction = (p: Part) => (p.setting === 1 ? 1 : -1)

// Une seule entrée par pièce, plusieurs sorties. Refuser les boucles sans source.
export function canLink(pieces: Part[], from: number, to: number) {
  const source = pieces[from]?.kind,
    target = pieces[to]?.kind
  if (!source || !target || !transmits(source) || !accepts(target)) return false
  if (source === 'counterweight' || source === 'rope' || target === 'rope' || target === 'pulley') {
    if (!isCable(source, target) || pieces.some((p, i) => p.input === from && i !== to)) return false
  } else if (
    source === 'circuit' ? target === 'gear' || target === 'circuit' : target === 'lamp' || powerTool(target)
  )
    return false
  const seen = new Set([to])
  let parent: number | undefined = from
  while (parent !== undefined) {
    if (seen.has(parent) || !pieces[parent]) return false
    seen.add(parent)
    parent = pieces[parent].input
  }
  return true
}
export function connect(m: Track, from: number | undefined, to: number): Track {
  if (!m.pieces[to] || (from !== undefined && !canLink(m.pieces, from, to))) return m
  const pieces = m.pieces.map((p, i) => (i === to ? { ...p, input: from } : p))
  if (from !== undefined && isCable(pieces[from].kind, pieces[to].kind)) {
    const { pulley } = rig(pieces, to)
    const anchor = pieces[pulley] ?? pieces[to]
    placeRig(pieces, to, anchor.x, anchor.y)
  }
  return { ...m, pieces }
}
export function withoutPiece(m: Track, at: number): Track {
  const pieces = m.pieces
    .filter((_, i) => i !== at)
    .map((p) => {
      if (p.input === undefined || p.input < at) return p
      return { ...p, input: p.input === at ? undefined : p.input - 1 }
    })
  return { ...m, pieces }
}
export function extend(m: Track, p: Part): Track {
  const pieces = [...m.pieces, { ...p, move: true }]
  const last = pieces.length - 1
  // Proposer une première liaison visible, modifiable via « Relier ».
  if (isLifting(p.kind)) {
    // Assemble the three parts in any order. Keep the release independent
    // until the player explicitly connects a trigger.
    let anchor = p
    for (let i = last - 1; i >= 0; i--) {
      for (const [a, b] of [
        [i, last],
        [last, i],
      ]) {
        if (
          pieces[b].input === undefined &&
          isCable(pieces[a].kind, pieces[b].kind) &&
          canLink(pieces, a, b)
        ) {
          pieces[b] = { ...pieces[b], input: a }
          anchor = pieces[i]
        }
      }
    }
    const lift = rig(pieces, last)
    if (lift.pulley >= 0 && lift.pulley !== last) anchor = pieces[lift.pulley]
    placeRig(pieces, last, anchor.x, anchor.y)
  } else if (accepts(p.kind)) {
    for (let i = last - 1; i >= 0; i--) {
      if (canLink(pieces, i, last)) {
        pieces[last].input = i
        break
      }
    }
  }
  return { ...m, pieces }
}

export type Activation = {
  at: number
  drive: number
  output: number
  delay: number
  distance?: number
  issue?: string
}
export type Timeline = (Activation | null)[]
export function elapsed(events: Timeline, i: number, tick: number) {
  const e = events[i]
  return !e || tick < e.at ? 0 : Math.min(1, (tick - e.at) / e.delay)
}
export function powered(events: Timeline, i: number, tick: number) {
  const e = events[i]
  return !!e && e.output !== 0 && tick >= e.at + e.delay
}

// A contact is latched once per experiment. Downstream parts start only when
// the preceding motion has finished. The recorded times also drive replay.
export function engage(pieces: Part[], events: Timeline, index: number, at: number, drive: number) {
  if (events[index]) return
  const p = pieces[index]
  let output = drive,
    delay = 12,
    issue: string | undefined
  if (p.kind === 'counterweight' && drive > 0) {
    const { pulley, rope } = rig(pieces, index)
    if (pulley < 0 || rope < 0) return
    const lift = hoist(pieces[pulley], pieces[rope], p)
    const activation = { at, drive, delay: lift.delay, output: lift.issue ? 0 : 1 }
    events[index] = { ...activation, distance: lift.fall }
    events[rope] = { ...activation, distance: lift.fall }
    events[pulley] = { ...activation, distance: lift.rise, issue: lift.issue }
    if (!lift.issue)
      pieces.forEach((next, i) => {
        if (next.input === pulley) engage(pieces, events, i, at + lift.delay, 1)
      })
    return
  }
  if (p.kind === 'lever') delay = 18
  else if (p.kind === 'gear') {
    delay = 30
    output = drive * direction(p)
  } else if (drive < 0)
    issue =
      p.input !== undefined && pieces[p.input].kind === 'lever'
        ? 'Le levier tourne à l’envers. Fais descendre son côté droit.'
        : 'La roue tourne à l’envers. Change le nombre de roues.'
  else if (p.kind === 'circuit') {
    delay = 24
    if (!closed(p)) issue = 'Le courant est coupé. Ferme l’interrupteur.'
    else if (!aligned(p)) issue = 'Le fil du bas coupe la boucle. Tourne-le pour relier les deux bornes.'
  }
  if (issue) output = 0
  events[index] = { at, drive, delay, output, issue }
  if (output)
    pieces.forEach((next, i) => {
      if (next.input === index) engage(pieces, events, i, at + delay, output)
    })
}
export function leverPose(p: Part, e: Activation | null, tick: number) {
  const shift = pivot(p)
  const fraction = e ? Math.max(0, Math.min(1, (tick - e.at) / e.delay)) : 0
  const angle = ((e?.output ?? 0) * 18 * (1 - Math.cos(fraction * Math.PI))) / 2
  const a = (angle * Math.PI) / 180
  return { x: p.x + shift * (1 - Math.cos(a)), y: p.y - shift * Math.sin(a), angle }
}

export function linkProblem(pieces: Part[], events: Timeline) {
  const issue = events.filter((e) => e?.issue).sort((a, b) => a!.at - b!.at)[0]
  if (issue) return issue.issue
  if (pieces.some((p, i) => isLifting(p.kind) && Object.values(rig(pieces, i)).includes(-1)))
    return 'Le montage est incomplet. Relie le contrepoids à la corde et la corde à la poulie.'
  const missing = pieces.find(
    (p) => isMechanism(p.kind) && !isLifting(p.kind) && p.kind !== 'lever' && p.input === undefined,
  )
  if (missing)
    return 'Une pièce est débranchée. Sélectionne la pièce marquée en rouge puis touche « Relier ».'
  if (pieces.some((p, i) => p.kind === 'lever' && !events[i]))
    return 'Un levier reste immobile. Fais tomber l’objet à côté du pivot.'
}
