import type { Kind, Part } from './missions.ts'
import type { Activation } from './chain.ts'

export const liftingParts = ['pulley', 'rope', 'counterweight'] as const
export type LiftingPart = (typeof liftingParts)[number]
export function isLifting(k: Kind): k is LiftingPart {
  return liftingParts.some((kind) => kind === k)
}
export const settingMax = { pulley: 2, rope: 3, counterweight: 6 }
export const loadMass = 4,
  liftHeight = 80,
  separation = 188,
  loadStart = 200
export const ropeNames = ['', 'Courte', 'Moyenne', 'Longue']
export const dropStart = (length: number) => 68 + 64 * (length - 1)
export function liftLabel(p: Part) {
  const n = p.setting ?? 1
  if (p.kind === 'counterweight') return n + ' kg'
  if (p.kind === 'rope') return ropeNames[n]
  return n === 1 ? '1 brin' : '2 brins'
}

// One continuous rope connects one weight to one load. Linked parts share the
// pulley support's coordinates, even when dragged by a different component.
export function rig(pieces: Part[], index: number) {
  const p = pieces[index]
  const rope =
    p.kind === 'rope'
      ? index
      : p.kind === 'pulley'
        ? p.input
        : pieces.findIndex((q) => q.kind === 'rope' && q.input === index)
  if (rope === undefined || rope < 0)
    return {
      pulley: p.kind === 'pulley' ? index : -1,
      rope: -1,
      weight: p.kind === 'counterweight' ? index : -1,
    }
  return {
    pulley: pieces.findIndex((q) => q.kind === 'pulley' && q.input === rope),
    rope,
    weight: pieces[rope].input ?? -1,
  }
}
export function placeRig(pieces: Part[], index: number, x: number, y: number) {
  for (const i of Object.values(rig(pieces, index))) {
    if (i < 0) continue
    pieces[i] = { ...pieces[i], x: Math.max(248, Math.min(878, x)), y: Math.max(65, Math.min(122, y)) }
  }
}
export const isCable = (from: Kind, to: Kind) =>
  (from === 'counterweight' && to === 'rope') || (from === 'rope' && to === 'pulley')

// Ideal, massless rope. The weight travels n times as far as the load.
// g uses the same scene units as the falling balls. The lower stop keeps a
// heavier load at rest. The upper stop trips the next device.
export function hoist(pulley: Part, rope: Part, weight: Part) {
  const n = pulley.setting!,
    mass = weight.setting!
  const pull = mass - loadMass / n
  const clearance = 335 - pulley.y - dropStart(rope.setting!)
  const fall = pull <= 0 ? 0 : Math.min(n * liftHeight, Math.max(0, clearance))
  const acceleration = (760 * pull) / (mass + loadMass / (n * n))
  const delay = fall ? Math.ceil(60 * Math.sqrt((2 * fall) / acceleration)) : 12
  const issue =
    pull === 0
      ? 'Les forces se compensent. La caisse reste en bas.'
      : pull < 0
        ? 'Le contrepoids est trop léger pour soulever la caisse.'
        : fall < n * liftHeight && rope.setting === 1
          ? 'Le contrepoids touche le sol. Déplace la poulie vers le haut.'
          : fall < n * liftHeight
            ? 'Le contrepoids touche le sol trop tôt. Raccourcis la corde pour le faire partir de plus haut.'
            : undefined
  return { fall, rise: fall / n, delay, issue }
}
export function travel(e: Activation | null | undefined, tick: number) {
  if (!e?.distance || tick <= e.at) return 0
  return e.distance * Math.min(1, (tick - e.at) / e.delay) ** 2
}
